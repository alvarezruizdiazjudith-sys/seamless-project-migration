import { useState } from "react";
import { Plus, LockKeyhole } from "lucide-react";
import type { AppState } from "@/lib/types";
import { deleteTreatment, logTreatment, saveMedicalCard, saveTreatment } from "@/lib/actions";
import { canLog, planSchema, type DayMark, type MedicalCard, type Treatment } from "@/lib/treatments";
import { normalizeSearch } from "@/lib/personal-health";

const labels = {
  allergies: "Alergias y reacciones", diagnoses: "Diagnósticos",
  procedures: "Cirugías y procedimientos", history: "Antecedentes familiares", notes: "Otros antecedentes",
} as const;
const keys = Object.keys(labels) as Array<keyof MedicalCard>;
const blank: MedicalCard = { allergies:"", diagnoses:"", procedures:"", history:"", notes:"" };
const fmt = (date:string) => date.split("-").reverse().join("/");

export function MedicalRecord({state}:{state: AppState}) {
  const card = state.medicalCard;
  const [draft,setDraft] = useState<MedicalCard>();
  const [confirm,ask] = useState(false);
  const [error,fail] = useState("");
  function save(value: MedicalCard | null) {
    if (!saveMedicalCard(value)) return fail("No se pudo guardar la ficha. Revisá el espacio disponible.");
    setDraft(undefined); ask(false); fail("");
  }
  return <>
    <article className="personal-card stack care-sheet">
      {draft ? <h2>{card?"Editar ficha":"Completar ficha"}</h2> : !card && <h2>Para tu próxima consulta</h2>}
      {draft ? <form className="stack" autoComplete="off" onSubmit={e=>{
        e.preventDefault();
        if(keys.some(k=>draft[k].trim())) save(draft);
      }}>
        <p className="hint">Completá solo lo que quieras tener a mano para la consulta.</p>
        {keys.map(k=><label key={k}>{labels[k]}<textarea rows={3} maxLength={2000} spellCheck={false} value={draft[k]} onChange={e=>setDraft({...draft,[k]:e.target.value})}/></label>)}
        <button className="cta" disabled={!keys.some(k=>draft[k].trim())}>Guardar ficha</button>
        <button type="button" className="personal-secondary" onClick={()=>{setDraft(undefined);fail("");}}>Cancelar</button>
      </form> : <>
        {card ? <dl>{keys.filter(k=>card[k].trim()).map(k=><div key={k}><dt>{labels[k]}</dt><dd>{card[k]}</dd></div>)}</dl>
          : <p className="hint">Anotá tus alergias, diagnósticos y antecedentes. Podés completar la ficha de a poco.</p>}
        {!confirm ? <>
          <button className="cta" onClick={()=>setDraft(card??blank)}>{!card && <Plus size={19} aria-hidden/>}{card?"Editar ficha":"Completar ficha"}</button>
          {card && <button className="personal-secondary" onClick={()=>ask(true)}>Borrar ficha</button>}
        </> : <div className="personal-actions"><p>¿Borrar toda la ficha? Tus tratamientos y estudios se conservan.</p><button onClick={()=>save(null)}>Sí, borrar ficha</button><button onClick={()=>ask(false)}>Cancelar</button></div>}
      </>}
      {error && <p role="alert">{error}</p>}
    </article>
    <p className="hint care-privacy"><LockKeyhole size={16} aria-hidden/><span>Tu ficha se guarda en la copia de seguridad. No se comparte en el PDF de consulta.</span></p>
  </>;
}

