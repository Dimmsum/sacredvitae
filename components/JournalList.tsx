"use client";
import { useState } from "react";
import type { Post } from "@/lib/types";
import { PostCard } from "./Cards";
import { Chips } from "./ui";

export function JournalList({ posts }: { posts: Post[] }) {
  const [topic, setTopic] = useState("All");
  const [count, setCount] = useState(6);
  const list = posts.filter((p) => topic === "All" || p.topic === topic);
  return (
    <>
      <Chips options={["All", ...Array.from(new Set(posts.map((p) => p.topic)))]} value={topic} onChange={(t) => { setTopic(t); setCount(6); }} />
      <div className="cards" key={topic}>{list.slice(0, count).map((p, i) => <PostCard key={p.id} p={p} i={i} />)}</div>
      {count < list.length && <button type="button" className="btn-o" style={{ alignSelf: "center" }} onClick={() => setCount(count + 3)}>Load more stories</button>}
    </>
  );
}
