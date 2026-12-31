"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useStore } from "@/lib/store";
import type { Signup } from "@/lib/types";
import { spotsLabel } from "@/components/Cards";
import { Field, Missing, PageHead, Photo, Reveal, Status } from "@/components/ui";
import { longDate, time, today } from "@/lib/format";

export default function Register() {
  const { id } = useParams<{ id: string }>();
  const { data, register } = useStore();
  const [done, setDone] = useState<Signup | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [guest, setGuest] = useState(false);
  const e = data.events.find((x) => x.id === id);
  if (!e || e.status !== "published" || !e.open || e.date < today()) return <Missing what="sign-up form" href="/events" />;

  function submit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    setBusy(true); setError("");
    // Stands in for the request to the server.
    setTimeout(() => {
      const r = register(e!, { name: `${v("first")} ${v("last")}`, email: v("email"), phone: v("phone"), guest: guest ? v("guest") : "" });
      setBusy(false);
      if (typeof r === "string") setError(r); else { setDone(r); window.scrollTo({ top: 0, behavior: "smooth" }); }
    }, 700);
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
              <p className="tag">Demo email · to {done.email}</p>
              <p className="h4">{done.status === "going" ? `Your spot for ${e.title} is saved.` : `You are on the waitlist for ${e.title}.`}</p>
              <p className="body">{done.status === "going" ? "Can't make it? Use the link below to free your spot." : "We will move you up as soon as a spot opens."}</p>
              <div className="row"><Link className="btn" href="/events">See more events</Link><Link className="btn-o" href={`/cancel/${done.id}`}>Cancel my spot</Link></div>
            </Reveal>
          ) : (
            <form className="card" onSubmit={submit}>
              <h2 className="h3">Your details</h2>
              <div className="g2">
                <Field label="First name"><input className="fi" name="first" required autoComplete="given-name" /></Field>
                <Field label="Last name"><input className="fi" name="last" required autoComplete="family-name" /></Field>
                <Field label="Email" hint="We send your confirmation here."><input className="fi" name="email" type="email" required autoComplete="email" /></Field>
                <Field label="Phone or WhatsApp" hint="Only for changes to this event."><input className="fi" name="phone" type="tel" required autoComplete="tel" /></Field>
              </div>
              {e.guests && <label className="check"><input type="checkbox" checked={guest} onChange={(x) => setGuest(x.target.checked)} /><span>I am bringing a guest</span></label>}
              {e.guests && guest && <Field label="Guest name"><input className="fi" name="guest" required /></Field>}
              <label className="check"><input type="checkbox" required /><span>I agree to Sacred Vitae keeping these details to run this event. <Link href="/privacy">Privacy notice</Link></span></label>
              {error && <p className="err" role="alert">{error}</p>}
              <button type="submit" className="btn" style={{ alignSelf: "flex-start" }} disabled={busy}>{busy ? "Saving your spot…" : "Confirm my spot"}</button>
            </form>
          )}
        </div>
        <Reveal className="side card" i={1}>
          <Photo src={e.cover} ratio="4 / 3" />
          <p className="h4">{e.title}</p>
          <p className="small">{longDate(e.date)} · {time(e.start)}<br />{e.venue}<br />{e.price}</p>
          <Status s={spotsLabel(data, e).text} />
        </Reveal>
      </div>
    </div>
  );
}
