/** What the landing page event band shows: what is coming, else what happened last, else nothing. */
export function pickGathering<E extends { date: string; start: string; featured: boolean }>(events: E[], today: string) {
  const when = (e: E) => `${e.date} ${e.start}`;
  const dated = events.filter((e) => e.date).sort((a, b) => when(a).localeCompare(when(b)));
  const upcoming = dated.filter((e) => e.date >= today);
  const featured = upcoming.find((e) => e.featured);
  if (upcoming.length) {
    const event = featured ?? upcoming[0];
    return { event, past: false, label: event === upcoming[0] ? "Next gathering" : "Featured gathering" };
  }
  const last = dated.at(-1);
  return last ? { event: last, past: true, label: "Our last gathering" } : null;
}
