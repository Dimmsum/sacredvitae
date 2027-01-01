"use server";
// Every exported function here is a public HTTP endpoint: each one must call requireAdmin() first.
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { sql, type Tx } from "../server/db";
import { requireAdmin } from "../server/auth";
import { admit, book, BookingError, cancelBooking, lockEvent, promote } from "../server/bookings";
import { deliver, queueEmails, emailEnabled } from "../server/email";
import { cleanStory } from "../server/sanitize";
import { bucketEnabled, putInBucket } from "../server/storage";
import { isUuid } from "../server/queries";
import { longDate, today } from "../format";

export type Result<T = unknown> = ({ ok: true; message: string } & T) | { ok: false; error: string };

const id = z.string().refine(isUuid);
const text = (max: number) => z.string().trim().max(max);
const date = z.union([z.literal(""), z.iso.date()]);
const clock = z.union([z.literal(""), z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)]);
const image = z.string().max(300).regex(/^($|\/(api\/media|photos)\/[\w.-]+$)/);

const log = (tx: Tx | typeof sql, actor: string, summary: string) => tx`insert into admin_activity (actor, summary) values (${actor}, ${summary.slice(0, 300)})`;
const refresh = () => revalidatePath("/", "layout");
const fail = (error: string) => ({ ok: false as const, error });
const invalid = (e: z.ZodError) => fail(`Please check ${e.issues[0]?.path.join(" ") || "the form"}.`);

async function guard<T>(fn: () => Promise<Result<T>>): Promise<Result<T>> {
  try {
    const r = await fn();
    refresh();
    return r;
  } catch (err) {
    if (err instanceof BookingError) return fail(err.message);
    throw err;
  }
}

async function freeSlug(tx: Tx, table: "events" | "posts", title: string) {
  const base = title.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "untitled";
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const [hit] = await tx`select 1 from ${tx(table)} where slug = ${slug}`;
    if (!hit) return slug;
  }
}

/* ---------- Events ---------- */

const EventInput = z.object({
  id: z.union([z.literal(""), id]),
  title: text(160).min(1), kind: text(60), blurb: text(300), about: text(6000), bring: text(2000),
  date, start: clock, end: clock, venue: text(200), price: text(100),
  capacity: z.number().int().min(1).max(10000),
  cover: image, pastPhotos: z.array(image.min(1)).max(60),
  status: z.enum(["draft", "published", "cancelled"]),
  open: z.boolean(), guests: z.boolean(), waitlist: z.boolean(), featured: z.boolean(),
});

export async function saveEvent(input: unknown): Promise<Result<{ id: string; slug: string }>> {
  const actor = await requireAdmin();
  const p = EventInput.safeParse(input);
  if (!p.success) return p.error.issues[0]?.path[0] === "title" ? fail("Give the event a name first.") : invalid(p.error);
  const e = p.data;
  if (e.status === "published" && (!e.date || !e.venue)) return fail("Add a date and venue before publishing.");
  if (e.start && e.end && e.end <= e.start) return fail("The end time must be after the start time.");

  return guard(async () => {
    const result = await sql.begin(async (tx) => {
      let before: { status: string } | undefined;
      if (e.id) before = await lockEvent(tx, e.id);
      // Cancelling goes through cancelEvent so attendees are told.
      const status = before?.status === "cancelled" && e.status === "cancelled" ? "cancelled" : e.status === "cancelled" ? "draft" : e.status;
      const featured = status === "published" && e.featured;
      if (featured) await tx`update events set featured = false where featured`;
      const row = {
        title: e.title, kind: e.kind, blurb: e.blurb, about: e.about, bring: e.bring,
        event_date: e.date || null, start_time: e.start || null, end_time: e.end || null,
        venue: e.venue, price: e.price, capacity: e.capacity, cover: e.cover, status,
        is_open: e.open, allow_guests: e.guests, waitlist: e.waitlist, featured,
      };
      const [saved] = e.id
        ? await tx`update events set ${tx(row)}, updated_at = now() where id = ${e.id} returning id, slug`
        : await tx`insert into events ${tx({ ...row, slug: await freeSlug(tx, "events", e.title) })} returning id, slug`;
      await tx`delete from event_photos where event_id = ${saved.id}`;
      for (const [i, src] of e.pastPhotos.entries()) await tx`insert into event_photos (event_id, src, position) values (${saved.id}, ${src}, ${i})`;
      // More spots, or re-publishing, can free up room for the waitlist.
      const emailIds = await promote(tx, saved.id);
      await log(tx, actor, `${e.id ? "Saved" : "Created"} event "${e.title}" (${status})`);
      return { id: saved.id as string, slug: saved.slug as string, emailIds, status };
    });
    after(() => deliver(result.emailIds));
    const moved = result.emailIds.length ? ` ${result.emailIds.length} moved off the waitlist.` : "";
    return { ok: true, id: result.id, slug: result.slug, message: (result.status === "published" ? "Published. It is live on the site." : "Saved.") + moved };
  });
}

