"use client";
import Link from "next/link";
import { useState } from "react";
import { taken, useStore } from "@/lib/store";
import { Studio, Table } from "@/components/AdminChrome";
import { Chips, Status } from "@/components/ui";
import { shortDate, time, today } from "@/lib/format";

const tabs = ["Upcoming", "Drafts", "Past", "Cancelled"] as const;

export default function AdminEvents() {
  const { data } = useStore();
  const [tab, setTab] = useState<(typeof tabs)[number]>("Upcoming");
  const list = data.events.filter((e) =>
    tab === "Drafts" ? e.status === "draft" : tab === "Cancelled" ? e.status === "cancelled" : e.status === "published" && (tab === "Past" ? e.date < today() : e.date >= today()),
  ).sort((a, b) => a.date.localeCompare(b.date));
  return (
    <Studio title="Events" sub="Create, edit and track who is coming." actions={<Link className="btn sm" href="/admin/events/new">New event</Link>}>
      <Chips options={tabs} value={tab} onChange={setTab} />
      <Table head={["Event", "When", "Status", "Spots", "Home page", "", ""]} rows={list.map((e) => ({ key: e.id, cells: [
        <div key="t"><strong>{e.title}</strong><br /><span className="hint">{e.venue}</span></div>,
        `${shortDate(e.date)} · ${time(e.start)}`,
        <Status key="s" s={e.status === "published" && taken(data, e.id) >= e.capacity ? "full" : e.status} />,
        `${taken(data, e.id)} / ${e.capacity}`,
        e.featured ? <Status key="f" s="featured" /> : e.status === "published" ? "Listed" : "Hidden",
        <Link key="e" className="tlink" href={`/admin/events/${e.id}`}>{tab === "Past" ? "Add photos" : "Edit"}</Link>,
        <Link key="g" className="tlink" href={`/admin/events/${e.id}/signups`}>Sign-ups</Link>,
      ] }))} />
    </Studio>
  );
}
