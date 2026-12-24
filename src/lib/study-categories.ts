// Document types only. Never inspect the report, infer a diagnosis or flag a result.
const rules = [
  ["PAP", /\b(?:pap|papanicolaou|citologia(?: cervical)?|pap smear)\b/],
  ["Test de VPH", /\b(?:vph|hpv|tipificacion viral|captura hibrida)\b/],
  ["Colposcopía", /\b(?:colpo|colposcopia|videocolposcopia|vulvoscopia)\b/],
  ["Biopsia y anatomía patológica", /\b(?:biopsias?|anatomia patologica|histopatologia)\b/],
  ["Ecografía", /\b(?:eco|ecografia|ecografias|ecodoppler|ecotv|ultrasonido|eco tv)\b/],
  ["Resonancia", /\b(?:rmn?|rmi|resonancia|resonancias)\b/],
  ["Mamografía", /\b(?:mamografia|mamografias|mammo|mamog)\b/],
  ["Laboratorio", /\b(?:laboratorio|hemograma|analisis de sangre|urocultivo|perfil hormonal|coagulograma|analisis de orina)\b/],
  ["Tomografía", /\b(?:tac|tomografia|tomografias)\b/],
  ["Informe quirúrgico", /\b(?:parte quirurgico|informe quirurgico|protocolo quirurgico|laparoscopia)\b/],
] as const;
export type StudyCategory = typeof rules[number][0] | "Otro" | "Sin clasificar";
export const categories: StudyCategory[] = ["Sin clasificar", ...rules.map(([type])=>type), "Otro"];
export const isCategory = (s: string): s is StudyCategory => categories.some(c=>c===s);
export function suggestStudy(title: string, fileName = ""): StudyCategory {
  const words = (title+" "+fileName).normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .toLowerCase().replace(/[^a-z]+/g," ");
  const matches = rules.filter(([,pattern])=>pattern.test(words));
  return matches.length===1 ? matches[0]![0] : "Sin clasificar";
}
export const totalEncoded = 1400000;
export const maxBytes = 750000;
export function availableBytes(others: number) {
  return Math.max(0, Math.min(maxBytes,Math.floor((totalEncoded-others)/4)*3));
}
