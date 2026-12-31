import { Signups } from "@/components/admin/Signups";
import { Missing } from "@/components/ui";
import { requireAdmin } from "@/lib/server/auth";
import { eventById, eventSignups } from "@/lib/server/queries";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const e = await eventById((await params).id);
  return e ? <Signups e={e} all={await eventSignups(e.id)} /> : <Missing what="event" href="/admin/events" />;
}