export async function cancelEvent(eventId: string): Promise<Result> {
  const actor = await requireAdmin();
  if (!id.safeParse(eventId).success) return fail("Unknown event.");
  return guard(async () => {
    const ids = await sql.begin(async (tx) => {
      const e = await lockEvent(tx, eventId);
      if (e.status === "cancelled") return [];
      await tx`update events set status = 'cancelled', featured = false, updated_at = now() where id = ${eventId}`;
      const people = e.date >= today()
        ? await tx<{ name: string; email: string }[]>`select name, email from signups where event_id = ${eventId} and status <> 'cancelled'`
        : [];
      await log(tx, actor, `Cancelled event "${e.title}"`);
      return queueEmails(tx, people.map((s) => ({
        to: s.email, kind: "event_cancelled", eventId,
        subject: `${e.title} is cancelled`,
        body: `Hi ${s.name},\n\nWe are sorry: ${e.title} on ${longDate(e.date)} has been cancelled.\n\nSacred Vitae`,
      })));
    });
    after(() => deliver(ids));
    return { ok: true, message: `Event cancelled. ${ids.length} ${ids.length === 1 ? "email" : "emails"} recorded.` };
  });
}

export async function duplicateEvent(eventId: string): Promise<Result<{ id: string }>> {
  const actor = await requireAdmin();
  if (!id.safeParse(eventId).success) return fail("Unknown event.");
  return guard(async () => {
    const newId = await sql.begin(async (tx) => {
      const e = await lockEvent(tx, eventId);
      const [copy] = await tx`
        insert into events (slug, title, kind, blurb, about, bring, start_time, end_time, venue, price, capacity, cover, is_open, allow_guests, waitlist)
        select ${await freeSlug(tx, "events", e.title)}, title, kind, blurb, about, bring, start_time, end_time, venue, price, capacity, cover, is_open, allow_guests, waitlist
        from events where id = ${eventId} returning id`;
      await log(tx, actor, `Duplicated event "${e.title}"`);
      return copy.id as string;
    });
    return { ok: true, id: newId, message: "Copied as a draft. Set a new date." };
  });
}

export async function deleteEvent(eventId: string): Promise<Result> {
  const actor = await requireAdmin();
  if (!id.safeParse(eventId).success) return fail("Unknown event.");
  return guard(async () =>
    sql.begin(async (tx): Promise<Result> => {
      const e = await lockEvent(tx, eventId);
      const [{ n }] = await tx`select count(*)::int as n from signups where event_id = ${eventId}`;
      if (e.status === "published" || (e.status === "draft" && n > 0))
        return fail("Only drafts with no sign-ups, or cancelled events, can be deleted.");
      await tx`delete from events where id = ${eventId}`;
      await log(tx, actor, `Deleted event "${e.title}"`);
      return { ok: true, message: "Event deleted." };
    }),
  );
}

/* ---------- Sign-ups ---------- */

const Walkin = z.object({
  eventId: id,
  name: text(120).min(1),
  email: z.string().trim().max(200).pipe(z.email()),
  phone: text(40),
  guest: text(120),
});

export async function addSignup(input: unknown): Promise<Result> {
  const actor = await requireAdmin();
  const p = Walkin.safeParse(input);
  if (!p.success) return invalid(p.error);
  return guard(async () => {
    const r = await book(p.data.eventId, p.data, "admin");
    after(() => deliver(r.emailIds));
    await log(sql, actor, `Added ${p.data.name} to an event`);
    return { ok: true, message: r.status === "going" ? "Added." : "Full, so added to the waitlist." };
  });
}

