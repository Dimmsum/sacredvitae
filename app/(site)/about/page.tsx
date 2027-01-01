import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import { Icon } from "@/components/Icon";
import { Photo, Reveal } from "@/components/ui";
import { getSite } from "@/lib/server/queries";
import { parseStory } from "@/lib/story";
import { noOrphan } from "@/lib/format";
import "./about.css";

export const metadata = { title: "About" };

/** *Starred* words are set in the violet italic. */
const accent = (text: string) => text.split(/\*(.+?)\*/).map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part));
const para = (text: string, i: number) => <p key={i}>{noOrphan(text)}</p>;

export default async function About() {
  const site = await getSite();
  const { headline, intro, sections } = parseStory(site.story);
  // The one section with a starred heading sits beside the second photo.
  const feature = sections.findIndex((s) => s.heading.includes("*"));
  return (
    <>
      <div className="about">
        <section className="ab-row ab-end">
          <div className="ab-in hero-in">
            <h1>{accent(headline || `Hi, I’m *${site.founder}.*`)}</h1>
            {intro.map(para)}
          </div>
          <div className="zoom"><Photo src={site.portrait || "/photos/about-portrait.jpg"} alt={`${site.founder}, founder of Sacred Vitae`} className="ab-portrait" /></div>
        </section>
        {sections.map((s, i) => i === feature ? (
          <Reveal key={i} className="ab-row ab-end">
            <div className="ab-in"><h2>{accent(s.heading)}</h2>{s.paras.map(para)}</div>
            <div className="zoom"><Photo src="/photos/about-mat.jpg" alt={`${site.founder} on a black mat, lifting one leg behind her`} className="ab-mat" /></div>
          </Reveal>
        ) : (
          <section key={i} className="ab-row">
            <h2>{accent(s.heading)}</h2>
            <Reveal className="ab-col">{s.paras.map(para)}</Reveal>
          </section>
        ))}
        <section className="ab-row ab-sign">
          <Reveal className="ab-col">
            <p>With love,<span className="sig">{site.founder}</span></p>
            <Link className="btn" href="/events">Come move with me <Icon name="arrow" /></Link>
          </Reveal>
        </section>
      </div>
      <section id="contact" className="about sand ab-contact">
        <div className="ab-row">
          <Reveal className="ab-in">
            <h2>Say hello</h2>
            <p>Questions, collaborations or a venue to share? Write&nbsp;to&nbsp;us.</p>
            <p className="details">{[site.email, site.phone, site.instagram && `Instagram ${site.instagram}`, "Kingston, Jamaica"].filter(Boolean).join("\n")}</p>
          </Reveal>
          <Reveal className="ab-col ab-form" i={1}><ContactForm /></Reveal>
        </div>
      </section>
    </>
  );
}
