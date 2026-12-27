import { findMedicalEntries, MEDICAL_AREAS, type MedicalEntry, type MedicalTopic } from "./medical-directory";

type Search = Parameters<typeof findMedicalEntries>[0];

export function words(s:string) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()
    .replace(/[^a-z0-9]+/g," ").trim();
}
const ignore = new Set(["de","del","la","las","en","el","los","para","y","un","una","por"]);
const aliases: Record<string,string> = {
  papanicolaou:"pap", papanicolau:"pap", papanicolaus:"pap",
  hpv:"vph", hpvtest:"vph", oncologia:"oncologica", oncoginecologia:"oncologica", colpo:"colposcopia", colposcopias:"colposcopia", tgi:"tgi",
};
export function termsFor(raw:string){
  return words(raw).split(" ").filter(t=>t&&!ignore.has(t)).map(t=>Object.prototype.hasOwnProperty.call(aliases,t)?aliases[t]!:t);
}
export const unconfirmed = (entry:MedicalEntry) => entry.areas.includes("endo-ref");
export function mentionsPap(entry:MedicalEntry) {
  const text=words([entry.name,entry.institution,entry.description].join(" "));
  return /\b(pap|papanicolaou|papanicolau)\b/.test(text) &&
    !/\b(no|sin|excepto)\b(?: \w+){0,5} (pap|papanicolaou|papanicolau)\b/.test(text);
}
export function findSpecialists(args:Search) {
  const {query="",topic,sort}=args;
  const parts=termsFor(query);
  if(query.trim()&&!parts.length)return [];
  const records=findMedicalEntries({...args,query:""});
  const hits=records.filter(e=>{
    if(!parts.length)return true;
    const tags=MEDICAL_AREAS[topic].filter(([id])=>e.areas.includes(id)).map(([,label])=>label);
    const field=words([e.name,e.institution,e.city,e.province,...tags,
      topic==="vph"?"vph":"endo endometriosis",
      e.areas.includes("tgi")?"tgi tracto genital inferior":"",
      e.province==="CABA"?"capital federal ciudad autonoma buenos aires":"",
      e.province==="Buenos Aires"?"pba provincia de buenos aires":""
    ].join(" "));
    // Do not turn a negative or unconfirmed statement in free text into a service.
    return parts.every(t=>t==="pap"?mentionsPap(e):field.includes(t));
  });
  const score=(e:MedicalEntry)=>Number(parts.length>0 && words(e.name).includes(words(query)))*10 + Number(!!e.contact);
  return hits.sort((a,b)=>Number(unconfirmed(a))-Number(unconfirmed(b))||
    (sort==="nombre"?0:score(b)-score(a)));
}
export function volumeLabel(n:number) {
  return n===1?"1 resultado":n+" resultados";
}
export function practiceChips(topic:MedicalTopic){
  return topic==="vph"?["PAP","Colposcopía","Oncológica"]:["Cirugía","Fertilidad","Piso pélvico"];
}
