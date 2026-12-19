import { describe, expect, it } from "vitest";

import { getCycleInsight } from "@/lib/cycle";
import { emptyState } from "@/lib/storage";

describe("cycle estimate", () => {
  it("places today in the cycle and estimates the next start from recorded periods", () => {
    const state = { ...emptyState, periods: ["2026-01-01", "2026-01-29", "2026-02-26"] };

    const insight = getCycleInsight(state, "2026-03-11");

    expect(insight).toMatchObject({
      status: "ok",
      day: 14,
      length: 28,
      phase: "ovulatoria",
      confidence: "moderada",
      nextWindow: ["2026-03-24", "2026-03-28"],
    });
  });

  it("asks for a first date when no period has been recorded", () => {
    expect(getCycleInsight(emptyState, "2026-03-11").status).toBe("no-data");
  });
});
