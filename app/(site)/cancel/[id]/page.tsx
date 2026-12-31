"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { Missing, PageHead } from "@/components/ui";
import { longDate } from "@/lib/format";

export default function Cancel() {
  const { id } = useParams<{ id: string }>();
  const { data, cancelSignup } = useStore();
  const s = data.signups.find((x) => x.id === id);
  const e = data.events.find((x) => x.id === s?.eventId);
  if (!s || !e) return <Missing what="booking" href="/events" />;
  const gone = s.status === "cancelled";
  return (
    <div className="wrap section narrow center">
      <PageHead eyebrow={gone ? "All done" : "Change of plans"} title={gone ? "Your spot is" : "Free up"} accent={gone ? "released." : "your spot?"} lede={`${e.title} · ${longDate(e.date)}`} />
      <div className="row">
        {gone ? <Link className="btn" href="/events">See what&rsquo;s on</Link> : (
          <>
            <button type="button" className="btn" onClick={() => cancelSignup(s.id)}>Yes, cancel my spot</button>
            <Link className="btn-o" href={`/events/${e.id}`}>Keep my spot</Link>
          </>
        )}
      </div>
    </div>
  );
}
