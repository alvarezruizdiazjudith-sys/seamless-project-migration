import { useEffect, useRef, useState } from "react";
import { ChevronRight, ClipboardCheck, X } from "lucide-react";
import { typeLabel } from "@/lib/follow-up";
import { displayDate } from "@/lib/study-organizer";
import type { AppState, Control } from "@/lib/types";
import "./beta-290.css";

export function PrepareVisit({state,visit}:{state:AppState;visit:Control}){
  const sheet=useRef<HTMLDialogElement>(null);
  const title=useRef<HTMLHeadingElement>(null);
  const [picked,pick]=useState<string[]>([]);
  const [review,setReview]=useState(false);
  const [open,setOpen]=useState(false);
  useEffect(()=>{
    if(!open)return;
    const back=(event:Event)=>{
      const dialog=sheet.current;
      if(!dialog?.open || event.defaultPrevented)return;
      event.preventDefault();
      if(review)setReview(false);
      else dialog.close();
    };
    const hide=()=>{if(document.hidden)sheet.current?.close();};
    window.addEventListener("athene-back",back);
    document.addEventListener("visibilitychange",hide);
    return ()=>{
      window.removeEventListener("athene-back",back);
      document.removeEventListener("visibilitychange",hide);
    };
  },[open,review]);
  useEffect(()=>{
    if(open){
      sheet.current?.scrollTo(0,0);
      title.current?.focus({preventScroll:true});
    }
  },[review,open]);
  const docs=[...(state.documents??[])].sort((a,b)=>Number(b.controlId===visit.id)-Number(a.controlId===visit.id)||b.date.localeCompare(a.date));
  const questions=state.controls.filter(c=>c.type==="Pregunta"&&c.note.trim()).sort((a,b)=>b.date.localeCompare(a.date));
  const items=[
    ...docs.map(d=>({key:"doc:"+d.id,title:d.title,detail:[displayDate(d.date),d.file?"Con archivo":"Sin archivo",d.controlId===visit.id?"Vinculado a este turno":""].filter(Boolean).join(" · "),section:"Estudios"})),
    ...questions.map(c=>({key:"ask:"+c.id,title:c.note,detail:displayDate(c.date),section:"Preguntas"}))
  ];
  const selected=items.filter(i=>picked.includes(i.key));
  return <>
    <button type="button" className="row-link beta-prepare" aria-haspopup="dialog" onClick={()=>{
      pick(docs.filter(d=>d.controlId===visit.id).map(d=>"doc:"+d.id));
      setReview(false);setOpen(true);sheet.current?.showModal();
    }}>
      <ClipboardCheck aria-hidden/><span className="flex-1">Organizar mi turno</span><ChevronRight aria-hidden/>
    </button>
    <dialog ref={sheet} className="sheet beta-prep" aria-label="Organizar mi turno" onClose={()=>{
      pick([]);setReview(false);setOpen(false);
    }}>
      {open && <div className="beta-prep-body">
        <div className="beta-prep-hero">
          <div>
            <p className="hint">{displayDate(visit.date)}{visit.time?" · "+visit.time+" h":""}</p>
            <h2 ref={title} tabIndex={-1}>{review?"Para mi consulta":"Prepará tu consulta"}</h2>
            <p>{typeLabel(visit.type)}</p>
          </div>
          <button type="button" aria-label="Cerrar preparación" onClick={()=>sheet.current?.close()}><X aria-hidden/></button>
        </div>
        <div className="beta-prep-content">
          <p className="hint">{review?"Solo se muestran los títulos, fechas y preguntas que elegiste.":"¿Con qué pregunta querés empezar? Elegí qué llevar. Ya marcamos los estudios de este turno."}</p>
          {(["Estudios","Preguntas"] as const).map(group=>{
            const rows=(review?selected:items).filter(x=>x.section===group);
            if(review&&!rows.length)return null;
            return <section key={group}>
              <h3>{group} · {rows.length}</h3>
              {!rows.length&&<p className="hint">{group==="Estudios"?"Podés sumar estudios desde Mi salud → Estudios.":"¿Te quedó una duda? En Hoy, tocá «Anotar mi pregunta»."}</p>}
              {rows.map(item=>{
                const label=<span><strong>{item.title}</strong><span className="hint block">{item.detail}</span></span>;
                return review?<div className="beta-pick" key={item.key}>{label}</div>:
                  <label className="beta-pick" key={item.key}>
                    <input type="checkbox" checked={picked.includes(item.key)} onChange={ev=>pick(ev.target.checked?[...picked,item.key]:picked.filter(k=>k!==item.key))}/>
                    {label}
                  </label>;
              })}
            </section>;
          })}
          <p className="hint">La selección se borra al cerrar o salir de la app. Los registros originales no cambian. No se envía nada.</p>
          {review?<button type="button" className="cta" onClick={()=>setReview(false)}>Cambiar selección</button>:
            items.length?<button type="button" className="cta" disabled={!selected.length} onClick={()=>setReview(true)}>Ver selección ({selected.length})</button>:
            <button type="button" className="cta" onClick={()=>sheet.current?.close()}>Volver a Hoy</button>}
        </div>
      </div>}
    </dialog>
  </>;
}
