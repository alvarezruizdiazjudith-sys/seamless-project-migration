import { diffDays } from "./dates";
import type { AppState } from "./types";
export function cycleLengths(periods: string[]) {
  return periods.slice(1).map((d, i) => diffDays(d, periods[i]!));
}
export function getCycleInsight(state: AppState, today: string) {
  if (state.settings?.paused ?? state.profile?.cycleRegularity === "none")
    return { status: "not-tracking" } as const;
  const lastStart = state.periods.filter((d) => d <= today).at(-1);
  if (!lastStart) return { status: "no-data" } as const;
  return { status: "ok", day: diffDays(today, lastStart) + 1, lastStart } as const;
}
export type CycleInsight = ReturnType<typeof getCycleInsight>;
export function periodDayKind(state: AppState, _insight: CycleInsight, date: string) {
  if (state.periods.includes(date)) return "start";
  if (
    state.entries[date]?.flow ||
    state.periods.some((d) => d < date && (state.ends?.[d] ?? "") >= date)
  )
    return "period";
  return null;
}
