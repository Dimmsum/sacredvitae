import { EventView } from "@/components/EventView";
import { Missing } from "@/components/ui";
import { publicEvent } from "@/lib/server/queries";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const e = await publicEvent((await params).id);
  return e ? <EventView e={e} /> : <Missing what="event" href="/events" />;
}
