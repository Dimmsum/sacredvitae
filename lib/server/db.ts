import postgres from "postgres";

const globalForDb = globalThis as unknown as { sql?: ReturnType<typeof postgres> };

function connect() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local.");
  // prepare:false is required by Supabase's transaction pooler.
  return postgres(url, { prepare: false, max: 10, onnotice: () => {} });
}

export const sql = (globalForDb.sql ??= connect());
export type Tx = postgres.TransactionSql;
export type Db = typeof sql | Tx;
