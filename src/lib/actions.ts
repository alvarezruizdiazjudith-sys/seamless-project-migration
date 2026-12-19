import { isISODate } from "./dates";
import { updateState } from "./storage";
import type { Answers, Control, DailyEntry } from "./types";

const blankEntry: DailyEntry = { symptoms: [], mood: null, energy: null };

export function saveProfile(answers: Answers) {
  updateState((s) => ({
    ...s,
    profile: {
      ...answers,
      name: answers.name?.trim() || null,
      cycleLength: answers.cycleRegularity === "none" ? null : answers.cycleLength,
      completedAt: new Date().toISOString(),
    },
  }));
}

export function addPeriodStart(date: string) {
  if (!isISODate(date)) return;
  updateState((s) => ({ ...s, periods: [...new Set([...s.periods, date])].sort() }));
}

export function removePeriodStart(date: string) {
  if (!isISODate(date)) return;
  updateState((s) => ({ ...s, periods: s.periods.filter((d) => d !== date) }));
}

export function togglePeriodStart(date: string) {
  if (!isISODate(date)) return;
  updateState((s) => ({
    ...s,
    periods: s.periods.includes(date)
      ? s.periods.filter((d) => d !== date)
      : [...s.periods, date].sort(),
  }));
}

function withEntry(entries: Record<string, DailyEntry>, date: string, entry: DailyEntry) {
  const next = { ...entries };
  if (entry.symptoms.length || entry.mood !== null || entry.energy !== null) next[date] = entry;
  else delete next[date];
  return next;
}

export function toggleSymptom(date: string, symptom: string) {
  if (!isISODate(date) || !symptom.trim()) return;
  updateState((s) => {
    const e = s.entries[date] ?? blankEntry;
    const symptoms = e.symptoms.includes(symptom)
      ? e.symptoms.filter((x) => x !== symptom)
      : [...e.symptoms, symptom];
    return { ...s, entries: withEntry(s.entries, date, { ...e, symptoms }) };
  });
}

export function setWellbeing(date: string, field: "mood" | "energy", value: number | null) {
  if (!isISODate(date)) return;
  if (value !== null && (!Number.isInteger(value) || value < 1 || value > 5)) return;
  updateState((s) => {
    const e = s.entries[date] ?? blankEntry;
    return { ...s, entries: withEntry(s.entries, date, { ...e, [field]: value }) };
  });
}

export function addControl(control: Omit<Control, "id">) {
  if (!isISODate(control.date)) return;
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : String(Date.now());
  updateState((s) => ({ ...s, controls: [...s.controls, { ...control, id }] }));
}

export function removeControl(id: string) {
  updateState((s) => ({ ...s, controls: s.controls.filter((c) => c.id !== id) }));
}
