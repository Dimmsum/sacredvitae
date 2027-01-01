// Runs the real admin actions against the local database. Only sign-in and Next's
// request helpers are swapped out, here in the test process.
import assert from "node:assert/strict";
import Module from "node:module";
import { after, test } from "node:test";

let signedIn = true;
const later: (() => unknown)[] = [];
const stubs: Record<string, unknown> = {
  "../server/auth": { requireAdmin: async () => { if (!signedIn) throw new Error("NOT_ADMIN"); return "test@admin.test"; } },
  "next/cache": { revalidatePath: () => {} },
  "next/server": { after: (fn: () => unknown) => later.push(fn) },
};
const loader = Module as unknown as { _load: (id: string, ...rest: unknown[]) => unknown };
const load = loader._load;
loader._load = function (id, ...rest) { return stubs[id] ?? load.call(this, id, ...rest); };

const actions = require("../lib/actions/admin") as typeof import("../lib/actions/admin");
const { sql } = require("../lib/server/db") as typeof import("../lib/server/db");
const q = require("../lib/server/queries") as typeof import("../lib/server/queries");
const { book } = require("../lib/server/bookings") as typeof import("../lib/server/bookings");

const tag = `zz-admin-${Date.now()}`;
const mail = (n: string) => `${n}@${tag}.test`;
const ok = async <T>(p: Promise<import("../lib/actions/admin").Result<T>>) => {
  const r = await p;
  if (!r.ok) assert.fail(r.error);
  return r;
};
const flush = async () => { for (const f of later.splice(0)) await f(); };

after(async () => {
  await flush();
  await sql`delete from emails where to_email like ${`%@${tag}.test`}`;
  await sql`delete from contact_messages where email like ${`%@${tag}.test`}`;
  await sql`delete from events where title like ${`${tag}%`}`;
  await sql`delete from posts where title like ${`${tag}%`}`;
  await sql`delete from media where filename like ${`${tag}%`}`;
  await sql`delete from admin_activity where actor = 'test@admin.test'`;
  await sql.end();
});

const event = { id: "", title: `${tag} event`, kind: "Class", blurb: "", about: "", bring: "", date: "2099-01-01", start: "10:00", end: "11:00", venue: "Hall", price: "Free", capacity: 1, cover: "/photos/lead.jpg", pastPhotos: [], status: "published" as const, open: true, guests: true, waitlist: true, featured: false };

test("every admin action refuses someone who is not an admin", async () => {
  signedIn = false;
  const names = Object.keys(actions);
  assert.ok(names.length > 15);
  for (const name of names) await assert.rejects((actions as unknown as Record<string, (...a: unknown[]) => Promise<unknown>>)[name]("x", "y"), /NOT_ADMIN/, name);
  signedIn = true;
});

test("events: create, edit, promote on more spots, duplicate, cancel, delete", async () => {
  const made = await ok(actions.saveEvent(event));
  assert.equal((await actions.saveEvent({ ...event, venue: "" })).ok, false);
  assert.equal((await actions.saveEvent({ ...event, end: "09:00" })).ok, false);

  await ok(actions.addSignup({ eventId: made.id, name: "A", email: mail("a"), phone: "", guest: "" }));
  await ok(actions.addSignup({ eventId: made.id, name: "B", email: mail("b"), phone: "", guest: "" }));
  await ok(actions.saveEvent({ ...event, id: made.id, capacity: 2, pastPhotos: ["/photos/sky.jpg", "/photos/mats.jpg"] }));
  const e = (await q.eventById(made.id))!;
  assert.equal(e.taken, 2);
  assert.equal(e.slug, made.slug);
  assert.deepEqual(e.pastPhotos, ["/photos/sky.jpg", "/photos/mats.jpg"]);
  assert.equal(e.start, "10:00");
  assert.equal(e.date, "2099-01-01");

  const list = await q.eventSignups(made.id);
  await ok(actions.setAttended(list[0].id, true));
  await ok(actions.emailAttendees({ eventId: made.id, audience: "going", subject: "Hi", body: "See you" }));
  await ok(actions.removeSignup(list[1].id));
  await ok(actions.admitSignup(list[1].id, false));

  const copy = await ok(actions.duplicateEvent(made.id));
  assert.equal((await q.eventById(copy.id))!.status, "draft");
  assert.equal((await actions.deleteEvent(made.id)).ok, false, "people are still expecting it");
  assert.equal((await actions.setEventArchived(made.id, true)).ok, false, "people are still expecting it");
  await ok(actions.cancelEvent(made.id));
  await flush();
  const [{ n }] = await sql`select count(*)::int as n from emails where event_id = ${made.id} and kind = 'event_cancelled' and status = 'logged'`;
  assert.equal(n, 2);
  assert.equal(await q.publicEvent(made.slug).then((x) => x?.status), "cancelled");
  await ok(actions.setEventArchived(made.id, true));
  assert.equal(await q.publicEvent(made.slug), undefined);
  assert.equal((await actions.cancelEvent(made.id)).ok, false);
  assert.equal((await actions.addSignup({ eventId: made.id, name: "C", email: mail("c"), phone: "", guest: "" })).ok, false);
  await ok(actions.saveEvent({ ...event, id: made.id, status: "archived" }));
  assert.equal((await q.eventById(made.id))!.status, "archived", "editing keeps it archived");
  await ok(actions.setEventArchived(made.id, false));
  assert.equal((await q.eventById(made.id))!.status, "cancelled", "a cancelled event stays cancelled");
  await ok(actions.setEventArchived(made.id, true));
  await ok(actions.deleteEvent(made.id));
  await ok(actions.deleteEvent(copy.id));

  const empty = await ok(actions.saveEvent(event));
  await ok(actions.deleteEvent(empty.id));
});

