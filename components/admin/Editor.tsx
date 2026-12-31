"use client";
import { EditorContent, useEditor, useEditorState, type Editor as TipTap } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Color, FontFamily, FontSize, TextStyle } from "@tiptap/extension-text-style";
import Highlight from "@tiptap/extension-highlight";
import TextAlign from "@tiptap/extension-text-align";
import Image from "@tiptap/extension-image";
import { useRef, useState } from "react";
import { upload } from "@/components/upload";
import { useToast } from "@/lib/toast";

const fonts = [["Default", ""], ["Figtree", "'Figtree Variable', sans-serif"], ["Instrument Serif", "'Instrument Serif', serif"], ["Caveat", "Caveat, cursive"], ["Arial", "Arial, sans-serif"], ["Georgia", "Georgia, serif"], ["Times New Roman", "'Times New Roman', serif"], ["Courier New", "'Courier New', monospace"]];
const sizes = ["14px", "16px", "18px", "20px", "24px", "30px", "36px", "48px"];
const key = (v: string) => v.replace(/["']/g, "").split(",")[0].trim().toLowerCase();

function Btn({ label, title, on, disabled, onClick }: { label: React.ReactNode; title: string; on?: boolean; disabled?: boolean; onClick: () => void }) {
  return <button type="button" className={`tb ${on ? "on" : ""}`} title={title} aria-label={title} aria-pressed={on} disabled={disabled} onMouseDown={(e) => e.preventDefault()} onClick={onClick}>{label}</button>;
}

const Lines = ({ w }: { w: string[] }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">{w.map((d, i) => <path key={i} d={d} stroke="currentColor" strokeWidth="1.6" />)}</svg>
);
const aligns = [
  ["left", "Align left (⌘⇧L)", ["M2 3h12", "M2 7h8", "M2 11h12", "M2 15h8"]],
  ["center", "Centre (⌘⇧E)", ["M2 3h12", "M4 7h8", "M2 11h12", "M4 15h8"]],
  ["right", "Align right (⌘⇧R)", ["M2 3h12", "M6 7h8", "M2 11h12", "M6 15h8"]],
  ["justify", "Justify (⌘⇧J)", ["M2 3h12", "M2 7h12", "M2 11h12", "M2 15h12"]],
] as const;

function Toolbar({ editor }: { editor: TipTap }) {
  const toast = useToast();
  const [link, setLink] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      block: e.isActive("heading", { level: 1 }) ? "1" : e.isActive("heading", { level: 2 }) ? "2" : e.isActive("heading", { level: 3 }) ? "3" : "0",
      font: (e.getAttributes("textStyle").fontFamily as string) ?? "",
      size: (e.getAttributes("textStyle").fontSize as string) ?? "",
      color: (e.getAttributes("textStyle").color as string) ?? "",
      bold: e.isActive("bold"), italic: e.isActive("italic"), underline: e.isActive("underline"), strike: e.isActive("strike"),
      link: e.isActive("link"), highlight: e.isActive("highlight"),
      bullet: e.isActive("bulletList"), ordered: e.isActive("orderedList"), quote: e.isActive("blockquote"),
      align: (["center", "right", "justify"].find((a) => e.isActive({ textAlign: a })) ?? "left") as string,
      undo: e.can().undo(), redo: e.can().redo(),
    }),
  });
  const c = () => editor.chain().focus();

  function applyLink() {
    const url = (link ?? "").trim();
    if (!url) c().extendMarkRange("link").unsetLink().run();
    else {
      const href = /^(https?:|mailto:)/i.test(url) ? url : `https://${url}`;
      if (editor.state.selection.empty && !s.link) c().insertContent({ type: "text", text: url, marks: [{ type: "link", attrs: { href } }] }).run();
      else c().extendMarkRange("link").setLink({ href }).run();
    }
    setLink(null);
  }

  return (
    <div className="toolbar" role="toolbar" aria-label="Formatting">
      <Btn label="↶" title="Undo (⌘Z)" disabled={!s.undo} onClick={() => c().undo().run()} />
      <Btn label="↷" title="Redo (⌘⇧Z)" disabled={!s.redo} onClick={() => c().redo().run()} />
      <span className="sep" />
      <select className="ts" aria-label="Text style" value={s.block} onChange={(e) => { const l = Number(e.target.value); if (l) c().setHeading({ level: l as 1 | 2 | 3 }).run(); else c().setParagraph().run(); }}>
        <option value="0">Normal text</option><option value="1">Title</option><option value="2">Heading</option><option value="3">Subheading</option>
      </select>
      <select className="ts" aria-label="Font" value={fonts.find(([, v]) => key(v) === key(s.font))?.[1] ?? ""} onChange={(e) => (e.target.value ? c().setFontFamily(e.target.value) : c().unsetFontFamily()).run()}>
        {fonts.map(([n, v]) => <option key={n} value={v}>{n}</option>)}
      </select>
      <select className="ts" aria-label="Font size" value={s.size} onChange={(e) => (e.target.value ? c().setFontSize(e.target.value) : c().unsetFontSize()).run()}>
        <option value="">Size</option>{sizes.map((v) => <option key={v} value={v}>{v.replace("px", "")}</option>)}
      </select>
      <span className="sep" />
      <Btn label={<b>B</b>} title="Bold (⌘B)" on={s.bold} onClick={() => c().toggleBold().run()} />
      <Btn label={<i>I</i>} title="Italic (⌘I)" on={s.italic} onClick={() => c().toggleItalic().run()} />
      <Btn label={<u>U</u>} title="Underline (⌘U)" on={s.underline} onClick={() => c().toggleUnderline().run()} />
      <Btn label={<s>S</s>} title="Strikethrough (⌘⇧S)" on={s.strike} onClick={() => c().toggleStrike().run()} />
      <label className="tb swatch" title="Text colour"><span style={{ borderBottom: `3px solid ${s.color || "#121412"}` }}>A</span><input type="color" aria-label="Text colour" onChange={(e) => c().setColor(e.target.value).run()} /></label>
      <Btn label={<span style={{ background: "#F6E27A", color: "#121412", padding: "0 3px" }}>A</span>} title="Highlight" on={s.highlight} onClick={() => c().toggleHighlight({ color: "#f6e27a" }).run()} />
      <label className="tb swatch" title="Highlight in another colour"><span aria-hidden="true">▾</span><input type="color" aria-label="Highlight colour" defaultValue="#ffffff" onChange={(e) => c().setHighlight({ color: e.target.value }).run()} /></label>
      <Btn label="Tx" title="Clear formatting" onClick={() => c().unsetAllMarks().clearNodes().unsetTextAlign().run()} />
      <span className="sep" />
      <Btn label="Link" title="Insert link" on={s.link} onClick={() => setLink(link === null ? (editor.getAttributes("link").href as string) ?? "" : null)} />
      <Btn label="Image" title="Insert image" onClick={() => file.current?.click()} />
      <input ref={file} type="file" accept="image/*" hidden onChange={async (e) => {
        const f = e.target.files?.[0];
        e.target.value = "";
        if (!f) return;
        try { c().setImage({ src: await upload(f), alt: f.name.replace(/\.\w+$/, "") }).run(); }
        catch { toast("Could not upload that picture"); }
      }} />
      <span className="sep" />
      {aligns.map(([a, title, w]) => <Btn key={a} label={<Lines w={[...w]} />} title={title} on={s.align === a} onClick={() => c().setTextAlign(a).run()} />)}
      <span className="sep" />
      <Btn label="• List" title="Bulleted list (⌘⇧8)" on={s.bullet} onClick={() => c().toggleBulletList().run()} />
      <Btn label="1. List" title="Numbered list (⌘⇧7)" on={s.ordered} onClick={() => c().toggleOrderedList().run()} />
      <Btn label="“ ”" title="Quote (⌘⇧B)" on={s.quote} onClick={() => c().toggleBlockquote().run()} />
      <Btn label="—" title="Divider" onClick={() => c().setHorizontalRule().run()} />
      {link !== null && (
        <div className="linkbar">
          <input className="fi" autoFocus placeholder="Paste a web address. Leave empty to remove the link." value={link} onChange={(e) => setLink(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); applyLink(); } if (e.key === "Escape") setLink(null); }} />
          <button type="button" className="btn sm" onClick={applyLink}>Apply</button>
        </div>
      )}
    </div>
  );
}

export function Editor({ value, onChange }: { value: string; onChange: (html: string) => void }) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ code: false, codeBlock: false, heading: { levels: [1, 2, 3] }, link: { openOnClick: false, defaultProtocol: "https" } }),
      TextStyle, Color, FontFamily, FontSize,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Image,
    ],
    content: value,
    immediatelyRender: false,
    editorProps: { attributes: { class: "prose", "aria-label": "Story", role: "textbox", "aria-multiline": "true" } },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });
  if (!editor) return <div className="editor" style={{ minHeight: 480 }} />;
  return (
    <div className="editor">
      <Toolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}
