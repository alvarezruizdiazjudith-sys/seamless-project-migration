import { describe, expect, it } from "vitest";
import { findMedicalEntries, medicalDirectory, medicalFavorite, MEDICAL_AREAS } from "../lib/medical-directory";

describe("medical directory", () => {
  it("keeps relevant specialties separated and allows overlap", () => {
    for (const topic of ["vph", "endometriosis"] as const) {
      const results = findMedicalEntries({ topic });
      expect(results.length).toBeGreaterThan(0);
      expect(results.every(e => MEDICAL_AREAS[topic].some(([id]) => e.areas.includes(id)))).toBe(true);
    }
    expect(findMedicalEntries({topic:"vph", area:"endo-gin"})).toEqual([]);
  });
  it("searches without accents and filters locations, types and favorites", () => {
    const found = findMedicalEntries({ topic: "vph", query: "DI GREGORIO", province:"Santa Fe", area:"tgi", kind:"profesional" });
    expect(found).toHaveLength(1);
    expect(findMedicalEntries({ topic:"vph", province:"Jujuy" })).toEqual([]);
    expect(findMedicalEntries({ topic:"vph", favorites:["unrelated", medicalFavorite(found[0]!)] })).toEqual(found);
    expect(findMedicalEntries({ topic:"endometriosis", query:"Martín Larraza" })).toHaveLength(1);
  });
  it("has unique stable IDs and public HTTPS sources", () => {
    expect(new Set(medicalDirectory.map(e=>e.id)).size).toBe(medicalDirectory.length);
    expect(medicalDirectory.every(e=>e.source.startsWith("https://"))).toBe(true);
  });
});
