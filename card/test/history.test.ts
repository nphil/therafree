import assert from "node:assert/strict";
import { test } from "node:test";
import { dailyUse, firstDay } from "../src/core/history.ts";

const at = (y: number, mo: number, d: number, h = 0, mi = 0) => new Date(y, mo - 1, d, h, mi).getTime();

test("seven local days, oldest first, today last", () => {
  const now = at(2026, 12, 17, 12);
  const days = dailyUse([], now);
  assert.equal(days.length, 7);
  assert.equal(days[0].day, at(2026, 12, 11));
  assert.equal(days[6].day, at(2026, 12, 17));
  assert.equal(firstDay(now), at(2026, 12, 11));
});

test("a session is counted on its day", () => {
  const now = at(2026, 12, 17, 12);
  const days = dailyUse([{ s: "on", lu: at(2026, 12, 15, 18) / 1000 }, { s: "off", lu: at(2026, 12, 15, 18, 25) / 1000 }], now);
  assert.equal(days[4].minutes, 25);
  assert.equal(days.reduce((n, d) => n + d.minutes, 0), 25);
});

test("a session across midnight is split between the two days", () => {
  const now = at(2026, 12, 17, 12);
  const days = dailyUse([{ s: "on", lu: at(2026, 12, 15, 23, 50) / 1000 }, { s: "off", lu: at(2026, 12, 16, 0, 10) / 1000 }], now);
  assert.equal(days[4].minutes, 10);
  assert.equal(days[5].minutes, 10);
});

test("a gun still running counts up to now, and unsorted points are fine", () => {
  const now = at(2026, 12, 17, 12);
  const days = dailyUse([{ s: "on", lu: at(2026, 12, 17, 11, 40) / 1000 }, { s: "off", lu: at(2026, 12, 16, 9) / 1000 }, { s: "on", lu: at(2026, 12, 16, 8, 50) / 1000 }], now);
  assert.equal(days[5].minutes, 10);
  assert.equal(days[6].minutes, 20);
});

test("a state that began before the window counts from the window start", () => {
  const now = at(2026, 12, 17, 12);
  const days = dailyUse([{ s: "on", lu: at(2026, 12, 1) / 1000 }, { s: "off", lu: at(2026, 12, 11, 1) / 1000 }], now);
  assert.equal(days[0].minutes, 60);
});

test("timestamps may be ISO strings", () => {
  const now = at(2026, 12, 17, 12);
  const start = new Date(at(2026, 12, 17, 8)).toISOString();
  const end = new Date(at(2026, 12, 17, 8, 30)).toISOString();
  const days = dailyUse([{ state: "on", last_changed: start }, { state: "off", last_changed: end }], now);
  assert.equal(days[6].minutes, 30);
});
