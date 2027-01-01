"use client";
import { useState } from "react";
import { saveSite } from "@/lib/actions/admin";
import type { Site } from "@/lib/types";
import { Studio } from "@/components/AdminChrome";
import { Field, Photo } from "@/components/ui";
import { UploadButton } from "@/components/upload";
import { useAction, useUnsaved } from "@/components/useAction";

export function SiteEditor({ initial }: { initial: Site }) {
  const { run, busy } = useAction();
  const [s, setS] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const dirty = JSON.stringify(s) !== JSON.stringify(saved);
  useUnsaved(dirty);
  const set = <K extends keyof Site>(k: K, v: Site[K]) => setS((x) => ({ ...x, [k]: v }));
  const input = (k: "headline" | "subline" | "founder" | "email" | "phone" | "instagram", label: string) => (
    <Field label={label}><input className="fi" value={s[k]} onChange={(e) => set(k, e.target.value)} /></Field>
  );
  return (
    <Studio title="Your site" sub={"Change the words and photos without a developer." + (dirty ? " You have unsaved changes." : "")}
      actions={<button type="button" className="btn sm" disabled={busy} onClick={async () => { if (await run(saveSite(s))) setSaved(s); }}>Publish changes</button>}>
      <div className="g2" style={{ alignItems: "start" }}>
        <div className="card"><h2 className="h3">Home page</h2>{input("headline", "Headline")}{input("subline", "Supporting line")}<Photo src={s.heroImage} ratio="16 / 9" /><UploadButton label="Change home photo" onPick={(u) => set("heroImage", u)} /></div>
        <div className="card"><h2 className="h3">About page</h2>{input("founder", "Your name")}<Field label="Short intro on the home page"><textarea className="fi" maxLength={300} value={s.intro} onChange={(e) => set("intro", e.target.value)} /></Field><Field label="Your story" hint="Start a line with ## for a section heading, # for the page headline. Put *stars* around words to set them in violet italic."><textarea className="fi" rows={14} value={s.story} onChange={(e) => set("story", e.target.value)} /></Field><Photo src={s.portrait} ratio="16 / 9" label="Your portrait" /><UploadButton label="Change portrait" onPick={(u) => set("portrait", u)} /></div>
        <div className="card"><h2 className="h3">Contact</h2>{input("email", "Public email")}{input("phone", "Phone or WhatsApp")}{input("instagram", "Instagram")}</div>
        <div className="card" style={{ gridColumn: "1 / -1" }}><h2 className="h3">Privacy notice</h2><Field label="What we collect"><textarea className="fi" value={s.privacy} onChange={(e) => set("privacy", e.target.value)} /></Field></div>
      </div>
    </Studio>
  );
}
