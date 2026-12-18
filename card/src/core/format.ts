/** Plain-language numbers and times for the card. Pure, so they are tested without a browser. */

const MINUTE = 60_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

const startOfDay = (ms: number): number => {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

/** "just now", "12 min ago", "3 h ago", "yesterday", then a date. */
export function ago(then: number, now: number, locale?: string): string {
  const age = now - then;
  if (!(age >= MINUTE)) return "just now";
  if (age < HOUR) return `${Math.floor(age / MINUTE)} min ago`;
  if (age < DAY) return `${Math.floor(age / HOUR)} h ago`;
  const gap = Math.round((startOfDay(now) - startOfDay(then)) / DAY);
  if (gap <= 1) return "yesterday";
  const sameYear = new Date(then).getFullYear() === new Date(now).getFullYear();
  return new Date(then).toLocaleDateString(locale, sameYear ? { month: "short", day: "numeric" } : { year: "numeric", month: "short", day: "numeric" });
}

/** Seconds as "45 s", "12 min", "1 h 5 min". */
export function duration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s} s`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return m % 60 ? `${h} h ${m % 60} min` : `${h} h`;
}

/** Whole minutes (the Used today sensor) the same way. */
export const minutes = (value: number): string => (Math.round(value) === 0 ? "0 min" : duration(value * 60));

export const count = (value: number, locale?: string): string => Math.round(value).toLocaleString(locale);

/** An ISO timestamp or a Home Assistant state as epoch milliseconds; undefined when it is not a time. */
export function parseTime(value: string | null | undefined): number | undefined {
  if (!value) return undefined;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : undefined;
}

/** A numeric state as a number; undefined for "unknown", "unavailable", empty and text. */
export function parseNumber(value: string | null | undefined): number | undefined {
  if (value === undefined || value === null || value === "" || value === "unknown" || value === "unavailable") return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}
