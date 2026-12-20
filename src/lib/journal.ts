import { addDays } from "./dates";
import type { AppState } from "./types";

export const SCALES = {
  mood: { legend: "Ánimo", labels: ["Muy bajo", "Bajo", "Neutro", "Bien", "Muy bien"] },
  energy: { legend: "Energía", labels: ["Agotada", "Baja", "Media", "Buena", "Alta"] },
} as const;

export function journalDates(state: AppState) {
  return [...new Set([...Object.keys(state.entries), ...state.periods])].sort().reverse();
}

export function dailySummary(state: AppState, dates: string[], end: string, range: number) {
  const start = addDays(end, 1 - range);
  const keys = dates.filter((k) => k >= start && k <= end);
  const entries = keys.map((k) => state.entries[k]);
  const measures = (["mood", "energy"] as const)
    .map((field) => {
      const values = entries
        .map((e) => e?.[field])
        .filter((v): v is number => typeof v === "number");
      if (!values.length) return null;
      const { legend, labels } = SCALES[field];
      if (values.length === 1) return legend + " · " + labels[values[0]! - 1] + " (1 día)";
      const average = values.reduce((a, v) => a + v, 0) / values.length;
      return (
        legend +
        " · " +
        average.toLocaleString("es-AR", { maximumFractionDigits: 1 }) +
        " de 5 en promedio (" +
        values.length +
        " días)"
      );
    })
    .filter((v): v is string => !!v);
  const pain = entries.flatMap((e) =>
    e?.pain && /^(10|[0-9])$/.test(e.pain) ? [Number(e.pain)] : [],
  );
  if (pain.length === 1) measures.push("Dolor · " + pain[0] + " de 10 (1 día)");
  else if (pain.length > 1)
    measures.push(
      "Dolor en " + pain.filter((n) => n > 0).length + " de " + pain.length + " días evaluados",
    );
  return { count: keys.length, measures, start, end };
}
