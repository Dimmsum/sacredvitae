"use server";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { sql } from "../server/db";
import { book, BookingError, cancelBooking } from "../server/bookings";
import { deliver, queueEmails } from "../server/email";
import { allow } from "../server/limit";
import { isUuid, publicEvent } from "../server/queries";
import { adminEmails } from "../server/auth";

const line = (max: number) => z.string().trim().min(1).max(max).regex(/^[^\r\n]*$/);

const Registration = z.object({
  slug: z.string().max(120),
  first: line(60), last: line(60),
  email: z.string().trim().max(200).pipe(z.email()),
  phone: line(40),
  guest: z.string().trim().max(120).default(""),
  consent: z.literal(true),
  website: z.string().max(0).default(""),
});

export type RegisterResult = { ok: true; status: "going" | "waitlist"; email: string; token: string; ticket: number; name: string; guest: string } | { ok: false; error: string };

export async function registerForEvent(input: unknown): Promise<RegisterResult> {
  const p = Registration.safeParse(input);
  if (!p.success) return { ok: false, error: "Please check your details and try again." };
  if (!(await allow("register", 10, 10))) return { ok: false, error: "Too many tries. Please wait a few minutes." };
  const e = await publicEvent(p.data.slug);
  if (!e) return { ok: false, error: "That event is not open for sign-ups." };
  try {
    const name = `${p.data.first} ${p.data.last}`;
    const r = await book(e.id, { name, email: p.data.email, phone: p.data.phone, guest: p.data.guest }, "web");
    after(() => deliver(r.emailIds));
    revalidatePath("/", "layout");
    return { ok: true, status: r.status, email: r.email, token: r.token, ticket: r.ticket, name, guest: p.data.guest };
  } catch (err) {
    if (err instanceof BookingError) return { ok: false, error: err.message };
    throw err;
  }
}

export async function cancelMyBooking(token: string): Promise<{ error?: string }> {
  if (typeof token !== "string" || !isUuid(token)) return { error: "We could not find that booking." };
  try {
    const r = await cancelBooking({ token });
    after(() => deliver(r.emailIds));
    revalidatePath("/", "layout");
    return {};
  } catch (err) {
    if (err instanceof BookingError) return { error: err.message };
    throw err;
  }
}

const Contact = z.object({
  name: line(120),
  email: z.string().trim().max(200).pipe(z.email()),
  message: z.string().trim().min(1).max(4000),
  website: z.string().max(0).default(""),
});

export async function sendMessage(input: unknown): Promise<{ ok: boolean; error?: string }> {
  const p = Contact.safeParse(input);
  if (!p.success) return { ok: false, error: "Please check your details and try again." };
  if (!(await allow("contact", 5, 10))) return { ok: false, error: "Too many tries. Please wait a few minutes." };
  const { name, message } = p.data;
  const email = p.data.email.toLowerCase();
  const ids = await sql.begin(async (tx) => {
    await tx`insert into contact_messages (name, email, message) values (${name}, ${email}, ${message})`;
    return queueEmails(tx, adminEmails().map((to) => ({ to, kind: "contact" as const, subject: `New message from ${name}`, body: `${name} <${email}> wrote:\n\n${message}` })));
  });
  after(() => deliver(ids));
  revalidatePath("/admin", "layout");
  return { ok: true };
}
