import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Bookmark, CalendarPlus, ChevronDown, ChevronLeft, ChevronRight, Hospital, Info, MapPin, Search, SlidersHorizontal, Stethoscope, X } from "lucide-react";
import { useAppState } from "@/lib/storage";
import { preferences } from "@/lib/actions";
import { useToday } from "@/lib/use-today";
import { ARGENTINE_PROVINCES, MEDICAL_AREAS, medicalDirectory, medicalLocation, medicalSourceLabel, findMedicalEntries, medicalFavorite, nationalDirectories, registryUrl, reviewedOn, type MedicalTopic, type MedicalEntry } from "@/lib/medical-directory";
import { Botanical } from "../botanical";
import { AgendaControlDialog } from "./controls";

type Context = "home" | "health" | MedicalTopic;
const sectorLabel = (entry: MedicalEntry) => entry.sector === "publico" ? "Público" : entry.sector === "privado" ? "Privado" : "Atención a confirmar";
const areaLabels = (entry: MedicalEntry, topic: MedicalTopic) => MEDICAL_AREAS[topic].filter(([id]) => entry.areas.includes(id)).map(([, label]) => label);

export function MedicalDirectory({ context, launchId }: { context: Context; launchId?: string }) {
  const state = useAppState();
  const today = useToday();
  const favorites = state?.settings?.favorites ?? [];
  const defaultTopic = context === "endometriosis" ? "endometriosis" : "vph";
  const [topic, setTopic] = useState<MedicalTopic>(defaultTopic);
  const [query, setQuery] = useState("");
  const [province, setProvince] = useState("");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [kind, setKind] = useState<MedicalEntry["kind"] | "">("");
  const [sector, setSector] = useState<MedicalEntry["sector"] | "">("");
  const [sort, setSort] = useState<"relevancia" | "nombre">("relevancia");
  const [only, setOnly] = useState(false);
  const [opened, setOpened] = useState(false);
  const [selected, setSelected] = useState<MedicalEntry>();
  const [limit, setLimit] = useState(20);
  const [appointment, setAppointment] = useState<{ entry: MedicalEntry; topic: MedicalTopic }>();
  const modal = useRef<HTMLDialogElement>(null);
  const filterModal = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const detailTitle = useRef<HTMLHeadingElement>(null);
  const listScroll = useRef(0);
  const cardTrigger = useRef<HTMLButtonElement | null>(null);
  const matches = findMedicalEntries({ topic, query, province, city, area, kind, sector, sort, ...(only ? { favorites } : {}) });
  const cities = [...new Set(medicalDirectory.filter(e => (!province || e.province === province) && areaLabels(e, topic).length && e.city).map(e => e.city))].sort((a,b)=>a.localeCompare(b,"es"));
  const directory = nationalDirectories[topic];
  const filtersCount = [city, area, kind, sector].filter(Boolean).length;
  useEffect(() => { setLimit(20); }, [topic, query, province, city, area, kind, sector, sort, only]);
  useEffect(() => {
    const back = (event: Event) => {
      if (!modal.current?.open || event.defaultPrevented) return;
      event.preventDefault();
      if (filterModal.current?.open) filterModal.current.close();
      else if (selected) closeProfile();
      else modal.current.close();
    };
    window.addEventListener("athene-back", back);
    return () => window.removeEventListener("athene-back", back);
  }, [selected]);
  useEffect(() => {
    if (selected) {
      modal.current?.scrollTo(0,0);
      detailTitle.current?.focus({preventScroll:true});
    } else if (opened && cardTrigger.current) {
      modal.current?.scrollTo(0,listScroll.current);
      const id = cardTrigger.current.dataset["entry"];
      if (id) modal.current?.querySelector<HTMLButtonElement>('[data-entry="' + id + '"]')?.focus({preventScroll:true});
      cardTrigger.current = null;
    }
  }, [selected, opened]);
  useEffect(() => {
    if (!launchId) return;
    const entry = medicalDirectory.find(e=>e.id===launchId);
    if (entry && modal.current && !modal.current.open) {
      setSelected(entry); setOpened(true); modal.current.showModal();
    }
  }, [launchId]);
  function clearFilters() { setProvince(""); setCity(""); setArea(""); setKind(""); setSector(""); }
  function open() {
    setTopic(defaultTopic); setQuery(""); clearFilters(); setOnly(false); setSort("relevancia"); setSelected(undefined); setLimit(20);
    cardTrigger.current = null; setOpened(true); modal.current?.showModal(); modal.current?.scrollTo(0,0);
  }
  function closeProfile() { setSelected(undefined); }
  function favorite(entry: MedicalEntry) {
    const key = medicalFavorite(entry);
    preferences({ favorites: favorites.includes(key) ? favorites.filter(f=>f!==key) : [...favorites,key] });
  }
  function favoriteButton(entry: MedicalEntry) {
    const saved = favorites.includes(medicalFavorite(entry));
    return <button type="button" aria-label={"Favorito médico · " + entry.name} aria-pressed={saved} className="directory-icon" onClick={() => favorite(entry)}><Bookmark aria-hidden fill={saved ? "currentColor" : "none"} /></button>;
  }
  function plan(entry: MedicalEntry) {
    modal.current?.close(); setAppointment({entry,topic});
  }
  return <div className="medical-entry">
    <button type="button" className="directory-link row-link" aria-haspopup="dialog" aria-label="Buscar especialistas" onClick={open}>
      <Stethoscope aria-hidden /><span className="flex-1"><strong>Especialistas</strong>
      <span className="hint block">{context === "vph" ? "Tracto genital inferior y VPH" : context === "endometriosis" ? "Endometriosis y dolor pélvico" : "Ginecología y equipos médicos"}</span></span>
      <ChevronRight aria-hidden className="size-5 shrink-0 text-primary" />
    </button>
    <dialog ref={modal} onClose={(event) => { if (event.target === event.currentTarget) { setOpened(false); setSelected(undefined); } }} aria-label="Directorio de especialistas"
      className="directory medical-directory m-auto h-dvh max-h-none w-full max-w-xl overflow-y-auto overscroll-contain bg-background text-foreground backdrop:bg-black/50 sm:h-[90dvh] sm:rounded-xl">
      {opened && <>
        <header className="medical-top">
          {selected ? <button type="button" className="directory-icon" aria-label="Volver a resultados" onClick={closeProfile}><ChevronLeft aria-hidden /></button> : <span className="medical-country"><MapPin aria-hidden /> Argentina</span>}
          <button type="button" className="directory-icon" aria-label="Cerrar directorio de especialistas" onClick={() => modal.current?.close()}><X aria-hidden /></button>
        </header>
        <div className="directory-content">
          {selected ? <article className="medical-profile" aria-label="Ficha completa">
            <div className="medical-profile-head">
              <span className="medical-avatar">{selected.kind === "centro" ? <Hospital aria-hidden /> : <Stethoscope aria-hidden />}</span>
              <div className="min-w-0 flex-1"><p className="medical-eyebrow">{selected.kind === "centro" ? "Centro o servicio" : "Profesional"}</p><h2 tabIndex={-1} ref={detailTitle}>{selected.name}</h2><p className="hint">{medicalLocation(selected)}</p></div>
              {favoriteButton(selected)}
            </div>
            <div className="medical-tags">{areaLabels(selected,topic).map(label=><span key={label}>{label}</span>)}<span>{sectorLabel(selected)}</span></div>
            <section className="medical-detail-section"><h3>Información profesional</h3><p>{selected.description}</p>{selected.institution && selected.institution !== selected.name && <p><strong>Institución publicada</strong><br />{selected.institution}</p>}<p><strong>Matrícula</strong><br />{selected.kind==="centro" ? "Correspondiente al profesional que te atienda." : selected.registration ? selected.registration + " (publicada, vigencia no verificada)" : "No disponible en esta ficha."}</p></section>
            <section className="medical-detail-section"><h3>Atención y contacto</h3><p><strong>Localidad o zona</strong><br />{medicalLocation(selected)}{!selected.city && " · localidad a confirmar"}</p>
              <p><strong>Cobertura y modalidad</strong><br />A confirmar con el equipo.</p>
              <a className="medical-external" href={selected.contact ?? selected.source} target="_blank" rel="noopener noreferrer">{selected.contact ? "Consultar contacto" : "Consultar fuente y datos de contacto"} <ArrowUpRight aria-hidden /></a>
              <button type="button" className="medical-profile-cta" onClick={()=>plan(selected)}><CalendarPlus aria-hidden /> Anotar turno</button>
              <p className="hint">No reserva un turno. Confirmalo con el equipo antes de agendarlo.</p>
            </section>
            <section className="medical-detail-section"><h3>Fuente y verificación</h3><p>{medicalSourceLabel(selected)} · consultada el {reviewedOn}.</p><p className="hint">ATHENE no verificó la vigencia de matrícula, la disponibilidad ni los aranceles.</p><a className="medical-external" href={selected.source} target="_blank" rel="noopener noreferrer">Ver fuente publicada <ArrowUpRight aria-hidden /></a><a className="medical-external" href={registryUrl} target="_blank" rel="noopener noreferrer">Consultar registro oficial <ArrowUpRight aria-hidden /></a></section>
          </article> : <>
            <div className="medical-hero"><h2>Encontrá especialistas</h2><Botanical name={topic === "vph" ? "magnolia" : "hibisco"} /></div>
            <div className="care-segments directory-mode" role="group" aria-label="Área de atención">
              {(["vph","endometriosis"] as const).map(t=><button key={t} type="button" aria-pressed={t===topic} onClick={()=>{setTopic(t);setArea("");setCity("");}}>{t==="vph"?"VPH":"Endometriosis"}</button>)}
            </div>
            <div className="directory-search" role="search"><div><Search aria-hidden /><input ref={search} type="search" autoComplete="off" spellCheck={false} aria-label="Buscar por nombre, ciudad o institución" placeholder="Nombre, ciudad o especialidad" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.nativeEvent.isComposing)e.currentTarget.blur();}} />{query&&<button type="button" aria-label="Borrar búsqueda médica" onClick={()=>{setQuery("");search.current?.focus();}}><X aria-hidden /></button>}</div></div>
            <div className="medical-toolbar">
              <label className="medical-chip medical-province"><MapPin aria-hidden /><span>{province||"Todo el país"}</span><ChevronDown aria-hidden /><select aria-label="Provincia de atención" value={province} onChange={e=>{setProvince(e.target.value);setCity("");}}><option value="">Todo el país</option>{ARGENTINE_PROVINCES.map(p=><option key={p}>{p}</option>)}</select></label>
              <button className="medical-chip" type="button" aria-haspopup="dialog" onClick={()=>filterModal.current?.showModal()}><SlidersHorizontal aria-hidden /> Filtros{filtersCount>0?" ("+filtersCount+")":""}</button>
              <button className="medical-chip" type="button" aria-pressed={only} onClick={()=>setOnly(!only)}><Bookmark aria-hidden fill={only?"currentColor":"none"} /> Favoritos</button>
            </div>
            {(filtersCount>0||province)&&<div className="medical-active"><span>{[province,city,area&&MEDICAL_AREAS[topic].find(([id])=>id===area)?.[1],kind==="profesional"?"Profesionales":kind==="centro"?"Centros":"",sector==="publico"?"Público":sector==="privado"?"Privado":sector==="sin-confirmar"?"Atención a confirmar":""].filter(Boolean).join(" · ")}</span><button type="button" onClick={clearFilters}>Limpiar</button></div>}
            <div className="medical-results"><p role="status">{matches.length===1?"1 resultado":matches.length+" resultados"}</p><label className="medical-sort"><span>Ordenar</span><select aria-label="Orden de resultados" value={sort} onChange={e=>setSort(e.target.value as typeof sort)}><option value="relevancia">Relevancia</option><option value="nombre">Nombre A–Z</option></select></label></div>
            {matches.length ? <ul className="grid gap-3">{matches.slice(0,limit).map(entry=><li className="medical-card medical-result-card" key={entry.id}>
              <div className="medical-card-head"><span className="medical-avatar">{entry.kind==="centro"?<Hospital aria-hidden />:<Stethoscope aria-hidden />}</span><div className="min-w-0 flex-1"><h3>{entry.name}</h3><p className="hint">{medicalLocation(entry)}</p></div>{favoriteButton(entry)}</div>
              <div className="medical-tags"><span>{sectorLabel(entry)}</span>{areaLabels(entry,topic).slice(0,2).map(label=><span key={label}>{label}</span>)}</div>
              <p className="medical-source-mini">{medicalSourceLabel(entry)}{entry.kind==="profesional"?" · matrícula no verificada":""}</p>
              <button className="medical-profile-cta" type="button" data-entry={entry.id} onClick={e=>{listScroll.current=modal.current?.scrollTop??0;cardTrigger.current=e.currentTarget;setSelected(entry);}}>Ver ficha completa <ChevronRight aria-hidden /></button>
            </li>)}</ul> : <div className="medical-card"><p>{only?"No hay favoritos con estos filtros.":"No encontramos fichas con estos filtros."}</p><p className="hint">Probá otra provincia, especialidad o consultá el directorio nacional.</p><button type="button" className="medical-external" onClick={()=>{clearFilters();setQuery("");setOnly(false);}}>Limpiar búsqueda</button></div>}
            {matches.length>limit&&<button type="button" className="medical-more" onClick={()=>setLimit(n=>n+20)}>Mostrar más ({matches.length-Math.min(limit,matches.length)} restantes)</button>}
            <details className="directory-info"><summary><Info aria-hidden /><span className="flex-1">Cómo se seleccionaron las fichas</span><ChevronDown aria-hidden /></summary><div className="pb-3"><p>Fuentes consultadas el {reviewedOn}. Distinguimos perfiles de instituciones, títulos publicados por la SAEVPH y profesionales del Mapa Federal. Una inclusión no garantiza especialidad, matrícula vigente ni disponibilidad.</p><a className="medical-external" href={registryUrl} target="_blank" rel="noopener noreferrer">Consultar registro oficial <ArrowUpRight aria-hidden /></a></div></details>
            <div className="medical-national medical-card"><h3>Más opciones en todo el país</h3><a className="medical-external" href={directory.url} target="_blank" rel="noopener noreferrer">{directory.label} <ArrowUpRight aria-hidden /></a></div>
          </>}
        </div>
        <dialog className="sheet medical-filter-sheet" ref={filterModal} aria-label="Filtros de búsqueda">
          <div className="medical-filter-head"><h2>Filtros</h2><button type="button" className="directory-icon" aria-label="Cerrar filtros" onClick={()=>filterModal.current?.close()}><X aria-hidden /></button></div>
          <div className="medical-filters">
            <label>Localidad o zona<select aria-label="Localidad de atención" value={city} onChange={e=>setCity(e.target.value)}><option value="">Todas</option>{cities.map(c=><option key={c}>{c}</option>)}</select></label>
            <label>Especialidad<select aria-label="Especialidad médica" value={area} onChange={e=>setArea(e.target.value)}><option value="">Todas</option>{topic==="vph"?<><optgroup label="Tracto genital inferior"><option value="tgi">Tracto genital inferior y colposcopía</option></optgroup><optgroup label="Otras especialidades">{MEDICAL_AREAS.vph.slice(1).map(([id,label])=><option key={id} value={id}>{label}</option>)}</optgroup></>:MEDICAL_AREAS.endometriosis.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
            <label>Tipo de ficha<select aria-label="Tipo de ficha" value={kind} onChange={e=>setKind(e.target.value as typeof kind)}><option value="">Todos</option><option value="profesional">Profesionales</option><option value="centro">Centros y servicios</option></select></label>
            <label>Tipo de atención<select aria-label="Tipo de institución" value={sector} onChange={e=>setSector(e.target.value as typeof sector)}><option value="">Todas</option><option value="publico">Pública</option><option value="privado">Privada</option><option value="sin-confirmar">A confirmar</option></select></label>
          </div>
          <p className="hint">Por ahora cobertura y teleconsulta se confirman directamente con cada equipo.</p>
          <button type="button" className="medical-profile-cta" onClick={()=>filterModal.current?.close()}>Ver {matches.length} resultados</button>
          <button className="medical-external" type="button" onClick={clearFilters}>Restablecer filtros</button>
        </dialog>
      </>}
    </dialog>
    {appointment&&state&&<AgendaControlDialog state={state} today={today} original={undefined} close={()=>setAppointment(undefined)} initial={{topic:appointment.topic,type:appointment.entry.areas.some(a=>["tgi","onco","endo-gin","endo-cir","endo-equipo"].includes(a))?"Consulta ginecológica":"Otro",note:[appointment.entry.name,appointment.entry.institution,"Confirmar turno con el equipo"].filter(Boolean).join(" · ").slice(0,300)}} />}
  </div>;
}
