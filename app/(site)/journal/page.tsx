import { JournalList } from "@/components/JournalList";
import { PageHead } from "@/components/ui";
import { livePosts } from "@/lib/server/queries";

export const metadata = { title: "Journal" };

export default async function Journal() {
  const posts = await livePosts();
  return (
    <div className="wrap section">
      <PageHead eyebrow="The Journal" title="Read slowly," accent="live gently." lede="Short reads on movement, rest and looking after yourself." />
      <JournalList posts={posts} />
    </div>
  );
}
