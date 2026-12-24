import { describe, expect, it } from "vitest";
import { compareWindows, healthStats, healthHistory, summaryPdf } from "./personal-health";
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
  it("compares consecutive periods without interpreting missing data as zero",()=>{
    const c=compareWindows({...state,entries:{...state.entries,
      "2026-12-07":{symptoms:["Fatiga","Fatiga"],pain:"0",mood:null,energy:null},
      "2026-12-01":{symptoms:["Otro"],mood:null,energy:null},
      "2026-11-30":{symptoms:["Fuera"],mood:null,energy:null},
      "2026-12-15":{symptoms:["Después"],mood:null,energy:null},
    }},"2026-12-14",7);
    expect([c.start,c.end,c.from]).toEqual(["2026-12-01","2026-12-07","2026-12-08"]);
    expect(c.previous.averagePain).toBe(0);expect(c.previous.energy).toBeNull();
    expect(c.current.averagePain).toBe(4);expect(c.previous.count).toBe(2);
    expect(c.symptoms).toEqual([{name:"Cólicos",previous:null,current:2},{name:"Fatiga",previous:1,current:1},{name:"Otro",previous:1,current:null}]);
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
