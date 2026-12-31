// Applies supabase/migrations to the LOCAL database. For Supabase, use `supabase db push`.
import { readFileSync, readdirSync } from "node:fs";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
if (!/@(127\.0\.0\.1|localhost)[:/]/.test(url)) throw new Error("This script is for local databases only. Use `supabase db push`.");

const sql = postgres(url, { onnotice: () => {} });
await sql`create schema if not exists local_meta`;
await sql`create table if not exists local_meta.migrations (name text primary key, applied_at timestamptz not null default now())`;
const done = new Set((await sql`select name from local_meta.migrations`).map((r) => r.name));
for (const name of readdirSync("supabase/migrations").filter((f) => f.endsWith(".sql")).sort()) {
  if (done.has(name)) continue;
  await sql.begin(async (tx) => {
    await tx.unsafe(readFileSync(`supabase/migrations/${name}`, "utf8"));
    await tx`insert into local_meta.migrations (name) values (${name})`;
  });
  console.log("applied", name);
}
await sql.end();
