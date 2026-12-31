"use client";
import Link from "next/link";
import { taken, useStore } from "@/lib/store";
import { Studio, Table } from "@/components/AdminChrome";
import { Reveal } from "@/components/ui";
import { shortDate, today } from "@/lib/format";

export default function Overview() {
  const { data } = useStore();
  const up = data.events.filter((e) => e.status === "published" && e.date >= today()).sort((a, b) => a.date.localeCompare(b.date));
  const stats = [
    [up.length, "Upcoming events"],
    [up.reduce((n, e) => n + taken(data, e.id), 0), "Spots booked"],
    [data.signups.filter((s) => s.status === "waitlist" && up.some((e) => e.id === s.eventId)).length, "On waitlists"],
    [data.posts.filter((p) => p.status === "draft").length, "Story drafts"],
  ] as const;
  const h = new Date().getHours();
  return (
    <Studio title={`Good ${h < 12 ? "morning" : h < 17 ? "afternoon" : "evening"},`} accent={`${data.site.founder}.`} sub="Here is what is happening. All figures are demo data."
      actions={<><Link className="btn sm" href="/admin/events/new">New event</Link><Link className="btn-o sm" href="/admin/journal/new">New story</Link></>}>
      <div className="stats">{stats.map(([n, l], i) => <Reveal key={l} i={i}><div className="card stat" style={{ gap: 6 }}><b>{n}</b><span className="small">{l}</span></div></Reveal>)}</div>
      <div className="split">
        <div className="main">
          <h2 className="h3">Coming up</h2>
          <Table head={["Event", "Date", "Spots", ""]} rows={up.map((e) => ({ key: e.id, cells: [e.title, shortDate(e.date), <div key="s">{taken(data, e.id)} of {e.capacity}<div className="bar" style={{ width: 120 }}><i style={{ width: `${Math.min(100, (taken(data, e.id) / e.capacity) * 100)}%` }} /></div></div>, <Link key="l" className="tlink" href={`/admin/events/${e.id}/signups`}>Sign-ups</Link>] }))} />
        </div>
        <Reveal className="side card">
          <h2 className="h3">Latest sign-ups</h2>
          {data.signups.filter((s) => s.status !== "cancelled").slice(-4).reverse().map((s) => (
            <p key={s.id} className="small"><strong>{s.name}</strong><br />{data.events.find((e) => e.id === s.eventId)?.title}{s.status === "waitlist" && " · waitlist"}</p>
          ))}
        </Reveal>
      </div>
    </Studio>
  );
}
