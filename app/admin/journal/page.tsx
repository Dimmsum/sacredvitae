"use client";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/lib/store";
import type { PostStatus } from "@/lib/types";
import { Studio, Table } from "@/components/AdminChrome";
import { Chips, Status } from "@/components/ui";
import { isLive, shortDate } from "@/lib/format";

const tabs = ["All", "Published", "Scheduled", "Drafts", "Archived"] as const;

export default function AdminJournal() {
  const { data, update, toast } = useStore();
  const [tab, setTab] = useState<(typeof tabs)[number]>("All");
  const shown = (p: { status: PostStatus; date: string }): PostStatus => (p.status === "scheduled" && isLive(p) ? "published" : p.status);
  const list = data.posts.filter((p) => tab === "All" || shown(p) === (tab === "Drafts" ? "draft" : tab.toLowerCase())).sort((a, b) => b.date.localeCompare(a.date));
  const setStatus = (id: string, status: PostStatus, msg: string) => {
    update((d) => ({ ...d, posts: d.posts.map((p) => (p.id === id ? { ...p, status, featured: false } : p)) }));
    toast(msg);
  };
  return (
    <Studio title="Journal" sub="Write, schedule and tidy your stories." actions={<Link className="btn sm" href="/admin/journal/new">New story</Link>}>
      <Chips options={tabs} value={tab} onChange={setTab} />
      <Table head={["Story", "Topic", "Status", "Date", "Home page", "", ""]} rows={list.map((p) => ({ key: p.id, cells: [
        p.title, p.topic, <Status key="s" s={shown(p)} />, shortDate(p.date),
        p.featured ? <Status key="f" s="featured" /> : isLive(p) ? "Listed" : "Hidden",
        <Link key="e" className="tlink" href={`/admin/journal/${p.id}`}>Edit</Link>,
        p.status === "archived"
          ? <button key="a" type="button" className="btn-o sm" onClick={() => setStatus(p.id, "draft", "Restored as a draft")}>Restore</button>
          : <button key="a" type="button" className="btn-o sm" onClick={() => setStatus(p.id, "archived", "Archived")}>Archive</button>,
      ] }))} />
    </Studio>
  );
}
