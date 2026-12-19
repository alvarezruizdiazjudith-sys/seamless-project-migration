import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { addPeriodStart, saveProfile, setWellbeing, toggleSymptom } from "@/lib/actions";
import { emptyAnswers, type AppState } from "@/lib/types";
import { clearState, emptyState, exportState, storageWriteFailed } from "@/lib/storage";

const key = "athene-app-v1";
const day = "2024-02-29";
const state = (): AppState => JSON.parse(exportState());

beforeEach(() => clearState());
afterEach(() => {
  vi.restoreAllMocks();
  clearState();
});

describe("Local journal", () => {
  it("retains unsaved changes for export and retries on the next edit", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementationOnce(() => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    });
    toggleSymptom(day, "Dolor");
    expect(storageWriteFailed()).toBe(true);
    expect(state().entries[day]?.symptoms).toEqual(["Dolor"]);
    setWellbeing(day, "mood", 4);
    expect(storageWriteFailed()).toBe(false);
    expect(JSON.parse(localStorage.getItem(key)!)).toEqual(state());
    expect(state().entries[day]).toEqual({ symptoms: ["Dolor"], mood: 4, energy: null });
  });

  it("does not hide records when deleting them fails", () => {
    addPeriodStart(day);
    vi.spyOn(Storage.prototype, "removeItem").mockImplementationOnce(() => {
      throw new Error("Access denied");
    });
    clearState();
    expect(storageWriteFailed()).toBe(true);
    expect(state().periods).toEqual([day]);
    clearState();
    expect(storageWriteFailed()).toBe(false);
    expect(state()).toEqual(emptyState);
    expect(localStorage.getItem(key)).toBeNull();
  });

  it.each(["{broken", '{"version":2}'])("leaves unreadable data untouched (%s)", (raw) => {
    localStorage.setItem(key, raw);
    addPeriodStart(day);
    expect(storageWriteFailed()).toBe(true);
    expect(localStorage.getItem(key)).toBe(raw);
  });

  it("uses the latest record when another tab saves before its event arrives", () => {
    localStorage.setItem(key, JSON.stringify({ ...emptyState, periods: [day] }));
    setWellbeing(day, "energy", 5);
    expect(state().periods).toEqual([day]);
    expect(state().entries[day]?.energy).toBe(5);
  });

  it("rejects invalid dates and values, removes only empty entries", () => {
    addPeriodStart("2025-02-29");
    setWellbeing(day, "energy", 7);
    expect(state()).toEqual(emptyState);
    setWellbeing(day, "energy", 1);
    toggleSymptom(day, "Dolor");
    toggleSymptom(day, "Dolor");
    expect(state().entries[day]?.energy).toBe(1);
    setWellbeing(day, "energy", null);
    expect(state().entries).toEqual({});
  });

  it("does not retain a hidden cycle length after updating the profile", () => {
    saveProfile({ ...emptyAnswers, cycleLength: "26-30", cycleRegularity: "none" });
    expect(state().profile?.cycleLength).toBeNull();
  });
});
