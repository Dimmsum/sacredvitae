import Link from "next/link";
import { Studio, Table } from "@/components/AdminChrome";
import { IconAction, Reveal } from "@/components/ui";
import { requireAdmin } from "@/lib/server/auth";
import { overview } from "@/lib/server/queries";
import { founder } from "@/lib/content";
import { shortDate, stamp, TIME_ZONE } from "@/lib/format";

export default async function Overview() {
  await requireAdmin();
  const o = await overview();
  const stats = [
    [o.events.length, "Upcoming events", "/admin/events"],
    [o.events.reduce((n, e) => n + e.taken, 0), "Spots booked", "/admin/events"],
    [o.waitlisted, "On waitlists", "/admin/events"],
    [o.drafts, "Story drafts", "/admin/journal"],
    [o.unread, "Unread messages", "/admin/messages"],
  ] as const;
  const h = Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: TIME_ZONE }).format(new Date()));
  return (
    <Studio title={`Good ${h < 12 ? "morning" : h < 17 ? "afternoon" : "evening"},`} accent={`${founder}.`} sub="Here is what is happening."
      actions={<><Link className="btn sm" href="/admin/events/new">New event</Link><Link className="btn-o sm" href="/admin/journal/new">New story</Link></>}>
      {o.failed > 0 && <p className="st wait" style={{ alignSelf: "flex-start" }}><Link href="/admin/messages?tab=emails">{o.failed} email(s) failed to send. Review them.</Link></p>}
      <div className="stats">{stats.map(([n, l, href], i) => <Reveal key={l} i={i}><Link href={href} className="card stat" style={{ gap: 6, textDecoration: "none" }}><b>{n}</b><span className="small">{l}</span></Link></Reveal>)}</div>
      <div className="split">
        <div className="main">
          <h2 className="h3">Coming up</h2>
          <Table head={["Event", "Date", "Spots", ""]} empty="No upcoming events yet." rows={o.events.map((e) => ({ key: e.id, cells: [<Link key="t" className="tlink" href={`/admin/events?open=${e.id}`}><strong>{e.title}</strong></Link>, shortDate(e.date), <div key="s">{e.taken} of {e.capacity}<div className="bar" style={{ width: 120 }}><i style={{ width: `${Math.min(100, (e.taken / e.capacity) * 100)}%` }} /></div></div>, <IconAction key="l" icon="people" label={`See who is coming to ${e.title}`} href={`/admin/events?open=${e.id}`} />] }))} />
        </div>
        <div className="side stack">
          <Reveal className="card">
            <h2 className="h3">Latest sign-ups</h2>
            {o.latest.length === 0 && <p className="small">None yet.</p>}
            {o.latest.map((s) => <Link key={s.id} className="small latest" href={`/admin/events?open=${s.eventId}`}><strong>{s.name}</strong><br />{s.title}{s.status === "waitlist" && " · waitlist"}</Link>)}
          </Reveal>
          <Reveal className="card">
            <h2 className="h3">Recent activity</h2>
            {o.activity.length === 0 && <p className="small">Changes made in the studio show up here.</p>}
            {o.activity.map((a) => <p key={a.id} className="small">{a.summary}<br /><span className="hint">{a.actor} · {stamp(a.createdAt)}</span></p>)}
          </Reveal>
        </div>
      </div>
    </Studio>
  );
}
