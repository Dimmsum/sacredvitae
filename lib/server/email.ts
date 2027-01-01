import nodemailer from "nodemailer";
import { sql, type Db } from "./db";
import { longDate, regNo, time } from "../format";

export type Draft = { to: string; subject: string; body: string; kind: string; eventId?: string | null };
type EventInfo = { id: string; title: string; date: string; start: string; venue: string };

const siteUrl = () => (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
const when = (e: EventInfo) => `${longDate(e.date)}${e.start ? ` at ${time(e.start)}` : ""}${e.venue ? `, ${e.venue}` : ""}`;

export function bookingEmail(kind: "confirmation" | "waitlist" | "promoted" | "cancelled_booking", e: EventInfo, p: { name: string; email: string; token: string; ticket: number; guest: string }): Draft {
  const link = `${siteUrl()}/cancel/${p.token}`;
  const going = kind === "confirmation" || kind === "promoted";
  const details = `Registration number: ${regNo(p.ticket)}${p.guest ? `\nFor you and your guest, ${p.guest}` : ""}${going ? `\nYour ticket: ${siteUrl()}/ticket/${p.token}` : ""}`;
  const [subject, line] = {
    confirmation: [`Your spot for ${e.title} is saved`, `Your spot is saved. Can't make it? Free it up here: ${link}`],
    waitlist: [`You are on the waitlist for ${e.title}`, `We will email you if a spot opens. To leave the waitlist: ${link}`],
    promoted: [`A spot opened up for ${e.title}`, `You are off the waitlist and in. Can't make it? Free your spot here: ${link}`],
    cancelled_booking: [`Your spot for ${e.title} is released`, "Your booking has been cancelled. We hope to see you another time."],
  }[kind];
  return { to: p.email, subject, body: `Hi ${p.name},\n\n${e.title}\n${when(e)}\n\n${details}\n\n${line}\n\nSacred Vitae`, kind, eventId: e.id };
}

/** Records emails. Pass the transaction so an email only exists if the change it describes was saved. */
export async function queueEmails(db: Db, drafts: Draft[]) {
  const ids: string[] = [];
  for (const d of drafts) {
    const [row] = await db`insert into emails (to_email, subject, body, kind, event_id)
      values (${d.to}, ${d.subject}, ${d.body}, ${d.kind}, ${d.eventId ?? null}) returning id`;
    ids.push(row.id);
  }
  return ids;
}

type Message = { id: string; to_email: string; subject: string; body: string };

/** Gmail if it is set up, otherwise Resend, otherwise null and nothing is sent. */
function mailer(): ((m: Message) => Promise<void>) | null {
  const user = process.env.GMAIL_USER;
  // Google shows app passwords in groups of four with spaces.
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
  if (user && pass) {
    const smtp = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass }, connectionTimeout: 10_000, socketTimeout: 10_000 });
    return async (m) => { await smtp.sendMail({ from: { name: "Sacred Vitae", address: user }, to: m.to_email, subject: m.subject, text: m.body }); };
  }
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) return null;
  return async (m) => {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": m.id },
      body: JSON.stringify({ from, to: [m.to_email], subject: m.subject, text: m.body }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
  };
}

export const emailEnabled = () => mailer() !== null;

/** Sends queued emails. Without a provider they are marked "logged" and nothing leaves the app. */
export async function deliver(ids: string[]) {
  if (!ids.length) return;
  const send = mailer();
  if (!send) {
    await sql`update emails set status = 'logged' where id in ${sql(ids)} and status = 'queued'`;
    return;
  }
  const rows = await sql<Message[]>`
    select id, to_email, subject, body from emails where id in ${sql(ids)} and status in ('queued','failed')`;
  for (const m of rows) {
    try {
      await send(m);
      await sql`update emails set status = 'sent', sent_at = now(), error = null where id = ${m.id}`;
    } catch (err) {
      await sql`update emails set status = 'failed', error = ${String(err).slice(0, 500)} where id = ${m.id}`;
    }
    // Both providers throttle bursts.
    await new Promise((r) => setTimeout(r, 550));
  }
}
