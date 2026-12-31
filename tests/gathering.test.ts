import { test } from "node:test";
import assert from "node:assert/strict";
import { pickGathering } from "../lib/gathering";

const ev = (date: string, featured = false) => ({ date, start: "17:00", featured });
const today = "2026-06-15";

test("shows the soonest upcoming event, including one today", () => {
  const got = pickGathering([ev("2026-07-01"), ev(today), ev("2026-05-01")], today)!;
  assert.deepEqual([got.event.date, got.past, got.label], [today, false, "Next gathering"]);
});

test("a featured upcoming event wins and is labelled as featured", () => {
  const got = pickGathering([ev("2026-06-20"), ev("2026-07-01", true)], today)!;
  assert.deepEqual([got.event.date, got.label], ["2026-07-01", "Featured gathering"]);
});

test("with nothing coming, shows the most recent past event", () => {
  const got = pickGathering([ev("2026-03-01", true), ev("2026-05-01")], today)!;
  assert.deepEqual([got.event.date, got.past, got.label], ["2026-05-01", true, "Our last gathering"]);
});

test("shows nothing when there are no dated events", () => {
  assert.equal(pickGathering([], today), null);
  assert.equal(pickGathering([ev("")], today), null);
});
