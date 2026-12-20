import { describe, it, expect } from "vitest";
import { emptyState } from "@/lib/storage";
import { dailySummary, journalDates } from "@/lib/journal";
import type { AppState } from "@/lib/types";

const blank = { mood: null, energy: null, symptoms: [] };
const state: AppState = {
  ...emptyState,
  periods: ["2024-02-29", "2024-03-01"],
  entries: {
    "2024-02-22": { ...blank, mood: 5 },
    "2024-02-23": { ...blank, mood: 1, energy: 3 },
    "2024-02-24": { ...blank, note: "nota" },
    "2024-02-29": { ...blank, mood: 4, pain: "0" },
    "2024-03-02": { ...blank, pain: "3" },
  },
};
const dates = journalDates(state);
describe("Diario", () => {
  it("cuenta una fecha una sola vez aunque también inicie el período", () => {
    expect(dates).toHaveLength(6);
    expect(dates[0]).toBe("2024-03-02");
    expect(dailySummary(state, dates, "2024-03-01", 1)).toMatchObject({ count: 1, measures: [] });
  });
  it("separa semanas bisiestas y usa el denominador de cada medida", () => {
    expect(dailySummary(state, dates, "2024-02-29", 7)).toEqual({
      count: 3,
      start: "2024-02-23",
      end: "2024-02-29",
      measures: [
        "Ánimo · 2,5 de 5 en promedio (2 días)",
        "Energía · Media (1 día)",
        "Dolor · 0 de 10 (1 día)",
      ],
    });
  });
  it("distingue dolor cero de días sin dato", () => {
    expect(dailySummary(state, dates, "2024-03-02", 30).measures).toContain(
      "Dolor en 1 de 2 días evaluados",
    );
  });
  it("no inventa promedios con el historial vacío", () => {
    expect(dailySummary(emptyState, [], "2025-01-01", 7)).toMatchObject({
      count: 0,
      measures: [],
      start: "2024-12-26",
    });
  });
});
