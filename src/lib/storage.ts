import { useSyncExternalStore } from "react";
import type { AppState } from "./types";
import { parseState } from "./schema";
import { device } from "./device";

// Retain the original WebView origin and key. Replacing one item is atomic on quota failure.
const KEY = "athene-app-v1";
const PREFIX = "athene2:";
export const emptyState: AppState = {
  version: 2,
  profile: null,
  periods: [],
  entries: {},
  controls: [],
};
let cache: AppState | null = null;
let source: string | null | undefined;
let storageError: string | null = null;
let blocked = false;
let previous: AppState | null = null;
export function canUndo() {
  return !!previous;
}
export function undoChange() {
  const before = previous;
  if (!before) return false;
  return updateState(() => before, true);
}
const listeners = new Set<() => void>();
function emit() {
  for (const l of listeners) l();
}
function encode(state: AppState) {
  const plain = JSON.stringify(state);
  const native = device();
  if (!native) {
    if (state.documents?.some(d => d.file)) throw Error("Los adjuntos requieren almacenamiento Android cifrado");
    if (document.documentElement.hasAttribute("data-android")) throw Error("Missing bridge");
    return plain;
  }
  return encodeOriginal(plain);
}
function read(): AppState {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    source = raw;
    if (raw == null) cache = emptyState;
    else {
      const encrypted = raw.startsWith(PREFIX);
      const text = encrypted ? device()?.open(raw.slice(PREFIX.length)) : raw;
      if (!text) throw Error("Lectura");
      const verified = parseState(text);
      if (!encrypted && device()) {
        const upgraded = encode(verified);
        if (localStorage.getItem(KEY) !== raw) throw Error("Conflicto");
        localStorage.setItem(KEY, upgraded);
        source = upgraded;
      }
      cache = verified;
    }
    storageError = null;
    blocked = false;
  } catch {
    blocked = true;
    storageError = "No pudimos abrir tus registros. No se modificó el archivo original.";
    previous = null;
    cache = emptyState;
  }
  return cache;
}
export const recoveryRequired = () => blocked;
export function originalRecord() {
  return localStorage.getItem(KEY);
}
// Preserve a byte-for-byte quarantine before allowing a verified backup to replace an unreadable record.
const QUARANTINE = KEY + "-recovery";
export function archivedRecord() {
  return localStorage.getItem(QUARANTINE);
}
export function recoverFromBackup(record: AppState) {
  if (!blocked || !record.profile) return false;
  try {
    const raw = originalRecord();
    if (!raw || raw !== source || archivedRecord()) return false;
    const next = encode(record);
    const archive = raw.startsWith(PREFIX) || !device() ? raw : encodeOriginal(raw);
    localStorage.setItem(QUARANTINE, archive);
    if (localStorage.getItem(QUARANTINE) !== archive || originalRecord() !== raw)
      throw Error("Resguardo");
    try {
      localStorage.setItem(KEY, next);
    } catch {
      localStorage.removeItem(QUARANTINE);
      return false;
    }
    source = next;
    cache = record;
    blocked = false;
    storageError = null;
    emit();
    return true;
  } catch {
    return false;
  }
}
function encodeOriginal(text: string) {
  const native = device();
  const sealed = native?.seal(text);
  if (!sealed || native?.open(sealed) !== text) throw Error("Resguardo");
  return PREFIX + sealed;
}
function failure(message: string) {
  storageError = message;
  window.dispatchEvent(new Event("athene-save-error"));
  emit();
  return false;
}
export function updateState(fn: (s: AppState) => AppState, undoing = false) {
  const current = read();
  if (blocked) return false;
  try {
    if (localStorage.getItem(KEY) !== source) {
      if (!listeners.size) {
        cache = null;
        read();
        if (blocked) return false;
      } else return failure("Hay cambios en otra ventana. Recargá antes de volver a editar.");
    }
    const next = fn(cache ?? current);
    if (next === cache)
      return failure(
        "No se aplicó el cambio. Revisá si hay fechas superpuestas o datos más recientes.",
      );
    const raw = encode(next);
    if (localStorage.getItem(KEY) !== source) throw Error("Conflicto");
    localStorage.setItem(KEY, raw);
    source = raw;
    previous =
      !undoing &&
      cache?.profile &&
      next.profile === cache.profile &&
      next.settings === cache.settings
        ? cache
        : null;
    cache = next;
    storageError = null;
  } catch {
    return failure("No se guardó el cambio. Verificá el espacio y volvé a intentarlo.");
  }
  window.dispatchEvent(new Event("athene-saved"));
  emit();
  return true;
}
export function clearState() {
  read();
  if (blocked) return false;
  try {
    if (localStorage.getItem(KEY) !== source) throw Error("conflicto");
    localStorage.removeItem(QUARANTINE);
    localStorage.removeItem(KEY);
    source = null;
    previous = null;
    cache = emptyState;
    storageError = null;
    device()?.reminders?.("", false);
  } catch {
    return failure("No pudimos completar el borrado. Revisá tus datos y volvé a intentarlo.");
  }
  emit();
  return true;
}
export function exportState() {
  const state = read();
  if (blocked) throw Error("Lectura bloqueada");
  return JSON.stringify(state, null, 2);
}
export const storageWriteFailed = () => storageError !== null;
function onStorage(e: StorageEvent) {
  if (e.key !== KEY && e.key !== null) return;
  reloadStorage();
}
export function reloadStorage() {
  previous = null;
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
export function useAppState(): AppState | undefined {
  return useSyncExternalStore(subscribe, read, () => undefined);
}
