/** Fixed site content, taken from the design. Only events and journal stories are edited in the studio. */
export const founder = "Kyra";

/** Fill these in when the real details are known. An empty one is left off every page. */
export const contact = { email: "", phone: "", instagram: "" };

export const moments = [
  ["sunset", "golden hour"], ["friends", "good company"], ["lead", "rooftop flow"], ["reach", "reach"], ["together", "in sync"],
  ["crew", "the crew"], ["mats", "hold it..."], ["still", "breathe"], ["sky", "that sky"],
].map(([name, caption]) => ({ src: `/photos/${name}.jpg`, caption }));
