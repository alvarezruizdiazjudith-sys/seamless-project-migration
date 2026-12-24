import { addDays } from "./dates";
import type { AppState, StudyFile } from "./types";
import { maxBytes } from "./study-categories";
import { device } from "./device";

export const normalizeSearch = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export function healthHistory(state: AppState) {
  return [
    ...(state.treatments ?? []).map(t => ({ id:"t-"+t.id, date:t.start, title:t.name, detail:t.kind, kind:"Tratamiento" })),
    ...state.controls.map(c => ({ id: "c-"+c.id, date: c.date, title: c.type, detail: c.status ?? "", kind: "Control" })),
    ...state.periods.map(date => ({ id: "p-"+date, date, title: "Inicio del período", detail: "", kind: "Ciclo" })),
    ...Object.keys(state.entries).map(date => ({ id: "d-"+date, date, title: "Registro diario", detail: state.entries[date]?.symptoms.join(" · ") ?? "", kind: "Diario" })),
    ...(state.documents ?? []).map(d => ({ id: "s-"+d.id, date: d.date, title: d.title, detail: d.category ?? "", kind: "Estudio" })),
  ].sort((a,b) => b.date.localeCompare(a.date));
}
export function healthStats(state: AppState, today: string, days: number) {
  const from = addDays(today, 1-days);
  const entries = Object.entries(state.entries).filter(([date]) => date >= from && date <= today).sort(([a],[b])=>a.localeCompare(b));
  const average = (values: number[]) => values.length ? values.reduce((a,b)=>a+b,0)/values.length : null;
  const pain = entries.flatMap(([date,e]) => {
    const p = e.pain;
    return p != null && /^(?:10|[0-9])$/.test(p) ? [{date, value: Number(p)}] : [];
  });
  const mood = entries.flatMap(([,e])=>e.mood === null ? [] : [e.mood]);
  const energy = entries.flatMap(([,e])=>e.energy === null ? [] : [e.energy]);
  const symptoms = new Map<string,number>();
  entries.forEach(([,e])=>new Set(e.symptoms).forEach(s=>symptoms.set(s,(symptoms.get(s)??0)+1)));
  return { count: entries.length, pain, averagePain: average(pain.map(p=>p.value)), mood: average(mood), energy: average(energy),
    moodCount: mood.length, energyCount: energy.length, impactCount: entries.filter(([,e])=>!!e.impact).length,
    symptoms: [...symptoms].sort((a,b)=>b[1]-a[1]) };
}
export function compareWindows(state: AppState, today: string, days: number) {
  const end = addDays(today,-days);
  const previous = healthStats(state,end,days);
  const current = healthStats(state,today,days);
  const a = new Map(previous.symptoms), b = new Map(current.symptoms);
  const symptoms = [...new Set([...b.keys(),...a.keys()])].map(name => ({
    name, previous: a.get(name) ?? null, current: b.get(name) ?? null,
  }));
  return { previous, current, symptoms, end, start:addDays(end,1-days), from:addDays(end,1) };
}
export async function readStudyFile(file: File): Promise<StudyFile> {
  if (!device()?.saveFile) throw Error("Los adjuntos están disponibles en la aplicación Android.");
  if (file.size > maxBytes || file.size < 4) throw Error("El archivo debe pesar menos de 750 KB.");
  const b = new Uint8Array(await file.arrayBuffer());
  const mime = b[0]===37 && b[1]===80 && b[2]===68 && b[3]===70 && b[4]===45 ? "application/pdf" :
    b[0]===255 && b[1]===216 && b[2]===255 ? "image/jpeg" :
    b[0]===137 && b[1]===80 && b[2]===78 && b[3]===71 && b[4]===13 && b[5]===10 && b[6]===26 && b[7]===10 ? "image/png" : null;
  if (!mime) throw Error("Elegí un PDF, JPG o PNG válido.");
  let binary = "";
  for(let i=0;i<b.length;i+=8192) binary += String.fromCharCode(...b.subarray(i,i+8192));
  return { name: file.name.slice(0,150), mime, data: btoa(binary) };
}
export function exportHealthFile(file: StudyFile) {
  const native = device();
  if (native) {
    if (!native.saveFile) return false;
    native.saveFile(file.name, file.mime, file.data);
    return true;
  }
  const blob = new Blob([Uint8Array.from(atob(file.data), c=>c.charCodeAt(0))],{type:file.mime});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),6000);
  return true;
}
// PDF text streams are ASCII only, with WinAnsi escapes for Latin-1 letters.
export function summaryPdf(lines: string[]): StudyFile {
  const wrap = (s: string) => s.split("\n").flatMap(line => line.match(/.{1,74}(?:\s|$)|.{1,74}/g) ?? [""]);
  const text = ["ATHENE - Mi resumen para la consulta", "", ...lines.flatMap(s=>[...wrap(s),""])];
  const escape = (s: string) => [...s.replace(/→/g,"-").replace(/[–—]/g,"-")].map(c=>{
    const n=c.charCodeAt(0);
    if (n<32 || n>255) return "?";
    if (n>126) return "\\"+n.toString(8).padStart(3,"0");
    return /[()\\]/.test(c) ? "\\"+c : c;
  }).join("");
  const chunks = Array.from({length:Math.ceil(text.length/43)},(_,i)=>text.slice(i*43,(i+1)*43));
  const objects = ["<< /Type /Catalog /Pages 2 0 R >>", "", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"];
  const kids: string[] = [];
  chunks.forEach(chunk=>{
    const p=objects.length+1; kids.push(p+" 0 R");
    objects.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents "+(p+1)+" 0 R >>");
    const stream="BT /F1 11 Tf 48 790 Td 16 TL "+chunk.map(s=>"("+escape(s)+") Tj T*").join("\n")+" ET";
    objects.push("<< /Length "+stream.length+" >>\nstream\n"+stream+"\nendstream");
  });
  objects[1]="<< /Type /Pages /Kids ["+kids.join(" ")+"] /Count "+kids.length+" >>";
  let pdf="%PDF-1.4\n"; const offsets=[0];
  objects.forEach((s,i)=>{offsets.push(pdf.length);pdf+=(i+1)+" 0 obj\n"+s+"\nendobj\n"});
  const xref=pdf.length;
  pdf+="xref\n0 "+offsets.length+"\n0000000000 65535 f \n"+offsets.slice(1).map(n=>String(n).padStart(10,"0")+" 00000 n \n").join("")+"trailer\n<< /Size "+offsets.length+" /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF\n";
  return {name:"athene-resumen.pdf",mime:"application/pdf",data:btoa(pdf)};
}
