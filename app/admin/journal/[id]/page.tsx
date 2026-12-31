"use client";
import { useParams, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { uid, useStore } from "@/lib/store";
import type { Post, PostStatus } from "@/lib/types";
import { Studio } from "@/components/AdminChrome";
import { Field, Missing, Photo, UploadButton } from "@/components/ui";
import { today } from "@/lib/format";

const blank: Post = { id: "", title: "", preview: "", body: "", topic: "Movement", author: "Kyra", date: "", cover: "", status: "draft", featured: false };

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const { data } = useStore();
  const found = id === "new" ? blank : data.posts.find((p) => p.id === id);
  return found ? <Editor key={id} initial={found} /> : <Missing what="story" href="/admin/journal" />;
}

function Editor({ initial }: { initial: Post }) {
  const { update, toast } = useStore();
  const router = useRouter();
  const [p, setP] = useState(initial);
  const area = useRef<HTMLTextAreaElement>(null);
  const set = <K extends keyof Post>(k: K, v: Post[K]) => setP((x) => ({ ...x, [k]: v }));

  function save(status: PostStatus, message: string, then?: (id: string) => string) {
    if (!p.title.trim()) return toast("Give the story a title first");
    if (status === "published" && !p.body.trim()) return toast("Write something before publishing");
    let date = p.date || today();
    if (status === "published") status = date > today() ? "scheduled" : "published";
    const next: Post = { ...p, date, status, id: p.id || uid(), featured: p.featured && status !== "archived" };
    update((d) => ({ ...d, posts: [...d.posts.filter((x) => x.id !== next.id).map((x) => (next.featured ? { ...x, featured: false } : x)), next] }));
    setP(next);
    toast(status === "scheduled" ? "Scheduled" : message);
    router.replace(then ? then(next.id) : `/admin/journal/${next.id}`);
  }
  /** Adds the editor's markup at the start of a new paragraph. */
  function insert(mark: string) {
    const at = area.current?.selectionStart ?? p.body.length;
    const before = p.body.slice(0, at).replace(/\n*$/, "");
    set("body", `${before}${before ? "\n\n" : ""}${mark}${p.body.slice(at)}`);
    area.current?.focus();
  }

  return (
    <Studio title={initial.id ? "Edit story" : "Write a story"} sub={`Status: ${p.status}. Changes are kept when you save.`}
      actions={<>
        {p.id && <button type="button" className="btn-o sm" onClick={() => save("archived", "Archived", () => "/admin/journal")}>Archive</button>}
        <button type="button" className="btn-o sm" onClick={() => save("draft", "Draft saved")}>Save draft</button>
        <button type="button" className="btn-o sm" onClick={() => save(p.status, "Saved", (i) => `/journal/${i}?preview`)}>Preview</button>
        <button type="button" className="btn sm" onClick={() => save("published", "Published")}>Publish</button>
      </>}>
      <div className="split">
        <div className="main">
          <div className="card">
            <Field label="Title"><input className="fi" value={p.title} onChange={(x) => set("title", x.target.value)} /></Field>
            <Field label="Short preview" hint="Shown on story cards. Keep it to one line."><input className="fi" value={p.preview} onChange={(x) => set("preview", x.target.value)} /></Field>
            <div className="chips">
              <button type="button" className="chip" onClick={() => insert("## ")}>Heading</button>
              <button type="button" className="chip" onClick={() => insert("> ")}>Quote</button>
              <button type="button" className="chip" onClick={() => insert("- ")}>List</button>
            </div>
            <Field label="Story" hint="Leave a blank line between paragraphs."><textarea ref={area} className="fi" style={{ minHeight: 420 }} value={p.body} onChange={(x) => set("body", x.target.value)} /></Field>
          </div>
        </div>
        <div className="side stack">
          <div className="card"><span className="lab">Cover photo</span><Photo src={p.cover} ratio="4 / 3" label="No cover yet" /><UploadButton label="Change photo" onPick={(u) => set("cover", u)} /></div>
          <div className="card">
            <Field label="Topic"><select className="fi" value={p.topic} onChange={(x) => set("topic", x.target.value)}>{["Movement", "Community", "Mind & Soul", "Nutrition", "Beauty"].map((t) => <option key={t}>{t}</option>)}</select></Field>
            <Field label="Author"><input className="fi" value={p.author} onChange={(x) => set("author", x.target.value)} /></Field>
            <Field label="Publish on" hint="A future date schedules it."><input className="fi" type="date" value={p.date} onChange={(x) => set("date", x.target.value)} /></Field>
            <label className="check"><input type="checkbox" checked={p.featured} onChange={(x) => set("featured", x.target.checked)} /><span>Feature on the home page</span></label>
          </div>
        </div>
      </div>
    </Studio>
  );
}
