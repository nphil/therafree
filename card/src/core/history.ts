/** The 7-day strip: from Home Assistant's history of the Running entity to minutes of use per local day. Pure. */

/** One point of `history/history_during_period` with `minimal_response`: the state and when it began (epoch seconds as `lu`/`lc`, or a timestamp). */
export interface HistoryPoint {
  s?: string;
  state?: string;
  lu?: number;
  lc?: number;
  last_changed?: string;
  last_updated?: string;
}

export interface DayUse {
  /** Local midnight of the day, epoch ms. */
  day: number;
  minutes: number;
}

const startOfDay = (ms: number): number => {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

const nextDay = (ms: number): number => {
  const d = new Date(ms);
  d.setDate(d.getDate() + 1);
  return d.getTime();
};

function pointTime(p: HistoryPoint): number | undefined {
  if (typeof p.lc === "number") return p.lc * 1000;
  if (typeof p.lu === "number") return p.lu * 1000;
  const iso = p.last_changed ?? p.last_updated;
  const ms = iso ? Date.parse(iso) : NaN;
  return Number.isFinite(ms) ? ms : undefined;
}

/** The first day to ask Home Assistant about: local midnight `days - 1` days before `now`. */
export function firstDay(now: number, days = 7): number {
  let d = startOfDay(now);
  for (let i = 1; i < days; i++) {
    const back = new Date(d);
    back.setDate(back.getDate() - 1);
    d = back.getTime();
  }
  return d;
}

/** Minutes the entity was "on" on each of the last `days` local days, oldest first, today last (counted up to `now`). */
export function dailyUse(points: HistoryPoint[], now: number, days = 7): DayUse[] {
  const first = firstDay(now, days);
  const buckets: DayUse[] = [];
  for (let day = first; day <= now; day = nextDay(day)) buckets.push({ day, minutes: 0 });
  const timeline = points
    .map((p) => ({ at: pointTime(p), on: (p.s ?? p.state) === "on" }))
    .filter((p): p is { at: number; on: boolean } => p.at !== undefined)
    .sort((a, b) => a.at - b.at);
  for (let i = 0; i < timeline.length; i++) {
    if (!timeline[i].on) continue;
    const from = Math.max(timeline[i].at, first);
    const to = Math.min(timeline[i + 1]?.at ?? now, now);
    for (const bucket of buckets) {
      const end = nextDay(bucket.day);
      const overlap = Math.min(to, end) - Math.max(from, bucket.day);
      if (overlap > 0) bucket.minutes += overlap / 60_000;
    }
  }
  return buckets;
}
