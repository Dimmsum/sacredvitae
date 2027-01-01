import Link from "next/link";
import { CancelButton } from "@/components/CancelButton";
import { Missing } from "@/components/ui";
import { bookingByToken } from "@/lib/server/queries";
import { longDate, regNo, today } from "@/lib/format";

// The link is a private key to one booking: don't leak it to other sites.
export const metadata = { title: "Your booking", referrer: "no-referrer" as const };

export default async function Cancel({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const b = await bookingByToken(id);
  if (!b) return <Missing what="booking" href="/events" />;
  const gone = b.status === "cancelled";
  const past = !!b.date && b.date < today();
  return (
    <div className="wrap cancelwrap">
      <div className="card">
        <p className="eyebrow">{gone ? "All done" : past ? "That one has passed" : "Change of plans"}</p>
        <h1 className="h2">{gone ? "Your spot is" : past ? "Nothing to" : "Free up"} <em>{gone ? "released." : past ? "cancel." : "your spot?"}</em></h1>
        <p className="body">{b.title} · {longDate(b.date)}{!gone && !past && ". Someone on the waitlist will be glad."}</p>
        <p className="small">Registration {regNo(b.ticket)}{b.guest && `. This also releases the spot for your guest, ${b.guest}.`}</p>
        <div className="row">
          {gone || past ? <Link className="btn" href="/events">See what&rsquo;s on</Link> : (
            <>
              <CancelButton token={id} />
              <Link className="btn-o" href={`/events/${b.slug}`}>Keep my spot</Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
