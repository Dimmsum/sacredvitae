import type { Post } from "@/lib/types";
import { isLive, readTime, shortDate } from "@/lib/format";
import { cleanStory } from "@/lib/server/sanitize";
import { PostCard } from "./Cards";
import { PageHead, Photo, Reveal } from "./ui";

/** Server only: the story HTML is cleaned again before it is put on the page. */
export function StoryView({ p, more, preview }: { p: Post; more: Post[]; preview?: boolean }) {
  return (
    <>
      <div className="wrap section tight">
        {preview && !isLive(p) && <p className="st wait" style={{ alignSelf: "flex-start" }}>Preview: only you can see this</p>}
        <PageHead eyebrow={p.topic} title={p.title} />
        <p className="meta">By {p.author} · {shortDate(p.date)} · {readTime(p.bodyHtml)}</p>
        <Reveal><Photo src={p.cover} ratio="21 / 9" className="cover" /></Reveal>
      </div>
      <div className="wrap section tight narrow"><div className="prose" dangerouslySetInnerHTML={{ __html: cleanStory(p.bodyHtml) }} /></div>
      {more.length > 0 && (
        <section className="sand">
          <div className="wrap section">
            <PageHead as="h2" title="Keep" accent="reading." />
            <div className="cards">{more.map((x, i) => <PostCard key={x.id} p={x} i={i} />)}</div>
          </div>
        </section>
      )}
    </>
  );
}