function Tracking({plan,today,edit,focused}:{plan:Treatment;today:string;edit:()=>void;focused:boolean}) {
  const last = plan.end && plan.end < today ? plan.end : today;
  const [date,select] = useState(last);
  const [confirm,ask] = useState(false);
  const [error,fail] = useState("");
  const days = Object.keys(plan.logs).sort().reverse();
  const mark = plan.logs[date];
  const done = days.filter(day=>plan.logs[day]==="Realizado").length;
  function record(value: DayMark | null) {
    fail(logTreatment(plan.id,date,value) ? "" : "No se guardó el registro. Revisá la fecha.");
  }
  return <article className="personal-card stack treatment" data-search-target={focused?"true":undefined}>
    <div><p className="hint">{plan.kind} · {plan.start>today?"Próximo":last<today?"Finalizado":"En curso"}</p>
      <h2>{plan.name}</h2><p>{fmt(plan.start)}{plan.end?" – "+fmt(plan.end):" en adelante"}{plan.time && " · "+plan.time}</p></div>
    {plan.instructions && <p className="care-lines">{plan.instructions}</p>}
    {plan.start<=last && <div className="stack treatment-log">
      <label>Fecha del registro<input type="date" min={plan.start} max={last} value={date} onChange={e=>{select(e.target.value);fail("");}}/></label>
      {canLog(plan,date,today) ? <>
        <p role="status">{date===today?"Hoy":fmt(date)} · {mark??"Sin registrar"}</p>
        <div className="personal-tabs" role="group" aria-label="Seguimiento del día">
          {(["Realizado","Omitido"] as const).map(m=><button key={m} aria-pressed={mark===m} onClick={()=>record(m)} disabled={mark===m}>{m}</button>)}
        </div>
        {mark && <button className="personal-secondary" onClick={()=>record(null)}>Desmarcar este día</button>}
      </> : <p className="hint">Elegí una fecha del tratamiento hasta hoy.</p>}
      {!!days.length && <details><summary>Historial · {done} realizados · {days.length-done} omitidos</summary>
        {days.map(d=><button className="log-date" key={d} onClick={()=>{select(d);fail("");}}>{fmt(d)} · {plan.logs[d]}</button>)}
      </details>}
    </div>}
    {confirm ? <div className="personal-actions"><p>¿Borrar este tratamiento y todos sus registros?</p>
      <button onClick={()=>{if(!deleteTreatment(plan.id))fail("No se pudo borrar.");}}>Sí, borrar tratamiento</button><button onClick={()=>ask(false)}>Cancelar</button>
    </div> : <div className="personal-actions"><button onClick={edit}>Editar tratamiento</button><button onClick={()=>ask(true)}>Borrar</button></div>}
    {error && <p role="alert">{error}</p>}
  </article>
}

export function Treatments({state,today,target,uid}:{state:AppState;today:string;target:string|undefined;uid:()=>string}) {
  const [draft,set] = useState<Treatment>();
  const [query,search] = useState("");
  const [error,fail] = useState("");
  const plans = state.treatments ?? [];
  const visible = plans.filter(t=>target ? t.id===target : normalizeSearch(t.name+" "+t.kind).includes(normalizeSearch(query.trim())));
  if (draft) return <form className="personal-card stack" autoComplete="off" onSubmit={e=>{
    e.preventDefault();
    if(!planSchema.safeParse(draft).success) return fail("Revisá las fechas. No podés dejar registros fuera del tratamiento.");
    if(!saveTreatment(draft)) return fail("No pudimos guardar. Revisá los datos y el espacio disponible.");
    set(undefined);search("");fail("");
  }}>
    <h2>{plans.some(t=>t.id===draft.id)?"Editar tratamiento":"Nuevo tratamiento"}</h2>
    <label>Nombre del tratamiento<input maxLength={100} required value={draft.name} onChange={e=>set({...draft,name:e.target.value})}/></label>
    <label>Tipo de tratamiento<select value={draft.kind} onChange={e=>set({...draft,kind:e.target.value==="Medicación"?"Medicación":"Otro tratamiento"})}><option>Medicación</option><option>Otro tratamiento</option></select></label>
    <label>Indicaciones recibidas (opcional)<textarea rows={3} maxLength={2000} spellCheck={false} value={draft.instructions} onChange={e=>set({...draft,instructions:e.target.value})}/></label>
    <label>Fecha de inicio<input type="date" required value={draft.start} onChange={e=>set({...draft,start:e.target.value})}/></label>
    <label>Fecha de fin (opcional)<input type="date" min={draft.start} value={draft.end} onChange={e=>set({...draft,end:e.target.value})}/></label>
    <label>Horario de referencia (opcional)<input type="time" value={draft.time} onChange={e=>set({...draft,time:e.target.value})}/></label>
    <p className="hint">El horario no activa avisos. El registro resume el día, no cada toma.</p>
    {error && <p role="alert">{error}</p>}
    <button className="cta" disabled={!draft.name.trim()||!draft.start}>Guardar tratamiento</button>
    <button type="button" className="personal-secondary" onClick={()=>{set(undefined);fail("");}}>Cancelar</button>
  </form>;
  return <>
    {!target && <button className="cta" onClick={()=>set({id:uid(),name:"",kind:"Medicación",instructions:"",start:today,end:"",time:"",logs:{}})}><Plus size={18}/>Agregar tratamiento</button>}
    {!plans.length ? <p className="hint">Guardá tus indicaciones y marcá cómo fue cada día. Un día sin registrar no cuenta como omitido.</p> :
      !target && <label className="personal-search"><input aria-label="Buscar tratamiento" placeholder="Buscar tratamiento" value={query} onChange={e=>search(e.target.value)}/></label>}
    {!!plans.length && !visible.length && <p className="hint">No encontramos ese tratamiento.</p>}
    {visible.map(t=><Tracking key={t.id+"-"+t.start+"-"+t.end} plan={t} today={today} edit={()=>set(t)} focused={target===t.id}/>)}
  </>;
}
