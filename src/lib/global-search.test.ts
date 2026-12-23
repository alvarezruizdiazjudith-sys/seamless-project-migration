import { describe, it, expect } from "vitest";
import { globalSearch } from "./global-search";
import type { AppState } from "./types";
const state:AppState={version:2,profile:null,periods:["2026-12-02"],entries:{"2026-12-03":{mood:3,energy:2,symptoms:["Dolor pélvico"],note:"Palabra confidencial"}},
controls:[{id:"c1",type:"PAP",date:"2026-12-10",note:"resultado secreto"}],
careTeam:[{id:"t1",name:"Dra. García",specialty:"Ginecología",institution:"Centro",phone:"",note:"confidencial"}],
documents:[{id:"s1",title:"Ecografía pélvica",date:"2026-12-04",note:"privadísimo"}]};
describe("global search",()=>{
 it("finds accents and routes to actual entries",()=>{
   expect(globalSearch(state,"ecografia pelvica").some(r=>r.target.hash==="mis-estudios/s1")).toBe(true);
   expect(globalSearch(state,"garcia").some(r=>r.target.hash==="mi-equipo/t1")).toBe(true);
   expect(globalSearch(state,"dolor pelvico").some(r=>r.target.hash==="dia/2026-12-03")).toBe(true);
 });
 it("excludes private notes and results unless explicitly selected",()=>{
   expect(globalSearch(state,"confidencial")).toEqual([]);
   expect(globalSearch(state,"confidencial",true).length).toBe(2);
   expect(globalSearch(state,"secreto")).toEqual([]);
   expect(globalSearch(state,"secreto",true)[0]?.target.hash).toBe("control/c1");
 });
 it("supports sections and VPH aliases",()=>{
   expect(globalSearch(state,"estadisticas").some(r=>r.target.hash==="mis-estadisticas")).toBe(true);
   expect(globalSearch(state,"HPV").some(r=>r.group==="Especialistas")).toBe(true);
   expect(globalSearch(state,"")).toEqual([]);
 });
});
