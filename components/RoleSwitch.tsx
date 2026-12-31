"use client";
import { usePathname, useRouter } from "next/navigation";
import { useStore } from "@/lib/store";

/** Demo control: jumps between the visitor and owner versions of the page you are on. */
export function RoleSwitch() {
  const path = usePathname();
  const router = useRouter();
  const { reset } = useStore();
  const admin = path.startsWith("/admin");
  const go = (toAdmin: boolean) => {
    if (toAdmin === admin) return;
    const [, a, b, c] = path.split("/");
    if (toAdmin) router.push(a === "events" ? (b ? `/admin/events/${b}` : "/admin/events") : a === "journal" ? (b ? `/admin/journal/${b}` : "/admin/journal") : a === "about" || a === "privacy" ? "/admin/site" : "/admin");
    else router.push(b === "events" ? (c && c !== "new" ? `/events/${c}` : "/events") : b === "journal" ? (c && c !== "new" ? `/journal/${c}` : "/journal") : b === "site" ? "/about" : "/");
  };
  return (
    <div className="roles" role="group" aria-label="Demo view">
      <span className="thumb" style={{ transform: admin ? "translateX(100%)" : "none" }} aria-hidden="true" />
      <button type="button" aria-pressed={!admin} onClick={() => go(false)}>Visitor</button>
      <button type="button" aria-pressed={admin} onClick={() => go(true)}>Owner</button>
      <button type="button" className="reset" onClick={reset} aria-label="Reset demo data" title="Reset demo data">↺</button>
    </div>
  );
}
