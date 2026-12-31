"use client";
import { useStore } from "@/lib/store";
import { EventRow, Featured } from "@/components/Cards";
import { PageHead, Photo, Reveal } from "@/components/ui";
import { shortDate, today } from "@/lib/format";

export default function Events() {
  const { data } = useStore();
  const pub = data.events.filter((e) => e.status === "published");
  const up = pub.filter((e) => e.date >= today()).sort((a, b) => a.date.localeCompare(b.date));
  const past = pub.filter((e) => e.date < today()).sort((a, b) => b.date.localeCompare(a.date));
  const next = up[0];
  return (
    <>
      <div className="wrap section">
        <PageHead eyebrow="What's on" title="Come" accent="move with us." lede="Pick a date, save your spot and bring a friend." />
        {next ? <Featured e={next} data={data} eyebrow="Next gathering" /> : <p className="lede">New dates are on the way.</p>}
        {up.length > 1 && (
          <div className="stack">
            <h2 className="h3">Also coming up</h2>
            {up.slice(1).map((e, i) => <EventRow key={e.id} e={e} data={data} i={i} />)}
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
