import { z } from "zod";
import { isISODate, todayISO } from "./dates";

const date = z.string().refine(isISODate);
const detail = z.string().max(2000);
export const cardSchema = z.strictObject({
  allergies: detail, diagnoses: detail, procedures: detail, history: detail, notes: detail,
});
export type MedicalCard = z.infer<typeof cardSchema>;

const markSchema = z.enum(["Realizado", "Omitido"]);
export type DayMark = z.infer<typeof markSchema>;
export const planSchema = z.strictObject({
  id: z.string().min(1).max(100).regex(/^[a-zA-Z0-9_-]+$/),
  name: z.string().trim().min(1).max(100),
  kind: z.enum(["Medicación", "Otro tratamiento"]),
  instructions: detail,
  start: date,
  end: z.union([z.literal(""),date]),
  time: z.string().regex(/^$|^(?:[01]\d|2[0-3]):[0-5]\d$/),
  logs: z.record(date,markSchema),
}).refine(plan => (!plan.end || plan.end >= plan.start) &&
  Object.keys(plan.logs).every(day => day >= plan.start && (!plan.end || day <= plan.end)));
export type Treatment = z.infer<typeof planSchema>;

export function canLog(plan: Treatment, day: string, today = todayISO()) {
  return isISODate(day) && day >= plan.start && day <= today && (!plan.end || day <= plan.end);
}
export function changeLog(plan: Treatment, day: string, mark: DayMark | null, today = todayISO()) {
  if (!canLog(plan, day, today)) return null;
  const logs = { ...plan.logs };
  if (mark === null) delete logs[day];
  else logs[day] = mark;
  return { ...plan, logs };
}
