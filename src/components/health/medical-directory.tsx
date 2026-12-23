import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Bookmark, CalendarPlus, ChevronDown, ChevronRight, Info, Search, Stethoscope, X } from "lucide-react";
import { useAppState } from "@/lib/storage";
import { preferences } from "@/lib/actions";
import { useToday } from "@/lib/use-today";
import { ARGENTINE_PROVINCES, MEDICAL_AREAS, findMedicalEntries, medicalFavorite, nationalDirectories, registryUrl, reviewedOn, type MedicalTopic, type MedicalEntry } from "@/lib/medical-directory";
import { Botanical } from "../botanical";
import { Eyebrow } from "../primitives";
import { AgendaControlDialog } from "./controls";

type Context = "home" | "health" | MedicalTopic;

export function MedicalDirectory({ context }: { context: Context }) {
  const state = useAppState();
  const today = useToday();
  const favorites = state?.settings?.favorites ?? [];
  const defaultTopic = context === "endometriosis" ? "endometriosis" : "vph";
  const [topic, setTopic] = useState<MedicalTopic>(defaultTopic);
  const [query, setQuery] = useState("");
  const [province, setProvince] = useState("");
  const [area, setArea] = useState("");
  const [kind, setKind] = useState<MedicalEntry["kind"] | "">("");
  const [sector, setSector] = useState<MedicalEntry["sector"] | "">("");
  const [only, setOnly] = useState(false);
  const [opened, setOpened] = useState(false);
  const [appointment, setAppointment] = useState<{ entry: MedicalEntry; topic: MedicalTopic }>();
  const modal = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const matches = findMedicalEntries({ topic, query, province, area, kind, sector, favorites: only ? favorites : undefined });
  const directory = nationalDirectories[topic];
  useEffect(() => {
    const back = (event: Event) => {
      if (!modal.current?.open || event.defaultPrevented) return;
      event.preventDefault();
      modal.current.close();
    };
    window.addEventListener("athene-back", back);
    return () => window.removeEventListener("athene-back", back);
  }, []);
  function open() {
    setTopic(defaultTopic);
    setQuery("");
    setProvince("");
    setArea("");
    setKind("");
    setSector("");
    setOnly(false);
    setOpened(true);
    modal.current?.showModal();
    modal.current?.scrollTo(0, 0);
  }

  return (
    <div className="medical-entry">
      <button type="button" className="directory-link row-link" aria-haspopup="dialog" aria-label="Buscar especialistas" onClick={open}>
        <Stethoscope aria-hidden />
        <span className="flex-1">
          <strong>Especialistas</strong>
          <span className="hint block">{context === "vph" ? "Tracto genital inferior y VPH" : context === "endometriosis" ? "Endometriosis y dolor pélvico" : "Ginecología y equipos especializados"}</span>
        </span>
        <ChevronRight aria-hidden className="size-5 shrink-0 text-primary" />
      </button>
      <dialog ref={modal} onClose={() => setOpened(false)} aria-label="Directorio de especialistas"
        className="directory medical-directory m-auto h-dvh max-h-none w-full max-w-xl overflow-y-auto overscroll-contain bg-background text-foreground backdrop:bg-black/50 sm:h-[90dvh] sm:rounded-xl">
        {opened && <>
          <div className="directory-top">
            <Eyebrow className="mr-auto">Argentina</Eyebrow>
            <button type="button" className="directory-icon" aria-label="Cerrar directorio de especialistas" onClick={() => modal.current?.close()}><X aria-hidden /></button>
          </div>
          <div className="directory-content">
            <div className="directory-heading medical-heading">
              <h2 className="font-serif font-semibold text-primary">Encontrá especialistas</h2>
              <Botanical name={topic === "vph" ? "magnolia" : "hibisco"} />
            </div>
            <div className="care-segments directory-mode" role="group" aria-label="Área de atención">
              {(["vph", "endometriosis"] as const).map((t) => <button key={t} type="button" aria-pressed={t === topic}
                onClick={() => { setTopic(t); setArea(""); }}>{t === "vph" ? "VPH" : "Endometriosis"}</button>)}
            </div>
            <div className="directory-search" role="search">
              <div><Search aria-hidden /><input ref={search} type="search" autoComplete="off" spellCheck={false}
                aria-label="Buscar por nombre, ciudad o institución" placeholder="Nombre, ciudad o institución" value={query} onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) e.currentTarget.blur(); }} />
                {query && <button type="button" aria-label="Borrar búsqueda médica" onClick={() => { setQuery(""); search.current?.focus(); }}><X aria-hidden /></button>}
              </div>
            </div>
            <div className="medical-filters">
              <label>Provincia<select aria-label="Provincia de atención" value={province} onChange={(e) => setProvince(e.target.value)}>
                <option value="">Todo el país</option>{ARGENTINE_PROVINCES.map((p) => <option key={p}>{p}</option>)}
              </select></label>
              <label>Especialidad<select aria-label="Especialidad médica" value={area} onChange={(e) => setArea(e.target.value)}>
                <option value="">Todas</option>
                {topic === "vph" ? <>
                  <optgroup label="Tracto genital inferior"><option value="tgi">Tracto genital inferior y colposcopía</option></optgroup>
                  <optgroup label="Otras especialidades vinculadas al VPH">{MEDICAL_AREAS.vph.slice(1).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</optgroup>
                </> : MEDICAL_AREAS.endometriosis.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select></label>
              <label>Tipo de ficha<select aria-label="Tipo de ficha" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
                <option value="">Todos</option><option value="profesional">Profesionales</option><option value="centro">Centros y servicios</option>
              </select></label>
              <label>Institución<select aria-label="Tipo de institución" value={sector} onChange={(e) => setSector(e.target.value as typeof sector)}>
                <option value="">Todas</option><option value="publico">Pública</option><option value="privado">Privada</option>
              </select></label>
            </div>
            <div className="directory-actions medical-actions">
              <button type="button" aria-pressed={only} onClick={() => setOnly(!only)}><Bookmark aria-hidden fill={only ? "currentColor" : "none"} /> Favoritos</button>
            </div>
            <details className="directory-info">
              <summary><Info aria-hidden /><span className="flex-1">Fuentes institucionales · matrículas no verificadas</span><ChevronDown aria-hidden /></summary>
              <div className="pb-3"><p>Selección inicial de fichas públicas consultadas el {reviewedOn}. No es un listado exhaustivo ni una recomendación médica. Confirmá matrícula, especialidad, cobertura, costo y disponibilidad directamente con el equipo. Una ficha no garantiza atención.</p>
                <a className="medical-external" href={registryUrl} target="_blank" rel="noopener noreferrer">Consultar registro oficial de profesionales <ArrowUpRight aria-hidden /></a>
              </div>
            </details>
            <p role="status" className="directory-count">{matches.length === 1 ? "1 ficha" : matches.length + " fichas"}{province && " · " + province}</p>
            {matches.length ? <ul className="grid gap-3">{matches.map((entry) => {
              const saved = favorites.includes(medicalFavorite(entry));
              const areas = MEDICAL_AREAS[topic].filter(([id]) => entry.areas.includes(id)).map(([, label]) => label);
              return <li className="medical-card" key={entry.id}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="medical-eyebrow">{entry.kind === "profesional" ? "Profesional" : "Centro o servicio"} · {entry.sector === "publico" ? "Público" : "Privado"}</p>
                    <h3>{entry.name}</h3>
                  </div>
                  <button type="button" aria-label={"Favorito médico · " + entry.name} aria-pressed={saved} className="directory-icon" onClick={() => preferences({ favorites: saved ? favorites.filter((f) => f !== medicalFavorite(entry)) : [...favorites, medicalFavorite(entry)] })}><Bookmark aria-hidden fill={saved ? "currentColor" : "none"} /></button>
                </div>
                <p className="hint">{entry.city}, {entry.province}</p>
                {entry.name !== entry.institution && <p className="hint">{entry.institution}</p>}
                <p className="medical-areas">{areas.join(" · ")}</p>
                <p className="text-sm leading-relaxed">{entry.description}</p>
                {entry.registration && <p className="hint">Matrícula publicada: {entry.registration}</p>}
                <div className="medical-card-actions">
                  <a className="medical-external" href={entry.source} target="_blank" rel="noopener noreferrer">Ver fuente <ArrowUpRight aria-hidden /></a>
                  {entry.contact && entry.contact !== entry.source && <a className="medical-external" href={entry.contact} target="_blank" rel="noopener noreferrer">Contacto institucional <ArrowUpRight aria-hidden /></a>}
                  <button type="button" onClick={() => { modal.current?.close(); setAppointment({ entry, topic }); }}><CalendarPlus aria-hidden /> Anotar turno</button>
                </div>
              </li>;
            })}</ul> : <div className="medical-card"><p>{only ? "No hay favoritos con estos filtros." : "Todavía no hay fichas en esta selección."}</p><p className="hint">Probá otros filtros o consultá el directorio nacional.</p></div>}
            <div className="medical-national medical-card">
              <h3>Más opciones en todo el país</h3>
              <a className="medical-external" href={directory.url} target="_blank" rel="noopener noreferrer">{directory.label} <ArrowUpRight aria-hidden /></a>
              <a className="medical-external" href={registryUrl} target="_blank" rel="noopener noreferrer">Registro oficial de profesionales <ArrowUpRight aria-hidden /></a>
              <p className="hint">Anotar un turno en ATHENE no hace una reserva. Confirmalo con la institución.</p>
            </div>
          </div>
        </>}
      </dialog>
      {appointment && state && <AgendaControlDialog state={state} today={today} original={undefined} close={() => setAppointment(undefined)}
        initial={{
          topic: appointment.topic,
          type: appointment.entry.areas.some((a) => ["tgi", "onco", "endo-gin", "endo-cir", "endo-equipo"].includes(a)) ? "Consulta ginecológica" : "Otro",
          note: (appointment.entry.name + " · " + appointment.entry.institution + " · Confirmar turno con el equipo").slice(0, 300),
        }} />}
    </div>
  );
}
