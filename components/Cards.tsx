import Link from "next/link";
import type { Post, SVEvent } from "@/lib/types";
import { dayNum, month, noOrphan, readTime, shortDate, time } from "@/lib/format";
import { Photo, Reveal, Status } from "./ui";

export function PostCard({ p, i }: { p: Post; i: number }) {
  return (
    <Reveal i={i}>
      <Link className="jcard" href={`/journal/${p.slug}`}>
        <span className="zoom"><Photo src={p.cover} ratio="4 / 3" /></span>
        <span className="stack" style={{ padding: "22px 24px", gap: 10 }}>
          <span className="tag">{p.topic}</span>
          <span className="h4" style={{ fontSize: 28 }}>{noOrphan(p.title)}</span>
          <span className="small">{noOrphan(p.preview)}</span>
          <span className="meta">{shortDate(p.date)} · {readTime(p.bodyHtml)}</span>
        </span>
      </Link>
    </Reveal>
  );
}

export function spotsLabel(e: SVEvent) {
  if (!e.open) return { text: "Sign-ups closed", s: "off" };
  const left = e.capacity - e.taken;
  if (left <= 0) return { text: e.waitlist ? "Full, join waitlist" : "Full", s: "off" };
  return { text: `${left} ${left === 1 ? "spot" : "spots"} left`, s: left <= 8 ? "wait" : "ok" };
}

export function EventRow({ e, i }: { e: SVEvent; i: number }) {
  const l = spotsLabel(e);
  return (
    <Reveal i={i}>
      <Link className="erow" href={`/events/${e.slug}`}>
        <span className="date-tile"><span className="tag">{month(e.date)}</span><b>{dayNum(e.date)}</b></span>
        <span className="stack" style={{ gap: 6 }}><span className="h4">{noOrphan(e.title)}</span><span className="meta">{time(e.start)} · {e.venue}</span></span>
        <span className={`go st ${l.s}`}>{l.text}</span>
      </Link>
    </Reveal>
  );
}

export function Featured({ e, eyebrow }: { e: SVEvent; eyebrow: string }) {
  const l = spotsLabel(e);
  return (
    <Reveal className="featured">
      <Link href={`/events/${e.slug}`} className="media zoom" aria-label={e.title}><Photo src={e.cover} /></Link>
      <div className="text">
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="h2">{noOrphan(e.title)}</h2>
        <p className="lede">{noOrphan(e.blurb)}</p>
        <p className="small"><strong>{shortDate(e.date)} · {time(e.start)}</strong><br />{e.venue} · {e.price}</p>
        <Status s={l.text} />
        <Link className="btn" href={`/events/${e.slug}`}>Save my spot</Link>
      </div>
    </Reveal>
  );
}
