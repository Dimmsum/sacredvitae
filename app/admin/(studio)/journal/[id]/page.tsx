import { PostEditor } from "@/components/admin/PostEditor";
import { Missing } from "@/components/ui";
import { blankPost } from "@/lib/blank";
import { requireAdmin } from "@/lib/server/auth";
import { getSite, postById } from "@/lib/server/queries";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const p = id === "new" ? { ...blankPost, author: (await getSite()).founder } : await postById(id);
  return p ? <PostEditor key={id} initial={p} /> : <Missing what="story" href="/admin/journal" />;
}
