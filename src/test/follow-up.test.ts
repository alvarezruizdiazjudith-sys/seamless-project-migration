import { describe, expect, it } from "vitest";
import { belongsTo, orderTopics, painHistory, selectedTopics } from "@/lib/follow-up";
import { emptyAnswers, type Control } from "@/lib/types";
import { parseState } from "@/lib/schema";
const base = { ...emptyAnswers, completedAt: "2024-01-01" };
const record: Control = { id: "pap", type: "PAP", date: "2024-02-29", note: "" };
const day = { symptoms: [], mood: null, energy: null };
describe("Seguimientos de salud", () => {
  it("shows only explicitly selected goals, independent of other medical answers", () => {
    expect(selectedTopics(base)).toEqual([]);
    const diagnosed = { ...base, hpv: "antecedente", endometriosis: "sospecha" };
    expect(selectedTopics(diagnosed)).toEqual([]);
    expect(selectedTopics({ ...base, goals: ["vph"] })).toEqual(["vph"]);
    expect(selectedTopics({ ...base, goals: ["endometriosis"] })).toEqual(["endometriosis"]);
    expect(selectedTopics({ ...base, goals: ["endometriosis", "vph", "vph", "ciclo"] })).toEqual([
      "vph",
      "endometriosis",
    ]);
  });
  it("keeps both topics discoverable, including without a diagnosis", () => {
    expect(orderTopics(base)).toEqual(["vph", "endometriosis"]);
    expect(orderTopics({ ...base, goals: ["endometriosis"] })).toEqual(["endometriosis", "vph"]);
    expect(orderTopics({ ...base, endometriosis: "sospecha" })).toEqual(["endometriosis", "vph"]);
    expect(orderTopics({ ...base, goals: ["endometriosis"], hpv: "antecedente" })).toEqual([
      "vph",
      "endometriosis",
    ]);
  });
  it("groups older tests, respects explicit choices and never infers a topic from notes", () => {
    expect(belongsTo(record, "vph")).toBe(true);
    expect(belongsTo({ ...record, topic: "general" }, "vph")).toBe(false);
    expect(belongsTo({ ...record, type: "Vacunación", note: "VPH" }, "vph")).toBe(false);
    expect(belongsTo({ ...record, type: "Vacunación", topic: "vph" }, "vph")).toBe(true);
    expect(
      belongsTo({ ...record, type: "Medicación", topic: "endometriosis" }, "endometriosis"),
    ).toBe(true);
  });
  it("does not impute missing ratings or impact and uses calendar days across leap day", () => {
    const h = painHistory(
      {
        "2024-02-27": { ...day, pain: "8" },
        "2024-02-28": { ...day, pain: "0" },
        "2024-02-29": { ...day, symptoms: ["Dolor al orinar"] },
        "2024-03-01": { ...day, impact: "Tuve que parar", pain: "10" },
        "2024-03-02": { ...day, pain: "3" },
      },
      "2024-03-01",
      3,
    );
    expect(h.rows.map(([d]) => d)).toEqual(["2024-03-01", "2024-02-29", "2024-02-28"]);
    expect(h).toMatchObject({ painful: 1, rated: 2, affected: 1, assessed: 1 });
  });
  it("reads old and new records together without changing profile or identifiers", () => {
    const data = {
      version: 2,
      profile: base,
      periods: [],
      controls: [
        record,
        {
          ...record,
          id: "vac",
          type: "Vacunación",
          topic: "vph",
          hpvVaccine: "Gardasil 9",
          hpvDose: "2.ª dosis",
        },
        {
          ...record,
          id: "visit",
          type: "Consulta ginecológica",
          topic: "vph",
          hpvReason: "Revisión del test de HPV o PAP",
        },
        { ...record, id: "old", type: "Vacunación", topic: "vph" },
        { ...record, id: "test", topic: "vph", result: "informe", nextStep: "consulta" },
      ],
      entries: { "2024-03-01": { ...day, pain: "0", relief: "descanso" } },
    };
    expect(parseState(JSON.stringify(data))).toEqual(data);
  });
});
