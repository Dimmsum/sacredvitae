"use client";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useStore } from "@/lib/store";
import { PostCard } from "@/components/Cards";
import { Prose } from "@/components/Prose";
import { Missing, PageHead, Photo, Reveal } from "@/components/ui";
import { isLive, readTime, shortDate } from "@/lib/format";

function Story() {
  const { id } = useParams<{ id: string }>();
  const preview = useSearchParams().has("preview");
  const { data } = useStore();
  const p = data.posts.find((x) => x.id === id);
  if (!p || (!isLive(p) && !preview)) return <Missing what="story" href="/journal" />;
  return (
    <>
      <div className="wrap section tight">
        {preview && !isLive(p) && <p className="st wait" style={{ alignSelf: "flex-start" }}>Preview: only you can see this</p>}
        <PageHead eyebrow={p.topic} title={p.title} />
        <p className="meta">By {p.author} · {shortDate(p.date)} · {readTime(p.body)}</p>
        <Reveal><Photo src={p.cover} ratio="21 / 9" className="cover" /></Reveal>
      </div>
      <Reveal className="wrap section tight narrow"><Prose body={p.body} /></Reveal>
      <section className="sand">
        <div className="wrap section">
          <PageHead as="h2" title="Keep" accent="reading." />
          <div className="cards">{data.posts.filter((x) => isLive(x) && x.id !== p.id).slice(0, 3).map((x, i) => <PostCard key={x.id} p={x} i={i} />)}</div>
        </div>
      </section>
    </>
  );
}
export default function Page() { return <Suspense><Story /></Suspense>; }
