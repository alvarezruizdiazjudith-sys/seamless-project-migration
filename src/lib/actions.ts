import { updateState } from "./storage";
import type { Answers, Control, DailyEntry } from "./types";

const blankEntry: DailyEntry = { symptoms: [], mood: null, energy: null };

export function saveProfile(answers: Answers) {
  updateState((s) => ({
    ...s,
    profile: { ...answers, completedAt: new Date().toISOString() },
  }));
}

export function addPeriodStart(date: string) {
  updateState((s) => ({ ...s, periods: [...new Set([...s.periods, date])].sort() }));
}

export function removePeriodStart(date: string) {
  updateState((s) => ({ ...s, periods: s.periods.filter((d) => d !== date) }));
}

export function togglePeriodStart(date: string) {
  updateState((s) => ({
    ...s,
    periods: s.periods.includes(date)
      ? s.periods.filter((d) => d !== date)
      : [...s.periods, date].sort(),
  }));
}

export function toggleSymptom(date: string, symptom: string) {
  updateState((s) => {
    const e = s.entries[date] ?? blankEntry;
    const symptoms = e.symptoms.includes(symptom)
      ? e.symptoms.filter((x) => x !== symptom)
      : [...e.symptoms, symptom];
    return { ...s, entries: { ...s.entries, [date]: { ...e, symptoms } } };
  });
}

export function setWellbeing(date: string, field: "mood" | "energy", value: number) {
  updateState((s) => {
    const e = s.entries[date] ?? blankEntry;
    return { ...s, entries: { ...s.entries, [date]: { ...e, [field]: value } } };
  });
}

export function addControl(control: Omit<Control, "id">) {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : String(Date.now());
  updateState((s) => ({ ...s, controls: [...s.controls, { ...control, id }] }));
}

export function removeControl(id: string) {
  updateState((s) => ({ ...s, controls: s.controls.filter((c) => c.id !== id) }));
}
