import { diffDays, isISODate, todayISO } from "./dates";
import { totalEncoded, isCategory } from "./study-categories";
import { cardSchema, changeLog, planSchema, type MedicalCard, type Treatment, type DayMark } from "./treatments";
import { updateState } from "./storage";
import type { AppState, Answers, Control, DailyEntry, CareContact, StudyDocument } from "./types";
import type { Topic } from "./follow-up";

const blankEntry: DailyEntry = { symptoms: [], mood: null, energy: null };

export function saveProfile(answers: Answers) {
  return updateState((s) => ({
    ...s,
    ...(s.profile?.cycleRegularity !== answers.cycleRegularity
      ? { settings: { ...s.settings, paused: answers.cycleRegularity === "none" } }
      : {}),
    profile: {
      ...answers,
      name: answers.name?.trim() || null,
      cycleLength: answers.cycleRegularity === "none" ? null : answers.cycleLength,
      completedAt: new Date().toISOString(),
    },
  }));
}

/** Change visibility only; retain all records, settings, other answers and completedAt. */
export function setFollowup(topic: Topic, active: boolean) {
  return updateState((s) => {
    if (!s.profile) return s;
    const goals = active
      ? [...new Set([...s.profile.goals, topic])]
      : s.profile.goals.filter((goal) => goal !== topic);
    return { ...s, profile: { ...s.profile, goals } };
  });
}

export function overlaps(state: AppState, date: string) {
  return state.periods.some(
    (start) =>
      Math.abs(diffDays(start, date)) === 1 ||
      (start < date && (state.ends?.[start] ?? "") >= date),
  );
}

function setStart(state: AppState, date: string, active: boolean) {
  const ends = { ...state.ends };
  if (!active) delete ends[date];
  const periods = active
    ? [...new Set([...state.periods, date])].sort()
    : state.periods.filter((d) => d !== date);
  return { ...state, periods, ends };
}

export function addPeriodStart(date: string) {
  if (!isISODate(date) || date > todayISO()) return;
  return updateState((s) => (overlaps(s, date) ? s : setStart(s, date, true)));
}

export function removePeriodStart(date: string) {
  if (!isISODate(date)) return false;
  return updateState((s) => setStart(s, date, false));
}

export function togglePeriodStart(date: string) {
  if (!isISODate(date) || date > todayISO()) return;
  return updateState((s) => (overlaps(s, date) ? s : setStart(s, date, !s.periods.includes(date))));
}

export function saveDay(date: string, entry: DailyEntry, starts: boolean, end: string) {
  if (!isISODate(date) || date > todayISO()) return;
  return updateState((s) => {
    if (starts && !s.periods.includes(date) && overlaps(s, date)) return s;
    const next = setStart(s, date, starts);
    if (starts && end) {
      if (
        !isISODate(end) ||
        end < date ||
        end > todayISO() ||
        s.periods.some((d) => d > date && d <= end)
      )
        return s;
      next.ends[date] = end;
    } else delete next.ends[date];
    return { ...next, entries: withEntry(s.entries, date, entry) };
  });
}

function withEntry(entries: Record<string, DailyEntry>, date: string, entry: DailyEntry) {
  const next = { ...entries };
  if (
    entry.note ||
    entry.moments?.length ||
    entry.emotion ||
    entry.pain ||
    entry.relief ||
    entry.sleep ||
    entry.impact ||
    entry.stress ||
    entry.discharge ||
    entry.intimacy ||
    entry.flow ||
    entry.symptoms.length ||
    entry.mood !== null ||
    entry.energy !== null
  )
    next[date] = entry;
  else delete next[date];
  return next;
}

