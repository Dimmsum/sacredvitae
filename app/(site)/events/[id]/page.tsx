"use client";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { taken, useStore } from "@/lib/store";
import { Missing, PageHead, Photo, Reveal } from "@/components/ui";
import { longDate, noOrphan, time, today } from "@/lib/format";

function Detail() {
  const { id } = useParams<{ id: string }>();
  const preview = useSearchParams().has("preview");
  const { data } = useStore();
  const e = data.events.find((x) => x.id === id);
  if (!e || (e.status === "draft" && !preview)) return <Missing what="event" href="/events" />;
  const n = taken(data, e.id);
  const past = e.date < today();
  const full = n >= e.capacity;
  const closed = past || e.status === "cancelled" || !e.open || (full && !e.waitlist);
  return (
    <div className="wrap section tight">
      <Link className="tlink" href="/events">← All events</Link>
      {preview && e.status === "draft" && <p className="st wait" style={{ alignSelf: "flex-start" }}>Preview: only you can see this</p>}
      <PageHead eyebrow={e.kind} title={e.title} lede={e.blurb} />
      <Reveal><Photo src={e.cover} alt={e.title} ratio="21 / 9" className="cover" /></Reveal>
      <div className="split">
        <Reveal className="main stack" >
          <h2 className="h3">About this gathering</h2>
          <p className="body" style={{ fontSize: 18 }}>{noOrphan(e.about)}</p>
          <h2 className="h3">What to bring</h2>
          <ul className="body">{e.bring.split("\n").filter(Boolean).map((b, i) => <li key={i}>{noOrphan(b)}</li>)}</ul>
          <h2 className="h3">Good to know</h2>
          <p className="body">If it rains, we will email you with the plan before you set&nbsp;off.</p>
        </Reveal>
        <Reveal className="side card" i={1}>
          <h2 className="h3">The details</h2>
          <dl className="facts">
            <div><dt>Date</dt><dd>{longDate(e.date)}</dd></div>
            <div><dt>Time</dt><dd>{time(e.start)} to {time(e.end)}</dd></div>
            <div><dt>Where</dt><dd>{e.venue}</dd></div>
            <div><dt>Entry</dt><dd>{e.price}</dd></div>
          </dl>
          <div className="f"><span className="lab">{n} of {e.capacity} spots taken</span><div className="bar"><i style={{ width: `${Math.min(100, (n / e.capacity) * 100)}%` }} /></div></div>
          {closed
            ? <p className="st off">{e.status === "cancelled" ? "This event was cancelled" : past ? "This gathering has passed" : full ? "This event is full" : "Sign-ups are closed"}</p>
            : <Link className="btn" href={`/events/${e.id}/register`}>{full ? "Join the waitlist" : "Save my spot"}</Link>}
          <p className="hint">No payment online. Any fee is paid to the host.</p>
        </Reveal>
      </div>
    </div>
  );
}
export default function Page() { return <Suspense><Detail /></Suspense>; }
