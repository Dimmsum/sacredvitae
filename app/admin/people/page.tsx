"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { Studio, Table, downloadCsv } from "@/components/AdminChrome";
import { Confirm } from "@/components/ui";

export default function People() {
  const { data, update, toast } = useStore();
  const [removing, setRemoving] = useState<{ email: string; name: string } | null>(null);
  const people = Object.values(Object.groupBy(data.signups, (s) => s.email)).map((list) => ({ ...list![list!.length - 1], events: new Set(list!.map((s) => s.eventId)).size }));
  return (
    <Studio title="People" sub="Everyone who has signed up for an event."
      actions={<button type="button" className="btn-o sm" onClick={() => downloadCsv("people.csv", [["Name", "Email", "Phone", "Events"], ...people.map((p) => [p.name, p.email, p.phone, p.events])])}>Download list</button>}>
      <Table head={["Name", "Email", "Phone", "Events", ""]} rows={people.map((p) => ({ key: p.email, cells: [p.name, p.email, p.phone, p.events, <button key="d" type="button" className="btn-o sm" onClick={() => setRemoving(p)}>Delete details</button>] }))} />
      <div className="card"><h2 className="h3">Looking after their details</h2><p className="small">Delete someone&rsquo;s details when they ask. Use them only to run&nbsp;events.</p></div>
      {removing && <Confirm title={`Delete ${removing.name}?`} text="Their name, contact details and bookings are removed. This cannot be undone." action="Delete details" onClose={() => setRemoving(null)} onConfirm={() => { update((d) => ({ ...d, signups: d.signups.filter((s) => s.email !== removing.email) })); toast("Details deleted"); }} />}
    </Studio>
  );
}
