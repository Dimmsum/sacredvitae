"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteEvent, duplicateEvent, listSignups, setEventArchived } from "@/lib/actions/admin";
import type { Signup, SVEvent } from "@/lib/types";
import { Studio, Table } from "@/components/AdminChrome";
import { Chips, Confirm, Status } from "@/components/ui";
import { useAction } from "@/components/useAction";
import { shortDate, time } from "@/lib/format";
import { EventDetail } from "./EventDetail";

const tabs = ["Upcoming", "Drafts", "Past", "Cancelled", "Archived"] as const;

export function EventsList({ events, today }: { events: SVEvent[]; today: string }) {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Upcoming");
  const [doomed, setDoomed] = useState<SVEvent | null>(null);
  const { run, busy } = useAction();
  const router = useRouter();
  const [open, setOpen] = useState("");
  const [signups, setSignups] = useState<Record<string, Signup[]>>({});
  // Fetched on every opening, so the list is never stale.
  async function toggle(id: string) {
    if (open === id) return setOpen("");
    setOpen(id);
    const r = await run(listSignups(id), { quiet: true });
    if (r) setSignups((x) => ({ ...x, [id]: r.signups }));
  }
  const list = events.filter((e) =>
    tab === "Drafts" ? e.status === "draft" : tab === "Cancelled" ? e.status === "cancelled" : tab === "Archived" ? e.status === "archived" : e.status === "published" && (tab === "Past" ? e.date < today : e.date >= today));
  if (tab === "Past") list.reverse();

  return (
    <Studio title="Events" sub="Click an event to see who is coming." actions={<Link className="btn sm" href="/admin/events/new">New event</Link>}>
      <Chips options={tabs} value={tab} onChange={setTab} />
      <Table head={["Event", "When", "Status", "Spots", "Home page", "", "", ""]} rows={list.map((e) => ({ key: e.id, onToggle: () => toggle(e.id), detail: open === e.id && <EventDetail e={e} signups={signups[e.id]} />, cells: [
        <button key="t" type="button" className="rowtoggle" aria-expanded={open === e.id} onClick={() => toggle(e.id)}><span aria-hidden="true">{open === e.id ? "▾ " : "▸ "}</span><strong>{e.title}</strong><br /><span className="hint">{e.venue}</span></button>,
        e.date ? `${shortDate(e.date)} · ${time(e.start)}` : "Date to come",
        <Status key="s" s={e.status === "published" && e.taken >= e.capacity ? "full" : e.status} />,
        `${e.taken} / ${e.capacity}`,
        e.featured ? <Status key="f" s="featured" /> : e.status === "published" ? "Listed" : "Hidden",
        <Link key="e" className="tlink" href={`/admin/events/${e.id}`}>{tab === "Past" ? "Add photos" : "Edit"}</Link>,
        <Link key="g" className="tlink" href={`/admin/events/${e.id}/signups`}>Sign-ups</Link>,
        <div key="m" className="row" style={{ flexWrap: "nowrap" }}>
          <button type="button" className="textbtn" disabled={busy} onClick={async () => { const r = await run(duplicateEvent(e.id)); if (r) router.push(`/admin/events/${r.id}`); }}>Duplicate</button>
          <button type="button" className="textbtn" disabled={busy} onClick={() => run(setEventArchived(e.id, e.status !== "archived"))}>{e.status === "archived" ? "Restore" : "Archive"}</button>
          <button type="button" className="textbtn" onClick={() => setDoomed(e)}>Delete</button>
        </div>,
      ] }))} />
      {doomed && <Confirm title={`Delete ${doomed.title}?`} text="The event, its past photos and any bookings on it are removed for good." action="Delete event" onClose={() => setDoomed(null)} onConfirm={() => run(deleteEvent(doomed.id))} />}
    </Studio>
  );
}
