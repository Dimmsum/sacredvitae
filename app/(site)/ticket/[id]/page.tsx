import Link from "next/link";
import { PrintButton } from "@/components/PrintButton";
import { Ticket } from "@/components/Ticket";
import { Missing } from "@/components/ui";
import { bookingByToken } from "@/lib/server/queries";
import { today } from "@/lib/format";

// The link is a private key to one booking: don't leak it to other sites or search engines.
export const metadata = { title: "Your ticket", referrer: "no-referrer" as const, robots: { index: false } };

export default async function TicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const b = await bookingByToken(id);
  if (!b) return <Missing what="booking" href="/events" />;
  // A cancelled event leaves bookings as they were, so the ticket has to say it is off.
  const status = b.eventStatus === "cancelled" ? "cancelled" : b.status;
  const open = status !== "cancelled" && (!b.date || b.date >= today());
  return (
    <div className="wrap cancelwrap">
      <div className="stack">
        <Ticket t={{ ...b, status }} />
        <div className="row noprint">
          {status === "going" && <PrintButton />}
          {open && <Link className="btn-o" href={`/cancel/${id}`}>Cancel my spot</Link>}
          <Link className="btn-o" href="/events">See what&rsquo;s on</Link>
        </div>
      </div>
    </div>
  );
}
