import { EventsList } from "@/components/admin/EventsList";
import { requireAdmin } from "@/lib/server/auth";
import { allEvents } from "@/lib/server/queries";
import { today } from "@/lib/format";

export default async function Page() {
  await requireAdmin();
  return <EventsList events={await allEvents()} today={today()} />;
}
