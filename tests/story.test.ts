import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parseStory } from "../lib/story";

test("the seeded About story has its headline, intro and sections, and no doubled sign-off", () => {
  const s = parseStory(readFileSync(new URL("../scripts/about-story.txt", import.meta.url), "utf8"));
  assert.match(s.headline, /^Hi, I’m Kyra \*/);
  assert.equal(s.intro.length, 1);
  assert.equal(s.sections.length, 5);
  assert.ok(!s.sections.at(-1)!.paras.some((p) => p.startsWith("With love")));
});

test("a plain story without headings still splits into an intro and a section", () => {
  assert.deepEqual(parseStory("One.\r\n\r\nTwo.\n\nWith love,\nKyra"), { headline: "", intro: ["One."], sections: [{ heading: "My story", paras: ["Two."] }] });
});

test("an empty story gives an empty page, not an error", () => {
  assert.deepEqual(parseStory(""), { headline: "", intro: [], sections: [] });
});
