import type { Illustration } from "./illustrations";
import type { Profile } from "./types";

export type ModuleId =
  | "vph"
  | "endometriosis"
  | "mapa"
  | "prevencion"
  | "historia"
  | "bienestar"
  | "estadisticas"
  | "profesionales";

export type RankedModule = {
  id: ModuleId;
  title: string;
  description: string;
  illustration: Illustration;
  to: "/salud" | "/diario" | "/ciclo" | "/perfil";
  hash?: string;
  reason: string | null;
  score: number;
};

const MODULES: Omit<RankedModule, "reason" | "score">[] = [
  {
    id: "vph",
    title: "VPH",
    description: "Estudios, resultados y próximos controles",
    illustration: "camelia",
    to: "/salud",
    hash: "oms-vph",
  },
  {
    id: "endometriosis",
    title: "Endometriosis",
    description: "Dolor, impacto cotidiano y resumen para la consulta",
    illustration: "hibisco",
    to: "/salud",
    hash: "oms-endometriosis",
  },
  {
    id: "mapa",
    title: "Dolor y síntomas",
    description: "Registrar síntomas en el diario",
    illustration: "silueta",
    to: "/diario",
  },
  {
    id: "prevencion",
    title: "Prevención",
    description: "Ver mis controles",
    illustration: "magnolia",
    to: "/salud",
    hash: "control-list",
  },
  {
    id: "historia",
    title: "Mis antecedentes",
    description: "Revisar mis respuestas",
    illustration: "crisantemo",
    to: "/perfil",
  },
  {
    id: "bienestar",
    title: "Bienestar emocional",
    description: "Registrar ánimo y energía",
    illustration: "mujer",
    to: "/diario",
  },
  {
    id: "estadisticas",
    title: "Patrones",
    description: "Ver la duración de mis ciclos",
    illustration: "crisantemo",
    to: "/ciclo",
    hash: "patrones",
  },
  {
    id: "profesionales",
    title: "Consultas",
    description: "Agendar una consulta",
    illustration: "magnolia",
    to: "/salud",
    hash: "control-list",
  },
];

export function rankModules(p: Profile): RankedModule[] {
  const score: Record<ModuleId, number> = {
    vph: 0,
    endometriosis: 0,
    mapa: 5,
    prevencion: 10,
    historia: 8,
    bienestar: 6,
    estadisticas: 4,
    profesionales: 3,
  };
  const reason: Partial<Record<ModuleId, string>> = {};
  const has = (g: string) => p.goals.includes(g);

  if (p.hpv === "actual" || p.hpv === "antecedente") {
    score.vph += 100;
    score.prevencion += 30;
    score.profesionales += 20;
    reason.vph =
      p.hpv === "actual"
        ? "Indicaste un diagnóstico actual de VPH"
        : "Indicaste antecedentes de VPH";
  } else if (has("vph")) {
    score.vph += 70;
    reason.vph = "Elegiste acompañar un diagnóstico de VPH";
  }

  if (p.endometriosis === "diagnosticada" || p.endometriosis === "sospecha") {
    score.endometriosis += 100;
    score.mapa += 85;
    score.profesionales += 15;
    reason.endometriosis =
      p.endometriosis === "diagnosticada"
        ? "Indicaste endometriosis diagnosticada"
        : "Indicaste que está en estudio";
    reason.mapa = "Para registrar tus síntomas";
  } else if (has("endometriosis")) {
    score.endometriosis += 70;
    score.mapa += 40;
    reason.endometriosis = "Elegiste acompañar endometriosis";
  }

  if (p.symptoms.includes("Dolor pélvico")) {
    score.mapa += 30;
    reason.mapa ??= "Mencionaste dolor pélvico frecuente";
  }

  if (
    has("prevencion") ||
    p.lastScreening === ">3" ||
    p.lastScreening === "nunca" ||
    p.lastScreening === "no-recuerdo"
  ) {
    score.prevencion += 50;
    reason.prevencion = has("prevencion")
      ? "Elegiste prevención y controles"
      : "Podés registrar tu próximo control";
  }

  if (has("historia") || p.history.some((h) => h !== "ninguno" && h !== "prefiero-no-decir")) {
    score.historia += 40;
    reason.historia = has("historia")
      ? "Elegiste ordenar tu historia"
      : "Para tener tus antecedentes a mano";
  }

  if (p.emotional === "si" || has("bienestar")) {
    score.bienestar += 60;
    reason.bienestar = "Elegiste seguir tu bienestar emocional";
  }

  if (has("sintomas")) {
    score.estadisticas += 30;
    reason.estadisticas = "Para seguir la duración de tus ciclos";
  }

  const relevant = (id: ModuleId) =>
    id !== "vph" && id !== "endometriosis" ? true : score[id] > 0;

  return MODULES.filter((m) => relevant(m.id))
    .map((m) => ({ ...m, score: score[m.id], reason: reason[m.id] ?? null }))
    .sort((a, b) => b.score - a.score);
}

/** Whether follow-up controls should lead the home screen. */
export function controlsFirst(p: Profile) {
  return p.hpv === "actual" || p.hpv === "antecedente" || p.goals.includes("prevencion");
}

export function tracksWellbeing(p: Profile) {
  return p.emotional !== "no";
}

export const DEFAULT_SYMPTOMS = [
  "Cólicos",
  "Dolor de cabeza",
  "Hinchazón",
  "Sensibilidad mamaria",
  "Cansancio",
  "Cambios de ánimo",
  "Dolor pélvico",
  "Síntomas digestivos",
  "Flujo",
  "Acné",
];

export function quickSymptoms(p: Profile) {
  const preferred = p.symptoms.filter((s) => s !== "ninguno");
  return [...new Set([...preferred, ...DEFAULT_SYMPTOMS])].slice(0, 8);
}
