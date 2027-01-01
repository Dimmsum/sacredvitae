import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { sql } from "../lib/server/db";
import { admit, book, BookingError, cancelBooking } from "../lib/server/bookings";
import { cleanStory } from "../lib/server/sanitize";

const tag = `zz-test-${Date.now()}`;
const made: string[] = [];

async function event(capacity: number, extra: Record<string, unknown> = {}) {
  const row = { slug: `${tag}-${made.length}`, title: "Test event", venue: "Test", event_date: "2099-01-01", status: "published", capacity, ...extra };
  const [e] = await sql`insert into events ${sql(row)} returning id`;
  made.push(e.id);
  return e.id as string;
}
const person = (n: number, guest = "") => ({ name: `P${n}`, email: `p${n}@${tag}.test`, phone: "1", guest });
const statuses = async (id: string) => (await sql`select status from signups where event_id = ${id} order by created_at`).map((r) => r.status);

before(() => {
  assert.match(process.env.DATABASE_URL ?? "", /@(127\.0\.0\.1|localhost)/, "tests only run against a local database");
});
after(async () => {
  await sql`delete from emails where to_email like ${`%@${tag}.test`}`;
  await sql`delete from events where id in ${sql(made)}`;
  await sql.end();
});

test("simultaneous sign-ups never overbook", async () => {
  const id = await event(3);
  const results = await Promise.all(Array.from({ length: 12 }, (_, i) => book(id, person(i), "web")));
  assert.equal(results.filter((r) => r.status === "going").length, 3);
  assert.equal(results.filter((r) => r.status === "waitlist").length, 9);
});

test("one live booking per email, and full events refuse without a waitlist", async () => {
  const id = await event(1, { waitlist: false });
  await book(id, person(1), "web");
  await assert.rejects(book(id, { ...person(1), email: person(1).email.toUpperCase() }, "web"), /already has a spot/);
  await assert.rejects(book(id, person(2), "web"), /full/);
});

test("cancelling promotes the oldest waitlisted person who fits and emails them", async () => {
  const id = await event(2);
  const a = await book(id, person(1), "web");
  await book(id, person(2), "web");
  await book(id, person(3, "Guest"), "web"); // needs two seats
  await book(id, person(4), "web");
  await cancelBooking({ token: a.token });
  assert.deepEqual(await statuses(id), ["cancelled", "going", "waitlist", "going"]);
  const [mail] = await sql`select kind from emails where to_email = ${person(4).email} order by created_at desc limit 1`;
  assert.equal(mail.kind, "promoted");
});

test("closed, past and draft events refuse web sign-ups; the owner can still add", async () => {
  const closed = await event(5, { is_open: false });
  await assert.rejects(book(closed, person(1), "web"), BookingError);
  assert.equal((await book(closed, person(1), "admin")).status, "going");
  await assert.rejects(book(await event(5, { status: "draft" }), person(1), "web"), BookingError);
  await assert.rejects(book(await event(5, { event_date: "2000-01-01" }), person(1), "web"), BookingError);
});

test("the owner can force someone over capacity, but not by default", async () => {
  const id = await event(1);
  await book(id, person(1), "web");
  await book(id, person(2), "web");
  const [{ id: waiting }] = await sql`select id from signups where event_id = ${id} and status = 'waitlist'`;
  assert.equal((await admit(waiting, false)).status, "waitlist");
  assert.equal((await admit(waiting, true)).status, "going");
});

test("row level security is on for every table", async () => {
  const off = await sql`select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity`;
  assert.equal(off.length, 0);
});

test("story HTML keeps formatting and drops anything executable", () => {
  const out = cleanStory(
    `<h2 style="text-align: center">T</h2><p><span style="font-family: &quot;Instrument Serif&quot;, serif; font-size: 24px; color: rgb(1, 2, 3)">x</span></p>` +
      `<script>alert(1)</script><img src="/api/media/abc" onerror="alert(1)"><img src="https://evil.test/a.png"><a href="javascript:alert(1)">bad</a>` +
      `<p style="background-image: url(//evil.test)">y</p>`,
  );
  for (const keep of ["text-align:center", "font-size:24px", "color:rgb(1, 2, 3)", "Instrument Serif", '<img src="/api/media/abc"']) assert.ok(out.includes(keep), `${keep} missing from ${out}`);
  for (const gone of ["<script", "onerror", "evil.test", "javascript:", "background-image"]) assert.ok(!out.includes(gone), `${gone} survived: ${out}`);
});

test("guests take a second seat, and a pair is never split", async () => {
  const open = await event(3, { waitlist: false });
  await book(open, person(20, "Friend"), "web");
  await assert.rejects(book(open, person(21, "Friend"), "web"), /only one spot left/);
  assert.equal((await book(open, person(21), "web")).status, "going");

  const queued = await event(3);
  await book(queued, person(22, "Friend"), "web");
  assert.equal((await book(queued, person(23, "Friend"), "web")).status, "waitlist");

  await assert.rejects(book(await event(1), person(24, "Friend"), "web"), /one person per booking/);
});

test("each booking gets its own registration number, quoted in the email with the guest", async () => {
  const id = await event(4);
  const a = await book(id, person(30, "Pal"), "web");
  const b = await book(id, person(31), "web");
  assert.notEqual(a.ticket, b.ticket);
  const [mail] = await sql`select body from emails where to_email = ${person(30).email}`;
  assert.match(mail.body, new RegExp(`SV-0*${a.ticket}\\b`));
  assert.match(mail.body, /your guest, Pal/);
  assert.match(mail.body, new RegExp(`/ticket/${a.token}`));
});
