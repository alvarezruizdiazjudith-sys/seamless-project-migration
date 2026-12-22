import type { Profile } from "./types";

export type Reading = {
  id: string;
  category: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  tags: string[];
};

/**
 * Links point to public pages of health organizations. Summaries are neutral
 * descriptions of what each page covers; they add no statistics of their own.
 */
export const READINGS: Reading[] = [
  {
    id: "nci-resultados-hpv",
    category: "HPV",
    title: "Cómo entender el resultado del test de HPV y del PAP",
    summary: "Qué indica un resultado positivo y qué preguntas podés llevar a la consulta.",
    source: "Instituto Nacional del Cáncer de Estados Unidos",
    url: "https://www.cancer.gov/espanol/tipos/cuello-uterino/deteccion/resultados-anormales-pruebas-vph-pap",
    tags: ["vph"],
  },
  {
    id: "oms-vph",
    category: "HPV",
    title: "Papilomavirus humanos y cáncer",
    summary: "Qué es el HPV, cómo se transmite, la vacunación y la detección precoz.",
    source: "Organización Mundial de la Salud",
    url: "https://www.who.int/es/news-room/fact-sheets/detail/human-papilloma-virus-and-cancer",
    tags: ["vph", "prevencion"],
  },
  {
    id: "oms-cervix",
    category: "Prevención",
    title: "Cáncer de cuello uterino",
    summary: "Factores de riesgo, tamizaje y el rol de los controles periódicos.",
    source: "Organización Mundial de la Salud",
    url: "https://www.who.int/es/news-room/fact-sheets/detail/cervical-cancer",
    tags: ["prevencion", "vph"],
  },
  {
    id: "oms-endometriosis",
    category: "Endometriosis",
    title: "Endometriosis",
    summary: "Síntomas frecuentes, cómo se diagnostica y opciones de abordaje.",
    source: "Organización Mundial de la Salud",
    url: "https://www.who.int/es/news-room/fact-sheets/detail/endometriosis",
    tags: ["endometriosis", "sintomas"],
  },
  {
    id: "medline-menstruacion",
    category: "Ciclo menstrual",
    title: "Menstruación",
    summary: "Cómo funciona el ciclo y cuándo conviene consultar por cambios.",
    source: "MedlinePlus, Biblioteca Nacional de Medicina de EE. UU.",
    url: "https://medlineplus.gov/spanish/menstruation.html",
    tags: ["ciclo", "sintomas"],
  },
  {
    id: "medline-anticoncepcion",
    category: "Anticoncepción",
    title: "Métodos anticonceptivos",
    summary: "Panorama de los métodos disponibles y sus diferencias.",
    source: "MedlinePlus, Biblioteca Nacional de Medicina de EE. UU.",
    url: "https://medlineplus.gov/spanish/birthcontrol.html",
    tags: ["anticoncepcion"],
  },
  {
    id: "medline-spm",
    category: "Bienestar",
    title: "Síndrome premenstrual",
    summary: "Síntomas físicos y emocionales antes de la menstruación.",
    source: "MedlinePlus, Biblioteca Nacional de Medicina de EE. UU.",
    url: "https://medlineplus.gov/spanish/premenstrualsyndrome.html",
    tags: ["bienestar", "sintomas", "ciclo"],
  },
];

export function readingsFor(p: Profile, count = 3): Reading[] {
  const interests = new Set<string>(p.goals);
  if (p.hpv === "actual" || p.hpv === "antecedente") interests.add("vph");
  if (p.endometriosis === "diagnosticada" || p.endometriosis === "sospecha")
    interests.add("endometriosis");
  if (p.contraception && p.contraception !== "ninguno") interests.add("anticoncepcion");
  if (p.emotional === "si") interests.add("bienestar");
  const scored = READINGS.map((r) => ({ r, s: r.tags.filter((t) => interests.has(t)).length }));
  return scored
    .sort((a, b) => b.s - a.s)
    .slice(0, count)
    .map((x) => x.r);
}
