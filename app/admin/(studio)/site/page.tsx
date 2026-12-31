import { SiteEditor } from "@/components/admin/SiteEditor";
import { requireAdmin } from "@/lib/server/auth";
import { getSite } from "@/lib/server/queries";

export default async function Page() {
  await requireAdmin();
  return <SiteEditor initial={await getSite()} />;
}
