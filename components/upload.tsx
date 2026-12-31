"use client";
import { useState } from "react";
import { uploadImage } from "@/lib/actions/admin";
import { useToast } from "@/lib/toast";

/** Shrinks a picture in the browser, then stores it. Returns its address on the site. */
export async function upload(file: File) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const g = c.getContext("2d")!;
  g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
  g.drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("encode"))), "image/jpeg", 0.82));
  const form = new FormData();
  form.set("file", blob, file.name);
  const r = await uploadImage(form);
  if (!r.ok) throw new Error(r.error);
  return r.src;
}

export function UploadButton({ label, onPick, multiple }: { label: string; onPick: (src: string, name: string) => void | Promise<void>; multiple?: boolean }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  return (
    <label className="btn-o sm upload">
      {busy ? "Uploading…" : label}
      <input type="file" accept="image/*" multiple={multiple} disabled={busy} onChange={async (e) => {
        const input = e.target;
        setBusy(true);
        for (const f of Array.from(input.files ?? [])) {
          try { await onPick(await upload(f), f.name.replace(/\.\w+$/, "")); }
          catch { toast(`Could not upload ${f.name}`); }
        }
        input.value = "";
        setBusy(false);
      }} />
    </label>
  );
}