export function toggleSymptom(date: string, symptom: string) {
  if (!isISODate(date) || !symptom.trim()) return;
  return updateState((s) => {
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
  return updateState((s) => {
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
  return updateState((s) => ({ ...s, controls: [...s.controls, { ...control, id }] }));
}

export function removeControl(id: string) {
  return updateState((s) => ({ ...s, controls: s.controls.filter((c) => c.id !== id) }));
}

export function preferences(changes: NonNullable<AppState["settings"]>) {
  return updateState((s) => ({ ...s, settings: { ...s.settings, ...changes } }));
}
export function editControl(control: Control, original: Control) {
  if (!isISODate(control.date)) return false;
  return updateState((s) =>
    s.controls.includes(original)
      ? { ...s, controls: s.controls.map((c) => (c.id === control.id ? control : c)) }
      : s,
  );
}

// A date correction never moves notes, symptoms or observations to a different day.
export function moveStart(from: string, to: string) {
  if (!isISODate(from) || !isISODate(to) || to > todayISO()) return false;
  return updateState((s) => {
    if (!s.periods.includes(from) || s.periods.includes(to)) return s;
    const remaining = setStart(s, from, false);
    const end = s.ends?.[from];
    if (
      overlaps(remaining, to) ||
      (end && (end < to || remaining.periods.some((d) => d > to && d <= end)))
    )
      return s;
    const next = setStart(remaining, to, true);
    if (end) next.ends[to] = end;
    return next;
  });
}
export function deleteEntry(date: string) {
  return updateState((s) => {
    if (!s.entries[date]) return s;
    const entries = { ...s.entries };
    delete entries[date];
    return { ...s, entries };
  });
}

export function saveCareContact(contact: CareContact) {
  return updateState(s => {
    const items = (s.careTeam ?? []).filter(c => c.id !== contact.id);
    if (!s.profile || !contact.name.trim() || items.length >= 200) return s;
    return { ...s, careTeam: [...items, contact] };
  });
}
export function deleteCareContact(id: string) {
  return updateState(s => ({ ...s, careTeam: (s.careTeam ?? []).filter(c => c.id !== id) }));
}
export function saveStudyDocument(doc: StudyDocument) {
  return updateState(s => {
    const items = (s.documents ?? []).filter(c => c.id !== doc.id);
    if (!s.profile || (doc.category!==undefined && !isCategory(doc.category)) || !doc.title.trim() || !isISODate(doc.date) || items.length >= 200 ||
        items.reduce((n, d) => n + (d.file?.data.length ?? 0), doc.file?.data.length ?? 0) > totalEncoded) return s;
    return { ...s, documents: [...items, doc] };
  });
}
export function deleteStudyDocument(id: string) {
  return updateState(s => ({ ...s, documents: (s.documents ?? []).filter(c => c.id !== id) }));
}

export function saveMedicalCard(card: MedicalCard | null) {
  return updateState(s => {
    if (!s.profile) return s;
    if (card === null) {
      const { medicalCard: _, ...rest } = s;
      return rest;
    }
    const parsed = cardSchema.safeParse(card);
    return parsed.success ? { ...s, medicalCard: parsed.data } : s;
  });
}
export function saveTreatment(plan: Treatment) {
  return updateState(s => {
    const items = s.treatments ?? [];
    const current = items.find(t => t.id === plan.id);
    if (!s.profile || (!current && items.length >= 150)) return s;
    const parsed = planSchema.safeParse({ ...plan, logs: current?.logs ?? {} });
    if (!parsed.success) return s;
    return { ...s, treatments: [parsed.data, ...items.filter(t => t.id !== plan.id)] };
  });
}
export function logTreatment(id: string, day: string, mark: DayMark | null) {
  return updateState(s => {
    const items = s.treatments ?? [];
    const current = items.find(t => t.id === id);
    const changed = current && changeLog(current, day, mark);
    if (!changed || !s.profile) return s;
    return { ...s, treatments: items.map(t => t.id === id ? changed : t) };
  });
}
export function deleteTreatment(id: string) {
  return updateState(s => ({ ...s, treatments: (s.treatments ?? []).filter(t => t.id !== id) }));
}
