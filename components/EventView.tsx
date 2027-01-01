import Link from "next/link";
import type { SVEvent } from "@/lib/types";
import { longDate, noOrphan, time, today } from "@/lib/format";
import { PageHead, Photo, Reveal } from "./ui";

export function EventView({ e, preview }: { e: SVEvent; preview?: boolean }) {
  const n = e.taken;
  const past = !!e.date && e.date < today();
  const full = n >= e.capacity;
  const closed = past || e.status === "cancelled" || !e.open || (full && !e.waitlist);
  return (
    <div className="wrap section tight">
      <Link className="tlink" href={preview ? `/admin/events/${e.id}` : "/events"}>← {preview ? "Back to editing" : "Back to all events"}</Link>
      {preview && <p className="st wait" style={{ alignSelf: "flex-start" }}>Preview: only you can see this</p>}
      <PageHead eyebrow={e.kind} title={e.title} lede={e.blurb} />
      <Reveal><Photo src={e.cover} alt={e.title} ratio="21 / 9" className="cover" /></Reveal>
      <div className="split">
        <Reveal className="main stack">
          <h2 className="h3">About this gathering</h2>
          <p className="body" style={{ fontSize: 18, whiteSpace: "pre-line" }}>{noOrphan(e.about)}</p>
          <h2 className="h3">What to bring</h2>
          <ul className="body">{e.bring.split("\n").filter(Boolean).map((b, i) => <li key={i}>{noOrphan(b)}</li>)}</ul>
          <h2 className="h3">Good to know</h2>
          <p className="body">If it rains, we will email you with the plan before you set&nbsp;off.</p>
        </Reveal>
        <Reveal className="side card" i={1}>
          <h2 className="h3">The details</h2>
          <dl className="facts">
            <div><dt>Date</dt><dd>{longDate(e.date)}</dd></div>
            <div><dt>Time</dt><dd>{time(e.start)}{e.end && ` to ${time(e.end)}`}</dd></div>
            <div><dt>Where</dt><dd>{e.venue}</dd></div>
            <div><dt>Entry</dt><dd>{e.price}</dd></div>
          </dl>
          <div className="f"><span className="lab">{n} of {e.capacity} spots taken</span><div className="bar"><i style={{ width: `${Math.min(100, (n / e.capacity) * 100)}%` }} /></div></div>
          {closed
            ? <p className="st off">{e.status === "cancelled" ? "This event was cancelled" : past ? "This gathering has passed" : full ? "This event is full" : "Sign-ups are closed"}</p>
            : preview ? <span className="btn" aria-disabled="true">{full ? "Join the waitlist" : "Save my spot"}</span>
            : <Link className="btn" href={`/events/${e.slug}/register`}>{full ? "Join the waitlist" : "Save my spot"}</Link>}
          <p className="hint">No payment online. Any fee is paid to the host.</p>
        </Reveal>
      </div>
    </div>
  );
}
