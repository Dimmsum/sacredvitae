"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { noOrphan } from "@/lib/format";

/** Fades content up as it scrolls into view. `i` staggers siblings. */
export function Reveal({ children, i = 0, className = "", style }: { children: React.ReactNode; i?: number; className?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: "0px 0px -6% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${seen ? "in" : ""} ${className}`} style={{ ...style, transitionDelay: `${(i % 6) * 80}ms` }}>{children}</div>;
}

/** One hierarchy everywhere: eyebrow, headline with italic accent, one supporting line. */
export function PageHead({ eyebrow, title, accent, lede, as: H = "h1" }: { eyebrow?: string; title: string; accent?: string; lede?: string; as?: "h1" | "h2" }) {
  return (
    <Reveal className="pagehead">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <H className={H === "h1" ? "h1" : "h2"}>{title}{accent && <> <em>{accent}</em></>}</H>
      {lede && <p className="lede">{noOrphan(lede)}</p>}
    </Reveal>
  );
}

export function Photo({ src, alt = "", ratio, className = "", position, label = "Photo coming soon", style }: { src: string; alt?: string; ratio?: string; className?: string; position?: string; label?: string; style?: React.CSSProperties }) {
  const [bad, setBad] = useState<string | null>(null);
  if (!src || bad === src) return <span className={`slot ${className}`} style={{ aspectRatio: ratio, ...style }}>{label}</span>;
  return <img className={`photo ${className}`} src={src} alt={alt} onError={() => setBad(src)} style={{ aspectRatio: ratio, objectPosition: position, ...style }} />;
}

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="f">
      <span className="lab">{label}</span>
      {children}
      {error ? <span className="err" role="alert">{error}</span> : hint && <span className="hint">{hint}</span>}
    </label>
  );
}

const tone: Record<string, string> = { published: "ok", going: "ok", scheduled: "vi", featured: "vi", waitlist: "wait", full: "wait", draft: "off", archived: "off", cancelled: "off" };
export const Status = ({ s }: { s: string }) => <span className={`st ${tone[s] ?? "off"}`}>{s[0].toUpperCase() + s.slice(1)}</span>;

export function Chips<T extends string>({ options, value, onChange }: { options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="chips" role="group" aria-label="Filter">
      {options.map((o) => <button key={o} type="button" className={`chip ${o === value ? "on" : ""}`} aria-pressed={o === value} onClick={() => onChange(o)}>{o}</button>)}
    </div>
  );
}

export function Confirm({ title, text, action, onConfirm, onClose }: { title: string; text: string; action: string; onConfirm: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className="dialog" onClose={onClose}>
      <h2 className="h3">{title}</h2>
      <p className="body">{noOrphan(text)}</p>
      <div className="row">
        <button type="button" className="btn sm" onClick={() => { onConfirm(); onClose(); }}>{action}</button>
        <button type="button" className="btn-o sm" onClick={onClose}>Keep as is</button>
      </div>
    </dialog>
  );
}

export function Missing({ what, href }: { what: string; href: string }) {
  return (
    <div className="wrap section center">
      <h1 className="h2">That {what} is not here.</h1>
      <Link className="btn" href={href}>Go back</Link>
    </div>
  );
}

/** Shrinks an uploaded picture so it fits in browser storage for the demo. */
export function UploadButton({ label, onPick, multiple }: { label: string; onPick: (dataUrl: string, name: string) => void; multiple?: boolean }) {
  async function read(file: File) {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 1000 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    onPick(c.toDataURL("image/jpeg", 0.72), file.name.replace(/\.\w+$/, ""));
  }
  return (
    <label className="btn-o sm upload">
      {label}
      <input type="file" accept="image/*" multiple={multiple} onChange={async (e) => { for (const f of Array.from(e.target.files ?? [])) await read(f); e.target.value = ""; }} />
    </label>
  );
}
