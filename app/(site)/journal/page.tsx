"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { PostCard } from "@/components/Cards";
import { Chips, PageHead } from "@/components/ui";
import { isLive } from "@/lib/format";

export default function Journal() {
  const { data } = useStore();
  const [topic, setTopic] = useState("All");
  const [count, setCount] = useState(6);
  const live = data.posts.filter(isLive).sort((a, b) => b.date.localeCompare(a.date));
  const list = live.filter((p) => topic === "All" || p.topic === topic);
  return (
    <div className="wrap section">
      <PageHead eyebrow="The Journal" title="Read slowly," accent="live gently." lede="Short reads on movement, rest and looking after yourself." />
      <Chips options={["All", ...Array.from(new Set(live.map((p) => p.topic)))]} value={topic} onChange={(t) => { setTopic(t); setCount(6); }} />
      <div className="cards" key={topic}>{list.slice(0, count).map((p, i) => <PostCard key={p.id} p={p} i={i} />)}</div>
      {count < list.length && <button type="button" className="btn-o" style={{ alignSelf: "center" }} onClick={() => setCount(count + 3)}>Load more stories</button>}
    </div>
  );
}
