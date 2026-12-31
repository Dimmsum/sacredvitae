"use client";
import { useState } from "react";
import { deletePerson } from "@/lib/actions/admin";
import type { Person } from "@/lib/server/queries";
import { Studio, Table, downloadCsv } from "@/components/AdminChrome";
import { Confirm, Field } from "@/components/ui";
import { useAction } from "@/components/useAction";
import { stamp } from "@/lib/format";

export function People({ people }: { people: Person[] }) {
  const { run } = useAction();
  const [q, setQ] = useState("");
  const [removing, setRemoving] = useState<Person | null>(null);
  const list = people.filter((p) => `${p.name} ${p.email} ${p.phone}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <Studio title="People" sub={`Everyone who has signed up for an event. ${people.length} so far.`}
      actions={<button type="button" className="btn-o sm" onClick={() => downloadCsv("people.csv", [["Name", "Email", "Phone", "Events"], ...people.map((p) => [p.name, p.email, p.phone, p.events])])}>Download list</button>}>
      <div style={{ maxWidth: 420 }}><Field label="Find a person"><input className="fi" type="search" value={q} onChange={(x) => setQ(x.target.value)} placeholder="Name, email or phone" /></Field></div>
      <Table head={["Name", "Email", "Phone", "Events", "Last sign-up", ""]} rows={list.map((p) => ({ key: p.email, cells: [p.name, p.email, p.phone || "–", p.events, stamp(p.lastSeen), <button key="d" type="button" className="btn-o sm" onClick={() => setRemoving(p)}>Delete details</button>] }))} />
      <div className="card"><h2 className="h3">Looking after their details</h2><p className="small">Delete someone&rsquo;s details when they ask. Use them only to run&nbsp;events.</p></div>
      {removing && <Confirm title={`Delete ${removing.name}?`} text="Their bookings, messages and email records are removed. This cannot be undone." action="Delete details" onClose={() => setRemoving(null)} onConfirm={() => run(deletePerson(removing.email))} />}
    </Studio>
  );
}
