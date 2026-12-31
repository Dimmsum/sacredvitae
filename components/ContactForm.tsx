"use client";
import Link from "next/link";
import { useState } from "react";
import { sendMessage } from "@/lib/actions/public";
import { Field, Honeypot } from "./ui";

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const values = Object.fromEntries(new FormData(ev.currentTarget));
    setBusy(true); setError("");
    try {
      const r = await sendMessage(values);
      if (r.ok) setSent(true); else setError(r.error ?? "Something went wrong.");
    } catch {
      setError("We could not send that. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) return <div className="card"><p className="eyebrow">Message sent</p><p className="h3">Thank you. We will write back soon.</p><button type="button" className="btn-o sm" style={{ alignSelf: "flex-start" }} onClick={() => setSent(false)}>Send another</button></div>;
  return (
    <form className="card" onSubmit={submit}>
      <Field label="Name"><input className="fi" name="name" required maxLength={120} autoComplete="name" /></Field>
      <Field label="Email"><input className="fi" name="email" type="email" required maxLength={200} autoComplete="email" /></Field>
      <Field label="Message"><textarea className="fi" name="message" required maxLength={4000} /></Field>
      <Honeypot />
      <p className="hint">We use these details only to reply. <Link href="/privacy">Privacy notice</Link></p>
      {error && <p className="err" role="alert">{error}</p>}
      <button type="submit" className="btn" style={{ alignSelf: "flex-start" }} disabled={busy}>{busy ? "Sending…" : "Send message"}</button>
    </form>
  );
}
