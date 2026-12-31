import { People } from "@/components/admin/People";
import { requireAdmin } from "@/lib/server/auth";
import { people } from "@/lib/server/queries";

export default async function Page() {
  await requireAdmin();
  return <People people={await people()} />;
}
