import { describe,expect,it } from "vitest";
import { parseState } from "./schema";
import { changeLog, planSchema, type Treatment } from "./treatments";
import { globalSearch } from "./global-search";

const t:Treatment={id:"one",name:"EjemploA28",kind:"Medicación",time:"09:15",start:"2026-12-01",end:"2026-12-15",instructions:"DatoPrivado28",logs:{}};
const old={version:2,profile:{completedAt:"2026-12-01"},periods:[],controls:[],entries:{}};
const state={...old,treatments:[t],medicalCard:{allergies:"PruebaPersonal28",diagnoses:"",procedures:"",history:"",notes:""}};
describe("tratamientos y ficha",()=>{
  it("admite copias anteriores y conserva los dos módulos",()=>{
    expect(parseState(JSON.stringify(old)).treatments).toBeUndefined();
    expect(parseState(JSON.stringify(state))).toMatchObject(state);
  });
  it("rechaza datos duplicados, fechas inválidas e intervalos que cortan el historial",()=>{
    expect(()=>parseState(JSON.stringify({...state,treatments:[t,t]}))).toThrow();
    expect(()=>parseState(JSON.stringify({...state,profile:null}))).toThrow();
    for(const patch of [{time:"24:10"},{end:"2026-11-30"},{start:"2026-11-31"},{logs:{"2026-12-16":"Realizado"}},{logs:{"2026-12-12":"otro"}}])
      expect(planSchema.safeParse({...t,...patch}).success).toBe(false);
  });
  it("permite corregir sin duplicar días ni alterar el original",()=>{
    const today="2026-12-12";
    const logged=changeLog(t,today,"Realizado",today)!;
    const edited=changeLog(logged,today,"Omitido",today)!;
    expect(edited.logs).toEqual({[today]:"Omitido"});
    expect(logged.logs[today]).toBe("Realizado");
    expect(changeLog(edited,today,null,today)?.logs).toEqual({});
    expect(changeLog(t,"2026-12-13","Omitido",today)).toBeNull();
    expect(changeLog(t,"2026-11-29","Realizado",today)).toBeNull();
    expect(changeLog(t,"2026-12-16","Realizado","2026-12-31")).toBeNull();
  });
  it("busca contenido privado solo por pedido explícito",()=>{
    const data=parseState(JSON.stringify(state));
    for(const q of [t.name,t.instructions,state.medicalCard.allergies]){
      expect(globalSearch(data,q)).toHaveLength(0);
      expect(globalSearch(data,q,true)).toHaveLength(1);
    }
    expect(globalSearch(data,t.name,true)[0]?.target.hash).toBe("mis-tratamientos/one");
  });
});
