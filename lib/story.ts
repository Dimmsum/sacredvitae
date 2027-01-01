export type Section = { heading: string; paras: string[] };

/**
 * The About story as the owner types it: "# " is the page headline, "## " starts a section,
 * a blank line ends a paragraph. A trailing "With love" sign-off is dropped, because the page adds it.
 */
export function parseStory(story: string) {
  let headline = "";
  const intro: Section = { heading: "", paras: [] };
  const sections: Section[] = [];
  for (const block of story.replace(/\r/g, "").split(/\n\s*\n/)) {
    const lines: string[] = [];
    const flush = () => {
      const text = lines.splice(0).join("\n").trim();
      if (text && !/^with love\b/i.test(text)) (sections.at(-1) ?? intro).paras.push(text);
    };
    for (const line of block.split("\n")) {
      if (line.startsWith("## ")) { flush(); sections.push({ heading: line.slice(3).trim(), paras: [] }); }
      else if (line.startsWith("# ")) { flush(); headline = line.slice(2).trim(); }
      else lines.push(line);
    }
    flush();
  }
  // A story written without section headings still gets the page layout.
  if (!sections.length && intro.paras.length > 1) sections.push({ heading: "My story", paras: intro.paras.splice(1) });
  return { headline, intro: intro.paras, sections };
}
