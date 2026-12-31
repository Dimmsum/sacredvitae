import { ContactForm } from "@/components/ContactForm";
import { PageHead, Photo, Reveal } from "@/components/ui";
import { getSite } from "@/lib/server/queries";
import { noOrphan } from "@/lib/format";

export const metadata = { title: "About" };

export default async function About() {
  const site = await getSite();
  return (
    <>
      <div className="wrap section">
        <PageHead eyebrow="About" title="Care," accent="made sacred." lede="Sacred Vitae is a beauty and wellness space in Jamaica, named for the spirit of the lignum vitae." />
        <div className="split" style={{ alignItems: "flex-start" }}>
          <Reveal className="side"><Photo src={site.portrait} alt={site.founder} ratio="4 / 5" label="Portrait of the founder" /></Reveal>
          <Reveal className="main stack" i={1}>
            <h2 className="h2">About <em>SacredVitae</em></h2>
            <div className="prose">{site.story.split(/\n\s*\n/).map((p, i) => <p key={i} style={{ whiteSpace: "pre-line" }}>{noOrphan(p)}</p>)}</div>
          </Reveal>
        </div>
      </div>
      <section className="sand">
        <div className="wrap section">
          <PageHead as="h2" title="What we" accent="hold close." />
          <div className="cards">{site.values.filter((v) => v.title).map((v, i) => <Reveal key={i} i={i}><div className="card lift"><h3 className="h3">{v.title}</h3><p className="body">{noOrphan(v.text)}</p></div></Reveal>)}</div>
        </div>
      </section>
      <section id="contact" className="wrap section">
        <div className="split">
          <Reveal className="side stack">
            <h2 className="h2">Say <em>hello.</em></h2>
            <p className="lede">Questions, collaborations or a venue to share? Write&nbsp;to&nbsp;us.</p>
            <p className="small">{site.email}<br />{site.phone}<br />{site.instagram}<br />Kingston, Jamaica</p>
          </Reveal>
          <Reveal className="main" i={1}><ContactForm /></Reveal>
        </div>
      </section>
    </>
  );
}
