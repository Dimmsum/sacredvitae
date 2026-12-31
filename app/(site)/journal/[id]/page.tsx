import { StoryView } from "@/components/StoryView";
import { Missing } from "@/components/ui";
import { livePosts } from "@/lib/server/queries";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const posts = await livePosts();
  const p = posts.find((x) => x.slug === id);
  return p ? <StoryView p={p} more={posts.filter((x) => x.id !== p.id).slice(0, 3)} /> : <Missing what="story" href="/journal" />;
}
