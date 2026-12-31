"use client";
import Link from "next/link";
import { useState } from "react";
import { deletePost, setPostArchived } from "@/lib/actions/admin";
import type { Post, PostStatus } from "@/lib/types";
import { Studio, Table } from "@/components/AdminChrome";
import { Chips, Confirm, Status } from "@/components/ui";
import { useAction } from "@/components/useAction";
import { shortDate } from "@/lib/format";

const tabs = ["All", "Published", "Scheduled", "Drafts", "Archived"] as const;

export function AdminStories({ posts, today }: { posts: Post[]; today: string }) {
  const [tab, setTab] = useState<(typeof tabs)[number]>("All");
  const [doomed, setDoomed] = useState<Post | null>(null);
  const { run, busy } = useAction();
  const shown = (p: Post): PostStatus => (p.status === "scheduled" && p.date <= today ? "published" : p.status);
  const list = posts.filter((p) => tab === "All" || shown(p) === (tab === "Drafts" ? "draft" : tab.toLowerCase()));
  return (
    <Studio title="Journal" sub="Write, schedule and tidy your stories." actions={<Link className="btn sm" href="/admin/journal/new">New story</Link>}>
      <Chips options={tabs} value={tab} onChange={setTab} />
      <Table head={["Story", "Topic", "Status", "Date", "Home page", "", ""]} rows={list.map((p) => ({ key: p.id, cells: [
        p.title, p.topic, <Status key="s" s={shown(p)} />, p.date ? shortDate(p.date) : "–",
        p.featured ? <Status key="f" s="featured" /> : shown(p) === "published" ? "Listed" : "Hidden",
        <Link key="e" className="tlink" href={`/admin/journal/${p.id}`}>Edit</Link>,
        p.status === "archived"
          ? <div key="a" className="row" style={{ flexWrap: "nowrap" }}><button type="button" className="btn-o sm" disabled={busy} onClick={() => run(setPostArchived(p.id, false))}>Restore</button><button type="button" className="textbtn" onClick={() => setDoomed(p)}>Delete</button></div>
          : <button key="a" type="button" className="btn-o sm" disabled={busy} onClick={() => run(setPostArchived(p.id, true))}>Archive</button>,
      ] }))} />
      {doomed && <Confirm title="Delete this story?" text={`“${doomed.title}” is removed for good.`} action="Delete story" onClose={() => setDoomed(null)} onConfirm={() => run(deletePost(doomed.id))} />}
    </Studio>
  );
}
