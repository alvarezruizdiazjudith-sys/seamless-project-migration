import { describe, expect, it } from "bun:test";

import { getCycleInsight } from "./cycle";
import type { AppState } from "./types";

const empty: AppState = { version: 1, profile: null, periods: [], entries: {}, controls: [] };

describe("cycle estimate on the phone", () => {
  it("matches the website: day 14 of 28, ovulatory, next start 24 to 28 March", () => {
    const insight = getCycleInsight({ ...empty, periods: ["2026-01-01", "2026-01-29", "2026-02-26"] }, "2026-03-11");
    expect(insight).toMatchObject({
      status: "ok",
      day: 14,
      length: 28,
      phase: "ovulatoria",
      confidence: "moderada",
      nextWindow: ["2026-03-24", "2026-03-28"],
    });
  });
});
