"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteEvent, duplicateEvent } from "@/lib/actions/admin";
import type { SVEvent } from "@/lib/types";
import { Studio, Table } from "@/components/AdminChrome";
import { Chips, Confirm, Status } from "@/components/ui";
import { useAction } from "@/components/useAction";
import { shortDate, time } from "@/lib/format";

const tabs = ["Upcoming", "Drafts", "Past", "Cancelled"] as const;

export function EventsList({ events, today }: { events: SVEvent[]; today: string }) {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Upcoming");
  const [doomed, setDoomed] = useState<SVEvent | null>(null);
  const { run, busy } = useAction();
  const router = useRouter();
  const list = events.filter((e) =>
    tab === "Drafts" ? e.status === "draft" : tab === "Cancelled" ? e.status === "cancelled" : e.status === "published" && (tab === "Past" ? e.date < today : e.date >= today));
  if (tab === "Past") list.reverse();

  return (
    <Studio title="Events" sub="Create, edit and track who is coming." actions={<Link className="btn sm" href="/admin/events/new">New event</Link>}>
      <Chips options={tabs} value={tab} onChange={setTab} />
      <Table head={["Event", "When", "Status", "Spots", "Home page", "", "", ""]} rows={list.map((e) => ({ key: e.id, cells: [
        <div key="t"><strong>{e.title}</strong><br /><span className="hint">{e.venue}</span></div>,
        e.date ? `${shortDate(e.date)} · ${time(e.start)}` : "Date to come",
        <Status key="s" s={e.status === "published" && e.taken >= e.capacity ? "full" : e.status} />,
        `${e.taken} / ${e.capacity}`,
        e.featured ? <Status key="f" s="featured" /> : e.status === "published" ? "Listed" : "Hidden",
        <Link key="e" className="tlink" href={`/admin/events/${e.id}`}>{tab === "Past" ? "Add photos" : "Edit"}</Link>,
        <Link key="g" className="tlink" href={`/admin/events/${e.id}/signups`}>Sign-ups</Link>,
        <div key="m" className="row" style={{ flexWrap: "nowrap" }}>
          <button type="button" className="textbtn" disabled={busy} onClick={async () => { const r = await run(duplicateEvent(e.id)); if (r) router.push(`/admin/events/${r.id}`); }}>Duplicate</button>
          {e.status !== "published" && <button type="button" className="textbtn" onClick={() => setDoomed(e)}>Delete</button>}
        </div>,
      ] }))} />
      {doomed && <Confirm title={`Delete ${doomed.title}?`} text="The event and any bookings on it are removed for good." action="Delete event" onClose={() => setDoomed(null)} onConfirm={() => run(deleteEvent(doomed.id))} />}
    </Studio>
  );
}
