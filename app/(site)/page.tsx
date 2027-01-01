import Link from "next/link";
import { SiteHeader } from "@/components/SiteChrome";
import { spotsLabel } from "@/components/Cards";
import { Icon } from "@/components/Icon";
import { Photo, Reveal } from "@/components/ui";
import { pickGathering } from "@/lib/gathering";
import { publicEvents } from "@/lib/server/queries";
import { contact, founder, moments } from "@/lib/content";
import { dayNum, month, noOrphan, time, today, weekday } from "@/lib/format";
import "./home.css";

const promises = [
  { icon: "sprout", title: "Start anywhere", text: "Every movement has a gentler option." },
  { icon: "clock", title: "Take your time", text: "Small habits that fit a busy week." },
  { icon: "people", title: "Never do it alone", text: "There is a friendly face on the next mat." },
] as const;

export default async function Home() {
  const events = await publicEvents();
  const gathering = pickGathering(events, today());
  const next = gathering?.event;
  const left = next ? next.capacity - next.taken : 0;
  const canJoin = next && !gathering.past && next.open && (left > 0 || next.waitlist);
  return (
    <div className="home">
      <section className="hero">
        <Photo src="/photos/hero.jpg" alt="A rooftop Pilates class in Kingston with green hills behind" className="bg hero-img" label="" />
        <div className="shade" aria-hidden="true" />
        <SiteHeader overlay />
        <div className="hero-copy hero-in">
          <h1 className="display">A softer way<br />to <em>wellness.</em></h1>
          <p className="lede">Stories, gatherings and small steps towards a healthier, happier&nbsp;you.</p>
          <div className="row" style={{ justifyContent: "center", gap: 14 }}>
            <Link className="btn-l" href="/journal"><Icon name="book" />Read the Journal</Link>
            <Link className="btn-ol" href="/events"><Icon name="calendar" />Upcoming events</Link>
          </div>
        </div>
        <a href="#next" className="scrollcue" aria-label="Scroll to read more">
          <span>Scroll to read more</span>
          <span className="mouse" aria-hidden="true"><span className="cue-dot" /></span>
        </a>
      </section>

      <section id="next" className="duo">
        <div className="half zoom tall"><Photo src="/photos/stretch.jpg" alt="A woman in a deep side stretch, one arm reaching overhead" position="center 30%" /></div>
        <Reveal className="pane" style={{ gap: 48 }}>
          <h2 className="h2 big">Feel good in <em>your own skin.</em></h2>
          <div className="proms">
            {promises.map((p) => (
              <div key={p.title} className="prom">
                <Icon name={p.icon} size={34} />
                <div><h3 className="h3">{p.title}</h3><p className="body">{p.text}</p></div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="duo plum">
        <Reveal className="pane">
          <h2 className="h2 huge">Hello,<br />I am <em>{founder}.</em></h2>
          <p className="lede">I started Sacred Vitae to make room for slower, kinder ways of looking after ourselves. No pressure and no perfect&nbsp;routine.</p>
          <Link className="btn-ol" href="/about" style={{ alignSelf: "flex-start" }}>Read my story <Icon name="arrow" /></Link>
        </Reveal>
        <div className="half zoom portrait"><Photo src="/photos/portrait.jpg" alt={`${founder}, founder of Sacred Vitae`} position="center 10%" /></div>
      </section>

      {next && (
        <section className="gathering">
          <Reveal className="wrap inner">
            <p className="when"><b>{dayNum(next.date)}</b><span>{weekday(next.date)}<br />{month(next.date)}<br />{next.date.slice(0, 4)}</span></p>
            <div className="what">
              <p className="eyebrow">{gathering.label}</p>
              <h2 className="h2">{noOrphan(next.title)}</h2>
              <p className="facts-line">
                <span><Icon name="clock" size={20} />{time(next.start)}{next.end && ` to ${time(next.end)}`}</span>
                {next.venue && <span><Icon name="pin" size={20} />{next.venue}</span>}
                {!gathering.past && next.price && <span>{next.price}</span>}
                {!gathering.past && <span>{spotsLabel(next).text}</span>}
              </p>
              <div className="row" style={{ gap: 14, paddingTop: 10 }}>
                <Link className="btn-l" href={canJoin ? `/events/${next.slug}/register` : `/events/${next.slug}`}>{canJoin ? (left > 0 ? "Save my spot" : "Join the waitlist") : gathering.past ? "Look back" : "See details"} <Icon name="arrow" /></Link>
                <Link className="btn-ol" href="/events">All events</Link>
              </div>
            </div>
          </Reveal>
        </section>
      )}

      <section id="moments" className="moments">
        <Reveal className="wrap head">
          <div className="stack" style={{ gap: 14 }}>
            <p className="eyebrow"><Icon name="camera" />Moments</p>
            <h2 className="h2">You will be in <em>good company.</em></h2>
          </div>
          {contact.instagram && <p className="body">Tag us to land on the wall: {contact.instagram}</p>}
        </Reveal>
        <div className="ribbonbox">
          <div className="ribbon">
            {[...moments, ...moments].map((m, i) => (
              <figure key={i} className="pr" aria-hidden={i >= moments.length} style={{ "--r": `${[-2, 1.5, -1, 2, -1.5, 1][i % moments.length % 6]}deg` } as React.CSSProperties}>
                <Photo src={m.src} alt={i < moments.length ? m.caption : ""} />
                <figcaption className="hand">{m.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="duo waiting">
        <Reveal className="pane">
          <h2 className="h2 huge">There is a mat <em>waiting.</em></h2>
          <p className="lede">See what is coming up and save yourself a space.</p>
          <div className="row" style={{ gap: 14 }}>
            <Link className="btn" href="/events">Save your spot <Icon name="arrow" /></Link>
            <Link className="btn-o" href="/journal">Read the Journal</Link>
          </div>
        </Reveal>
        <div className="half zoom"><Photo src="/photos/ring.jpg" alt="A smiling woman holding a Pilates ring out towards you" position="center 16%" /></div>
      </section>
    </div>
  );
}
