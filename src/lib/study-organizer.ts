import { isISODate } from "./dates";
import type { Control, StudyDocument } from "./types";
import { totalEncoded } from "./study-categories";

export function proposedDate(name:string,today:string){
  // Only a complete, unique date, in ISO order or day-first as used in Argentina.
  const found=new Set<string>();
  for(const m of name.matchAll(/(?:^|[^\d])(\d{4}|\d{2})([-._/])(\d{2})\2(\d{4}|\d{2})(?!\d)/g)){
    const [,a,,month,b]=m;
    if(!a||!b||a.length===b.length)return;
    const date=a.length===4?[a,month,b].join("-"):[b,month,a].join("-");
    if(!isISODate(date)||date>today||date<"1900-01-01")return;
    found.add(date);
  }
  return found.size===1?[...found][0]:undefined;
}
export type StudyView="all"|"with"|"missing"|"unsorted"|"linked";
export function matchesView(doc:StudyDocument,view:StudyView){
  switch(view){
    case "with":return !!doc.file;
    case "missing":return !doc.file;
    case "unsorted":return !doc.category||doc.category==="Sin clasificar";
    case "linked":return !!doc.controlId;
    case "all":return true;
  }
}
export const displayDate=(date:string)=>date.split("-").reverse().join("/");
export function studyIndex(doc:StudyDocument,controls:Control[]) {
  return [doc.title, doc.category??"Sin clasificar", doc.file?.name??"", doc.date,
    displayDate(doc.date), controls.find(c=>c.id===doc.controlId)?.type??""].join(" ");
}
export function duplicateFile(doc:StudyDocument,docs:StudyDocument[]){
  return doc.file && docs.find(other=>other.id!==doc.id&&other.file?.data===doc.file?.data);
}
export function spaceInfo(docs:StudyDocument[]){
  const used=docs.reduce((sum,d)=>sum+(d.file?.data.length??0),0);
  return {used,capacity:totalEncoded,remainingKB:Math.floor(Math.max(0,totalEncoded-used)*.75/1000)};
}
