import { EventsList } from "@/components/admin/EventsList";
import { requireAdmin } from "@/lib/server/auth";
import { allEvents } from "@/lib/server/queries";
import { today } from "@/lib/format";

export default async function Page({ searchParams }: { searchParams: Promise<{ open?: string }> }) {
  await requireAdmin();
  const { open } = await searchParams;
  return <EventsList key={open} events={await allEvents()} today={today()} initialOpen={open} />;
}
