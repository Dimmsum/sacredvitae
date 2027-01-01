// Supabase Storage over its REST API. Server only: the secret key can write anything.
const bucket = "media";

export const bucketEnabled = () => Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);

export const bucketUrl = (name: string) => `${process.env.SUPABASE_URL}/storage/v1/object/public/${bucket}/${name}`;

export async function putInBucket(name: string, mime: string, data: Buffer) {
  const key = process.env.SUPABASE_SECRET_KEY!;
  const res = await fetch(`${process.env.SUPABASE_URL}/storage/v1/object/${bucket}/${name}`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": mime, "Cache-Control": "max-age=31536000" },
    body: new Uint8Array(data),
  });
  if (!res.ok) throw new Error(`Storage upload failed (${res.status}): ${await res.text()}`);
}
