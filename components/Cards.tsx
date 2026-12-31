import Link from "next/link";
import type { Post, SVEvent, Data } from "@/lib/types";
import { dayNum, month, noOrphan, readTime, shortDate, time } from "@/lib/format";
import { taken } from "@/lib/store";
import { Photo, Reveal, Status } from "./ui";

export function PostCard({ p, i }: { p: Post; i: number }) {
  return (
    <Reveal i={i}>
      <Link className="jcard" href={`/journal/${p.id}`}>
        <span className="zoom"><Photo src={p.cover} ratio="4 / 3" /></span>
        <span className="stack" style={{ padding: "22px 24px", gap: 10 }}>
          <span className="tag">{p.topic}</span>
          <span className="h4" style={{ fontSize: 28 }}>{noOrphan(p.title)}</span>
          <span className="small">{noOrphan(p.preview)}</span>
          <span className="meta">{shortDate(p.date)} · {readTime(p.body)}</span>
        </span>
      </Link>
    </Reveal>
  );
}

export function spotsLabel(data: Data, e: SVEvent) {
  if (!e.open) return { text: "Sign-ups closed", s: "off" };
  const left = e.capacity - taken(data, e.id);
  if (left <= 0) return { text: e.waitlist ? "Full, join waitlist" : "Full", s: "off" };
  return { text: `${left} ${left === 1 ? "spot" : "spots"} left`, s: left <= 8 ? "wait" : "ok" };
}

export function EventRow({ e, data, i }: { e: SVEvent; data: Data; i: number }) {
  const l = spotsLabel(data, e);
  return (
    <Reveal i={i}>
      <Link className="erow" href={`/events/${e.id}`}>
        <span className="date-tile"><span className="tag">{month(e.date)}</span><b>{dayNum(e.date)}</b></span>
        <span className="stack" style={{ gap: 6 }}><span className="h4">{noOrphan(e.title)}</span><span className="meta">{time(e.start)} · {e.venue}</span></span>
        <span className={`go st ${l.s}`}>{l.text}</span>
      </Link>
    </Reveal>
  );
}

export function Featured({ e, data, eyebrow }: { e: SVEvent; data: Data; eyebrow: string }) {
  const l = spotsLabel(data, e);
  return (
    <Reveal className="featured">
      <Link href={`/events/${e.id}`} className="media zoom" aria-label={e.title}><Photo src={e.cover} /></Link>
      <div className="text">
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="h2">{noOrphan(e.title)}</h2>
        <p className="lede">{noOrphan(e.blurb)}</p>
        <p className="small"><strong>{shortDate(e.date)} · {time(e.start)}</strong><br />{e.venue} · {e.price}</p>
        <Status s={l.text} />
        <Link className="btn" href={`/events/${e.id}`}>Save my spot</Link>
      </div>
    </Reveal>
  );
}
