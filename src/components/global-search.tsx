import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronRight, Search, X } from "lucide-react";
import { useNavigate, useLocation } from "@tanstack/react-router";
import type { AppState } from "@/lib/types";
import { globalSearch, type SearchResult } from "@/lib/global-search";

const groups=["Secciones","Mi salud","Diario","Especialistas","Biblioteca"] as const;
export function GlobalSearch({state}:{state:AppState}) {
  const ref=useRef<HTMLDialogElement>(null);
  const input=useRef<HTMLInputElement>(null);
  const [open,setOpen]=useState(false);
  const [query,setQuery]=useState("");
  const [privateNotes,setPrivate]=useState(false);
  const [filter,setFilter]=useState<typeof groups[number]|"Todas">("Todas");
  const [limit,setLimit]=useState(25);
  const nav=useNavigate();
  const location=useLocation({select:l=>l.pathname+"#"+l.hash});
  const found=useMemo(()=>open?globalSearch(state,query,privateNotes):[],[state,query,privateNotes,open]);
  const shown=filter==="Todas"?found:found.filter(r=>r.group===filter);
  function reset(){setOpen(false);setQuery("");setPrivate(false);setFilter("Todas");setLimit(25);}
  function close(){ref.current?.close();reset();}
  useEffect(()=>{
    const back=(e:Event)=>{if(!e.defaultPrevented&&ref.current?.open){e.preventDefault();ref.current.close();}};
    window.addEventListener("athene-back",back);
    return ()=>window.removeEventListener("athene-back",back);
  },[]);
  useEffect(()=>{if(open)input.current?.focus();},[open]);
  useEffect(()=>{if(ref.current?.open)ref.current.close();},[location]);
  function choose(result:SearchResult){
    close();
    void nav({to:result.target.to,hash:result.target.hash??""});
  }
  return <>
    <button type="button" aria-label="Buscar en ATHENE" aria-haspopup="dialog" onClick={()=>{setOpen(true);ref.current?.showModal();}}><Search aria-hidden/></button>
    <dialog className="global-search-dialog" ref={ref} aria-label="Buscar en ATHENE" onClose={reset}>
      {open&&<div className="global-search-wrap">
        <header><h1>Buscar</h1><button type="button" className="global-close" aria-label="Cerrar búsqueda" onClick={close}><X aria-hidden/></button></header>
        <label className="global-search-field"><Search aria-hidden/><input ref={input} type="search" aria-label="Buscar registros, secciones y especialistas" placeholder="¿Qué estás buscando?" autoComplete="off" spellCheck={false} value={query} onChange={e=>{setQuery(e.target.value);setLimit(25);}}/><button type="button" aria-label="Limpiar búsqueda" disabled={!query} onClick={()=>{setQuery("");input.current?.focus();}}><X size={16} aria-hidden/></button></label>
        <p className="hint">Búsqueda local. No se envían tus consultas a internet.</p>
        <label className="global-private-option"><input type="checkbox" checked={privateNotes} onChange={e=>{setPrivate(e.target.checked);setLimit(25);}}/> Incluir notas, resultados, tratamientos y ficha privada</label>
        {query.trim()?<>
          <div className="global-filters" role="group" aria-label="Filtrar resultados">{(["Todas",...groups] as const).map(g=><button key={g} type="button" aria-pressed={filter===g} onClick={()=>{setFilter(g);setLimit(25);}}>{g}</button>)}</div>
          <p className="hint" aria-live="polite">{shown.length} {shown.length===1?"resultado":"resultados"}</p>
          {shown.length===0?<p className="global-empty">No encontramos coincidencias. Probá con otra palabra o seleccioná Todas.</p>:groups.map(g=>{
            const items=shown.slice(0,limit).filter(r=>r.group===g);
            return items.length?<section key={g} className="global-result-group"><h2>{g}</h2>{items.map(r=><button key={r.id} className="global-result" onClick={()=>choose(r)}><span><strong>{r.title}</strong><small>{r.label}</small></span><ChevronRight size={18} aria-hidden/></button>)}</section>:null;
          })}
          {shown.length>limit&&<button className="secondary" type="button" onClick={()=>setLimit(limit+25)}>Ver más resultados</button>}
        </>:<div className="global-result-group"><h2>Accesos rápidos</h2>{[
          {title:"Mi agenda",hash:"",to:"/salud"},
          {title:"Mi equipo de salud",hash:"mi-equipo",to:"/salud"},
          {title:"Mis estudios",hash:"mis-estudios",to:"/salud"},
          {title:"Mi historial",hash:"mi-historia",to:"/salud"},
          {title:"Tratamientos",hash:"mis-tratamientos",to:"/salud"},
          {title:"Ficha médica",hash:"mi-ficha",to:"/salud"},
          {title:"Estadísticas",hash:"mis-estadisticas",to:"/salud"},
        ].map(r=><button key={r.title} type="button" className="global-result" onClick={()=>{close();void nav({to:"/salud",hash:r.hash});}}><strong>{r.title}</strong><ChevronRight size={18} aria-hidden/></button>)}</div>}
      </div>}
    </dialog>
  </>;
}
