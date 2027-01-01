// Capacity rules. Every change locks the event row first, so two people can't take the last seat.
import { sql, type Tx } from "./db";
import { bookingEmail, queueEmails, type Draft } from "./email";
import { today } from "../format";

type LockedEvent = {
  id: string; title: string; date: string; start: string; venue: string; capacity: number;
  status: string; open: boolean; guests: boolean; waitlist: boolean;
};
export class BookingError extends Error {}

export async function lockEvent(tx: Tx, eventId: string) {
  const [e] = await tx<LockedEvent[]>`
    select id, title, coalesce(event_date::text,'') as date, coalesce(to_char(start_time,'HH24:MI'),'') as start,
      venue, capacity, status, is_open as open, allow_guests as guests, waitlist
    from events where id = ${eventId} for update`;
  if (!e) throw new BookingError("That event no longer exists.");
  return e;
}

export async function seatsTaken(tx: Tx, eventId: string) {
  const [r] = await tx<{ n: number }[]>`
    select coalesce(sum(case when guest_name = '' then 1 else 2 end), 0)::int as n
    from signups where event_id = ${eventId} and status = 'going'`;
  return r.n;
}

/** Moves waitlisted people up, oldest first, while there is room. Returns the queued email ids. */
export async function promote(tx: Tx, eventId: string) {
  const e = await lockEvent(tx, eventId);
  if (e.status !== "published" || e.date < today()) return [];
  let used = await seatsTaken(tx, eventId);
  const waiting = await tx<{ id: string; name: string; email: string; guest_name: string; cancel_token: string; ticket: number }[]>`
    select id, name, email, guest_name, cancel_token, ticket_no::int as ticket from signups
    where event_id = ${eventId} and status = 'waitlist' order by created_at, id`;
  const drafts: Draft[] = [];
  for (const s of waiting) {
    const need = s.guest_name ? 2 : 1;
    if (used + need > e.capacity) continue;
    used += need;
    await tx`update signups set status = 'going' where id = ${s.id}`;
    drafts.push(bookingEmail("promoted", e, { name: s.name, email: s.email, token: s.cancel_token, ticket: s.ticket, guest: s.guest_name }));
  }
  return queueEmails(tx, drafts);
}

export type NewBooking = { name: string; email: string; phone: string; guest: string };

/** `source: "admin"` may add people after sign-ups close, but never past capacity. */
export async function book(eventId: string, p: NewBooking, source: "web" | "admin") {
  return sql.begin(async (tx) => {
    const e = await lockEvent(tx, eventId);
    if (source === "web" && (e.status !== "published" || !e.open || e.date < today()))
      throw new BookingError("Sign-ups for this event are closed.");
    if (e.status === "cancelled") throw new BookingError("This event was cancelled.");
    if (e.status === "archived") throw new BookingError("This event is archived.");
    if (source === "web" && p.guest && !e.guests) throw new BookingError("This event does not allow guests.");
    const email = p.email.trim().toLowerCase();
    const [dupe] = await tx`select 1 from signups where event_id = ${eventId} and email = ${email} and status <> 'cancelled'`;
    if (dupe) throw new BookingError("That email already has a spot for this event.");
    const guest = p.guest.trim();
    // A pair can never fit a one-spot event, so they would wait forever.
    if (guest && e.capacity < 2) throw new BookingError("This event only has room for one person per booking.");
    const taken = await seatsTaken(tx, eventId);
    const fits = taken + (guest ? 2 : 1) <= e.capacity;
    if (!fits && !e.waitlist) throw new BookingError(guest && taken < e.capacity ? "There is only one spot left, so there is no room for a guest." : "Sorry, this event is full.");
    const status = fits ? ("going" as const) : ("waitlist" as const);
    const [row] = await tx<{ id: string; cancel_token: string; ticket: number }[]>`
      insert into signups (event_id, name, email, phone, guest_name, status, source)
      values (${eventId}, ${p.name.trim()}, ${email}, ${p.phone.trim()}, ${guest}, ${status}, ${source})
      returning id, cancel_token, ticket_no::int as ticket`;
    const emailIds = await queueEmails(tx, [bookingEmail(fits ? "confirmation" : "waitlist", e, { name: p.name.trim(), email, token: row.cancel_token, ticket: row.ticket, guest })]);
    return { status, email, token: row.cancel_token, ticket: row.ticket, emailIds };
  });
}

/** Cancels one booking and fills the space from the waitlist. */
export async function cancelBooking(where: { id: string } | { token: string }, opts: { allowPast?: boolean } = {}) {
  return sql.begin(async (tx) => {
    const [found] = "id" in where
      ? await tx`select id, event_id from signups where id = ${where.id}`
      : await tx`select id, event_id from signups where cancel_token = ${where.token}`;
    if (!found) throw new BookingError("We could not find that booking.");
    const e = await lockEvent(tx, found.event_id);
    if (!opts.allowPast && e.date && e.date < today()) throw new BookingError("This gathering has already passed.");
    const [s] = await tx<{ name: string; email: string; cancel_token: string; ticket: number; guest_name: string }[]>`
      update signups set status = 'cancelled', cancelled_at = now(), attended = false
      where id = ${found.id} and status <> 'cancelled' returning name, email, cancel_token, ticket_no::int as ticket, guest_name`;
    if (!s) return { emailIds: [] as string[] };
    const released = await queueEmails(tx, [bookingEmail("cancelled_booking", e, { name: s.name, email: s.email, token: s.cancel_token, ticket: s.ticket, guest: s.guest_name })]);
    return { emailIds: [...released, ...(await promote(tx, found.event_id))] };
  });
}

/** Owner override: puts a waitlisted or cancelled person back in. `force` allows going over capacity. */
export async function admit(signupId: string, force: boolean) {
  return sql.begin(async (tx) => {
    const [found] = await tx`select event_id from signups where id = ${signupId}`;
    if (!found) throw new BookingError("We could not find that booking.");
    const e = await lockEvent(tx, found.event_id);
    const [s] = await tx<{ name: string; email: string; guest_name: string; status: string; cancel_token: string; ticket: number }[]>`
      select name, email, guest_name, status, cancel_token, ticket_no::int as ticket from signups where id = ${signupId}`;
    if (s.status === "going") return { status: "going" as const, emailIds: [] as string[] };
    if (e.status === "cancelled") throw new BookingError("This event was cancelled.");
    if (e.status === "archived") throw new BookingError("This event is archived.");
    const [dupe] = await tx`select 1 from signups where event_id = ${e.id} and email = ${s.email} and status <> 'cancelled' and id <> ${signupId}`;
    if (dupe) throw new BookingError("That email already has another booking for this event.");
    const fits = (await seatsTaken(tx, e.id)) + (s.guest_name ? 2 : 1) <= e.capacity;
    const status = fits || force ? ("going" as const) : ("waitlist" as const);
    await tx`update signups set status = ${status}, cancelled_at = null where id = ${signupId}`;
    const emailIds = status === s.status ? [] : await queueEmails(tx, [bookingEmail(status === "going" ? "promoted" : "waitlist", e, { name: s.name, email: s.email, token: s.cancel_token, ticket: s.ticket, guest: s.guest_name })]);
    return { status, emailIds };
  });
}
