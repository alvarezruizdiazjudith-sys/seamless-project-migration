import type { Answers } from "./types";
import type { Illustration } from "./illustrations";

export type Option = { value: string; label: string; hint?: string };

export type Question = {
  id: keyof Answers;
  section: string;
  title: string;
  help?: string;
  kind: "single" | "multi" | "text";
  options?: Option[];
  /** Multi-select values that clear every other choice. */
  exclusive?: string[];
  sensitive?: boolean;
  illustration: Illustration;
  when?: (a: Answers) => boolean;
};

export const SKIP_VALUE = "prefiero-no-decir";

export const QUESTIONS: Question[] = [
  {
    id: "name",
    section: "Sobre vos",
    title: "¿Cómo querés que te llamemos?",
    help: "Solo se usa para saludarte. Podés dejarlo en blanco.",
    kind: "text",
    illustration: "magnolia",
  },
  {
    id: "ageRange",
    section: "Sobre vos",
    title: "¿En qué rango de edad estás?",
    help: "Podés dejar esta pregunta sin responder.",
    kind: "single",
    illustration: "magnolia",
    options: [
      { value: "18-24", label: "18 a 24 años" },
      { value: "25-34", label: "25 a 34 años" },
      { value: "35-44", label: "35 a 44 años" },
      { value: "45-54", label: "45 a 54 años" },
      { value: "55+", label: "55 años o más" },
    ],
  },
  {
    id: "goals",
    section: "Tus objetivos",
    title: "¿Para qué querés usar ATHENE?",
    help: "Elegí todas las que quieras. Si elegís VPH o Endometriosis, verás esas pestañas. Podés cambiarlas desde Perfil.",
    kind: "multi",
    illustration: "camelia",
    options: [
      { value: "ciclo", label: "Seguir mi ciclo menstrual" },
      { value: "sintomas", label: "Entender mis síntomas" },
      { value: "prevencion", label: "Prevención y controles" },
      { value: "vph", label: "Acompañar un seguimiento de VPH" },
      { value: "endometriosis", label: "Acompañar endometriosis" },
      { value: "bienestar", label: "Cuidar mi bienestar emocional" },
      { value: "historia", label: "Ordenar mi historia ginecológica" },
    ],
  },
  {
    id: "cycleRegularity",
    section: "Tu ciclo",
    title: "¿Cómo describirías tu ciclo?",
    kind: "single",
    illustration: "crisantemo",
    options: [
      { value: "regular", label: "Bastante regular", hint: "Varía pocos días entre ciclos" },
      { value: "irregular", label: "Irregular", hint: "Cambia mucho de un mes a otro" },
      { value: "variable", label: "No estoy segura" },
      {
        value: "none",
        label: "No menstrúo actualmente",
        hint: "Por ejemplo, por anticoncepción, embarazo o menopausia",
      },
    ],
  },
  {
    id: "cycleLength",
    section: "Tu ciclo",
    title: "¿Cuánto suele durar, de un inicio al siguiente?",
    help: "Una aproximación alcanza. Si varía mucho, podés elegir «No lo sé».",
    kind: "single",
    illustration: "crisantemo",
    when: (a) => a.cycleRegularity !== "none",
    options: [
      { value: "21-25", label: "21 a 25 días" },
      { value: "26-30", label: "26 a 30 días" },
      { value: "31-35", label: "31 a 35 días" },
      { value: "36+", label: "Más de 35 días" },
      { value: "unknown", label: "No lo sé" },
    ],
  },
  {
    id: "contraception",
    section: "Tu ciclo",
    title: "¿Usás algún método anticonceptivo?",
    kind: "single",
    illustration: "crisantemo",
    options: [
      { value: "ninguno", label: "Ninguno" },
      { value: "pildora", label: "Pastillas anticonceptivas" },
      { value: "diu-hormonal", label: "DIU hormonal" },
      { value: "diu-cobre", label: "DIU de cobre" },
      { value: "implante", label: "Implante subdérmico" },
      { value: "inyectable", label: "Inyectable" },
      { value: "preservativo", label: "Preservativo" },
      { value: "otro", label: "Otro" },
    ],
  },
  {
    id: "symptoms",
    section: "Tu cuerpo",
    title: "¿Qué síntomas aparecen con frecuencia?",
    help: "Los vamos a poner primero en tu registro rápido.",
    kind: "multi",
    illustration: "hibisco",
    exclusive: ["ninguno"],
    options: [
      { value: "Cólicos", label: "Cólicos" },
      { value: "Dolor pélvico", label: "Dolor pélvico" },
      { value: "Dolor de cabeza", label: "Dolor de cabeza" },
      { value: "Hinchazón", label: "Hinchazón" },
      { value: "Sensibilidad mamaria", label: "Sensibilidad mamaria" },
      { value: "Cansancio", label: "Cansancio" },
      { value: "Cambios de ánimo", label: "Cambios de ánimo" },
      { value: "Síntomas digestivos", label: "Síntomas digestivos" },
      { value: "ninguno", label: "Ninguno en particular" },
    ],
  },
  {
    id: "history",
    section: "Tu historia",
    title: "¿Tenés alguno de estos antecedentes?",
    help: "Solo los diagnosticados por una profesional. Es opcional.",
    kind: "multi",
    sensitive: true,
    illustration: "camelia",
    exclusive: ["ninguno", SKIP_VALUE],
    options: [
      { value: "sop", label: "Síndrome de ovario poliquístico" },
      { value: "miomas", label: "Miomas" },
      { value: "quistes", label: "Quistes ováricos" },
      { value: "cirugia", label: "Cirugía ginecológica previa" },
      { value: "embarazos", label: "Embarazos previos" },
      { value: "ninguno", label: "Ninguno" },
      { value: SKIP_VALUE, label: "Prefiero no responder" },
    ],
  },
  {
    id: "hpv",
    section: "Tu historia",
    title: "¿Tenés diagnóstico o antecedentes de VPH?",
    help: "Tu respuesta es opcional. Podés activar VPH eligiéndolo en tus objetivos o desde Perfil.",
    kind: "single",
    sensitive: true,
    illustration: "camelia",
    options: [
      { value: "actual", label: "Sí, tengo un diagnóstico actual" },
      { value: "antecedente", label: "Tuve VPH en el pasado" },
      { value: "no", label: "No" },
      { value: "no-se", label: "No lo sé" },
      { value: SKIP_VALUE, label: "Prefiero no responder" },
    ],
  },
  {
    id: "endometriosis",
    section: "Tu historia",
    title: "¿Te diagnosticaron endometriosis o está en estudio?",
    help: "Tu respuesta es opcional. Podés activar Endometriosis en tus objetivos o desde Perfil.",
    kind: "single",
    sensitive: true,
    illustration: "hibisco",
    options: [
      { value: "diagnosticada", label: "Sí, diagnosticada" },
      { value: "sospecha", label: "Está en estudio o hay sospecha" },
      { value: "no", label: "No" },
      { value: SKIP_VALUE, label: "Prefiero no responder" },
    ],
  },
  {
    id: "lastScreening",
    section: "Prevención",
    title: "¿Cuándo fue tu último control ginecológico?",
    help: "PAP, test de VPH o consulta de rutina.",
    kind: "single",
    illustration: "magnolia",
    options: [
      { value: "<1", label: "Hace menos de un año" },
      { value: "1-3", label: "Entre uno y tres años" },
      { value: ">3", label: "Hace más de tres años" },
      { value: "nunca", label: "Nunca hice uno" },
      { value: "no-recuerdo", label: "No lo recuerdo" },
    ],
  },
  {
    id: "emotional",
    section: "Bienestar",
    title: "¿Querés registrar también tu bienestar emocional?",
    help: "Podés registrar tu ánimo y energía en el Diario.",
    kind: "single",
    illustration: "mujer",
    options: [
      { value: "si", label: "Sí, quiero seguirlo" },
      { value: "despues", label: "Tal vez más adelante" },
      { value: "no", label: "No por ahora" },
    ],
  },
  {
    id: "notifications",
    section: "Preferencias",
    title: "¿Sobre qué te gustaría recibir recordatorios?",
    help: "Solo guardamos tu preferencia. Podés activar avisos diarios y de controles en Perfil → Avisos discretos. No hay avisos de inicio del ciclo.",
    kind: "multi",
    illustration: "mujer",
    exclusive: ["ninguno"],
    options: [
      { value: "controles", label: "Controles y estudios" },
      { value: "ciclo", label: "Inicio estimado del ciclo" },
      { value: "diario", label: "Registro diario" },
      { value: "ninguno", label: "Prefiero no recibir avisos" },
    ],
  },
];
