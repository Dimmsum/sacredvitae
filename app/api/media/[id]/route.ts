import { sql } from "@/lib/server/db";
import { isUuid } from "@/lib/server/queries";
import { bucketEnabled, bucketUrl } from "@/lib/server/storage";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // A name with an extension is a file in the bucket; a bare id is a row in the media table.
  const [stem, ext] = id.split(".");
  if (isUuid(stem) && /^(jpg|png|webp)$/.test(ext ?? "") && bucketEnabled()) {
    return new Response(null, { status: 308, headers: { Location: bucketUrl(id), "Cache-Control": "public, max-age=31536000, immutable" } });
  }
  if (!isUuid(id)) return new Response("Not found", { status: 404 });
  const [m] = await sql<{ mime: string; data: Buffer }[]>`select mime, data from media where id = ${id}`;
  if (!m) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(m.data), {
    headers: { "Content-Type": m.mime, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
  });
}
