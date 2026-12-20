import { belongsTo, type Topic } from "@/lib/follow-up";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ConfirmDelete } from "./confirm-delete";
import { addControl, removeControl, editControl } from "@/lib/actions";
import { diffDays, formatDayMonth, isISODate } from "@/lib/dates";
import { CONTROL_TYPES, type AppState, type Control, type ControlType } from "@/lib/types";
import { buttonStyles, Note, SectionHeading } from "../primitives";

function relative(date: string, today: string) {
  const d = diffDays(date, today);
  if (d === 0) return "Hoy";
  if (d === 1) return "Mañana";
  if (d < 0) return "Pasado";
  if (d < 60) return `En ${d} días`;
  return `En ${Math.round(d / 30)} meses`;
}

export function Controls({
  state,
  topic,
  today,
}: {
  state: AppState;
  topic?: Topic;
  today: string;
}) {
  const [editing, setEditing] = useState<Control>();
  const [limit, more] = useState(12);
  const [adding, setAdding] = useState(false);
  const items = topic ? state.controls.filter((c) => belongsTo(c, topic)) : state.controls;
  const [onlyPending, filterPending] = useState(false);
  const pending = items.filter((c) => c.status === "Resultado pendiente");
  const filtered = onlyPending && pending.length ? pending : items;
  const upcoming = filtered
    .filter((c) => c.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  const past = filtered.filter((c) => c.date < today).sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section
      id="control-list"
      aria-labelledby="controls"
      className="flex min-w-0 scroll-mt-24 flex-col gap-5"
    >
      <SectionHeading
        id="controls"
        eyebrow="Tu historia"
        title={
          topic === "vph"
            ? "Estudios y controles"
            : topic
              ? "Consultas y tratamientos"
              : "Controles y registros"
        }
        action={
          !topic &&
          !adding &&
          !editing && (
            <button type="button" onClick={() => setAdding(true)} className={buttonStyles.ghost}>
              <Plus aria-hidden className="size-4" />
              Agregar
            </button>
          )
        }
      />

      {topic && !adding && !editing && (
        <button className={topic === "vph" ? "cta" : "secondary"} onClick={() => setAdding(true)}>
          <Plus aria-hidden />
          {topic === "vph" ? "Agregar estudio o control" : "Agregar consulta o tratamiento"}
        </button>
      )}
      {(adding || editing) && (
        <ControlForm
          key={editing?.id ?? "new"}
          original={editing}
          topic={topic}
          today={today}
          onDone={() => {
            filterPending(false);
            setEditing(undefined);
            setAdding(false);
          }}
        />
      )}

      {!adding && !editing && (
        <>
          {topic && pending.length > 0 && (
            <button
              className="text-left text-primary underline"
              aria-pressed={onlyPending}
              onClick={() => filterPending(!onlyPending)}
            >
              {onlyPending
                ? "Ver todos los controles"
                : "Ver solo resultados pendientes (" + pending.length + ")"}
            </button>
          )}
          {upcoming.length > 0 ? (
            <ControlList
              showDetails={!!topic}
              edit={setEditing}
              controls={upcoming}
              today={today}
            />
          ) : (
            !past.length && (
              <p className="leading-relaxed text-muted-foreground text-pretty">
                {topic === "vph"
                  ? "Acá vas a ver tus test de VPH, PAP y colposcopías. Podés sumar vacunas, consultas y preguntas. Registrar un estudio no implica un diagnóstico."
                  : topic
                    ? "Podés anotar un turno, una pregunta, un estudio o cómo te fue con un tratamiento."
                    : "Agregá una cita, un estudio anterior, antecedentes, vacunas, medicación, alergias o una pregunta para tu próxima consulta."}
              </p>
            )
          )}
          {past.length > 0 && (
            <details open={topic ? true : undefined}>
              <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium text-primary">
                Controles anteriores ({past.length})
              </summary>
              <ControlList
                showDetails={!!topic}
                edit={setEditing}
                controls={past.slice(0, limit)}
                today={today}
              />
              {past.length > limit && <button onClick={() => more(limit + 12)}>Ver más</button>}
            </details>
          )}
        </>
      )}
      <Note>Las fechas las define tu profesional. Los avisos son opcionales en Perfil.</Note>
    </section>
  );
}

function ControlList({
  showDetails,
  edit,
  controls,
  today,
}: {
  showDetails: boolean;
  edit: (c: Control) => void;
  controls: Control[];
  today: string;
}) {
  return (
    <ul className="care-timeline">
      {controls.map((c) => {
        const date = formatDayMonth(c.date) + " de " + c.date.slice(0, 4);
        return (
          <li key={c.id} className="flex items-start gap-3 py-4">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="font-medium">{c.type}</span>
              <span className="hint">
                {!c.status && c.date < today ? "Sin estado registrado" : (c.status ?? "Agendado")}
              </span>
              <time dateTime={c.date} className="text-sm text-primary">
                {c.date >= today && relative(c.date, today) + " · "}
                {date}
              </time>
              {showDetails && c.result && <p className="text-sm">Resultado · {c.result}</p>}
              {showDetails && c.nextStep && <p className="text-sm">Próximo paso · {c.nextStep}</p>}
              {!showDetails && (c.result || c.nextStep) && (
                <span className="hint">Datos del informe disponibles al editar</span>
              )}
              {c.note && <p className="text-sm leading-relaxed text-muted-foreground">{c.note}</p>}
              <button
                className="text-left text-primary underline"
                onClick={() => {
                  edit(c);
                  document.getElementById("control-list")?.scrollIntoView();
                }}
              >
                Editar
              </button>
            </div>
            <ConfirmDelete
              title={`Borrar ${c.type} del ${date}`}
              onConfirm={() => removeControl(c.id)}
              trigger={<Trash2 aria-hidden className="size-5" />}
            >
              Se borrará el control con sus notas y resultados de la agenda y del seguimiento.
            </ConfirmDelete>
          </li>
        );
      })}
    </ul>
  );
}

