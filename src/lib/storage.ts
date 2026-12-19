import { useSyncExternalStore } from "react";
import { isISODate } from "./dates";
import {
  CONTROL_TYPES,
  emptyAnswers,
  type AppState,
  type Control,
  type DailyEntry,
  type Profile,
} from "./types";

/**
 * Prototype persistence: everything lives in this browser's localStorage.
 * This is NOT adequate protection for real medical data in production —
 * the repository boundary below exists so a secure backend can replace it.
 */
const KEY = "athene-app-v1";

export const emptyState: AppState = {
  version: 1,
  profile: null,
  periods: [],
  entries: {},
  controls: [],
};

const strOrNull = (v: unknown, max = 60) =>
  typeof v === "string" && v.length > 0 ? v.slice(0, max) : null;
const strArray = (v: unknown) =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 30) : [];
const level = (v: unknown) =>
  typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= 5 ? v : null;

function normalizeProfile(v: unknown): Profile | null {
  if (!v || typeof v !== "object") return null;
  const p = v as Record<string, unknown>;
  if (typeof p["completedAt"] !== "string") return null;
  return {
    ...emptyAnswers,
    name: strOrNull(p["name"], 40),
    ageRange: strOrNull(p["ageRange"]),
    goals: strArray(p["goals"]),
    cycleRegularity: strOrNull(p["cycleRegularity"]),
    cycleLength: strOrNull(p["cycleLength"]),
    contraception: strOrNull(p["contraception"]),
    symptoms: strArray(p["symptoms"]),
    history: strArray(p["history"]),
    hpv: strOrNull(p["hpv"]),
    endometriosis: strOrNull(p["endometriosis"]),
    lastScreening: strOrNull(p["lastScreening"]),
    emotional: strOrNull(p["emotional"]),
    notifications: strArray(p["notifications"]),
    completedAt: p["completedAt"],
  };
}

function normalize(raw: unknown): AppState {
  if (!raw || typeof raw !== "object") return emptyState;
  const r = raw as Record<string, unknown>;
  const periods = Array.isArray(r["periods"])
    ? [...new Set(r["periods"].filter(isISODate))].sort()
    : [];
  const entries: Record<string, DailyEntry> = {};
  if (r["entries"] && typeof r["entries"] === "object") {
    for (const [date, e] of Object.entries(r["entries"] as Record<string, unknown>)) {
      if (!isISODate(date) || !e || typeof e !== "object") continue;
      const x = e as Record<string, unknown>;
      entries[date] = {
        symptoms: strArray(x["symptoms"]),
        mood: level(x["mood"]),
        energy: level(x["energy"]),
      };
    }
  }
  const controls: Control[] = Array.isArray(r["controls"])
    ? r["controls"].flatMap((c) => {
        if (!c || typeof c !== "object") return [];
        const x = c as Record<string, unknown>;
        if (typeof x["id"] !== "string" || !isISODate(x["date"])) return [];
        const type = CONTROL_TYPES.find((t) => t === x["type"]) ?? "Otro";
        return [
          {
            id: x["id"],
            type,
            date: x["date"],
            note: typeof x["note"] === "string" ? x["note"].slice(0, 200) : "",
          },
        ];
      })
    : [];
  return { version: 1, profile: normalizeProfile(r["profile"]), periods, entries, controls };
}

let cache: AppState | null = null;
let storageError: string | null = null;
let pending = false;
let source: string | null | undefined;
const listeners = new Set<() => void>();

const unavailable =
  "No pudimos guardar tus últimos cambios. Descargá tus datos desde Perfil antes de cerrar la app.";
const unreadable =
  "No pudimos leer tus datos anteriores. Para protegerlos, los cambios nuevos solo quedan en esta sesión.";

function read(): AppState {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw === null) {
      cache = emptyState;
    } else {
      const parsed = JSON.parse(raw);
      if (parsed?.version !== 1) throw new Error("Unsupported data version");
      cache = normalize(parsed);
    }
    source = raw;
    storageError = null;
  } catch {
    // Never replace an unreadable or newer record with a fresh profile.
    source = undefined;
    storageError = unreadable;
    cache = emptyState;
  }
  return cache;
}

function emit() {
  for (const l of listeners) l();
}

export function updateState(fn: (s: AppState) => AppState) {
  let state = read();
  try {
    // Another tab can write before its storage event reaches this one.
    if (!pending && window.localStorage.getItem(KEY) !== source) {
      cache = null;
      state = read();
    }
  } catch {
    // Preserve the last readable snapshot in memory if storage becomes unavailable.
  }
  cache = fn(state);
  pending = true;
  try {
    if (source === undefined) {
      storageError = unreadable;
    } else if (window.localStorage.getItem(KEY) !== source) {
      storageError =
        "Tus datos cambiaron en otra ventana. Descargá los cambios desde Perfil antes de recargar.";
    } else {
      const next = JSON.stringify(cache);
      window.localStorage.setItem(KEY, next);
      source = next;
      pending = false;
      storageError = null;
    }
  } catch {
    storageError = unavailable;
  }
  window.dispatchEvent(new Event(storageError ? "athene-save-error" : "athene-saved"));
  emit();
}

export function clearState() {
  try {
    window.localStorage.removeItem(KEY);
    storageError = null;
    pending = false;
    source = null;
    cache = emptyState;
  } catch {
    storageError = "No pudimos borrar tus datos. Siguen en este dispositivo. Volvé a intentarlo.";
  }
  emit();
}

export function exportState(): string {
  return JSON.stringify(read(), null, 2);
}

export const storageWriteFailed = () => storageError !== null;

function onStorage(event: StorageEvent) {
  // A localStorage.clear() event has a null key.
  if (event.key !== KEY && event.key !== null) return;
  if (pending) return;
  cache = null;
  read();
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener("storage", onStorage);
  };
}

export function useStorageError() {
  return useSyncExternalStore(
    subscribe,
    () => storageError,
    () => null,
  );
}

/** `undefined` while rendering on the server / before hydration. */
export function useAppState(): AppState | undefined {
  return useSyncExternalStore(subscribe, read, () => undefined);
}
