import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import { isISODate } from "./dates";
import { CONTROL_TYPES, emptyAnswers, type AppState, type Control, type DailyEntry, type Profile } from "./types";

/**
 * Everything lives on this phone, under the same key and in the same shape as the website,
 * so a file made with "Descargar mis datos" reads the same in both.
 */
const KEY = "athene-app-v1";

export const emptyState: AppState = { version: 1, profile: null, periods: [], entries: {}, controls: [] };

const strOrNull = (v: unknown, max = 60) => (typeof v === "string" && v.length > 0 ? v.slice(0, max) : null);
const strArray = (v: unknown) =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 30) : [];
const level = (v: unknown) => (typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= 5 ? v : null);

function normalizeProfile(v: unknown): Profile | null {
  if (!v || typeof v !== "object") return null;
  const p = v as Record<string, unknown>;
  if (typeof p.completedAt !== "string") return null;
  return {
    ...emptyAnswers,
    name: strOrNull(p.name, 40),
    ageRange: strOrNull(p.ageRange),
    goals: strArray(p.goals),
    cycleRegularity: strOrNull(p.cycleRegularity),
    cycleLength: strOrNull(p.cycleLength),
    contraception: strOrNull(p.contraception),
    symptoms: strArray(p.symptoms),
    history: strArray(p.history),
    hpv: strOrNull(p.hpv),
    endometriosis: strOrNull(p.endometriosis),
    lastScreening: strOrNull(p.lastScreening),
    emotional: strOrNull(p.emotional),
    notifications: strArray(p.notifications),
    completedAt: p.completedAt,
  };
}

export function normalize(raw: unknown): AppState {
  if (!raw || typeof raw !== "object") return emptyState;
  const r = raw as Record<string, unknown>;
  const periods = Array.isArray(r.periods) ? [...new Set(r.periods.filter(isISODate))].sort() : [];
  const entries: Record<string, DailyEntry> = {};
  if (r.entries && typeof r.entries === "object") {
    for (const [date, e] of Object.entries(r.entries as Record<string, unknown>)) {
      if (!isISODate(date) || !e || typeof e !== "object") continue;
      const x = e as Record<string, unknown>;
      entries[date] = { symptoms: strArray(x.symptoms), mood: level(x.mood), energy: level(x.energy) };
    }
  }
  const controls: Control[] = Array.isArray(r.controls)
    ? r.controls.flatMap((c) => {
        if (!c || typeof c !== "object") return [];
        const x = c as Record<string, unknown>;
        if (typeof x.id !== "string" || !isISODate(x.date)) return [];
        const type = CONTROL_TYPES.find((t) => t === x.type) ?? "Otro";
        return [{ id: x.id, type, date: x.date, note: typeof x.note === "string" ? x.note.slice(0, 200) : "" }];
      })
    : [];
  return { version: 1, profile: normalizeProfile(r.profile), periods, entries, controls };
}

// undefined until the phone's storage has answered.
let cache: AppState | undefined;
let loading = false;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function load() {
  if (cache || loading) return;
  loading = true;
  AsyncStorage.getItem(KEY)
    .then((raw) => {
      cache = raw ? normalize(JSON.parse(raw)) : emptyState;
    })
    .catch(() => {
      cache = emptyState;
    })
    .finally(() => {
      loading = false;
      emit();
    });
}

export function updateState(fn: (s: AppState) => AppState) {
  cache = fn(cache ?? emptyState);
  AsyncStorage.setItem(KEY, JSON.stringify(cache)).catch(() => {});
  emit();
}

export function clearState() {
  cache = emptyState;
  AsyncStorage.removeItem(KEY).catch(() => {});
  emit();
}

export function exportState(): string {
  return JSON.stringify(cache ?? emptyState, null, 2);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  load();
  return () => {
    listeners.delete(listener);
  };
}

/** `undefined` while the saved data is being read. */
export function useAppState(): AppState | undefined {
  return useSyncExternalStore(
    subscribe,
    () => cache,
    () => undefined,
  );
}
