"use client";
import { useParams } from "next/navigation";
import { useState } from "react";
import { taken, useStore } from "@/lib/store";
import { Studio, Table, downloadCsv } from "@/components/AdminChrome";
import { Chips, Confirm, Field, Missing, Status } from "@/components/ui";
import { longDate } from "@/lib/format";

const tabs = ["All", "Going", "Waitlist", "Cancelled"] as const;

export default function Signups() {
  const { id } = useParams<{ id: string }>();
  const { data, update, register, cancelSignup, toast } = useStore();
  const [tab, setTab] = useState<(typeof tabs)[number]>("All");
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const [dialog, setDialog] = useState<{ kind: "email" } | { kind: "remove"; id: string; name: string } | null>(null);
  const e = data.events.find((x) => x.id === id);
  if (!e) return <Missing what="event" href="/admin/events" />;
  const all = data.signups.filter((s) => s.eventId === id);
  const going = all.filter((s) => s.status === "going");
  const list = all.filter((s) => (tab === "All" || s.status === tab.toLowerCase()) && `${s.name} ${s.email} ${s.phone}`.toLowerCase().includes(q.toLowerCase()));

  function add(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget);
    const r = register(e!, { name: String(f.get("name")), email: String(f.get("email")), phone: String(f.get("phone")), guest: "" });
    if (typeof r === "string") return toast(r);
    toast(r.status === "going" ? "Added" : "Full, so added to the waitlist");
    setAdding(false);
  }

  return (
    <Studio title={e.title} accent="sign-ups" sub={`${longDate(e.date)} · ${taken(data, id)} of ${e.capacity} spots taken`}
      actions={<>
        <button type="button" className="btn-o sm" onClick={() => setAdding(!adding)}>Add someone</button>
        <button type="button" className="btn-o sm" onClick={() => downloadCsv(`${e.id}-signups.csv`, [["Name", "Email", "Phone", "Guest", "Status", "Attended"], ...all.map((s) => [s.name, s.email, s.phone, s.guest, s.status, s.attended ? "yes" : "no"])])}>Download list</button>
        <button type="button" className="btn sm" disabled={!going.length} onClick={() => setDialog({ kind: "email" })}>Email everyone</button>
      </>}>
      {adding && (
        <form className="card page-enter" onSubmit={add}>
          <div className="g2"><Field label="Name"><input className="fi" name="name" required /></Field><Field label="Email"><input className="fi" name="email" type="email" required /></Field><Field label="Phone"><input className="fi" name="phone" type="tel" required /></Field></div>
          <button type="submit" className="btn sm" style={{ alignSelf: "flex-start" }}>Add to list</button>
        </form>
      )}
      <Chips options={tabs} value={tab} onChange={setTab} />
      <div style={{ maxWidth: 420 }}><Field label="Find a person"><input className="fi" type="search" value={q} onChange={(x) => setQ(x.target.value)} placeholder="Name, email or phone" /></Field></div>
      <Table head={["Name", "Email", "Phone", "Guest", "Status", "Attended", ""]} empty="No one matches yet." rows={list.map((s) => ({ key: s.id, cells: [
        <strong key="n">{s.name}</strong>, s.email, s.phone, s.guest || "–", <Status key="s" s={s.status} />,
        s.status === "going" ? <input key="a" type="checkbox" aria-label={`${s.name} attended`} style={{ width: 22, height: 22 }} checked={s.attended} onChange={() => update((d) => ({ ...d, signups: d.signups.map((x) => (x.id === s.id ? { ...x, attended: !x.attended } : x)) }))} /> : "–",
        s.status !== "cancelled" && <button key="r" type="button" className="textbtn" onClick={() => setDialog({ kind: "remove", id: s.id, name: s.name })}>Remove</button>,
      ] }))} />
      {dialog?.kind === "email" && <Confirm title={`Email ${going.length} ${going.length === 1 ? "person" : "people"}?`} text={`A reminder about ${e.title}. In this demo no email is sent.`} action="Send reminder" onClose={() => setDialog(null)} onConfirm={() => toast(`Demo: reminder to ${going.length} recorded, nothing sent`)} />}
      {dialog?.kind === "remove" && <Confirm title={`Remove ${dialog.name}?`} text="Their spot opens up and the next person on the waitlist moves in." action="Remove" onClose={() => setDialog(null)} onConfirm={() => { cancelSignup(dialog.id); toast("Removed"); }} />}
    </Studio>
  );
}
