import Link from "next/link";
import { StoryView } from "@/components/StoryView";
import { Missing } from "@/components/ui";
import { requireAdmin } from "@/lib/server/auth";
import { postById } from "@/lib/server/queries";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const p = await postById((await params).id);
  if (!p) return <Missing what="story" href="/admin/journal" />;
  return (
    <>
      <div className="wrap" style={{ paddingTop: 20 }}><Link className="tlink" href={`/admin/journal/${p.id}`}>← Back to editing</Link></div>
      <StoryView p={p} more={[]} preview />
    </>
  );
}
