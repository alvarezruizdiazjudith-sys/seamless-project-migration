import { describe, it, expect } from "vitest";
import { findSpecialists, practiceChips, unconfirmed, termsFor, mentionsPap, volumeLabel } from "./specialist-search";
import { proposedDate, studyIndex, matchesView, duplicateFile, spaceInfo } from "./study-organizer";
import { suggestStudy } from "./study-categories";
import { medicalFavorite } from "./medical-directory";
import type { StudyDocument } from "./types";

describe("Buscador de especialistas",()=>{
  it("busca términos completos de PAP y respeta los filtros geográficos",()=>{
    const entries=findSpecialists({topic:"vph",query:"Papanicolaou"});
    expect(entries.length).toBeGreaterThan(0);
    expect(entries.every(mentionsPap)).toBe(true);
    expect(findSpecialists({topic:"vph",query:"PAP"})).toEqual(entries);
    const first=entries[0]!;
    expect(findSpecialists({topic:"vph",query:"pap",province:first.province,city:first.city})).toContain(first);
    expect(findSpecialists({topic:"vph",query:"pap",favorites:[]})).toEqual([]);
    expect(findSpecialists({topic:"vph",query:"pap",favorites:[medicalFavorite(first)]})).toEqual([first]);
  });
  it("no amplía una consulta vacía de términos ni mezcla áreas",()=>{
    expect(findSpecialists({topic:"vph",query:"¿? de la"})).toEqual([]);
    expect(termsFor("HPV y Colpo")).toEqual(["vph","colposcopia"]);
    expect(findSpecialists({topic:"vph",query:"Colposcopía"})).toEqual(findSpecialists({topic:"vph",query:"colposcopia"}));
    expect(volumeLabel(1)).toBe("1 resultado");
  });
  it("separa al final los contactos sin especialidad detallada",()=>{
    const list=findSpecialists({topic:"endometriosis",sort:"nombre"});
    const split=list.findIndex(unconfirmed);
    expect(split).toBeGreaterThan(0);
    expect(list.slice(split).every(unconfirmed)).toBe(true);
    for(const topic of ["vph","endometriosis"] as const)for(const query of practiceChips(topic)){
      const hits=findSpecialists({topic,query});
      expect(hits.length).toBeGreaterThan(0);
      expect(hits.some(unconfirmed)).toBe(false);
    }
  });
});

describe("Organizador de estudios",()=>{
  const today="2026-12-01";
  const doc:StudyDocument={id:"ficticio",title:"Informe de prueba",date:today,note:"no indexar esta nota"};
  const file={name:"PAP_30-11-2026.pdf",mime:"application/pdf" as const,data:"JVBERi0="};
  it("solo propone fechas completas válidas y únicas",()=>{
    expect(proposedDate(file.name,today)).toBe("2026-11-30");
    expect(proposedDate("x_2024.02.29.jpg",today)).toBe("2024-02-29");
    for(const title of ["2026-02-29","2026-12-31","2026-09-12_13-10-2025","23-10-24","2026_12","img12345678.jpg"]){
      expect(proposedDate(title,today)).toBeUndefined();
    }
    expect(suggestStudy("",file.name)).toBe("PAP");
  });
  it("no indexa notas y distingue registros previos con y sin archivo",()=>{
    expect(matchesView(doc,"missing")).toBe(true);
    expect(matchesView(doc,"unsorted")).toBe(true);
    expect(matchesView({...doc,file},"with")).toBe(true);
    expect(matchesView({...doc,controlId:"c"},"linked")).toBe(true);
    expect(studyIndex(doc,[])).not.toContain(doc.note);
    expect(studyIndex(doc,[])).toContain("01/12/2026");
  });
  it("detecta un adjunto idéntico, no el mismo nombre ni el propio registro",()=>{
    const other={...doc,id:"otro",file};
    expect(duplicateFile({...doc,file},[other])?.id).toBe("otro");
    expect(duplicateFile(other,[other])).toBeUndefined();
    expect(duplicateFile({...doc,file:{...file,data:"AAAA"}},[other])).toBeUndefined();
    expect(spaceInfo([doc,other]).used).toBe(file.data.length);
  });
});
