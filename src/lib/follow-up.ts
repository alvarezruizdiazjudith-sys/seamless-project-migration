import { addDays } from "./dates";
import type { AppState, Control, Profile } from "./types";
import { rankModules } from "./personalization";

export const topics = ["vph", "endometriosis"] as const;
export type Topic = (typeof topics)[number];

export function orderTopics(profile: Profile): Topic[] {
  const first = rankModules(profile).find((m) => m.id === "vph" || m.id === "endometriosis");
  return first?.id === "endometriosis" ? ["endometriosis", "vph"] : [...topics];
}

export function belongsTo(c: Control, topic: Topic) {
  if (c.topic) return c.topic === topic;
  // A cervical screening is relevant to follow-up, never evidence of a diagnosis.
  return topic === "vph" && ["PAP", "Test de VPH", "Colposcopía"].includes(c.type);
}

export const pelvicSymptoms = [
  "Dolor pélvico",
  "Cólicos",
  "Dolor al evacuar",
  "Dolor al orinar",
  "Dolor en las relaciones",
  "Dolor lumbar",
  "Hinchazón",
  "Síntomas digestivos",
  "Cansancio",
  "Náuseas",
];
export const impacts = ["Sin cambios", "Modifiqué actividades", "Tuve que parar"];

export function painHistory(entries: AppState["entries"], today: string, days: number) {
  const from = addDays(today, 1 - days);
  const rows = Object.entries(entries)
    .filter(
      ([d, e]) =>
        d >= from &&
        d <= today &&
        (e.pain || e.impact || e.relief || e.symptoms.some((s) => pelvicSymptoms.includes(s))),
    )
    .sort(([a], [b]) => b.localeCompare(a));
  const rated = rows.filter(([, e]) => e.pain && /^(10|[0-9])$/.test(e.pain));
  const affected = rows.filter(([, e]) => e.impact && impacts.slice(1).includes(e.impact));
  return {
    rows,
    rated: rated.length,
    painful: rated.filter(([, e]) => Number(e.pain) > 0).length,
    affected: affected.length,
    assessed: rows.filter(([, e]) => e.impact && impacts.includes(e.impact)).length,
  };
}

export function typeLabel(type: Control["type"]) {
  return type === "Test de VPH" ? "Test de HPV" : type;
}
