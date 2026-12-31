import { Photos } from "@/components/admin/Photos";
import { requireAdmin } from "@/lib/server/auth";
import { allMoments } from "@/lib/server/queries";

export default async function Page() {
  await requireAdmin();
  return <Photos moments={await allMoments()} />;
}
