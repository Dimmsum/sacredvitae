"use client";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { Field, PageHead, Photo, Reveal } from "@/components/ui";
import { noOrphan } from "@/lib/format";

export default function About() {
  const { data: { site }, toast } = useStore();
  const [sent, setSent] = useState(false);
  return (
    <>
      <div className="wrap section">
        <PageHead eyebrow="About" title="Care," accent="made sacred." lede="Sacred Vitae is a beauty and wellness space in Jamaica, named for the spirit of the lignum vitae." />
        <div className="split" style={{ alignItems: "center" }}>
          <Reveal className="side"><Photo src={site.portrait} alt={site.founder} ratio="4 / 5" label="Portrait of the founder" /></Reveal>
          <Reveal className="main stack" i={1}>
            <h2 className="h2">Hello, I am <em>{site.founder}.</em></h2>
            <p className="lede">{noOrphan(site.story)}</p>
          </Reveal>
        </div>
      </div>
      <section className="sand">
        <div className="wrap section">
          <PageHead as="h2" title="What we" accent="hold close." />
          <div className="cards">{site.values.map((v, i) => <Reveal key={i} i={i}><div className="card lift"><h3 className="h3">{v.title}</h3><p className="body">{noOrphan(v.text)}</p></div></Reveal>)}</div>
        </div>
      </section>
      <section id="contact" className="wrap section">
        <div className="split">
          <Reveal className="side stack">
            <h2 className="h2">Say <em>hello.</em></h2>
            <p className="lede">Questions, collaborations or a venue to share? Write&nbsp;to&nbsp;us.</p>
            <p className="small">{site.email}<br />{site.phone}<br />{site.instagram}<br />Kingston, Jamaica</p>
          </Reveal>
          <Reveal className="main" i={1}>
            {sent ? (
              <div className="card"><p className="eyebrow">Message sent</p><p className="h3">Thank you. We will write back soon.</p><button type="button" className="btn-o sm" style={{ alignSelf: "flex-start" }} onClick={() => setSent(false)}>Send another</button></div>
            ) : (
              <form className="card" onSubmit={(e) => { e.preventDefault(); setSent(true); toast("Demo: message not really sent"); }}>
                <Field label="Name"><input className="fi" required /></Field>
                <Field label="Email"><input className="fi" type="email" required /></Field>
                <Field label="Message"><textarea className="fi" required /></Field>
                <p className="hint">We use these details only to reply. <Link href="/privacy">Privacy notice</Link></p>
                <button type="submit" className="btn" style={{ alignSelf: "flex-start" }}>Send message</button>
              </form>
            )}
          </Reveal>
        </div>
      </section>
    </>
  );
}
