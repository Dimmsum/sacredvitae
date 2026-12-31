import { headers } from "next/headers";
import { sql } from "./db";

/** Fixed-window limit per visitor, kept in the database so it holds across server instances. */
export async function allow(action: string, max: number, minutes: number) {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const window = new Date(Math.floor(Date.now() / (minutes * 60_000)) * minutes * 60_000);
  const [r] = await sql<{ hits: number }[]>`
    insert into rate_limits (key, window_start) values (${`${action}:${ip}`}, ${window})
    on conflict (key, window_start) do update set hits = rate_limits.hits + 1
    returning hits`;
  if (Math.random() < 0.02) await sql`delete from rate_limits where window_start < now() - interval '1 day'`;
  return r.hits <= max;
}
