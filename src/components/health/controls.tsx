import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ConfirmDelete } from "./confirm-delete";
import { addControl, removeControl, editControl } from "@/lib/actions";
import { diffDays, formatDayMonth, isISODate } from "@/lib/dates";
import {
  CONTROL_TYPES,
  type AppState,
  type Control,
  type ControlType,
  type Profile,
} from "@/lib/types";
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

  today,
}: {
  state: AppState;
  profile: Profile;
  today: string;
}) {
  const [editing, setEditing] = useState<Control>();
  const [limit, more] = useState(12);
  const [adding, setAdding] = useState(false);
  const upcoming = state.controls
    .filter((c) => c.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  const past = state.controls
    .filter((c) => c.date < today)
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section
      id="control-list"
      aria-labelledby="controls"
      className="flex min-w-0 scroll-mt-24 flex-col gap-5"
    >
      <SectionHeading
        id="controls"
        eyebrow="Tu historia"
        title="Controles y registros"
        action={
          !adding &&
          !editing && (
            <button type="button" onClick={() => setAdding(true)} className={buttonStyles.ghost}>
              <Plus aria-hidden className="size-4" />
              Agregar
            </button>
          )
        }
      />

      {(adding || editing) && (
        <ControlForm
          key={editing?.id ?? "new"}
          original={editing}
          today={today}
          onDone={() => {
            setEditing(undefined);
            setAdding(false);
          }}
        />
      )}

      {upcoming.length > 0 ? (
        <ControlList edit={setEditing} controls={upcoming} today={today} />
      ) : (
        !adding &&
        !editing && (
          <p className="leading-relaxed text-muted-foreground text-pretty">
            Agregá una cita, un estudio anterior, antecedentes, vacunas, medicación, alergias o una
            pregunta para tu próxima consulta.
          </p>
        )
      )}
      {past.length > 0 && (
        <details>
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium text-primary">
            Controles anteriores ({past.length})
          </summary>
          <ControlList edit={setEditing} controls={past.slice(0, limit)} today={today} />
          {past.length > limit && <button onClick={() => more(limit + 12)}>Ver más</button>}
        </details>
      )}
      <Note>Las fechas las define tu profesional. Los avisos son opcionales en Perfil.</Note>
    </section>
  );
}

function ControlList({
  edit,
  controls,
  today,
}: {
  edit: (c: Control) => void;
  controls: Control[];
  today: string;
}) {
  return (
    <ul className="flex flex-col border-t border-border">
      {controls.map((c) => {
        const date = formatDayMonth(c.date) + " de " + c.date.slice(0, 4);
        return (
          <li key={c.id} className="flex items-start gap-3 border-b border-border py-4">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="font-medium">{c.type}</span>
              <span className="hint">{c.status ?? "Agendado"}</span>
              <button
                className="text-left text-primary underline"
                onClick={() => {
                  edit(c);
                  document.getElementById("control-list")?.scrollIntoView();
                }}
              >
                Editar
              </button>
              <time dateTime={c.date} className="text-sm text-primary">
                {c.date >= today && relative(c.date, today) + " · "}
                {date}
              </time>
              {c.note && <p className="text-sm leading-relaxed text-muted-foreground">{c.note}</p>}
            </div>
            <ConfirmDelete
              title={`Borrar ${c.type} del ${date}`}
              onConfirm={() => removeControl(c.id)}
              trigger={<Trash2 aria-hidden className="size-5" />}
            >
              Se borrará este control y su nota de tu agenda. No se puede deshacer.
            </ConfirmDelete>
          </li>
        );
      })}
    </ul>
  );
}

function ControlForm({
  original,
  today,
  onDone,
}: {
  original: Control | undefined;
  today: string;
  onDone: () => void;
}) {
  const [status, setStatus] = useState(original?.status ?? "Agendado");
  const [type, setType] = useState<ControlType>(original?.type ?? "Consulta ginecológica");
  const [date, setDate] = useState(original?.date ?? "");
  const [note, setNote] = useState(original?.note ?? "");
  const [error, setError] = useState<string | null>(null);
  const field =
    "min-h-12 w-full min-w-0 text-base rounded-md border border-border bg-surface px-3 text-foreground";

  return (
    <form
      className="flex flex-col gap-4 rounded-lg bg-muted p-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!isISODate(date) || (date > today && ["Realizado", "Revisado"].includes(status))) {
          setError("Revisá la fecha. Un control realizado no puede estar en el futuro.");
          return;
        }
        const record = { type, date, status, note: note.trim() };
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
