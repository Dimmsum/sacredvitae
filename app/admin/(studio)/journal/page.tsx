import { AdminStories } from "@/components/admin/JournalList";
import { requireAdmin } from "@/lib/server/auth";
import { allPosts } from "@/lib/server/queries";
import { today } from "@/lib/format";

export default async function Page() {
  await requireAdmin();
  return <AdminStories posts={await allPosts()} today={today()} />;
}
