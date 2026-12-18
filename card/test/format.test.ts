import assert from "node:assert/strict";
import { test } from "node:test";
import { ago, duration, minutes, parseNumber, parseTime } from "../src/core/format.ts";

const now = new Date(2026, 11, 17, 12).getTime();

test("ago", () => {
  assert.equal(ago(now - 20_000, now), "just now");
  assert.equal(ago(now + 5_000, now), "just now");
  assert.equal(ago(now - 12 * 60_000, now), "12 min ago");
  assert.equal(ago(now - 3 * 3_600_000, now), "3 h ago");
  assert.equal(ago(new Date(2026, 11, 16, 9).getTime(), now), "yesterday");
});

test("duration and minutes", () => {
  assert.equal(duration(45), "45 s");
  assert.equal(duration(360), "6 min");
  assert.equal(duration(3900), "1 h 5 min");
  assert.equal(duration(7200), "2 h");
  assert.equal(minutes(0), "0 min");
  assert.equal(minutes(14), "14 min");
});

test("states that are not values", () => {
  assert.equal(parseNumber("unknown"), undefined);
  assert.equal(parseNumber("unavailable"), undefined);
  assert.equal(parseNumber(""), undefined);
  assert.equal(parseNumber("64"), 64);
  assert.equal(parseTime("unknown"), undefined);
  assert.equal(parseTime("2026-12-17T12:00:00+00:00"), Date.parse("2026-12-17T12:00:00Z"));
});
