import { isCategory, totalEncoded } from "./study-categories";
import { cardSchema, planSchema } from "./treatments";
import { z } from "zod";
import {
  FLOW,
  HPV_VACCINES,
  HPV_DOSES,
  HPV_REASONS,
  CONTROL_TYPES,
  VISIT_ALERTS,
  emptyAnswers,
  type AppState,
} from "./types";
import { isISODate } from "./dates";
const clock = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
  .optional();
const date = z.string().refine(isISODate);
const value = z.string().nullable().optional();
const list = z.array(z.string());
const profile = z
  .strictObject({
    name: value,
    ageRange: value,
    goals: list.optional(),
    cycleRegularity: value,
    cycleLength: value,
    contraception: value,
    symptoms: list.optional(),
    history: list.optional(),
    hpv: value,
    endometriosis: value,
    lastScreening: value,
    emotional: value,
    notifications: list.optional(),
    completedAt: z.string().min(1),
  })
  .transform((p) => ({ ...emptyAnswers, ...p }))
  .nullable();
const level = z.number().int().min(1).max(5).nullable().default(null);
const text = z.string().optional();
const entry = z.strictObject({
  flow: z.enum(FLOW).optional(),
  symptoms: list.default([]),
  mood: level,
  energy: level,
  note: text,
  emotion: text,
  pain: text,
  relief: text,
  sleep: text,
  impact: text,
  stress: text,
  discharge: text,
  intimacy: text,
  moments: list.optional(),
});
const store = z.strictObject({
  version: z.union([z.literal(1), z.literal(2)]),
  profile,
  periods: z.array(date),
  ends: z.record(date, date).optional(),
  entries: z.record(date, entry),
  controls: z.array(
    z.strictObject({
      id: z.string().min(1),
      type: z.enum(CONTROL_TYPES),
      hpvVaccine: z.enum(HPV_VACCINES).optional(),
      hpvDose: z.enum(HPV_DOSES).optional(),
      hpvReason: z.enum(HPV_REASONS).optional(),
      date,
      time: clock,
      reminder: z.enum(VISIT_ALERTS).optional(),
      note: z.string().default(""),
      status: text,
      topic: z.enum(["vph", "endometriosis", "general"]).optional(),
      result: text,
      nextStep: text,
    }),
  ),
  treatments: z.array(planSchema).max(150).optional(),
  medicalCard: cardSchema.optional(),
  careTeam: z.array(z.strictObject({
    id: z.string().min(1), name: z.string().min(1).max(150), specialty: z.string().max(200),
    institution: z.string().max(200), phone: z.string().max(100), note: z.string().max(2000),
  })).max(200).optional(),
  documents: z.array(z.strictObject({
    id: z.string().min(1), title: z.string().min(1).max(150), date, note: z.string().max(2000),
    category: z.string().refine(isCategory).optional(),
    controlId: z.string().optional(),
    file: z.strictObject({
      name: z.string().min(1).max(150),
      mime: z.enum(["application/pdf", "image/jpeg", "image/png"]),
      data: z.string().min(4).max(1000000).regex(/^[A-Za-z0-9+/]+={0,2}$/),
    }).optional(),
  })).max(200).optional(),
  settings: z
    .strictObject({
      paused: z.boolean().optional(),
      look: z.enum(["jardin", "herbario", "cuaderno"]).optional(),
      discreet: z.boolean().optional(),
      stage: text,
      favorites: list.optional(),
      time: clock,
      daily: z.boolean().optional(),
      visits: z.boolean().optional(),
      hideHomeWeek: z.boolean().optional(),
      hideHomeCycle: z.boolean().optional(),
      textScale: z.enum(["normal","large","extra"]).optional(),
      extraContrast: z.boolean().optional(),
    })
    .optional(),
});
export function parseState(raw: string): AppState {
  const data = store.parse(JSON.parse(raw));
  const sorted = data.periods.sort();
  if (
    new Set(sorted).size !== sorted.length ||
    new Set(data.controls.map((c) => c.id)).size !== data.controls.length ||
    new Set(data.careTeam?.map((c) => c.id)).size !== (data.careTeam?.length ?? 0) ||
    new Set(data.treatments?.map(t=>t.id)).size !== (data.treatments?.length ?? 0) ||
    new Set(data.documents?.map((c) => c.id)).size !== (data.documents?.length ?? 0)
  )
    throw Error("Duplicados");
  for (const [start, end] of Object.entries(data.ends ?? {})) {
    const i = sorted.indexOf(start),
      next = sorted[i + 1];
    if (i < 0 || end < start || (next && next <= end)) throw Error("Fechas incompatibles");
  }
  if ((data.documents ?? []).reduce((sum, d) => sum + (d.file?.data.length ?? 0), 0) > totalEncoded)
    throw Error("Archivos demasiado grandes");
  if (!data.profile && (sorted.length || data.controls.length || Object.keys(data.entries).length || data.careTeam?.length || data.documents?.length || data.treatments?.length || data.medicalCard))
    throw Error("Falta el perfil");
  return { ...data, version: 2 } as AppState;
}
