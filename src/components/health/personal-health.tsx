import { useEffect, useRef, useState } from "react";
import { Treatments, MedicalRecord } from "./treatments";
import { ChevronRight, Pill, ClipboardList, ChevronLeft, FolderHeart, Plus, X, Search, Stethoscope, FileText, History, ChartNoAxesCombined } from "lucide-react";
import type { AppState, CareContact, StudyDocument } from "@/lib/types";
import { saveCareContact, deleteCareContact, saveStudyDocument, deleteStudyDocument } from "@/lib/actions";
import { healthHistory, compareWindows, normalizeSearch, exportHealthFile, readStudyFile } from "@/lib/personal-health";
import { device } from "@/lib/device";
import { medicalDirectory, medicalFavorite, MEDICAL_AREAS } from "@/lib/medical-directory";
import { Row } from "../garden";
import { Botanical } from "../botanical";
import { Link } from "@tanstack/react-router";

const sections = ["Equipo", "Estudios", "Historia", "Estadísticas", "Tratamientos", "Ficha médica"] as const;
export type PersonalSection = typeof sections[number];
type Section = PersonalSection;
export const personalSections = [
  {section: "Equipo", title:"Mi equipo", hash:"mi-equipo", icon:Stethoscope},
  {section: "Estudios", title:"Mis estudios", hash:"mis-estudios", icon:FileText},
  {section: "Historia", title:"Mi historial", hash:"mi-historia", icon:History},
  {section: "Estadísticas", title:"Estadísticas", hash:"mis-estadisticas", icon:ChartNoAxesCombined},
  {section: "Tratamientos", title:"Tratamientos", hash:"mis-tratamientos", icon:Pill},
  {section: "Ficha médica", title:"Ficha médica", hash:"mi-ficha", icon:ClipboardList},
] as const;
const uid = () => typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : String(Date.now())+'-'+Math.random().toString(36).slice(2);
const newContact = (): CareContact => ({id:uid(),name:"",specialty:"",institution:"",phone:"",note:""});
const newDocument = (date: string): StudyDocument => ({id:uid(),title:"",date,note:""});
const fmt = (date: string) => date.split("-").reverse().join("/");
const matches = (query:string, ...fields:string[]) => normalizeSearch(fields.join(" ")).includes(normalizeSearch(query.trim()));
export function PersonalHealth({state,today,tiles=false,page=false,initialSection="Equipo",targetId}:{
  state:AppState;today:string;tiles?:boolean;page?:boolean;initialSection?:Section;targetId?:string;
}) {
  const ref=useRef<HTMLDialogElement>(null);
  const [open,setOpen]=useState(page);
  const [section,setSection]=useState<Section>(initialSection);
  const [target,setTarget]=useState(targetId);
  const [query,setQuery]=useState("");
  const [contact,setContact]=useState<CareContact>();
  const [study,setStudy]=useState<StudyDocument>();
  const [range,setRange]=useState(30);
  const [notice,setNotice]=useState("");
  const [busy,setBusy]=useState(false);
  const [confirm,setConfirm]=useState("");
  const fileRequest=useRef(0);
  function reset() { fileRequest.current++; setBusy(false); setContact(undefined); setStudy(undefined); setConfirm(""); setNotice(""); }
  useEffect(()=>{
    const back=(ev:Event)=>{if(!ev.defaultPrevented && ref.current?.open){ev.preventDefault();ref.current.close();}};
    window.addEventListener("athene-back",back);
    return ()=>window.removeEventListener("athene-back",back);
  },[]);
  function change(next:Section){reset();setSection(next);setQuery("");setTarget(undefined);}
  function launch(next:Section) { change(next); setOpen(true); ref.current?.showModal(); }
  const focusTarget = (id:string) => target === id ? "true" : undefined;
  const contacts=state.careTeam??[];
  const documents=state.documents??[];
  const windows=open && section==="Estadísticas" ? compareWindows(state,today,range) : null;
  const stats=windows?.current;
  const favorites=open && section==="Equipo" ? medicalDirectory.filter(d=>state.settings?.favorites?.includes(medicalFavorite(d)) && !contacts.some(c=>c.name===d.name && c.institution===d.institution)) : [];
  const contents = <div className={page ? "personal-wrap personal-page" : "personal-wrap"}>
        <header className="personal-header">
          <div><p className="hint">Mi espacio privado</p><h1>Mi salud</h1></div>
          <Botanical name="crisantemo" />
          {page ? <Link className="personal-close" to="/salud" aria-label="Volver a mi agenda"><ChevronLeft/></Link> : <button type="button" className="personal-close" aria-label="Cerrar mi salud" onClick={()=>ref.current?.close()}><X/></button>}
        </header>
        <nav className="personal-tabs" aria-label="Secciones de Mi salud">
          {sections.map(s=><button key={s} type="button" aria-pressed={section===s} onClick={()=>change(s)}>{s}</button>)}
        </nav>
        {target && <button className="personal-secondary" onClick={()=>setTarget(undefined)}>Ver todos los registros</button>}
        {(section==="Equipo" || section==="Estudios" || section==="Historia") && !contact && !study && <label className="personal-search"><Search size={18} aria-hidden/><input aria-label="Buscar en Mi salud" placeholder="Buscar en mis registros" value={query} onChange={e=>setQuery(e.target.value)}/></label>}
        {section==="Tratamientos" && <Treatments state={state} today={today} uid={uid} target={target}/>}
        {section==="Ficha médica" && <MedicalRecord state={state}/>}
        {section==="Equipo" && <>
          {contact ? <form className="personal-card stack" onSubmit={ev=>{ev.preventDefault();if(saveCareContact({...contact,name:contact.name.trim()}))reset();else setNotice("No pudimos guardar el contacto.");}}>
            <h2>{contacts.some(c=>c.id===contact.id)?"Editar contacto":"Nuevo contacto"}</h2>
            {(["name","specialty","institution","phone","note"] as const).map((key,i)=><label key={key}>{["Nombre","Especialidad","Institución","Teléfono","Notas privadas"][i]}{key==="note"?<textarea maxLength={2000} value={contact[key]} onChange={ev=>setContact({...contact,[key]:ev.target.value})}/>:<input required={key==="name"} maxLength={[150,200,200,100][i]} type={key==="phone"?"tel":"text"} value={contact[key]} onChange={ev=>setContact({...contact,[key]:ev.target.value})}/>}</label>)}
            <button className="cta" disabled={!contact.name.trim()}>Guardar contacto</button><button type="button" className="personal-secondary" onClick={reset}>Cancelar</button>
          </form> : <>
            <button className="cta" onClick={()=>setContact(newContact())}><Plus size={18}/> Agregar contacto</button>
            {!contacts.length && <p className="hint">Guardá los datos de tus profesionales y centros de atención.</p>}
            {contacts.filter(c=>(!target||target===c.id)&&matches(query,c.name,c.specialty,c.institution,c.phone)).map(c=><article className="personal-card" data-search-target={focusTarget(c.id)} key={c.id}><h2>{c.name}</h2><p>{c.specialty}</p><p className="hint">{c.institution}</p>{c.phone && <p>{c.phone}</p>}{c.note && <p className="whitespace-pre-wrap">{c.note}</p>}<div className="personal-actions"><button onClick={()=>setContact(c)}>Editar</button><button onClick={()=>setConfirm(c.id)}>Quitar</button></div>{confirm===c.id && <div className="personal-actions"><span>¿Quitar este contacto?</span><button onClick={()=>{deleteCareContact(c.id);setConfirm("");}}>Sí, quitar</button><button onClick={()=>setConfirm("")}>Cancelar</button></div>}</article>)}
            {!target && !!favorites.length && <><h2>Desde tus favoritos</h2>{favorites.filter(d=>matches(query,d.name,d.institution)).map(d=><article className="personal-card" key={d.id}><strong>{d.name}</strong><p className="hint">{d.institution}</p><button className="personal-secondary" onClick={()=>setContact({...newContact(),name:d.name,specialty:[...MEDICAL_AREAS.vph,...MEDICAL_AREAS.endometriosis].filter(([id])=>d.areas.includes(id)).map(([,label])=>label).join(" · ").slice(0,200),institution:d.institution})}>Agregar a mi equipo <ChevronRight size={16}/></button></article>)}</>}
          </>}
        </>}
        {section==="Estudios" && <>
          {study ? <form className="personal-card stack" onSubmit={ev=>{ev.preventDefault();if(saveStudyDocument({...study,title:study.title.trim()}))reset();else setNotice("No se pudo guardar. Revisá el espacio de archivos y los datos.");}}>
            <h2>{documents.some(d=>d.id===study.id)?"Editar estudio":"Nuevo estudio"}</h2>
            <label>Nombre<input required maxLength={150} value={study.title} onChange={ev=>setStudy({...study,title:ev.target.value})}/></label>
            <label>Fecha<input required type="date" value={study.date} onChange={ev=>setStudy({...study,date:ev.target.value})}/></label>
            <label>Vincular con un control<select value={study.controlId??""} onChange={ev=>{const {controlId:_,...rest}=study;setStudy(ev.target.value?{...rest,controlId:ev.target.value}:rest);}}><option value="">Sin vínculo</option>{study.controlId&&!state.controls.some(c=>c.id===study.controlId)&&<option value={study.controlId}>Registro no disponible</option>}{state.controls.map(c=><option key={c.id} value={c.id}>{c.type} · {fmt(c.date)}</option>)}</select></label>
            <label>Notas privadas<textarea maxLength={2000} value={study.note} onChange={ev=>setStudy({...study,note:ev.target.value})}/></label>
            {study.file && <p>{study.file.name} <button type="button" className="personal-secondary" onClick={()=>{const {file:_,...rest}=study;setStudy(rest);}}>Quitar adjunto</button></p>}
            {device()?.saveFile ? <label>Adjuntar PDF o imagen<input type="file" accept="application/pdf,image/jpeg,image/png" disabled={busy} onChange={async ev=>{const f=ev.target.files?.[0];if(!f)return;setBusy(true);setNotice("");const request=++fileRequest.current;try{const file=await readStudyFile(f);if(request===fileRequest.current)setStudy(s=>s?{...s,file}:s);}catch(err){if(request===fileRequest.current)setNotice(err instanceof Error?err.message:"No se pudo abrir.");}finally{if(request===fileRequest.current)setBusy(false);}}}/><span className="hint">Hasta 750 KB por archivo y aproximadamente 1 MB en total. Copias cifradas en Android; exportaciones sin cifrar.</span></label>:<p className="hint">Podés registrar estudios aquí. Los adjuntos requieren la app Android actualizada.</p>}
            <button className="cta" disabled={busy||!study.title.trim()||!study.date}>{busy?"Leyendo archivo…":"Guardar estudio"}</button><button type="button" className="personal-secondary" onClick={reset}>Cancelar</button>
          </form>:<>
            <button className="cta" onClick={()=>setStudy(newDocument(today))}><Plus size={18}/> Agregar estudio</button>
            {!documents.length && <p className="hint">Tu carpeta de resultados y documentos, sin subir archivos a internet.</p>}
            {documents.filter(d=>(!target||target===d.id)&&matches(query,d.title,d.date,d.file?.name??"")).sort((a,b)=>b.date.localeCompare(a.date)).map(d=><article className="personal-card" data-search-target={focusTarget(d.id)} key={d.id}><h2>{d.title}</h2><p className="hint">{fmt(d.date)}{d.controlId?" · "+(state.controls.find(c=>c.id===d.controlId)?.type??"Control no disponible"):""}</p>{d.note&&<p className="whitespace-pre-wrap">{d.note}</p>}{d.file&&<button className="personal-secondary" onClick={()=>{if(window.confirm("Se guardará una copia sin cifrar fuera de ATHENE. ¿Continuar?")&&d.file&&!exportHealthFile(d.file))setNotice("Actualizá ATHENE para exportar el archivo.");}}>Guardar copia del archivo</button>}<div className="personal-actions"><button onClick={()=>setStudy(d)}>Editar</button><button onClick={()=>setConfirm(d.id)}>Quitar</button></div>{confirm===d.id&&<div className="personal-actions"><span>¿Quitar estudio y adjunto?</span><button onClick={()=>{deleteStudyDocument(d.id);setConfirm("");}}>Sí, quitar</button><button onClick={()=>setConfirm("")}>Cancelar</button></div>}</article>)}
          </>}
        </>}
        {section==="Historia" && <div className="personal-timeline">{healthHistory(state).filter(h=>matches(query,h.title,h.kind,h.date,h.detail)).map(h=><article className="personal-card" key={h.id}><p className="hint">{fmt(h.date)} · {h.kind}</p><strong>{h.title}</strong>{h.detail&&<p>{h.detail}</p>}</article>)}{!healthHistory(state).filter(h=>matches(query,h.title,h.kind,h.date,h.detail)).length&&<p className="hint">Sin registros en esta búsqueda.</p>}</div>}
        {stats && <>
          <div className="personal-tabs" aria-label="Período de estadísticas">{[7,30,90].map(n=><button key={n} aria-pressed={range===n} onClick={()=>setRange(n)}>{n} días</button>)}</div>
          <p className="hint">{stats.count} días con registro · Los días sin datos no equivalen a ausencia de síntomas.</p>
          <div className="personal-metrics">{([{title:"Dolor medio",value:stats.averagePain,max:10,n:stats.pain.length},{title:"Ánimo",value:stats.mood,max:5,n:stats.moodCount},{title:"Energía",value:stats.energy,max:5,n:stats.energyCount}]).map(m=><div className="personal-card" key={m.title}><span className="hint">{m.title}</span><strong>{m.value===null?"—":m.value.toFixed(1)+"/"+m.max}</strong><small>{m.n} días</small></div>)}</div>
          {windows && <article className="personal-card stack compare-health">
            <h2>Comparar períodos</h2>
            <p className="hint">Últimos {range} días y los {range} anteriores. Se cuentan solo las anotaciones del diario.</p>
            <div className="compare-windows">
              <div><strong>Antes</strong><span>{fmt(windows.start)} – {fmt(windows.end)}</span><small>{windows.previous.count} días con datos</small></div>
              <div><strong>Ahora</strong><span>{fmt(windows.from)} – {fmt(today)}</span><small>{stats.count} días con datos</small></div>
            </div>
            <table><caption className="hint">Promedios y días con síntomas anotados</caption>
              <thead><tr><th scope="col">Registro</th><th scope="col">Antes</th><th scope="col">Ahora</th></tr></thead>
              <tbody>
                {([
                  ["Dolor /10",windows.previous.averagePain,stats.averagePain,windows.previous.pain.length,stats.pain.length],
                  ["Ánimo /5",windows.previous.mood,stats.mood,windows.previous.moodCount,stats.moodCount],
                  ["Energía /5",windows.previous.energy,stats.energy,windows.previous.energyCount,stats.energyCount],
                ] as const).map(([label,before,now,n1,n2])=><tr key={label}><th scope="row">{label}</th>
                  <td>{before?.toFixed(1)??"—"}<small>{n1} días</small></td><td>{now?.toFixed(1)??"—"}<small>{n2} días</small></td></tr>)}
                {windows.symptoms.map(s=><tr key={s.name}><th scope="row">{s.name}</th>
                  <td>{s.previous===null?"—":s.previous+" d"}</td><td>{s.current===null?"—":s.current+" d"}</td></tr>)}
              </tbody>
            </table>
            <p className="hint">Cada síntoma se cuenta una vez por día. «—» indica que no se anotó. La cantidad de días registrados puede variar entre períodos.</p>
          </article>}
          <article className="personal-card stack"><h2>Dolor registrado</h2>{stats.pain.length?stats.pain.slice(-14).map(p=><div className="personal-bar" key={p.date}><span>{fmt(p.date).slice(0,5)}</span><progress value={p.value} max={10}/><strong>{p.value}/10</strong></div>):<p className="hint">Todavía no hay valores de dolor para este período.</p>}<p className="hint">Últimos 14 registros como máximo. No determina causas.</p></article>
          <article className="personal-card stack"><h2>Síntomas más registrados</h2>{stats.symptoms.length?stats.symptoms.map(([s,n])=><div className="personal-bar symptom-bar" key={s}><span>{s}</span><progress max={stats.count||1} value={n}/><strong>{n}</strong></div>):<p className="hint">No hay síntomas registrados en este período.</p>}<p className="hint">Impacto cotidiano anotado en {stats.impactCount} días.</p></article>
        </>}
        {notice&&<p role="alert">{notice}</p>}
      </div>;
  if(page) return contents;
  return <>
    {tiles ? <section className="home-health" aria-labelledby="home-health-heading">
      <div className="home-section-header">
        <h2 id="home-health-heading">Mi salud</h2>
        <button type="button" className="home-section-link" aria-label="Abrir Mi salud" onClick={()=>launch("Equipo")}>Ver todo <ChevronRight size={16} aria-hidden/></button>
      </div>
      <div className="home-health-grid">
        {personalSections.map(({section:s,title,icon:Icon})=><button key={s} className="home-health-tile" onClick={()=>launch(s)} aria-haspopup="dialog">
          <span className="home-health-icon"><Icon aria-hidden/></span><strong>{title}</strong><ChevronRight size={16} aria-hidden className="home-health-arrow"/>
        </button>)}
      </div>
    </section> : <button className="row-link" type="button" aria-haspopup="dialog" onClick={()=>launch("Equipo")}>
      <Row icon={<FolderHeart/>} title="Mi salud" caption="Ficha, tratamientos, estudios e historial"/>
    </button>}
    <dialog ref={ref} className="personal-health" aria-label="Mi salud" onClose={()=>{reset();setOpen(false);setQuery("");setTarget(undefined);}}>
      {open && contents}
    </dialog>
  </>;
}