function ControlForm({
  original,
  topic,
  today,
  onDone,
}: {
  original: Control | undefined;
  topic: Topic | undefined;
  today: string;
  onDone: () => void;
}) {
  const [selectedStatus, setStatus] = useState(original?.status);
  const [type, setType] = useState<ControlType>(
    original?.type ?? (topic === "vph" ? "Test de VPH" : "Consulta ginecológica"),
  );
  const [area, setArea] = useState<Control["topic"]>(original?.topic ?? topic);
  const [result, setResult] = useState(original?.result ?? "");
  const [nextStep, setNextStep] = useState(original?.nextStep ?? "");
  const [date, setDate] = useState(original?.date ?? "");
  const status =
    selectedStatus ??
    (["Pregunta", "Alergia", "Antecedente"].includes(type) || (date && date < today)
      ? "Anotado"
      : "Agendado");
  const [note, setNote] = useState(original?.note ?? "");
  const [error, setError] = useState<string | null>(null);
  const field =
    "min-h-12 w-full min-w-0 text-base rounded-md border border-border bg-surface px-3 text-foreground";

  return (
    <form
      className="flex flex-col gap-4 rounded-lg bg-muted p-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (
          !isISODate(date) ||
          (date > today &&
            (["Realizado", "Revisado", "Resultado pendiente"].includes(status) || result.trim()))
        ) {
          setError("Revisá la fecha. Un control realizado no puede estar en el futuro.");
          return;
        }
        if (type === "Pregunta" && !note.trim()) {
          setError("Escribí la pregunta que querés recordar.");
          return;
        }
        const record = {
          type,
          date,
          status,
          note: note.trim(),
          ...(area && { topic: area }),
          ...(result.trim() && { result: result.trim() }),
          ...(nextStep.trim() && { nextStep: nextStep.trim() }),
        };
        if (
          !(original ? editControl({ ...record, id: original.id }, original) : addControl(record))
        ) {
          setError("No se guardó. Revisá tus datos y volvé a intentar.");
          return;
        }
        onDone();
      }}
    >
      <div className="grid grid-cols-1 gap-4">
        <label className="flex flex-col gap-2 text-sm">
          <span className="text-muted-foreground">Tipo</span>
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value as ControlType);
              if (["Pregunta", "Alergia", "Antecedente"].includes(e.target.value))
                setStatus("Anotado");
              else if (status === "Anotado") setStatus(undefined);
            }}
            className={field}
          >
            {CONTROL_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <span className="text-muted-foreground">Fecha</span>
          <input
            type="date"
            required
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setError(null);
            }}
            aria-invalid={Boolean(error)}
            className={field}
          />
        </label>
      </div>
      <label className="flex flex-col gap-2 text-sm">
        Estado
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          {[
            "Agendado",
            "Indicado",
            "Realizado",
            "Resultado pendiente",
            "Revisado",
            "En curso",
            "Suspendido",
            "Anotado",
          ].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      {(!topic || original) && (
        <label>
          Seguimiento
          <select
            value={area ?? ""}
            onChange={(e) => setArea((e.target.value || undefined) as Control["topic"])}
          >
            <option value="">Según el tipo de estudio</option>
            <option value="vph">VPH (HPV)</option>
            <option value="endometriosis">Endometriosis</option>
            <option value="general">Solo agenda general</option>
          </select>
        </label>
      )}
      {((type !== "Pregunta" &&
        (area === "vph" ||
          area === "endometriosis" ||
          (!area && ["Test de VPH", "PAP", "Colposcopía"].includes(type)))) ||
        result ||
        nextStep) && (
        <>
          <label>
            Resultado del informe (opcional)
            <textarea
              maxLength={600}
              rows={2}
              value={result}
              onChange={(e) => setResult(e.target.value)}
              placeholder="Copiá lo que dice tu informe"
            />
          </label>
          <label>
            Próximo paso indicado (opcional)
            <textarea
              maxLength={400}
              rows={2}
              value={nextStep}
              onChange={(e) => setNextStep(e.target.value)}
            />
          </label>
          <p className="hint">
            Para recibir un aviso, agregá el próximo turno como otro control con estado Agendado y
            activá los avisos en Perfil.
          </p>
        </>
      )}
      <label>
        <span className="text-muted-foreground">
          {type === "Pregunta" ? "Pregunta para la consulta" : "Nota (opcional)"}
        </span>
        <input
          type="text"
          maxLength={300}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Llevar resultados"
          className={field}
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-primary">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className={buttonStyles.primary}>
          Guardar control
        </button>
        <button type="button" onClick={onDone} className={buttonStyles.ghost}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
