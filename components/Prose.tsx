import { noOrphan } from "@/lib/format";

/** The story editor's small markup: "## " heading, "> " quote, "- " list. Rendered as text, never as HTML. */
export function Prose({ body }: { body: string }) {
  return (
    <div className="prose">
      {body.split(/\n{2,}/).map((b, i) => {
        if (b.startsWith("## ")) return <h2 key={i} className="h3">{noOrphan(b.slice(3))}</h2>;
        if (b.startsWith("> ")) return <blockquote key={i}>{noOrphan(b.slice(2))}</blockquote>;
        if (b.startsWith("- ")) return <ul key={i}>{b.split("\n").map((l, j) => <li key={j}>{l.replace(/^- /, "")}</li>)}</ul>;
        return <p key={i}>{noOrphan(b)}</p>;
      })}
    </div>
  );
}
