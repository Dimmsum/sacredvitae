import { EventEditor } from "@/components/admin/EventEditor";
import { Missing } from "@/components/ui";
import { blankEvent } from "@/lib/blank";
import { requireAdmin } from "@/lib/server/auth";
import { eventById } from "@/lib/server/queries";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const e = id === "new" ? blankEvent : await eventById(id);
  return e ? <EventEditor key={id} initial={e} /> : <Missing what="event" href="/admin/events" />;
}
