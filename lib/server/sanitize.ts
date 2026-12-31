import sanitizeHtml from "sanitize-html";

const colour = [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%]+\)$/i];

/** Story HTML comes from the editor, but is cleaned again on the server before it is stored. */
export function cleanStory(html: string) {
  return sanitizeHtml(html, {
    allowedTags: ["p", "h1", "h2", "h3", "strong", "em", "u", "s", "a", "ul", "ol", "li", "blockquote", "br", "hr", "span", "mark", "img"],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt"],
      span: ["style"], mark: ["style", "data-color"], p: ["style"], h1: ["style"], h2: ["style"], h3: ["style"],
      ol: ["start"],
    },
    allowedStyles: {
      "*": {
        color: colour,
        "background-color": colour,
        "text-align": [/^(left|center|right|justify)$/],
        "font-family": [/^[\w\s'",-]+$/],
        "font-size": [/^\d{1,2}px$/],
      },
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: [] },
    allowProtocolRelative: false,
    exclusiveFilter: (f) => f.tag === "img" && !/^\/(api\/media|photos)\//.test(f.attribs.src ?? ""),
    transformTags: { a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }, true) },
  });
}
