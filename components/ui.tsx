"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { noOrphan } from "@/lib/format";
import { Icon, type IconName } from "./Icon";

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

const tone: Record<string, string> = { published: "ok", going: "ok", scheduled: "vi", featured: "vi", waitlist: "wait", full: "wait", draft: "off", archived: "off", cancelled: "off", sent: "ok", logged: "off", queued: "wait", failed: "wait" };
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

/** Hidden from people; bots tend to fill it in, and the server then rejects the form. */
export const Honeypot = () => (
  <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: -9999, width: 1, height: 1, opacity: 0 }} />
);

/** An icon-only action. The label is its tooltip and what screen readers announce. */
export function IconAction({ icon, label, href, onClick, disabled, danger }: { icon: IconName; label: string; href?: string; onClick?: () => void; disabled?: boolean; danger?: boolean }) {
  const props = { className: `ibtn ${danger ? "danger" : ""}`, title: label, "aria-label": label };
  const icn = <Icon name={icon} size={18} />;
  return href ? <Link {...props} href={href}>{icn}</Link> : <button {...props} type="button" disabled={disabled} onClick={onClick}>{icn}</button>;
}
