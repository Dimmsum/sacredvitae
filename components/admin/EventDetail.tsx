import Link from "next/link";
import type { Signup, SVEvent } from "@/lib/types";
import { Status } from "@/components/ui";
import { regNo, stamp, time } from "@/lib/format";

const heads = (list: Signup[]) => list.reduce((n, s) => n + (s.guest ? 2 : 1), 0);

/** The expanded row in the events list. Cancelled bookings are left to the full sign-ups page. */
export function EventDetail({ e, signups }: { e: SVEvent; signups?: Signup[] }) {
  if (!signups) return <p className="small">Loading sign-ups…</p>;
  const going = signups.filter((s) => s.status === "going");
  const waiting = signups.filter((s) => s.status === "waitlist");
  const guests = going.filter((s) => s.guest).length;
  const stats = [
    ["Coming", `${heads(going)} of ${e.capacity}`],
    ["Bookings", going.length],
    ["Guests", guests],
    ["Spots left", Math.max(0, e.capacity - heads(going))],
    ["Waiting", heads(waiting)],
    ["Cancelled", signups.length - going.length - waiting.length],
  ];
  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="row" style={{ gap: 32 }}>{stats.map(([k, v]) => <div key={k}><span className="lab">{k}</span><p className="h4">{v}</p></div>)}</div>
      <p className="small">{e.start && `${time(e.start)}${e.end ? ` to ${time(e.end)}` : ""} · `}{e.price}</p>
      {going.length + waiting.length ? (
        <table className="tbl">
          <thead><tr>{["Registration", "Name", "Guest", "Contact", "Status", "Signed up"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {[...going, ...waiting].map((s) => (
              <tr key={s.id}>
                <td style={{ whiteSpace: "nowrap" }}><strong>{regNo(s.ticket)}</strong></td>
                <td>{s.name}</td><td>{s.guest || "–"}</td>
                <td>{s.email}<br /><span className="hint">{s.phone}</span></td>
                <td><Status s={s.status} /></td><td>{stamp(s.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : <p className="small">No one has signed up yet.</p>}
      <div><Link className="btn-o sm" href={`/admin/events/${e.id}/signups`}>Manage sign-ups</Link></div>
    </div>
  );
}
