import type { AppState } from "./types";
import { normalizeSearch } from "./personal-health";
import { controlLabel } from "./follow-up";
import { medicalDirectory, MEDICAL_AREAS, medicalLocation } from "./medical-directory";
import { READINGS } from "./library";

export type SearchTarget = { to: "/"|"/salud"|"/diario"|"/ciclo"|"/perfil"; hash?: string };
export type SearchResult = { id:string; title:string; label:string; group:"Secciones"|"Mi salud"|"Diario"|"Especialistas"|"Biblioteca"; target:SearchTarget; keywords:string };
const target = (to:SearchTarget["to"],hash?:string):SearchTarget=>hash?{to,hash}:{to};
const dateLabel=(s:string)=>s.split("-").reverse().join("/");
const sections:SearchResult[]=[
  {id:"home",title:"Hoy",label:"Inicio",group:"Secciones",target:target("/"),keywords:"inicio portada registrar día"},
  {id:"agenda",title:"Mi agenda",label:"Turnos y controles",group:"Secciones",target:target("/salud"),keywords:"turno consulta agenda control"},
  {id:"team",title:"Mi equipo de salud",label:"Contactos médicos",group:"Secciones",target:target("/salud","mi-equipo"),keywords:"ginecólogo contacto equipo profesional médico"},
  {id:"studies",title:"Mis estudios",label:"Carpeta de informes",group:"Secciones",target:target("/salud","mis-estudios"),keywords:"pdf archivo documentos estudios resultados informes análisis"},
  {id:"history",title:"Mi historial",label:"Cronología de salud",group:"Secciones",target:target("/salud","mi-historia"),keywords:"historia clínica cronología antecedentes historial"},
  {id:"plans",title:"Tratamientos",label:"Registro diario de tratamientos",group:"Secciones",target:target("/salud","mis-tratamientos"),keywords:"medicación medicamento seguimiento horario"},
  {id:"card",title:"Ficha médica",label:"Antecedentes y alergias",group:"Secciones",target:target("/salud","mi-ficha"),keywords:"diagnósticos cirugías procedimientos reacciones"},
  {id:"stats",title:"Estadísticas",label:"Dolor, ánimo y energía",group:"Secciones",target:target("/salud","mis-estadisticas"),keywords:"estadísticas gráfico dolor síntomas ánimo energía frecuencia comparar comparación períodos"},
  {id:"consult",title:"Preparar mi consulta",label:"Resumen y PDF",group:"Secciones",target:target("/salud","consulta"),keywords:"resumen exportar pdf preparar consulta"},
  {id:"library",title:"Biblioteca de salud",label:"Lecturas y fuentes",group:"Secciones",target:target("/salud","biblioteca"),keywords:"biblioteca lecturas información"},
  {id:"calendar",title:"Calendario",label:"Mi ciclo",group:"Secciones",target:target("/ciclo"),keywords:"calendario ciclo período menstruación"},
  {id:"journal",title:"Diario",label:"Registros diarios",group:"Secciones",target:target("/diario"),keywords:"diario nota síntomas registro día"},
  {id:"profile",title:"Perfil",label:"Preferencias y privacidad",group:"Secciones",target:target("/perfil"),keywords:"perfil contraseña copia seguridad aspecto accesibilidad tamaño letra contraste"},
];
const aliases=(s:string)=>normalizeSearch(s).replace(/\bhpv\b/g,"vph").replace(/\bendo\b/g,"endometriosis");
export function globalSearch(state:AppState,query:string,privateNotes=false):SearchResult[] {
  const terms=aliases(query).trim().split(/[^a-z0-9]+/).filter(Boolean);
  if(!terms.length)return [];
  const list:SearchResult[]=[...sections];
  if(privateNotes){
    for(const t of state.treatments??[]) list.push({id:"plan-"+t.id,title:t.name,label:t.kind,group:"Mi salud",target:target("/salud","mis-tratamientos/"+t.id),keywords:t.instructions});
    if(state.medicalCard) list.push({id:"card-details",title:"Datos de la ficha",label:"Ficha médica",group:"Mi salud",target:target("/salud","mi-ficha"),keywords:Object.values(state.medicalCard).join(" ")});
  }
  for(const c of state.careTeam??[]) list.push({id:"team-"+c.id,title:c.name,label:c.specialty||c.institution||"Mi equipo",group:"Mi salud",target:target("/salud","mi-equipo/"+c.id),keywords:[c.institution,c.specialty,c.phone,privateNotes?c.note:""].join(" ")});
  for(const d of state.documents??[]) list.push({id:"study-"+d.id,title:d.title,label:"Estudio · "+dateLabel(d.date),group:"Mi salud",target:target("/salud","mis-estudios/"+d.id),keywords:[d.category,d.date,dateLabel(d.date),d.file?.name,privateNotes?d.note:""].join(" ")});
  for(const c of state.controls) list.push({id:"control-"+c.id,title:controlLabel(c),label:"Control · "+dateLabel(c.date),group:"Mi salud",target:target("/salud","control/"+c.id),keywords:[c.date,dateLabel(c.date),c.type,c.topic,c.status,privateNotes?c.note:"",privateNotes?c.result:"",privateNotes?c.nextStep:""].join(" ")});
  for(const [date,d] of Object.entries(state.entries)) list.push({id:"diary-"+date,title:"Registro del "+dateLabel(date),label:"Diario",group:"Diario",target:target("/diario","dia/"+date),keywords:[date,dateLabel(date),...d.symptoms,d.flow,d.pain?"dolor "+d.pain:"",d.mood?"ánimo":"",d.energy?"energía":"",d.sleep,d.impact,privateNotes?d.note:"",privateNotes?d.emotion:"",privateNotes?d.relief:"",privateNotes?d.intimacy:""].join(" ")});
  for(const date of state.periods)list.push({id:"period-"+date,title:"Inicio del período",label:dateLabel(date),group:"Diario",target:target("/diario","dia/"+date),keywords:date+" "+dateLabel(date)+" menstruación ciclo"});
  for(const d of medicalDirectory){
    const a=[...MEDICAL_AREAS.vph,...MEDICAL_AREAS.endometriosis].filter(([id])=>d.areas.includes(id)).map(([,label])=>label);
    const v=MEDICAL_AREAS.vph.some(([id])=>d.areas.includes(id));
    const n=MEDICAL_AREAS.endometriosis.some(([id])=>d.areas.includes(id));
    list.push({id:"specialist-"+d.id,title:d.name,label:medicalLocation(d),group:"Especialistas",target:target("/salud","especialista/"+d.id),keywords:[d.institution,d.city,d.province,...a,v?"VPH HPV":"",n?"endometriosis":"",d.areas.includes("tgi")?"TGI":"",d.kind,d.sector].join(" ")});
  }
  for(const r of READINGS)list.push({id:"reading-"+r.id,title:r.title,label:r.source,group:"Biblioteca",target:target("/salud","biblioteca/"+r.id),keywords:[r.category,r.summary,...r.tags].join(" ")});
  return list.filter(r=>{const hay=aliases([r.title,r.label,r.keywords].join(" "));return terms.every(t=>hay.includes(t));})
    .sort((a,b)=>Number(b.group==="Secciones")-Number(a.group==="Secciones") || Number(aliases(b.title).includes(aliases(query.trim())))-Number(aliases(a.title).includes(aliases(query.trim()))));
}
