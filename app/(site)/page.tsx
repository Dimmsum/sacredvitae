"use client";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { SiteHeader } from "@/components/SiteChrome";
import { EventRow, Featured, PostCard } from "@/components/Cards";
import { PageHead, Photo, Reveal } from "@/components/ui";
import { isLive, noOrphan, readTime, today } from "@/lib/format";

export default function Home() {
  const { data } = useStore();
  const posts = data.posts.filter(isLive).sort((a, b) => b.date.localeCompare(a.date));
  const lead = posts.find((p) => p.featured) ?? posts[0];
  const upcoming = data.events.filter((e) => e.status === "published" && e.date >= today()).sort((a, b) => a.date.localeCompare(b.date));
  const feat = upcoming.find((e) => e.featured) ?? upcoming[0];
  const wall = data.moments.filter((m) => m.show);
  const { site } = data;
  return (
    <>
      <section className="hero">
        <Photo src={site.heroImage} alt="A rooftop Pilates class in Kingston" className="bg hero-img" label="" />
        <div className="shade" aria-hidden="true" />
        <SiteHeader overlay />
        <div className="hero-copy hero-in">
          <h1 className="display">{noOrphan(site.headline)}</h1>
          <p className="lede">{noOrphan(site.subline)}</p>
          <div className="row" style={{ justifyContent: "center" }}>
            <a className="btn-l" href="#journal">Read the journal</a>
            <a className="btn-ol" href="#events">Upcoming events</a>
          </div>
        </div>
        <a href="#journal" className="cue" aria-label="Scroll to read more"><span className="cue-dot" /></a>
      </section>

      <section id="journal" className="wrap section">
        <div className="row between">
          <PageHead as="h2" eyebrow="The Journal" title="Read slowly," accent="live gently." />
          <Link className="tlink" href="/journal">All stories →</Link>
        </div>
        {lead && (
          <Reveal>
            <Link className="post split" href={`/journal/${lead.id}`} style={{ flexDirection: "row", alignItems: "center" }}>
              <span className="main zoom"><Photo src={lead.cover} ratio="4 / 3" /></span>
              <span className="side stack" style={{ flexBasis: 380 }}>
                <span className="eyebrow">Featured story</span>
                <span className="h2">{noOrphan(lead.title)}</span>
                <span className="lede">{noOrphan(lead.preview)}</span>
                <span className="meta">{lead.topic} · {readTime(lead.body)}</span>
                <span className="btn" style={{ alignSelf: "flex-start" }}>Read the story</span>
              </span>
            </Link>
          </Reveal>
        )}
        <div className="cards">{posts.filter((p) => p !== lead).slice(0, 6).map((p, i) => <PostCard key={p.id} p={p} i={i} />)}</div>
      </section>

      <section id="events" className="sand">
        <div className="wrap section">
          <div className="row between">
            <PageHead as="h2" eyebrow="What's on" title="Come" accent="move with us." />
            <Link className="tlink" href="/events">All events →</Link>
          </div>
          {feat ? <Featured e={feat} data={data} eyebrow="Featured event" /> : <p className="lede">New dates are on the way.</p>}
          <div className="stack">{upcoming.filter((e) => e !== feat).map((e, i) => <EventRow key={e.id} e={e} data={data} i={i} />)}</div>
        </div>
      </section>

      {wall.length > 0 && (
        <section id="moments" style={{ background: "#43295F", overflow: "hidden", paddingBlock: "88px 72px" }}>
          <Reveal className="wrap stack">
            <p className="eyebrow" style={{ color: "#E9CF95" }}>Moments</p>
            <h2 className="h2" style={{ color: "#FCF8EE" }}>From our last <em style={{ color: "#E3D9EE" }}>gathering.</em></h2>
          </Reveal>
          <div className="ribbonbox">
            <div className="ribbon">
              {[...wall, ...wall].map((m, i) => (
                <figure key={i} className="pr" aria-hidden={i >= wall.length} style={{ "--r": `${[-2, 1.5, -1, 2][i % 4]}deg` } as React.CSSProperties}>
                  <Photo src={m.src} alt={m.caption} />
                  <figcaption className="hand">{m.caption}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
