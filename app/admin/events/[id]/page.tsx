"use client";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { uid, useStore } from "@/lib/store";
import type { EventStatus, SVEvent } from "@/lib/types";
import { Studio } from "@/components/AdminChrome";
import { Confirm, Field, Missing, Photo, UploadButton } from "@/components/ui";

const blank: SVEvent = { id: "", title: "", kind: "Outdoor class", blurb: "", about: "", bring: "", date: "", start: "17:00", end: "18:30", venue: "", price: "Free", capacity: 20, cover: "", pastPhotos: [], status: "draft", open: true, guests: true, waitlist: true, featured: false };

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const { data } = useStore();
  const found = id === "new" ? blank : data.events.find((e) => e.id === id);
  return found ? <Editor key={id} initial={found} /> : <Missing what="event" href="/admin/events" />;
}

function Editor({ initial }: { initial: SVEvent }) {
  const { update, toast } = useStore();
  const router = useRouter();
  const [e, setE] = useState(initial);
  const [asking, setAsking] = useState(false);
  const set = <K extends keyof SVEvent>(k: K, v: SVEvent[K]) => setE((x) => ({ ...x, [k]: v }));
  const text = (k: "title" | "kind" | "blurb" | "venue" | "price" | "date" | "start" | "end") => ({ className: "fi", value: e[k], onChange: (x: React.ChangeEvent<HTMLInputElement>) => set(k, x.target.value) });

  function save(status: EventStatus, message: string, then?: string) {
    if (!e.title.trim()) return toast("Give the event a name first");
    if (status === "published" && (!e.date || !e.venue.trim())) return toast("Add a date and venue before publishing");
    const next = { ...e, status, id: e.id || uid(), featured: status === "published" && e.featured };
    update((d) => ({
      ...d,
      events: [
        ...d.events.filter((x) => x.id !== next.id).map((x) => (next.featured ? { ...x, featured: false } : x)),
        next,
      ],
    }));
    setE(next);
    toast(message);
    router.replace(then ?? `/admin/events/${next.id}`);
  }
  const check = (k: "open" | "guests" | "waitlist" | "featured", label: string) => (
    <label className="check"><input type="checkbox" checked={e[k]} onChange={(x) => set(k, x.target.checked)} /><span>{label}</span></label>
  );

  return (
    <Studio title={initial.id ? "Edit event" : "New event"} sub={e.status === "published" ? "This event is live. Publish again to update it." : `This event is ${e.status === "draft" ? "a draft" : e.status}. Publish when ready.`}
      actions={<>
        <button type="button" className="btn-o sm" onClick={() => save("draft", "Saved as draft")}>{e.status === "published" ? "Unpublish" : "Save draft"}</button>
        <button type="button" className="btn-o sm" onClick={() => save(e.status, "Saved", `/events/${e.id}?preview`)} disabled={!e.id}>Preview</button>
        <button type="button" className="btn sm" onClick={() => save("published", "Published. It is live on the site.")}>Publish</button>
      </>}>
      <div className="split">
        <div className="main">
          <div className="card">
            <Field label="Event name"><input {...text("title")} /></Field>
            <div className="g2">
              <Field label="Type"><input {...text("kind")} /></Field>
              <Field label="Date"><input {...text("date")} type="date" /></Field>
              <Field label="Starts"><input {...text("start")} type="time" /></Field>
              <Field label="Ends"><input {...text("end")} type="time" /></Field>
            </div>
            <Field label="Venue"><input {...text("venue")} /></Field>
            <div className="g2">
              <Field label="Number of spots"><input className="fi" type="number" min={1} value={e.capacity} onChange={(x) => set("capacity", Math.max(1, Number(x.target.value)))} /></Field>
              <Field label="Entry (shown only, not charged)"><input {...text("price")} /></Field>
            </div>
            <Field label="One-line summary"><input {...text("blurb")} /></Field>
            <Field label="About this event"><textarea className="fi" value={e.about} onChange={(x) => set("about", x.target.value)} /></Field>
            <Field label="What to bring" hint="One item per line."><textarea className="fi" value={e.bring} onChange={(x) => set("bring", x.target.value)} /></Field>
            <span className="lab">After the event: photos for Past gatherings</span>
            <div className="g2">{e.pastPhotos.map((src, i) => <div key={i} className="stack"><Photo src={src} ratio="4 / 3" /><button type="button" className="textbtn" onClick={() => set("pastPhotos", e.pastPhotos.filter((_, j) => j !== i))}>Remove</button></div>)}</div>
            <div><UploadButton label="Add photos" multiple onPick={(u) => setE((x) => ({ ...x, pastPhotos: [...x.pastPhotos, u] }))} /></div>
          </div>
        </div>
        <div className="side stack">
          <div className="card"><span className="lab">Cover photo</span><Photo src={e.cover} ratio="4 / 3" label="No cover yet" /><UploadButton label="Change photo" onPick={(u) => set("cover", u)} /></div>
          <div className="card">
            <span className="lab">Sign-ups</span>
            {check("open", "Open for sign-ups")}{check("guests", "Allow one guest")}{check("waitlist", "Start a waitlist when full")}{check("featured", "Feature on the home page")}
            <p className="hint">Featuring this replaces the current featured event.</p>
          </div>
        </div>
      </div>
      {e.id && e.status !== "cancelled" && (
        <div className="card row" style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <p className="small">Cancelling emails everyone who signed up.</p>
          <button type="button" className="btn-o sm" onClick={() => setAsking(true)}>Cancel this event</button>
        </div>
      )}
      {asking && <Confirm title="Cancel this event?" text="Everyone who signed up would be emailed. In this demo no email is sent." action="Cancel event" onClose={() => setAsking(false)} onConfirm={() => save("cancelled", "Event cancelled (demo: no emails sent)", "/admin/events")} />}
    </Studio>
  );
}
