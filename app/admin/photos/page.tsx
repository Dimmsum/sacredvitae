"use client";
import { uid, useStore } from "@/lib/store";
import type { Moment } from "@/lib/types";
import { Studio } from "@/components/AdminChrome";
import { Field, Photo, Reveal, UploadButton } from "@/components/ui";

export default function Photos() {
  const { data, update, toast } = useStore();
  const patch = (id: string, m: Partial<Moment>) => update((d) => ({ ...d, moments: d.moments.map((x) => (x.id === id ? { ...x, ...m } : x)) }));
  return (
    <Studio title="Moments" sub="These drift across the home page. Ask before posting faces."
      actions={<UploadButton label="Upload photos" multiple onPick={(src, name) => { update((d) => ({ ...d, moments: [{ id: uid(), src, caption: name.slice(0, 24), show: true }, ...d.moments] })); toast("Photo added"); }} />}>
      <div className="cards">
        {data.moments.map((m, i) => (
          <Reveal key={m.id} i={i}>
            <div className="card">
              <Photo src={m.src} ratio="4 / 3" />
              <Field label="Caption"><input className="fi" value={m.caption} onChange={(x) => patch(m.id, { caption: x.target.value })} /></Field>
              <label className="check"><input type="checkbox" checked={m.show} onChange={(x) => patch(m.id, { show: x.target.checked })} /><span>Show on the home wall</span></label>
              <button type="button" className="textbtn" style={{ alignSelf: "flex-start" }} onClick={() => update((d) => ({ ...d, moments: d.moments.filter((x) => x.id !== m.id) }))}>Delete</button>
            </div>
          </Reveal>
        ))}
      </div>
    </Studio>
  );
}
