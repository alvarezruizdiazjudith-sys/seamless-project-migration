import { SheetHandle } from "../sheet-handle";
import { PelvicRecord } from "../health/pelvic-record";
import { SCALES } from "@/lib/journal";
import { impacts } from "@/lib/follow-up";
import { useStorageError } from "@/lib/storage";
import { useEffect, useRef, useState } from "react";
import { FLOW, type AppState, type DailyEntry } from "@/lib/types";
import { addDays, formatDayMonth, formatLongDate, todayISO } from "@/lib/dates";
import { deleteEntry, saveDay, overlaps } from "@/lib/actions";
import { DEFAULT_SYMPTOMS, quickSymptoms } from "@/lib/personalization";
import { buttonStyles, Chip, Eyebrow } from "../primitives";

type DiaryPart = "all" | "notes" | "body";

export function DayEditor({
  date,
  state,
  close,
  pelvic = false,
  part = "all",
}: {
  part?: DiaryPart;
  pelvic?: boolean;
  date: string;
  state: AppState;
  close: () => void;
}) {
  const error = useStorageError();
  const title = pelvic
    ? "Dolor y rutina"
    : part === "notes"
      ? "Nota privada"
      : part === "body"
        ? "Síntomas y ciclo"
        : "Registro diario";
  const [snapshot] = useState(state);
  const [moment, setMoment] = useState("");
  const [failed, setFailed] = useState(false);
  const initial = state.periods.includes(date);
  const [starts, setStarts] = useState(initial);
  const [end, setEnd] = useState(state.ends?.[date] ?? "");
  const [original] = useState<DailyEntry>(
    state.entries[date] ?? { symptoms: [], mood: null, energy: null },
  );
  const [entry, setEntry] = useState(original);
  const [erase, setErase] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const prior = state.periods.filter((d) => d < date).at(-1);
  const next = state.periods.find((d) => d > date);
  const limit = next ? addDays(next, -1) : todayISO();
  const options = [
    ...new Set([
      ...(state.profile ? quickSymptoms(state.profile) : []),
      ...DEFAULT_SYMPTOMS,
      "Sofocos",
      "Insomnio",
      "Ansiedad",
      "Sin síntomas",
      ...original.symptoms,
    ]),
  ];
  const moreSymptoms = [
    "Acidez",
    "Dolor de espalda",
    "Molestias al amamantar",
    "Náuseas",
    "Sequedad vaginal",
    "Sudoración nocturna",
  ].filter((s) => !options.includes(s));
  const extraCount = moreSymptoms.filter((s) => entry.symptoms.includes(s)).length;
  const symptomChip = (s: string) => (
    <Chip
      key={s}
      pressed={entry.symptoms.includes(s)}
      onClick={() =>
        setEntry({
          ...entry,
          symptoms: entry.symptoms.includes(s)
            ? entry.symptoms.filter((x) => x !== s)
            : s === "Sin síntomas"
              ? [s]
              : [...entry.symptoms.filter((x) => x !== "Sin síntomas"), s],
        })
      }
    >
      {s}
    </Chip>
  );
  const input = "min-h-12 min-w-0 w-full rounded-md border border-border bg-background px-2";
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (erase) {
          if (snapshot === state && deleteEntry(date)) close();
          else setFailed(true);
          return;
        }
        if (initial && !starts && !confirm) {
          setConfirm(true);
          return;
        }
        const updated = moment.trim()
          ? { ...entry, moments: [...(entry.moments ?? []), moment.trim()] }
          : entry;
        if (snapshot !== state || !saveDay(date, updated, starts, end)) {
          setFailed(true);
          return;
        }
        close();
      }}
    >
      <header className="sticky top-[44px] z-10 border-b border-border bg-surface px-5 py-4">
        <Eyebrow>
          {title} · {date.slice(0, 4)}
        </Eyebrow>
        <h2 className="mt-1 font-serif text-3xl font-medium first-letter:uppercase">
          {formatLongDate(date)}
        </h2>
      </header>
      {erase ? (
        <p className="p-5">
          Se borrarán los síntomas, el dolor, el impacto, las medidas de alivio, el sangrado diario,
          las emociones y las notas de esta fecha. Se conservarán el inicio y el fin del período.
        </p>
      ) : confirm ? (
        <p className="p-5">
          ¿Quitar el inicio del {formatDayMonth(date)} y su fecha de fin? Se conservarán los
          registros diarios.
        </p>
      ) : pelvic ? (
        <PelvicRecord entry={entry} setEntry={setEntry} />
      ) : (
        <div className="flex flex-col gap-5 p-5">
          {part !== "notes" && (
            <>
              {!initial && overlaps(state, date) ? (
                <p>
                  {prior && prior < date && state.ends?.[prior] && state.ends[prior]! >= date
                    ? "Período iniciado el " +
                      formatDayMonth(prior) +
                      ". Editá el inicio para cambiar su duración."
                    : "Hay un inicio en un día vecino. Podés registrar sangrado sin crear otro inicio o corregir la fecha anterior."}
                </p>
              ) : (
                <>
                  <label className="flex min-h-12 items-center gap-3 font-medium text-primary">
                    <input
                      type="checkbox"
                      className="size-5 accent-primary"
                      checked={starts}
                      onChange={(e) => setStarts(e.target.checked)}
                    />
                    Inicio del período
                  </label>
                  {starts && (
                    <label className="flex min-w-0 flex-col gap-2 text-sm">
                      Último día de sangrado (opcional)
                      <input
                        className={input}
                        type="date"
                        min={date}
                        max={limit}
                        value={end}
                        onChange={(e) => setEnd(e.target.value)}
                      />
                      {end ? (
                        <button
                          type="button"
                          className="min-h-11 self-start text-primary underline"
                          onClick={() => setEnd("")}
                        >
                          Quitar fecha de fin
                        </button>
                      ) : (
                        <span className="text-muted-foreground">
                          Si todavía sigue, dejalo en blanco.
                        </span>
                      )}
                    </label>
                  )}
                </>
              )}
              <fieldset>
                <legend className="mb-2 font-medium">Sangrado de este día</legend>
                <div className="flex flex-wrap gap-2">
                  {FLOW.map((f) => (
                    <Chip
                      key={f}
                      pressed={entry.flow === f}
                      onClick={() => {
                        const updated = { ...entry };
                        if (entry.flow === f) delete updated.flow;
                        else updated.flow = f;
                        setEntry(updated);
                      }}
                    >
                      {f}
                    </Chip>
                  ))}
                </div>
                {entry.flow && (
                  <p role="status" className="hint mt-3">
                    Si aparece sangrado después de la menopausia, consultá con un profesional de
                    salud.
                  </p>
                )}
              </fieldset>
            </>
          )}
          {part !== "body" && (
            <label>
              Emoción del día
              <input
                maxLength={70}
                placeholder="En calma, alegre, frustrada…"
                value={entry.emotion ?? ""}
                onChange={(e) => setEntry({ ...entry, emotion: e.target.value })}
              />
            </label>
          )}
          {part === "all" && (
            <div className="grid grid-cols-2 gap-3">
              {(["mood", "energy"] as const).map((k) => (
                <label key={k} className="flex min-w-0 flex-col gap-2">
                  {k === "mood" ? "Ánimo" : "Energía"}
                  <select
                    className={input}
                    value={entry[k] ?? ""}
                    onChange={(e) => setEntry({ ...entry, [k]: Number(e.target.value) || null })}
                  >
                    <option value="">Sin dato</option>
                    {SCALES[k].labels.map((v, i) => (
                      <option key={v} value={i + 1}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          )}
          {part !== "notes" && (
            <>
              <fieldset>
                <legend className="mb-2 font-medium">Síntomas</legend>
                <div className="flex flex-wrap gap-2">{options.map(symptomChip)}</div>
                {moreSymptoms.length > 0 && (
                  <details className="mt-2">
                    <summary className="min-h-12 py-3 text-sm font-medium text-primary">
                      Más síntomas{extraCount > 0 && " (" + extraCount + ")"}
                    </summary>
                    <div className="flex flex-wrap gap-2">{moreSymptoms.map(symptomChip)}</div>
                  </details>
                )}
              </fieldset>
              <details className="fold">
                <summary>Dolor, impacto, sueño y estrés</summary>
                {(["pain", "impact", "sleep", "stress"] as const).map((field, i) => (
                  <label key={field}>
                    {["Dolor · 0 a 10", "Impacto en mi rutina", "Sueño", "Estrés"][i]}
                    <select
                      value={entry[field] ?? ""}
                      onChange={(e) => setEntry({ ...entry, [field]: e.target.value })}
                    >
                      <option value="">Sin dato</option>
                      {(i === 0
                        ? Array.from({ length: 11 }, (_, n) => String(n))
                        : i === 1
                          ? impacts
                          : i === 2
                            ? ["Malo", "Regular", "Reparador"]
                            : ["Bajo", "Medio", "Alto"]
                      ).map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </label>
                ))}
              </details>
              <details className="fold">
                <summary>Salud íntima · opcional</summary>
                <label>
                  Flujo vaginal
                  <input
                    maxLength={100}
                    value={entry.discharge ?? ""}
                    onChange={(e) => setEntry({ ...entry, discharge: e.target.value })}
                  />
                </label>
                <label>
                  Actividad sexual o anticoncepción
                  <input
                    maxLength={100}
                    value={entry.intimacy ?? ""}
                    onChange={(e) => setEntry({ ...entry, intimacy: e.target.value })}
                  />
                </label>
              </details>
            </>
          )}
          {part !== "body" && (
            <>
              <DiaryOpener text={entry.note ?? ""} change={(note) => setEntry({ ...entry, note })} />
              <label>
                Nota privada
                <textarea
                  rows={3}
                  value={entry.note ?? ""}
                  maxLength={2000}
                  placeholder="¿Qué te gustaría que se entendiera de este día?"
                  onChange={(e) => setEntry({ ...entry, note: e.target.value })}
                />
              </label>
              {entry.moments?.map((text, i) => (
                <div key={i}>
                  <p>{text}</p>
                  <button
                    type="button"
                    className="text-primary"
                    onClick={() =>
                      setEntry({
                        ...entry,
                        moments: entry.moments?.filter((_, j) => j !== i) ?? [],
                      })
                    }
                  >
                    Quitar momento
                  </button>
                </div>
              ))}
              <label>
                Otro momento del día
                <input
                  maxLength={300}
                  value={moment}
                  onChange={(e) => setMoment(e.target.value)}
                  placeholder="Más tarde, cuando…"
                />
              </label>
            </>
          )}
          {part === "all" && state.entries[date] && (
            <button className="text-destructive" type="button" onClick={() => setErase(true)}>
              Borrar registro del día
            </button>
          )}
        </div>
      )}
      <footer className="sticky bottom-0 flex flex-wrap justify-between gap-2 border-t border-border bg-surface p-3">
        {failed && (
          <p role="alert" className="w-full text-sm text-destructive">
            {error ?? "El registro cambió o la fecha ya no es válida. Cerrá y revisá el día."}
          </p>
        )}
        <button
          type="button"
          className={buttonStyles.ghost}
          onClick={() => (erase ? setErase(false) : confirm ? setConfirm(false) : close())}
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={
            (pelvic || part !== "all") &&
            entry === original &&
            !moment.trim() &&
            starts === initial &&
            end === (state.ends?.[date] ?? "") &&
            !confirm
          }
          className={buttonStyles.primary}
        >
          {erase
            ? "Sí, borrar"
            : confirm
              ? "Sí, quitar"
              : starts && !initial
                ? "Registrar inicio"
                : part === "notes"
                  ? "Guardar nota"
                  : "Guardar día"}
        </button>
      </footer>
    </form>
  );
}

export function DayDialog({
  state,
  date,
  close,
  pelvic = false,
  part = "all",
}: {
  part?: DiaryPart;
  pelvic?: boolean;
  state: AppState;
  date: string;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    function back(e: Event) {
      if (el.open && !e.defaultPrevented) {
        e.preventDefault();
        el.close();
      }
    }
    window.addEventListener("athene-back", back);
    return () => {
      window.removeEventListener("athene-back", back);
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      className="sheet"
      aria-label={
        part === "notes" ? "Nota privada" : part === "body" ? "Síntomas y ciclo" : "Editar día"
      }
      onClose={close}
    >
      <SheetHandle />
      <DayEditor
        part={part}
        pelvic={pelvic}
        state={state}
        date={date}
        close={() => dialog.current?.close()}
      />
    </dialog>
  );
}

function DiaryOpener({text, change}: {text: string; change: (value:string)=>void}) {
  const prompts = [
    ["Lo que cambió", "Hoy tenía pensado "],
    ["La espera", "Mientras espero, me pasa que "],
    ["Algo que ayudó", "Hoy me hizo bien "],
    ["La consulta", "Cuando salí de la consulta, me quedé pensando en "],
  ] as const;
  return (
    <details className="cala-starters">
      <summary>¿Cómo empiezo a contarlo?</summary>
      <p className="hint">Elegí un comienzo y seguí con tus palabras. Lo que ya escribiste queda arriba.</p>
      {prompts.map(([label, start])=>{
        const value = text + (text && !text.endsWith("\n") ? "\n" : "") + start;
        return <button key={label} type="button" disabled={value.length>2000 || text.endsWith(start)}
          onClick={event=>{
            const details=event.currentTarget.closest("details");
            const area=details?.nextElementSibling?.querySelector("textarea");
            change(value);
            if(details) details.open=false;
            if(area) {
              area.focus();
              requestAnimationFrame(()=>area.setSelectionRange(area.value.length,area.value.length));
            }
          }}>
          {start}…
        </button>;
      })}
      {text.length>1940 && <p className="hint">Si la frase no entra en los 2000 caracteres, no se agrega.</p>}
    </details>
  );
}
