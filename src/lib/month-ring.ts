import { diffDays, parseISO, toISO } from "./dates";
import type { CycleInsight } from "./cycle";

export function monthRing(today: string, offset: number, starts: string[], insight: CycleInsight) {
  const first = parseISO(today);
  first.setDate(1);
  first.setMonth(first.getMonth() + offset);
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const days = Array.from({ length: count }, (_, index) => {
    const date = new Date(first);
    date.setDate(index + 1);
    const iso = toISO(date);
    const start = starts.filter((value) => value <= iso).at(-1);
    const cycleDay = start ? diffDays(iso, start) + 1 : 0;
    // Never invent another cycle when the estimated length has passed.
    const phase =
      insight.status === "ok" && start
        ? insight.segments.find((s) => cycleDay >= s.from && cycleDay <= s.to)?.phase
        : undefined;
    return { number: index + 1, iso, phase, start: cycleDay === 1, today: iso === today };
  });
  return { first, days };
}
