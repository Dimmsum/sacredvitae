/** Joins the last two words so a line never ends with one word on its own. */
export function noOrphan(text: string) {
  const t = text.trim();
  const i = t.lastIndexOf(" ");
  if (i < 0 || t.split(" ").length < 4 || t.length - i > 14) return t;
  return t.slice(0, i) + "\u00a0" + t.slice(i + 1);
}
const parse = (iso: string) => new Date(`${iso}T12:00:00`);
const f = (iso: string, o: Intl.DateTimeFormatOptions) => (iso ? parse(iso).toLocaleDateString("en-US", o) : "Date to come");
export const longDate = (iso: string) => f(iso, { weekday: "long", month: "long", day: "numeric" });
export const shortDate = (iso: string) => f(iso, { month: "short", day: "numeric", year: "numeric" });
export const month = (iso: string) => f(iso, { month: "short" });
export const dayNum = (iso: string) => f(iso, { day: "2-digit" });
export function time(t: string) {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}
export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export const readTime = (body: string) => `${Math.max(1, Math.round(body.split(/\s+/).length / 200))} min read`;
/** A scheduled post goes live once its date arrives. */
export const isLive = (p: { status: string; date: string }) => p.status === "published" || (p.status === "scheduled" && p.date <= today());