test("journal: draft stays private, scheduling, publishing, archive and delete", async () => {
  const post = { id: "", title: `${tag} story`, preview: "", bodyHtml: "<p>Hello<script>x</script></p>", topic: "Movement", author: "K", date: "", cover: "", status: "draft" as const, featured: false };
  const made = await ok(actions.savePost(post));
  const live = async () => (await q.livePosts()).some((p) => p.id === made.id);
  assert.equal(await live(), false);
  assert.equal((await q.postById(made.id))!.bodyHtml, "<p>Hello</p>");
  assert.equal((await ok(actions.savePost({ ...post, id: made.id, status: "published", date: "2099-01-01" }))).status, "scheduled");
  assert.equal(await live(), false);
  assert.equal((await ok(actions.savePost({ ...post, id: made.id, status: "published" }))).status, "published");
  assert.equal(await live(), true);
  assert.equal((await actions.savePost({ ...post, id: made.id, bodyHtml: "<p></p>", status: "published" })).ok, false);
  await ok(actions.setPostArchived(made.id, true));
  assert.equal(await live(), false);
  await ok(actions.deletePost(made.id));
  const published = await ok(actions.savePost({ ...post, status: "published" }));
  await ok(actions.deletePost(published.id));
  assert.equal(await q.postById(published.id), undefined);
});

test("uploads: the real file type is checked", async () => {
  const file = (bytes: number[]) => { const f = new FormData(); f.set("file", new File([new Uint8Array(bytes)], `${tag}.jpg`, { type: "image/jpeg" })); return f; };
  assert.equal((await actions.uploadImage(file([60, 115, 118, 103]))).ok, false);
  await ok(actions.uploadImage(file([0xff, 0xd8, 0xff, 0xe0, 0])));
});

test("messages, people and overview", async () => {
  const made = await ok(actions.saveEvent({ ...event, title: `${tag} people` }));
  await book(made.id, { name: "Gone", email: mail("gone"), phone: "1", guest: "" }, "web");
  await book(made.id, { name: "Next", email: mail("next"), phone: "2", guest: "" }, "web");
  const [msg] = await sql`insert into contact_messages (name, email, message) values ('Gone', ${mail("gone")}, 'hi') returning id`;
  await ok(actions.setMessageStatus(msg.id, "read"));
  assert.ok((await q.messages()).some((x) => x.id === msg.id && x.status === "read"));
  assert.ok((await q.people()).some((x) => x.email === mail("gone")));
  await q.overview();
  await q.emailLog();

  await ok(actions.deletePerson(mail("gone")));
  for (const table of ["signups", "contact_messages"]) assert.equal((await sql`select 1 from ${sql(table)} where email = ${mail("gone")}`).length, 0, table);
  assert.equal((await sql`select 1 from emails where to_email = ${mail("gone")}`).length, 0);
  assert.equal((await q.eventSignups(made.id))[0].status, "going", "the waitlisted person moves up");
});
