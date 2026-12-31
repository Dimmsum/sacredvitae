"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cancelEvent, saveEvent } from "@/lib/actions/admin";
import type { EventStatus, SVEvent } from "@/lib/types";
import { Studio } from "@/components/AdminChrome";
import { Confirm, Field, Photo } from "@/components/ui";
import { UploadButton } from "@/components/upload";
import { useAction, useUnsaved } from "@/components/useAction";

export function EventEditor({ initial }: { initial: SVEvent }) {
  const router = useRouter();
  const { run, busy, toast } = useAction();
  const [e, setE] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [asking, setAsking] = useState(false);
  const dirty = JSON.stringify(e) !== JSON.stringify(saved);
  useUnsaved(dirty);
  const set = <K extends keyof SVEvent>(k: K, v: SVEvent[K]) => setE((x) => ({ ...x, [k]: v }));
  const text = (k: "title" | "kind" | "blurb" | "venue" | "price" | "date" | "start" | "end", max = 200) => ({ className: "fi", maxLength: max, value: e[k], onChange: (x: React.ChangeEvent<HTMLInputElement>) => set(k, x.target.value) });

  async function save(status: EventStatus, preview = false) {
    if (!e.title.trim()) return toast("Give the event a name first");
    const r = await run(saveEvent({ ...e, status }), { quiet: preview });
    if (!r) return;
    const next = { ...e, id: r.id, slug: r.slug, status, featured: status === "published" && e.featured };
    setE(next); setSaved(next);
    if (preview) router.push(`/admin/preview/events/${r.id}`);
    else if (!initial.id) router.replace(`/admin/events/${r.id}`);
  }
  const check = (k: "open" | "guests" | "waitlist" | "featured", label: string) => (
    <label className="check"><input type="checkbox" checked={e[k]} onChange={(x) => set(k, x.target.checked)} /><span>{label}</span></label>
  );
  const published = saved.status === "published";
  const cancelled = saved.status === "cancelled";

  return (
    <Studio title={initial.id ? "Edit event" : "New event"}
      sub={(published ? "This event is live." : cancelled ? "This event was cancelled. Publish to bring it back." : "This event is a draft. Publish when ready.") + (dirty ? " You have unsaved changes." : "")}
      actions={<>
        {e.id && <Link className="btn-o sm" href={`/admin/events/${e.id}/signups`}>Sign-ups ({initial.taken})</Link>}
        {published
          ? <button type="button" className="btn-o sm" disabled={busy} onClick={() => save("draft")}>Unpublish</button>
          : !cancelled && <button type="button" className="btn-o sm" disabled={busy} onClick={() => save("draft")}>Save draft</button>}
        <button type="button" className="btn-o sm" disabled={busy} onClick={() => save(e.status, true)}>{published ? "Save and preview" : "Preview"}</button>
        <button type="button" className="btn sm" disabled={busy} onClick={() => save("published")}>{published ? "Publish changes" : "Publish"}</button>
      </>}>
      <div className="split">
        <div className="main">
          <div className="card">
            <Field label="Event name"><input {...text("title", 160)} /></Field>
            <div className="g2">
              <Field label="Type"><input {...text("kind", 60)} /></Field>
              <Field label="Date"><input {...text("date")} type="date" /></Field>
              <Field label="Starts"><input {...text("start")} type="time" /></Field>
              <Field label="Ends"><input {...text("end")} type="time" /></Field>
            </div>
            <Field label="Venue"><input {...text("venue")} /></Field>
            <div className="g2">
              <Field label="Number of spots"><input className="fi" type="number" min={1} max={10000} value={e.capacity} onChange={(x) => set("capacity", Math.max(1, Math.floor(Number(x.target.value))))} /></Field>
              <Field label="Entry (shown only, not charged)"><input {...text("price", 100)} /></Field>
            </div>
            <Field label="One-line summary"><input {...text("blurb", 300)} /></Field>
            <Field label="About this event"><textarea className="fi" maxLength={6000} value={e.about} onChange={(x) => set("about", x.target.value)} /></Field>
            <Field label="What to bring" hint="One item per line."><textarea className="fi" maxLength={2000} value={e.bring} onChange={(x) => set("bring", x.target.value)} /></Field>
            <span className="lab">After the event: photos for Past gatherings</span>
            <div className="g2">{e.pastPhotos.map((src, i) => <div key={src + i} className="stack"><Photo src={src} ratio="4 / 3" /><button type="button" className="textbtn" onClick={() => set("pastPhotos", e.pastPhotos.filter((_, j) => j !== i))}>Remove</button></div>)}</div>
            <div><UploadButton label="Add photos" multiple onPick={(u) => setE((x) => ({ ...x, pastPhotos: [...x.pastPhotos, u] }))} /></div>
          </div>
        </div>
        <div className="side stack">
          <div className="card"><span className="lab">Cover photo</span><Photo src={e.cover} ratio="4 / 3" label="No cover yet" /><UploadButton label="Change photo" onPick={(u) => set("cover", u)} /></div>
          <div className="card">
            <span className="lab">Sign-ups</span>
            {check("open", "Open for sign-ups")}{check("guests", "Allow one guest")}{check("waitlist", "Start a waitlist when full")}{check("featured", "Feature on the home page")}
            <p className="hint">Featuring this replaces the current featured event. Only published events can be featured.</p>
          </div>
        </div>
      </div>
      {e.id && !cancelled && (
        <div className="card row" style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <p className="small">Cancelling emails everyone who signed up.</p>
          <button type="button" className="btn-o sm" disabled={busy} onClick={() => setAsking(true)}>Cancel this event</button>
        </div>
      )}
      {asking && <Confirm title="Cancel this event?" text="Everyone going or on the waitlist is emailed. Unsaved edits are not kept." action="Cancel event" onClose={() => setAsking(false)} onConfirm={async () => { if (await run(cancelEvent(e.id))) { setSaved(e); router.push("/admin/events"); } }} />}
    </Studio>
  );
}
