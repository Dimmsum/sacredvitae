"use client";
import { useState } from "react";
import { addMoment, deleteMoment, moveMoment, updateMoment } from "@/lib/actions/admin";
import type { Moment } from "@/lib/types";
import { Studio } from "@/components/AdminChrome";
import { Confirm, Field, Photo } from "@/components/ui";
import { UploadButton } from "@/components/upload";
import { useAction } from "@/components/useAction";

export function Photos({ moments }: { moments: Moment[] }) {
  const { run, busy } = useAction();
  const [doomed, setDoomed] = useState<string | null>(null);
  return (
    <Studio title="Moments" sub="These drift across the home page. Ask before posting faces."
      actions={<UploadButton label="Upload photos" multiple onPick={async (src, name) => { await run(addMoment(src, name.slice(0, 24))); }} />}>
      {moments.length === 0 && <p className="small">No photos yet.</p>}
      <div className="cards">
        {moments.map((m, i) => (
          <div key={m.id}>
            <div className="card">
              <Photo src={m.src} ratio="4 / 3" />
              <Field label="Caption" hint="Saved when you click away."><input className="fi" maxLength={60} defaultValue={m.caption} onBlur={(x) => x.target.value.trim() !== m.caption && run(updateMoment(m.id, { caption: x.target.value }))} /></Field>
              <label className="check"><input key={String(m.show)} type="checkbox" defaultChecked={m.show} onChange={(x) => run(updateMoment(m.id, { show: x.target.checked }))} /><span>Show on the home wall</span></label>
              <div className="row">
                <button type="button" className="textbtn" disabled={busy || i === 0} onClick={() => run(moveMoment(m.id, -1), { quiet: true })}>← Earlier</button>
                <button type="button" className="textbtn" disabled={busy || i === moments.length - 1} onClick={() => run(moveMoment(m.id, 1), { quiet: true })}>Later →</button>
                <button type="button" className="textbtn" style={{ marginLeft: "auto" }} onClick={() => setDoomed(m.id)}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {doomed && <Confirm title="Delete this photo?" text="It is removed from the home page." action="Delete photo" onClose={() => setDoomed(null)} onConfirm={() => run(deleteMoment(doomed))} />}
    </Studio>
  );
}
