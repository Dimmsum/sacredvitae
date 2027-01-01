"use client";
import { useState } from "react";
import { addSignup, admitSignup, emailAttendees, removeSignup, setAttended } from "@/lib/actions/admin";
import type { Signup, SVEvent } from "@/lib/types";
import { Studio, Table, downloadCsv } from "@/components/AdminChrome";
import { Chips, Confirm, Field, IconAction, Status } from "@/components/ui";
import { useAction } from "@/components/useAction";
import { longDate, regNo, stamp, time } from "@/lib/format";

const tabs = ["All", "Going", "Waitlist", "Cancelled"] as const;

export function Signups({ e, all }: { e: SVEvent; all: Signup[] }) {
  const { run, busy } = useAction();
  const [tab, setTab] = useState<(typeof tabs)[number]>("All");
  const [q, setQ] = useState("");
  const [panel, setPanel] = useState<"add" | "email" | null>(null);
  const [dialog, setDialog] = useState<{ kind: "remove" | "force"; s: Signup } | null>(null);
  const count = (status: Signup["status"]) => all.filter((s) => s.status === status).length;
  const list = all.filter((s) => (tab === "All" || s.status === tab.toLowerCase()) && `${regNo(s.ticket)} ${s.name} ${s.email} ${s.phone} ${s.guest}`.toLowerCase().includes(q.trim().toLowerCase()));

  async function add(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const form = ev.currentTarget;
    const f = Object.fromEntries(new FormData(form));
    if (await run(addSignup({ ...f, eventId: e.id }))) { form.reset(); setPanel(null); }
  }
  async function send(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const f = Object.fromEntries(new FormData(ev.currentTarget));
    if (await run(emailAttendees({ ...f, eventId: e.id }))) setPanel(null);
  }
  const give = (s: Signup) => {
    if (e.taken + (s.guest ? 2 : 1) > e.capacity) setDialog({ kind: "force", s });
    else run(admitSignup(s.id, false));
  };

  return (
    <Studio title={e.title} accent="sign-ups" sub={`${longDate(e.date)} · ${e.taken} of ${e.capacity} spots taken (guests included) · ${all.filter((s) => s.status === "waitlist").reduce((n, s) => n + (s.guest ? 2 : 1), 0)} waiting`}
      actions={<>
        {e.status !== "cancelled" && e.status !== "archived" && <button type="button" className="btn-o sm" aria-expanded={panel === "add"} onClick={() => setPanel(panel === "add" ? null : "add")}>Add someone</button>}
        <button type="button" className="btn-o sm" onClick={() => downloadCsv(`${e.slug}-signups.csv`, [["Registration", "Name", "Email", "Phone", "Guest", "Status", "Attended", "Signed up"], ...all.map((s) => [regNo(s.ticket), s.name, s.email, s.phone, s.guest, s.status, s.attended ? "yes" : "no", stamp(s.createdAt)])])}>Download list</button>
        <button type="button" className="btn sm" aria-expanded={panel === "email"} disabled={!count("going") && !count("waitlist")} onClick={() => setPanel(panel === "email" ? null : "email")}>Email attendees</button>
      </>}>
      {panel === "add" && (
        <form className="card page-enter" onSubmit={add}>
          <div className="g2">
            <Field label="Name"><input className="fi" name="name" required maxLength={120} /></Field>
            <Field label="Email"><input className="fi" name="email" type="email" required maxLength={200} /></Field>
            <Field label="Phone (optional)"><input className="fi" name="phone" type="tel" maxLength={40} /></Field>
            <Field label="Guest (optional)"><input className="fi" name="guest" maxLength={120} /></Field>
          </div>
          <button type="submit" className="btn sm" style={{ alignSelf: "flex-start" }} disabled={busy}>Add to list</button>
        </form>
      )}
      {panel === "email" && (
        <form className="card page-enter" onSubmit={send}>
          <Field label="Send to">
            <select className="fi" name="audience" defaultValue={count("going") ? "going" : "waitlist"}>
              <option value="going">Everyone going ({count("going")})</option>
              <option value="waitlist">The waitlist ({count("waitlist")})</option>
              <option value="all">Both ({count("going") + count("waitlist")})</option>
            </select>
          </Field>
          <Field label="Subject"><input className="fi" name="subject" required maxLength={150} defaultValue={`A reminder about ${e.title}`} /></Field>
          <Field label="Message" hint="Each email starts with “Hi” and the person's name."><textarea className="fi" name="body" required maxLength={5000} style={{ minHeight: 180 }} defaultValue={`We look forward to seeing you at ${e.title} on ${longDate(e.date)}${e.start ? ` at ${time(e.start)}` : ""}${e.venue ? `, ${e.venue}` : ""}.\n\nSacred Vitae`} /></Field>
          <div className="row"><button type="submit" className="btn sm" disabled={busy}>Send</button><button type="button" className="btn-o sm" onClick={() => setPanel(null)}>Close</button></div>
        </form>
      )}
      <Chips options={tabs} value={tab} onChange={setTab} />
      <div style={{ maxWidth: 420 }}><Field label="Find a person"><input className="fi" type="search" value={q} onChange={(x) => setQ(x.target.value)} placeholder="Number, name, email or phone" /></Field></div>
      <Table head={["Registration", "Name", "Email", "Phone", "Guest", "Status", "Attended", ""]} empty="No one matches yet." rows={list.map((s) => ({ key: s.id, cells: [
        <strong key="t" style={{ whiteSpace: "nowrap" }}>{regNo(s.ticket)}</strong>,
        <div key="n"><strong>{s.name}</strong><br /><span className="hint">{stamp(s.createdAt)}</span></div>, s.email, s.phone || "–", s.guest || "–", <Status key="s" s={s.status} />,
        s.status === "going" ? <input key={`a-${s.attended}`} type="checkbox" aria-label={`${s.name} attended`} style={{ width: 22, height: 22 }} defaultChecked={s.attended} onChange={(x) => run(setAttended(s.id, x.target.checked), { quiet: true })} /> : "–",
        <div key="r" className="row" style={{ flexWrap: "nowrap" }}>
          {s.status === "waitlist" && e.status !== "cancelled" && e.status !== "archived" && <button type="button" className="textbtn" disabled={busy} onClick={() => give(s)}>Give a spot</button>}
          {s.status === "cancelled" && e.status !== "cancelled" && e.status !== "archived" && <button type="button" className="textbtn" disabled={busy} onClick={() => run(admitSignup(s.id, false))}>Restore</button>}
          {s.status !== "cancelled" && <IconAction icon="trash" danger label={`Remove ${s.name}`} onClick={() => setDialog({ kind: "remove", s })} />}
        </div>,
      ] }))} />
      {dialog?.kind === "remove" && <Confirm title={`Remove ${dialog.s.name}?`} text="Their spot opens up and the next person on the waitlist moves in. They are emailed that the booking was cancelled." action="Remove" onClose={() => setDialog(null)} onConfirm={() => run(removeSignup(dialog.s.id))} />}
      {dialog?.kind === "force" && <Confirm title="The event is full" text={`Giving ${dialog.s.name} a spot takes you over ${e.capacity}. Add them anyway?`} action="Add anyway" onClose={() => setDialog(null)} onConfirm={() => run(admitSignup(dialog.s.id, true))} />}
    </Studio>
  );
}
