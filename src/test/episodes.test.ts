import { it, expect, beforeEach } from "vitest";
import { saveDay, saveProfile } from "@/lib/actions";
import { emptyAnswers } from "@/lib/types";
import { exportState, reloadStorage } from "@/lib/storage";
const date = "2024-02-28";
const entry = { mood: null, energy: null, symptoms: [] };
beforeEach(() => {
  localStorage.clear();
  reloadStorage();
  saveProfile(emptyAnswers);
});
it("distinguishes bleeding from a start and keeps the journal after deleting a start", () => {
  const record = { ...entry, flow: "Leve" as const, emotion: "Feliz", pain: "0" };
  expect(saveDay(date, record, true, "2024-03-01")).toBe(true);
  expect(saveDay("2024-02-29", entry, true, "")).toBe(false);
  expect(saveDay("2024-03-01", record, false, "")).toBe(true);
  expect(saveDay(date, record, false, "")).toBe(true);
  reloadStorage();
  expect(JSON.parse(exportState())).toMatchObject({
    periods: [],
    ends: {},
    entries: { [date]: record, "2024-03-01": record },
  });
});
it("prevents adjacent starts and intervals crossing another episode", () => {
  expect(saveDay(date, entry, true, "")).toBe(true);
  expect(saveDay("2024-02-29", entry, true, "")).toBe(false);
  expect(saveDay("2024-02-15", entry, true, "2024-03-01")).toBe(false);
  expect(JSON.parse(exportState()).periods).toEqual([date]);
});
it("corrects the start without moving daily notes and allows undo", async () => {
  const { moveStart, deleteEntry } = await import("@/lib/actions");
  const { undoChange } = await import("@/lib/storage");
  saveDay(date, { ...entry, note: "Día original" }, true, "2024-03-01");
  expect(moveStart(date, "2024-02-27")).toBe(true);
  expect(JSON.parse(exportState())).toMatchObject({
    periods: ["2024-02-27"],
    ends: { "2024-02-27": "2024-03-01" },
    entries: { [date]: { note: "Día original" } },
  });
  expect(undoChange()).toBe(true);
  expect(JSON.parse(exportState()).periods).toEqual([date]);
  expect(deleteEntry(date)).toBe(true);
  expect(JSON.parse(exportState())).toMatchObject({ periods: [date], entries: {} });
});
