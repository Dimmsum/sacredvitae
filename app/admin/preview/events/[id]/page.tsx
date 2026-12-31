import { EventView } from "@/components/EventView";
import { Missing } from "@/components/ui";
import { requireAdmin } from "@/lib/server/auth";
import { eventById } from "@/lib/server/queries";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const e = await eventById((await params).id);
  return e ? <EventView e={e} preview /> : <Missing what="event" href="/admin/events" />;
}
