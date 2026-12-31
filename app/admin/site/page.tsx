"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import type { Site } from "@/lib/types";
import { Studio } from "@/components/AdminChrome";
import { Field, Photo, UploadButton } from "@/components/ui";

export default function SiteContent() {
  const { data, update, toast } = useStore();
  const [s, setS] = useState(data.site);
  const set = <K extends keyof Site>(k: K, v: Site[K]) => setS((x) => ({ ...x, [k]: v }));
  const input = (k: "headline" | "subline" | "founder" | "email" | "phone" | "instagram", label: string) => (
    <Field label={label}><input className="fi" value={s[k]} onChange={(e) => set(k, e.target.value)} /></Field>
  );
  return (
    <Studio title="Your site" sub="Change the words and photos without a developer."
      actions={<button type="button" className="btn sm" onClick={() => { update((d) => ({ ...d, site: s })); toast("Changes are live"); }}>Publish changes</button>}>
      <div className="g2" style={{ alignItems: "start" }}>
        <div className="card"><h2 className="h3">Home page</h2>{input("headline", "Headline")}{input("subline", "Supporting line")}<Photo src={s.heroImage} ratio="16 / 9" /><UploadButton label="Change home photo" onPick={(u) => set("heroImage", u)} /></div>
        <div className="card"><h2 className="h3">About page</h2>{input("founder", "Your name")}<Field label="Your story"><textarea className="fi" value={s.story} onChange={(e) => set("story", e.target.value)} /></Field><Photo src={s.portrait} ratio="16 / 9" label="Your portrait" /><UploadButton label="Change portrait" onPick={(u) => set("portrait", u)} /></div>
        <div className="card"><h2 className="h3">Contact</h2>{input("email", "Public email")}{input("phone", "Phone or WhatsApp")}{input("instagram", "Instagram")}</div>
        <div className="card">
          <h2 className="h3">What we hold close</h2>
          {s.values.map((v, i) => (
            <div key={i} className="stack" style={{ gap: 8 }}>
              <Field label={`Value ${i + 1}`}><input className="fi" value={v.title} onChange={(e) => set("values", s.values.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} /></Field>
              <input className="fi" aria-label={`Value ${i + 1} description`} value={v.text} onChange={(e) => set("values", s.values.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} />
            </div>
          ))}
        </div>
        <div className="card" style={{ gridColumn: "1 / -1" }}><h2 className="h3">Privacy notice</h2><Field label="What we collect"><textarea className="fi" value={s.privacy} onChange={(e) => set("privacy", e.target.value)} /></Field></div>
      </div>
    </Studio>
  );
}