export async function removeSignup(signupId: string): Promise<Result> {
  const actor = await requireAdmin();
  if (!id.safeParse(signupId).success) return fail("Unknown booking.");
  return guard(async () => {
    const r = await cancelBooking({ id: signupId }, { allowPast: true });
    after(() => deliver(r.emailIds));
    await log(sql, actor, "Removed a booking");
    return { ok: true, message: "Removed." };
  });
}

export async function admitSignup(signupId: string, force: boolean): Promise<Result<{ status: string }>> {
  const actor = await requireAdmin();
  if (!id.safeParse(signupId).success) return fail("Unknown booking.");
  return guard(async () => {
    const r = await admit(signupId, force === true);
    after(() => deliver(r.emailIds));
    await log(sql, actor, r.status === "going" ? "Gave someone a spot" : "Restored someone to the waitlist");
    return { ok: true, status: r.status, message: r.status === "going" ? "They are in." : "Full, so they are on the waitlist." };
  });
}

export async function setAttended(signupId: string, attended: boolean): Promise<Result> {
  await requireAdmin();
  if (!id.safeParse(signupId).success) return fail("Unknown booking.");
  return guard(async () => {
    await sql`update signups set attended = ${attended === true} where id = ${signupId} and status = 'going'`;
    return { ok: true, message: "Saved." };
  });
}

const Broadcast = z.object({
  eventId: id,
  audience: z.enum(["going", "waitlist", "all"]),
  subject: text(150).min(1).regex(/^[^\r\n]*$/),
  body: text(5000).min(1),
});

export async function emailAttendees(input: unknown): Promise<Result> {
  const actor = await requireAdmin();
  const p = Broadcast.safeParse(input);
  if (!p.success) return invalid(p.error);
  const { eventId, audience, subject, body } = p.data;
  return guard(async () => {
    const ids = await sql.begin(async (tx) => {
      const e = await lockEvent(tx, eventId);
      const statuses = audience === "all" ? ["going", "waitlist"] : [audience];
      const list = await tx<{ name: string; email: string }[]>`select name, email from signups where event_id = ${eventId} and status in ${tx(statuses)}`;
      await log(tx, actor, `Emailed ${list.length} people about "${e.title}"`);
      return queueEmails(tx, list.map((s) => ({ to: s.email, kind: "broadcast", eventId, subject, body: `Hi ${s.name},\n\n${body}` })));
    });
    after(() => deliver(ids));
    if (!ids.length) return fail("No one to email yet.");
    return { ok: true, message: emailEnabled() ? `Sending to ${ids.length}.` : `Recorded ${ids.length} in the email log. No email provider is set up, so nothing was sent.` };
  });
}

/* ---------- Journal ---------- */

const PostInput = z.object({
  id: z.union([z.literal(""), id]),
  title: text(160).min(1), preview: text(300), bodyHtml: z.string().max(200_000),
  topic: text(60).min(1), author: text(80), date, cover: image,
  status: z.enum(["draft", "scheduled", "published", "archived"]),
  featured: z.boolean(),
});

export async function savePost(input: unknown): Promise<Result<{ id: string; slug: string; status: string; date: string; bodyHtml: string }>> {
  const actor = await requireAdmin();
  const p = PostInput.safeParse(input);
  if (!p.success) return p.error.issues[0]?.path[0] === "title" ? fail("Give the story a title first.") : invalid(p.error);
  const x = p.data;
  const bodyHtml = cleanStory(x.bodyHtml);
  let { status, date: publishOn } = x;
  if (status === "published" || status === "scheduled") {
    if (!bodyHtml.replace(/<(?!img)[^>]+>/g, "").trim()) return fail("Write something before publishing.");
    publishOn ||= today();
    status = publishOn > today() ? "scheduled" : "published";
  }
  return guard(async () => {
    const saved = await sql.begin(async (tx) => {
      const featured = x.featured && status !== "archived";
      if (featured) await tx`update posts set featured = false where featured`;
      const row = { title: x.title, preview: x.preview, body_html: bodyHtml, topic: x.topic, author: x.author, publish_on: publishOn || null, cover: x.cover, status, featured };
      const [r] = x.id
        ? await tx`update posts set ${tx(row)}, updated_at = now() where id = ${x.id} returning id, slug`
        : await tx`insert into posts ${tx({ ...row, slug: await freeSlug(tx, "posts", x.title) })} returning id, slug`;
      if (!r) throw new BookingError("That story no longer exists.");
      await log(tx, actor, `Saved story "${x.title}" (${status})`);
      return { id: r.id as string, slug: r.slug as string };
    });
    const message = { draft: "Draft saved.", scheduled: "Scheduled.", published: "Published.", archived: "Archived." }[status];
    return { ok: true, ...saved, status, date: publishOn, bodyHtml, message };
  });
}

