import Link from "next/link";
import type { Signup, SVEvent } from "@/lib/types";
import { Icon } from "@/components/Icon";
import { Status } from "@/components/ui";
import { regNo, stamp, time } from "@/lib/format";

const heads = (list: Signup[]) => list.reduce((n, s) => n + (s.guest ? 2 : 1), 0);

/** The expanded row in the events list. Cancelled bookings are only counted here. */
export function EventDetail({ e, signups }: { e: SVEvent; signups?: Signup[] }) {
  if (!signups) return <p className="small">Loading sign-ups…</p>;
  const going = signups.filter((s) => s.status === "going");
  const waiting = signups.filter((s) => s.status === "waitlist");
  const cancelled = signups.length - going.length - waiting.length;
  const guests = going.filter((s) => s.guest).length;
  const coming = heads(going);
  const open = Math.max(0, e.capacity - coming);
  // The owner can go over capacity, and the bar should still fit.
  const width = (n: number) => `${(n / Math.max(e.capacity, coming)) * 100}%`;
  return (
    <div className="edetail">
      <div>
        <div className="edetail-top">
          <p className="edetail-count"><b>{coming}</b><span className="small">of {e.capacity} spots filled</span></p>
          <p className="hint">{[e.start && `${time(e.start)}${e.end ? ` to ${time(e.end)}` : ""}`, e.price].filter(Boolean).join(" · ")}</p>
        </div>
        <div className="meter" aria-hidden="true" style={{ marginTop: 12 }}><i style={{ width: width(going.length) }} /><i className="guest" style={{ width: width(guests) }} /></div>
        <ul className="legend">
          <li style={{ "--dot": "#5E3F86" } as React.CSSProperties}>{going.length} booked</li>
          <li style={{ "--dot": "#B39BD3" } as React.CSSProperties}>{guests} {guests === 1 ? "guest" : "guests"}</li>
          <li style={{ "--dot": "rgba(94,63,134,.18)" } as React.CSSProperties}>{open} open</li>
          {waiting.length > 0 && <li style={{ "--dot": "#D9A441" } as React.CSSProperties}>{heads(waiting)} waiting</li>}
          {cancelled > 0 && <li style={{ "--dot": "#A8A49C" } as React.CSSProperties}>{cancelled} cancelled</li>}
        </ul>
      </div>
      {going.length + waiting.length ? (
        <ul className="guestlist">
          {[...going, ...waiting].map((s) => (
            <li key={s.id}>
              <strong style={{ whiteSpace: "nowrap" }}>{regNo(s.ticket)}</strong>
              <span><strong>{s.name}</strong>{s.guest && <><br /><span className="hint">with {s.guest}</span></>}</span>
              <span>{s.email}<br /><span className="hint">{[s.phone, stamp(s.createdAt)].filter(Boolean).join(" · ")}</span></span>
              <Status s={s.status} />
            </li>
          ))}
        </ul>
      ) : <p className="small">No one has signed up yet.</p>}
      <div><Link className="btn-o sm" href={`/admin/events/${e.id}/signups`}><Icon name="people" />Manage sign-ups</Link></div>
    </div>
  );
}
