import { longDate, regNo, time } from "@/lib/format";

export type TicketInfo = {
  ticket: number; name: string; guest: string; status: string;
  title: string; date: string; start: string; venue: string;
};

export function Ticket({ t }: { t: TicketInfo }) {
  const going = t.status === "going";
  return (
    <div className="ticket">
      <div className="ticket-main">
        <p className="eyebrow">Sacred Vitae · {going ? "Ticket" : t.status === "waitlist" ? "Waitlist, not yet a ticket" : "Cancelled"}</p>
        <p className="h3">{t.title}</p>
        <p className="small">{longDate(t.date)}{t.start && ` · ${time(t.start)}`}<br />{t.venue}</p>
        <p className="small"><strong>{t.name}</strong>{t.guest && <> and guest <strong>{t.guest}</strong></>}</p>
      </div>
      <div className="ticket-stub">
        <span className="tag">Registration</span>
        <span className="ticket-no">{regNo(t.ticket)}</span>
        <span className="small">{going ? "Admits" : "Party of"} {t.guest ? 2 : 1}</span>
      </div>
    </div>
  );
}
