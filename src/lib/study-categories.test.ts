import { describe,it,expect } from "vitest";
import { availableBytes, suggestStudy, totalEncoded } from "./study-categories";
import { parseState } from "./schema";
import { globalSearch } from "./global-search";

const doc={id:"demo",title:"Informe 314",date:"2026-12-01",note:"",category:"Ecografía"};
const parse=(item:object)=>parseState(JSON.stringify({version:2,profile:{completedAt:"2026-12-01"},periods:[],controls:[],entries:{},documents:[item]}));

describe("categorías de estudios",()=>{
  it("reconoce términos completos con tildes, mayúsculas y separadores",()=>{
    expect(suggestStudy("","PAP_dic.pdf")).toBe("PAP");
    expect(suggestStudy("","ECOGRAFÍA_2026-11-12.png")).toBe("Ecografía");
    expect(suggestStudy("Hemograma 11/26","foto.jpg")).toBe("Laboratorio");
    expect(suggestStudy("","informe-hpv.pdf")).toBe("Test de VPH");
    expect(suggestStudy("Colposcopía")).toBe("Colposcopía");
  });
  it("no elige por descarte ni ante nombres que se contradicen",()=>{
    for(const name of ["papel.jpg","IMG_0162.png","PAP_colpo.pdf","informe.pdf","eco_tac.pdf"])
      expect(suggestStudy("",name)).toBe("Sin clasificar");
    expect(suggestStudy("Laboratorio","pap.pdf")).toBe("Sin clasificar");
  });
  it("conserva la elección al restaurar y lee documentos anteriores sin categoría",()=>{
    const s=parse(doc);
    expect(s.documents?.[0]?.category).toBe("Ecografía");
    expect(globalSearch(s,"ecografia").some(d=>d.target.hash==="mis-estudios/demo")).toBe(true);
    const {category:_,...legacy}=doc;
    expect(parse(legacy).documents?.[0]?.category).toBeUndefined();
    expect(()=>parse({...doc,category:"categoría desconocida"})).toThrow();
  });
  it("aplica ambos límites y considera el relleno de los adjuntos",()=>{
    expect(availableBytes(0)).toBe(750000);
    expect(availableBytes(1000000)).toBe(300000);
    expect(availableBytes(totalEncoded-4)).toBe(3);
    expect(availableBytes(totalEncoded)).toBe(0);
  });
});
