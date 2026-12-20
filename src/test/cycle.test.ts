import { describe, it, expect } from "vitest";
import { cycleLengths, getCycleInsight } from "@/lib/cycle";
import { emptyState } from "@/lib/storage";
import { emptyAnswers } from "@/lib/types";
describe("Cycle history", () => {
  const state = { ...emptyState, periods: ["2026-01-01", "2026-01-29", "2026-02-26"] };
  it("counts days without claiming ovulation", () => {
    expect(getCycleInsight(state, "2026-03-11")).toEqual({
      status: "ok",
      day: 14,
      lastStart: "2026-02-26",
    });
  });
  it("keeps long intervals", () =>
    expect(cycleLengths([...state.periods, "2026-06-01"])).toEqual([28, 28, 95]));
  it("respects a pause even with earlier cycles", () =>
    expect(
      getCycleInsight(
        {
          ...state,
          profile: { ...emptyAnswers, cycleRegularity: "none", completedAt: "2026-01-01" },
        },
        "2026-03-11",
      ).status,
    ).toBe("not-tracking"));
  it("reports empty history", () =>
    expect(getCycleInsight(emptyState, "2026-03-11").status).toBe("no-data"));
});
