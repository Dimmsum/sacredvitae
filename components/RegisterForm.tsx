"use client";
import Link from "next/link";
import { useState } from "react";
import { registerForEvent, type RegisterResult } from "@/lib/actions/public";
import type { SVEvent } from "@/lib/types";
import { longDate, time } from "@/lib/format";
import { spotsLabel } from "./Cards";
import { Ticket } from "./Ticket";
import { Field, Honeypot, PageHead, Photo, Reveal, Status } from "./ui";

export function RegisterForm({ e }: { e: SVEvent }) {
  const [done, setDone] = useState<Extract<RegisterResult, { ok: true }> | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [guest, setGuest] = useState(false);

  const left = e.capacity - e.taken;
  // A guest needs a second spot, and a pair is never split.
  const canGuest = e.guests && e.capacity > 1 && (left !== 1 || e.waitlist);

  async function submit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    setBusy(true); setError("");
    try {
      const r = await registerForEvent({ slug: e.slug, first: v("first"), last: v("last"), email: v("email"), phone: v("phone"), guest: canGuest && guest ? v("guest") : "", consent: f.has("consent"), website: v("website") });
      if (!r.ok) return setError(r.error);
      setDone(r);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("We could not save your spot. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wrap section tight">
      {done
        ? <PageHead eyebrow={done.status === "going" ? "You are in" : "You are on the waitlist"} title={done.status === "going" ? "See you" : "We will keep"} accent={done.status === "going" ? "there." : "you posted."} />
        : <PageHead eyebrow="Save your spot" title="One minute," accent="then you are in." />}
      <div className="split">
        <div className="main">
          {done ? (
            <Reveal className="card">
              <p className="h4">{done.status === "going" ? `Your spot for ${e.title} is saved.` : `You are on the waitlist for ${e.title}.`}</p>
              <p className="body">{done.status === "going" ? "Can't make it? Use the link below to free your spot, and keep it somewhere handy." : "We will move you up as soon as a spot opens."}</p>
              <Ticket t={{ ...done, title: e.title, date: e.date, start: e.start, venue: e.venue }} />
              <div className="row"><Link className="btn" href={`/ticket/${done.token}`}>{done.status === "going" ? "Open my ticket" : "View my booking"}</Link><Link className="btn-o" href="/events">See more events</Link><Link className="btn-o" href={`/cancel/${done.token}`}>Cancel my spot</Link></div>
            </Reveal>
          ) : (
            <form className="card" onSubmit={submit}>
              <h2 className="h3">Your details</h2>
              <div className="g2">
                <Field label="First name"><input className="fi" name="first" required maxLength={60} autoComplete="given-name" /></Field>
                <Field label="Last name"><input className="fi" name="last" required maxLength={60} autoComplete="family-name" /></Field>
                <Field label="Email" hint="For your confirmation."><input className="fi" name="email" type="email" required maxLength={200} autoComplete="email" /></Field>
                <Field label="Phone or WhatsApp" hint="Only for changes to this event."><input className="fi" name="phone" type="tel" required maxLength={40} autoComplete="tel" /></Field>
              </div>
              {canGuest && <Field label="Bringing a guest?" hint={guest && left === 1 ? "Only 1 spot is left, so the two of you would join the waitlist together." : undefined}><select className="fi" value={guest ? "one" : "none"} onChange={(x) => setGuest(x.target.value === "one")}><option value="none">Just me</option><option value="one">Me and 1 guest</option></select></Field>}
              {canGuest && guest && <Field label="Guest name"><input className="fi" name="guest" required maxLength={120} /></Field>}
              <label className="check"><input type="checkbox" name="consent" required /><span>I agree to Sacred Vitae keeping these details to run this event. <Link href="/privacy">Privacy notice</Link></span></label>
              <Honeypot />
              {e.guests && !canGuest && left === 1 && <p className="hint">Only 1 spot is left, so there is no room for a guest.</p>}
              {error && <p className="err" role="alert">{error}</p>}
              <button type="submit" className="btn" style={{ alignSelf: "flex-start" }} disabled={busy}>{busy ? "Saving your spot…" : "Confirm my spot"}</button>
            </form>
          )}
        </div>
        <Reveal className="side card flush" i={1}>
          <Photo src={e.cover} ratio="4 / 3" />
          <div className="stack" style={{ padding: 24, gap: 8 }}>
          <p className="h4">{e.title}</p>
          <p className="small">{longDate(e.date)} · {time(e.start)}<br />{e.venue}<br />{e.price}</p>
          <p><Status s={spotsLabel(e).text} /></p>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
