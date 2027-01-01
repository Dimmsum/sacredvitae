"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { deletePost, savePost } from "@/lib/actions/admin";
import type { Post, PostStatus } from "@/lib/types";
import { Studio } from "@/components/AdminChrome";
import { Confirm, Field, Photo } from "@/components/ui";
import { UploadButton } from "@/components/upload";
import { useAction, useUnsaved } from "@/components/useAction";
import { TOPICS } from "@/lib/format";
import { Editor } from "./Editor";

export function PostEditor({ initial }: { initial: Post }) {
  const router = useRouter();
  const { run, busy, toast } = useAction();
  const [p, setP] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [asking, setAsking] = useState(false);
  const dirty = JSON.stringify(p) !== JSON.stringify(saved);
  useUnsaved(dirty);
  const set = <K extends keyof Post>(k: K, v: Post[K]) => setP((x) => ({ ...x, [k]: v }));
  const live = saved.status === "published" || saved.status === "scheduled";

  async function save(status: PostStatus, then?: "preview" | "list") {
    if (!p.title.trim()) return toast("Give the story a title first");
    const sent = p;
    const r = await run(savePost({ ...sent, status }), { quiet: then === "preview" });
    if (!r) return;
    const result = { id: r.id, slug: r.slug, status: r.status as PostStatus, date: r.date };
    setP((x) => ({ ...x, ...result }));
    setSaved({ ...sent, ...result });
    if (then === "preview") router.push(`/admin/preview/journal/${r.id}`);
    else if (then === "list") router.push("/admin/journal");
    else if (!initial.id) router.replace(`/admin/journal/${r.id}`);
  }

  return (
    <Studio title={initial.id ? "Edit story" : "Write a story"} sub={`Status: ${saved.status}.${dirty ? " You have unsaved changes." : ""}`}
      actions={<>
        {p.id && <button type="button" className="textbtn" disabled={busy} onClick={() => setAsking(true)}>Delete</button>}
        {p.id && saved.status !== "archived" && <button type="button" className="btn-o sm" disabled={busy} onClick={() => save("archived", "list")}>Archive</button>}
        <button type="button" className="btn-o sm" disabled={busy} onClick={() => save("draft")}>{live ? "Unpublish" : "Save draft"}</button>
        <button type="button" className="btn-o sm" disabled={busy} onClick={() => save(saved.status, "preview")}>{live ? "Save and preview" : "Preview"}</button>
        <button type="button" className="btn sm" disabled={busy} onClick={() => save("published")}>{live ? "Publish changes" : "Publish"}</button>
      </>}>
      <div className="split">
        <div className="main">
          <div className="card">
            <Field label="Title"><input className="fi" maxLength={160} value={p.title} onChange={(x) => set("title", x.target.value)} /></Field>
            <Field label="Short preview" hint="Shown on story cards. Keep it to one line."><input className="fi" maxLength={300} value={p.preview} onChange={(x) => set("preview", x.target.value)} /></Field>
            <span className="lab">Story</span>
            <Editor value={initial.bodyHtml} onChange={(h) => set("bodyHtml", h)} />
          </div>
        </div>
        <div className="side stack">
          <div className="card"><span className="lab">Cover photo</span><Photo src={p.cover} ratio="4 / 3" label="No cover yet" /><UploadButton label="Change photo" onPick={(u) => set("cover", u)} /></div>
          <div className="card">
            <Field label="Topic"><select className="fi" value={p.topic} onChange={(x) => set("topic", x.target.value)}>{TOPICS.map((t) => <option key={t}>{t}</option>)}</select></Field>
            <Field label="Author"><input className="fi" maxLength={80} value={p.author} onChange={(x) => set("author", x.target.value)} /></Field>
            <Field label="Publish on" hint="Pick a future date, then press Publish to schedule."><input className="fi" type="date" value={p.date} onChange={(x) => set("date", x.target.value)} /></Field>
            <label className="check"><input type="checkbox" checked={p.featured} onChange={(x) => set("featured", x.target.checked)} /><span>Feature on the home page</span></label>
          </div>
        </div>
      </div>
      {asking && <Confirm title="Delete this story?" text={`“${saved.title}” is removed for good.`} action="Delete story" onClose={() => setAsking(false)} onConfirm={async () => { if (await run(deletePost(p.id))) { setSaved(p); router.replace("/admin/journal"); } }} />}
    </Studio>
  );
}
