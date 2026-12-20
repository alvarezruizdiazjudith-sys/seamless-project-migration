import { parseISO, toISO } from "./dates";
import type { CycleInsight } from "./cycle";
export function monthRing(
  today: string,
  offset: number,
  starts: string[],
  _insight: CycleInsight,
  ends: Record<string, string> = {},
) {
  const first = parseISO(today);
  first.setDate(1);
  first.setMonth(first.getMonth() + offset);
  const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const days = Array.from({ length }, (_, i) => {
    const d = new Date(first);
    d.setDate(i + 1);
    const iso = toISO(d);
    const start = starts.includes(iso);
    return {
      iso,
      start,
      number: i + 1,
      today: iso === today,
      bleeding: start || starts.some((s) => s < iso && (ends[s] ?? "") >= iso),
    };
  });
  return { first, days };
}
