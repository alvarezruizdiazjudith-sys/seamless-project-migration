import { addDays, diffDays } from "./dates";
import type { AppState } from "./types";

export type Phase = "menstrual" | "folicular" | "ovulatoria" | "lutea";

export const PHASES: Record<Phase, { label: string; description: string }> = {
  menstrual: {
    label: "Menstrual",
    description: "Días de sangrado registrados o estimados.",
  },
  folicular: {
    label: "Folicular",
    description: "Etapa estimada entre el final del sangrado y la ovulación.",
  },
  ovulatoria: {
    label: "Ovulatoria",
    description:
      "Ventana estimada alrededor de la ovulación. No sirve como método anticonceptivo.",
  },
  lutea: {
    label: "Lútea",
    description: "Etapa estimada posterior a la ovulación, hasta el próximo ciclo.",
  },
};

export type CycleInsight =
  | { status: "not-tracking" }
  | { status: "no-data"; length: number; periodLength: number }
  | {
      status: "ok";
      day: number;
      length: number;
      periodLength: number;
      phase: Phase | null;
      confidence: "baja" | "moderada";
      overdue: boolean;
      lastStart: string;
      nextWindow: [string, string];
      segments: { phase: Phase; from: number; to: number }[];
    };

const LENGTH_FROM_ANSWER: Record<string, number> = {
  "21-25": 23,
  "26-30": 28,
  "31-35": 33,
  "36+": 38,
};

const PERIOD_LENGTH = 5;

export function cycleLengths(periods: string[]): number[] {
  const out: number[] = [];
  for (let i = 1; i < periods.length; i++) {
    const current = periods[i];
    const previous = periods[i - 1];
    if (!current || !previous) continue;
    const gap = diffDays(current, previous);
    if (gap >= 15 && gap <= 90) out.push(gap);
  }
  return out;
}

export function phaseSegments(length: number, periodLength: number) {
  const ovulation = Math.max(periodLength + 3, length - 14);
  return [
    { phase: "menstrual" as const, from: 1, to: periodLength },
    { phase: "folicular" as const, from: periodLength + 1, to: ovulation - 2 },
    { phase: "ovulatoria" as const, from: ovulation - 1, to: ovulation + 1 },
    { phase: "lutea" as const, from: ovulation + 2, to: length },
  ];
}

export function getCycleInsight(state: AppState, today: string): CycleInsight {
  const profile = state.profile;
  if (profile?.cycleRegularity === "none" && state.periods.length === 0) {
    return { status: "not-tracking" };
  }

  const lengths = cycleLengths(state.periods).slice(-6);
  const fallback = LENGTH_FROM_ANSWER[profile?.cycleLength ?? ""] ?? 28;
  const length = lengths.length
    ? Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length)
    : fallback;
  const periodLength = PERIOD_LENGTH;

  const past = state.periods.filter((d) => d <= today);
  const lastStart = past[past.length - 1];
  if (!lastStart) return { status: "no-data", length, periodLength };

  const spread = lengths.length ? Math.max(...lengths) - Math.min(...lengths) : Infinity;
  const irregular = profile?.cycleRegularity === "irregular" || profile?.cycleRegularity === "variable";
  // Never claim high certainty: at best "moderada", and only with consistent history.
  const confidence = !irregular && lengths.length >= 2 && spread <= 4 ? "moderada" : "baja";
  const margin = confidence === "moderada" ? 2 : Math.max(4, Math.min(10, Number.isFinite(spread) ? Math.ceil(spread / 2) : 5));

  const day = diffDays(today, lastStart) + 1;
  const overdue = day > length;
  const segments = phaseSegments(length, periodLength);
  const phase = overdue ? null : (segments.find((s) => day >= s.from && day <= s.to)?.phase ?? null);
  const nextStart = addDays(lastStart, length);

  return {
    status: "ok",
    day,
    length,
    periodLength,
    phase,
    confidence,
    overdue,
    lastStart,
    nextWindow: [addDays(nextStart, -margin), addDays(nextStart, margin)],
    segments,
  };
}

/** Period days (recorded start + estimated length) and the next estimated window. */
export function periodDayKind(
  state: AppState,
  insight: CycleInsight,
  date: string,
): "start" | "period" | "estimated" | null {
  if (state.periods.includes(date)) return "start";
  const periodLength = insight.status === "not-tracking" ? PERIOD_LENGTH : insight.periodLength;
  for (const start of state.periods) {
    const d = diffDays(date, start);
    if (d > 0 && d < periodLength) return "period";
  }
  if (insight.status === "ok") {
    const [from, to] = insight.nextWindow;
    if (date >= from && date <= to) return "estimated";
  }
  return null;
}
