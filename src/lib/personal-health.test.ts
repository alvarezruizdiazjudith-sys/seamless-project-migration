import { describe, expect, it } from "vitest";
import { healthStats, healthHistory, summaryPdf } from "./personal-health";
import type { AppState } from "./types";
const state: AppState = {version:2,profile:null,periods:["2026-12-01"],controls:[],entries:{
  "2026-12-10": {symptoms:["Cólicos"], mood:3,energy:null,pain:"0"},
  "2026-12-12": {symptoms:["Cólicos","Fatiga"],mood:null,energy:4,pain:"8"},
  "2026-12-13": {symptoms:[],mood:null,energy:null},
  "2026-11-01": {symptoms:[],mood:1,energy:1,pain:"10"},
}};
describe("personal health",()=>{
  it("averages only recorded values including zero",()=>{
    const s=healthStats(state,"2026-12-14",7);
    expect(s.averagePain).toBe(4);expect(s.pain.length).toBe(2);
    expect(s.count).toBe(3);expect(s.mood).toBe(3);expect(s.energy).toBe(4);
    expect(s.symptoms[0]).toEqual(["Cólicos",2]);
  });
  it("sorts history",()=>expect(healthHistory(state)[0]?.date).toBe("2026-12-13"));
  it("generates a PDF with escaped text and correct xref position",()=>{
    const pdf=atob(summaryPdf(["Ánimo (3/5)", "Dolor 0/10"]).data);
    expect(pdf.startsWith("%PDF-1.4")).toBe(true);
    const offset=Number(pdf.match(/startxref\n(\d+)/)?.[1]);
    expect(pdf.slice(offset,offset+4)).toBe("xref");
    expect(pdf).toContain("\\301nimo");
  });
});
