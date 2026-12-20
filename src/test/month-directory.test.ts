import { expect, it } from "vitest";
import { getCycleInsight } from "@/lib/cycle";
import { emptyState } from "@/lib/storage";
import { monthRing } from "@/lib/month-ring";
import { findPsychologists, psychologists } from "@/lib/psychologists";

it.each([
  ["2024-02-19", 29],
  ["2026-02-19", 28],
  ["2026-04-19", 30],
  ["2026-12-19", 31],
] as const)("keeps calendar dates separate from cycle days on %s", (today, length) => {
  const insight = getCycleInsight({ ...emptyState, periods: [today] }, today);
  const { days } = monthRing(today, 0, [today], insight);
  expect(days.map((d) => d.number)).toEqual(Array.from({ length }, (_, i) => i + 1));
  expect(days.filter((d) => d.today)).toMatchObject([{ number: 19, bleeding: true, start: true }]);
  expect(days[17]?.bleeding).toBe(false);
});
it("does not infer hormonal phases or invent another period in January", () => {
  const today = "2026-12-19";
  const insight = getCycleInsight({ ...emptyState, periods: [today] }, today);
  const { days } = monthRing(today, 1, [today], insight);
  expect(days[0]).toMatchObject({ iso: "2027-01-01", bleeding: false });
  expect(days[15]?.bleeding).toBe(false);
  expect(days.some((d) => d.today || d.start)).toBe(false);
});
it("uses matching regions in person and searches online without accents or an old region filter", () => {
  expect(findPsychologists("", "CABA", false).every((p) => p.region === "CABA")).toBe(true);
  expect(findPsychologists("cordoba", "CABA", true)).toMatchObject([
    { city: "Córdoba", online: true },
  ]);
  expect(findPsychologists("", "", true).every((p) => p.online)).toBe(true);
  expect(new Set(psychologists.map((p) => p.slug)).size).toBe(psychologists.length);
});
it("matches location and name in either order without accents or punctuation", () => {
  expect(findPsychologists("  ROSARIO,  piscione ", "", false)).toMatchObject([
    { city: "Rosario" },
  ]);
  expect(findPsychologists("ailen   formosa", "", false)).toMatchObject([{ city: "Formosa" }]);
  expect(findPsychologists("ailen formosa", "", true)).toHaveLength(0);
  expect(findPsychologists("  ", "", false)).toHaveLength(psychologists.length);
  expect(findPsychologists("...", "", false)).toHaveLength(0);
});