export async function setPostArchived(postId: string, archived: boolean): Promise<Result> {
  const actor = await requireAdmin();
  if (!id.safeParse(postId).success) return fail("Unknown story.");
  return guard(async () => {
    const [r] = await sql`update posts set status = ${archived ? "archived" : "draft"}, featured = false, updated_at = now() where id = ${postId} returning title`;
    if (!r) return fail("That story no longer exists.");
    await log(sql, actor, `${archived ? "Archived" : "Restored"} story "${r.title}"`);
    return { ok: true, message: archived ? "Archived." : "Restored as a draft." };
  });
}

export async function deletePost(postId: string): Promise<Result> {
  const actor = await requireAdmin();
  if (!id.safeParse(postId).success) return fail("Unknown story.");
  return guard(async () => {
    const [r] = await sql`delete from posts where id = ${postId} and status = 'archived' returning title`;
    if (!r) return fail("Archive a story before deleting it.");
    await log(sql, actor, `Deleted story "${r.title}"`);
    return { ok: true, message: "Story deleted." };
  });
}

/* ---------- Photos and uploads ---------- */

const kinds: [string, (b: Buffer) => boolean][] = [
  ["image/jpeg", (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff],
  ["image/png", (b) => b.subarray(0, 4).toString("hex") === "89504e47"],
  ["image/webp", (b) => b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP"],
];

export async function uploadImage(form: FormData): Promise<Result<{ src: string }>> {
  await requireAdmin();
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) return fail("Choose a picture.");
  if (file.size > 5 * 1024 * 1024) return fail("That picture is too large.");
  const data = Buffer.from(await file.arrayBuffer());
  // Trust the file's contents, not the type the browser claims.
  const mime = kinds.find(([, is]) => is(data))?.[0];
  if (!mime) return fail("Use a JPG, PNG or WebP picture.");
  if (bucketEnabled()) {
    const name = `${crypto.randomUUID()}.${mime.split("/")[1].replace("jpeg", "jpg")}`;
    await putInBucket(name, mime, data);
    return { ok: true, src: `/api/media/${name}`, message: "Uploaded." };
  }
  const [r] = await sql`insert into media (filename, mime, data) values (${file.name.slice(0, 200)}, ${mime}, ${data}) returning id`;
  return { ok: true, src: `/api/media/${r.id}`, message: "Uploaded." };
}

export async function addMoment(src: string, caption: string): Promise<Result<{ id: string }>> {
  const actor = await requireAdmin();
  const p = z.object({ src: image.min(1), caption: text(60) }).safeParse({ src, caption });
  if (!p.success) return invalid(p.error);
  return guard(async () => {
    const [r] = await sql`insert into moments (src, caption, position)
      values (${p.data.src}, ${p.data.caption}, (select coalesce(min(position), 0) - 1 from moments)) returning id`;
    await log(sql, actor, "Added a photo");
    return { ok: true, id: r.id, message: "Photo added." };
  });
}

export async function updateMoment(momentId: string, patch: { caption?: string; show?: boolean }): Promise<Result> {
  await requireAdmin();
  const p = z.object({ id, caption: text(60).optional(), show: z.boolean().optional() }).safeParse({ id: momentId, ...patch });
  if (!p.success) return invalid(p.error);
  return guard(async () => {
    await sql`update moments set caption = coalesce(${p.data.caption ?? null}, caption), visible = coalesce(${p.data.show ?? null}, visible) where id = ${p.data.id}`;
    return { ok: true, message: "Saved." };
  });
}

export async function moveMoment(momentId: string, by: -1 | 1): Promise<Result> {
  await requireAdmin();
  if (!id.safeParse(momentId).success) return fail("Unknown photo.");
  return guard(async () => {
    await sql.begin(async (tx) => {
      const ids = (await tx`select id from moments order by position, created_at desc for update`).map((r) => r.id as string);
      const i = ids.indexOf(momentId);
      const j = i + (by === 1 ? 1 : -1);
      if (i < 0 || j < 0 || j >= ids.length) return;
      [ids[i], ids[j]] = [ids[j], ids[i]];
      for (const [position, m] of ids.entries()) await tx`update moments set position = ${position} where id = ${m}`;
    });
    return { ok: true, message: "Order saved." };
  });
}

export async function deleteMoment(momentId: string): Promise<Result> {
  const actor = await requireAdmin();
  if (!id.safeParse(momentId).success) return fail("Unknown photo.");
  return guard(async () => {
    await sql`delete from moments where id = ${momentId}`;
    await log(sql, actor, "Deleted a photo");
    return { ok: true, message: "Photo deleted." };
  });
}

/* ---------- Site content, people, messages ---------- */

const SiteInput = z.object({
  headline: text(120).min(1), subline: text(300), heroImage: image,
  founder: text(80), intro: text(300), story: text(5000), portrait: image,
  values: z.array(z.object({ title: text(80), text: text(400) })).max(8),
  email: z.union([z.literal(""), z.string().trim().max(200).pipe(z.email())]),
  phone: text(40), instagram: text(60), privacy: text(5000),
});

export async function saveSite(input: unknown): Promise<Result> {
  const actor = await requireAdmin();
  const p = SiteInput.safeParse(input);
  if (!p.success) return invalid(p.error);
  return guard(async () => {
    await sql`insert into site_settings (content) values (${sql.json(p.data)})
      on conflict (id) do update set content = excluded.content, updated_at = now()`;
    await log(sql, actor, "Updated site content");
    return { ok: true, message: "Changes are live." };
  });
}

export async function deletePerson(email: string): Promise<Result> {
  const actor = await requireAdmin();
  if (typeof email !== "string" || !email) return fail("Unknown person.");
  const e = email.toLowerCase();
  return guard(async () => {
    const ids = await sql.begin(async (tx) => {
      const gone = await tx`delete from signups where email = ${e} returning event_id`;
      await tx`delete from contact_messages where email = ${e}`;
      // Copies sent to the owner quote the sender's address in the body.
      await tx`delete from emails where to_email = ${e} or (kind = 'contact' and position(${`<${e}>`} in body) > 0)`;
      await log(tx, actor, "Deleted a person's details");
      const out: string[] = [];
      for (const eventId of new Set(gone.map((g) => g.event_id as string))) out.push(...(await promote(tx, eventId)));
      return out;
    });
    after(() => deliver(ids));
    return { ok: true, message: "Details deleted." };
  });
}

export async function setMessageStatus(messageId: string, status: "new" | "read" | "archived"): Promise<Result> {
  await requireAdmin();
  const p = z.object({ id, status: z.enum(["new", "read", "archived"]) }).safeParse({ id: messageId, status });
  if (!p.success) return invalid(p.error);
  return guard(async () => {
    await sql`update contact_messages set status = ${p.data.status} where id = ${p.data.id}`;
    return { ok: true, message: "Saved." };
  });
}

export async function deleteMessage(messageId: string): Promise<Result> {
  const actor = await requireAdmin();
  if (!id.safeParse(messageId).success) return fail("Unknown message.");
  return guard(async () => {
    await sql`delete from contact_messages where id = ${messageId}`;
    await log(sql, actor, "Deleted a message");
    return { ok: true, message: "Message deleted." };
  });
}

export async function retryEmail(emailId: string): Promise<Result> {
  await requireAdmin();
  if (!id.safeParse(emailId).success) return fail("Unknown email.");
  return guard(async () => {
    await deliver([emailId]);
    const [r] = await sql`select status from emails where id = ${emailId}`;
    return r?.status === "sent" ? { ok: true, message: "Sent." } : fail("Still not sent. Check the email settings.");
  });
}
