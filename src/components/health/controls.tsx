import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ConfirmDelete } from "./confirm-delete";
import { addControl, removeControl } from "@/lib/actions";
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
  profile,
  today,
}: {
  state: AppState;
  profile: Profile;
  today: string;
}) {
  const [adding, setAdding] = useState(false);
  const upcoming = state.controls
    .filter((c) => c.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  const past = state.controls
    .filter((c) => c.date < today)
    .sort((a, b) => b.date.localeCompare(a.date));
  const hpv = profile.hpv === "actual" || profile.hpv === "antecedente";

  return (
    <section
      id="control-list"
      aria-labelledby="controls"
      className="flex min-w-0 scroll-mt-24 flex-col gap-5"
    >
      <SectionHeading
        id="controls"
        eyebrow="Prevención"
        title="Controles"
        action={
          !adding && (
            <button type="button" onClick={() => setAdding(true)} className={buttonStyles.ghost}>
              <Plus aria-hidden className="size-4" />
              Agregar
            </button>
          )
        }
      />

      {adding && <ControlForm today={today} onDone={() => setAdding(false)} />}

      {upcoming.length > 0 ? (
        <ControlList controls={upcoming} today={today} />
      ) : (
        !adding && (
          <p className="leading-relaxed text-muted-foreground text-pretty">
            {hpv
              ? "Registrá el próximo control que te indicó tu profesional (PAP, test de VPH o colposcopía) y lo vas a tener siempre a la vista."
              : "No tenés próximos controles. Podés registrar tu próxima consulta o estudio."}
          </p>
        )
      )}
      {past.length > 0 && (
        <details>
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium text-primary">
            Controles anteriores ({past.length})
          </summary>
          <ControlList controls={past} today={today} />
        </details>
      )}
      <Note>Las fechas las define tu profesional. La agenda no envía notificaciones.</Note>
    </section>
  );
}

function ControlList({ controls, today }: { controls: Control[]; today: string }) {
  return (
    <ul className="flex flex-col border-t border-border">
      {controls.map((c) => {
        const date = formatDayMonth(c.date) + " de " + c.date.slice(0, 4);
        return (
          <li key={c.id} className="flex items-start gap-3 border-b border-border py-4">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="font-medium">{c.type}</span>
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

function ControlForm({ today, onDone }: { today: string; onDone: () => void }) {
  const [type, setType] = useState<ControlType>("Consulta ginecológica");
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const field =
    "min-h-12 w-full min-w-0 text-base rounded-md border border-border bg-surface px-3 text-foreground";

  return (
    <form
      className="flex flex-col gap-4 rounded-lg bg-muted p-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!isISODate(date) || date < today) {
          setError("Elegí una fecha de hoy en adelante.");
          return;
        }
        addControl({ type, date, note: note.trim().slice(0, 120) });
        onDone();
      }}
    >
      <div className="grid grid-cols-1 gap-4">
        <label className="flex flex-col gap-2 text-sm">
          <span className="text-muted-foreground">Tipo</span>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as ControlType)}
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
            min={today}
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
        <span className="text-muted-foreground">Nota (opcional)</span>
        <input
          type="text"
          maxLength={120}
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
