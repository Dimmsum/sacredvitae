"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { deleteEvent, duplicateEvent, listSignups, setEventArchived } from "@/lib/actions/admin";
import type { Signup, SVEvent } from "@/lib/types";
import { Studio, Table } from "@/components/AdminChrome";
import { Chips, Confirm, IconAction, Status } from "@/components/ui";
import { useAction } from "@/components/useAction";
import { shortDate, time } from "@/lib/format";
import { EventDetail } from "./EventDetail";

const tabs = ["Upcoming", "Drafts", "Past", "Cancelled", "Archived"] as const;

/** Which filter an event is listed under. */
const tabOf = (e: SVEvent, today: string): (typeof tabs)[number] =>
  e.status === "draft" ? "Drafts" : e.status === "cancelled" ? "Cancelled" : e.status === "archived" ? "Archived" : e.date < today ? "Past" : "Upcoming";

export function EventsList({ events, today, initialOpen }: { events: SVEvent[]; today: string; initialOpen?: string }) {
  const linked = events.find((e) => e.id === initialOpen);
  const [tab, setTab] = useState<(typeof tabs)[number]>(linked ? tabOf(linked, today) : "Upcoming");
  const [doomed, setDoomed] = useState<SVEvent | null>(null);
  const { run, busy } = useAction();
  const router = useRouter();
  const [open, setOpen] = useState(linked?.id ?? "");
  const [signups, setSignups] = useState<Record<string, Signup[]>>({});
  // Fetched on every opening, so the list is never stale.
  async function load(id: string) {
    const r = await run(listSignups(id), { quiet: true });
    if (r) setSignups((x) => ({ ...x, [id]: r.signups }));
  }
  function toggle(id: string) {
    if (open === id) return setOpen("");
    setOpen(id);
    load(id);
  }
  // Arriving from a link elsewhere in the studio: show that event's row, already expanded.
  useEffect(() => {
    if (!linked) return;
    load(linked.id);
    document.getElementById(`event-${linked.id}`)?.scrollIntoView({ block: "center" });
  }, [linked?.id]);
  const list = events.filter((e) => tabOf(e, today) === tab);
  if (tab === "Past") list.reverse();

  return (
    <Studio title="Events" sub="Click an event to see who is coming." actions={<Link className="btn sm" href="/admin/events/new">New event</Link>}>
      <Chips options={tabs} value={tab} onChange={setTab} />
      <Table head={["Event", "When", "Status", "Spots", "Home page", "Actions"]} rows={list.map((e) => ({ key: e.id, onToggle: () => toggle(e.id), detail: open === e.id && <EventDetail e={e} signups={signups[e.id]} />, cells: [
        <button key="t" id={`event-${e.id}`} type="button" className="rowtoggle" aria-expanded={open === e.id} onClick={() => toggle(e.id)}><span aria-hidden="true">{open === e.id ? "▾ " : "▸ "}</span><strong>{e.title}</strong><br /><span className="hint">{e.venue}</span></button>,
        e.date ? `${shortDate(e.date)} · ${time(e.start)}` : "Date to come",
        <Status key="s" s={e.status === "published" && e.taken >= e.capacity ? "full" : e.status} />,
        `${e.taken} / ${e.capacity}`,
        e.featured ? <Status key="f" s="featured" /> : e.status === "published" ? "Listed" : "Hidden",
        <div key="m" className="iactions">
          <IconAction icon={tab === "Past" ? "camera" : "edit"} label={tab === "Past" ? `Add photos to ${e.title}` : `Edit ${e.title}`} href={`/admin/events/${e.id}`} />
          <IconAction icon="people" label={`Sign-ups for ${e.title}`} href={`/admin/events/${e.id}/signups`} />
          <IconAction icon="copy" label={`Duplicate ${e.title}`} disabled={busy} onClick={async () => { const r = await run(duplicateEvent(e.id)); if (r) router.push(`/admin/events/${r.id}`); }} />
          <IconAction icon={e.status === "archived" ? "restore" : "archive"} label={`${e.status === "archived" ? "Restore" : "Archive"} ${e.title}`} disabled={busy} onClick={() => run(setEventArchived(e.id, e.status !== "archived"))} />
          <IconAction icon="trash" danger label={`Delete ${e.title}`} onClick={() => setDoomed(e)} />
        </div>,
      ] }))} />
      {doomed && <Confirm title={`Delete ${doomed.title}?`} text="The event, its past photos and any bookings on it are removed for good." action="Delete event" onClose={() => setDoomed(null)} onConfirm={() => run(deleteEvent(doomed.id))} />}
    </Studio>
  );
}
