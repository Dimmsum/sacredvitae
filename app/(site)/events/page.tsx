import { EventRow, Featured } from "@/components/Cards";
import { PageHead, Photo, Reveal } from "@/components/ui";
import { publicEvents } from "@/lib/server/queries";
import { shortDate, today } from "@/lib/format";

export const metadata = { title: "Events" };

export default async function Events() {
  const pub = await publicEvents();
  const up = pub.filter((e) => e.date >= today());
  const past = pub.filter((e) => e.date < today()).reverse();
  const next = up[0];
  return (
    <>
      <div className="wrap section">
        <PageHead eyebrow="What's on" title="Come" accent="move with us." lede="Pick a date, save your spot and bring a friend." />
        {next ? <Featured e={next} eyebrow="Next gathering" /> : <p className="lede">New dates are on the way.</p>}
        {up.length > 1 && (
          <div className="stack">
            <h2 className="h3">Also coming up</h2>
            {up.slice(1).map((e, i) => <EventRow key={e.id} e={e} i={i} />)}
          </div>
        )}
      </div>
      {past.length > 0 && (
        <section className="sand">
          <div className="wrap section">
            <PageHead as="h2" title="Past" accent="gatherings." />
            <div className="cards">
              {past.flatMap((e) => (e.pastPhotos.length ? e.pastPhotos : [e.cover]).map((src, j) => ({ e, src, key: e.id + j }))).map(({ e, src, key }, i) => (
                <Reveal key={key} i={i}>
                  <figure className="stack" style={{ margin: 0, gap: 10 }}><Photo src={src} alt={e.title} ratio="4 / 3" /><figcaption className="small">{e.title} · {shortDate(e.date)}</figcaption></figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
