import { useState } from "react";
import { Plus, X } from "lucide-react";
import { addControl, removeControl } from "@/lib/actions";
import { diffDays, formatDayMonth, isISODate } from "@/lib/dates";
import { CONTROL_TYPES, type AppState, type ControlType, type Profile } from "@/lib/types";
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
  const upcoming = state.controls.filter((c) => c.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const hpv = profile.hpv === "actual" || profile.hpv === "antecedente";

  return (
    <section aria-labelledby="controls" className="flex flex-col gap-5">
      <SectionHeading
        id="controls"
        eyebrow="Prevención"
        title="Próximos controles"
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
        <ul className="flex flex-col border-t border-border">
          {upcoming.map((c) => (
            <li key={c.id} className="flex items-center gap-4 border-b border-border py-4">
              <div className="flex w-16 shrink-0 flex-col">
                <span className="font-serif text-3xl leading-none tabular-nums">
                  {Number(c.date.slice(8))}
                </span>
                <span className="text-xs text-muted-foreground">
                  {formatDayMonth(c.date).split(" de ")[1]}
                </span>
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="font-medium">{c.type}</span>
                <span className="truncate text-sm text-muted-foreground">
                  {relative(c.date, today)}
                  {c.note ? ` · ${c.note}` : ""}
                </span>
              </div>
              <button
                type="button"
                onClick={() => removeControl(c.id)}
                aria-label={`Eliminar ${c.type} del ${formatDayMonth(c.date)}`}
                className="flex size-10 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X aria-hidden className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        !adding && (
          <p className="leading-relaxed text-muted-foreground text-pretty">
            {hpv
              ? "Registrá el próximo control que te indicó tu profesional (PAP, test de VPH o colposcopía) y lo vas a tener siempre a la vista."
              : "No tenés controles agendados. Podés registrar tu próxima consulta o estudio."}
          </p>
        )
      )}
      <Note>Las fechas las define tu profesional. ATHENE solo te ayuda a recordarlas.</Note>
    </section>
  );
}

function ControlForm({ today, onDone }: { today: string; onDone: () => void }) {
  const [type, setType] = useState<ControlType>("Consulta ginecológica");
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const field = "min-h-11 rounded-md border border-border bg-surface px-3 text-foreground";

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
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm">
          <span className="text-muted-foreground">Tipo</span>
          <select value={type} onChange={(e) => setType(e.target.value as ControlType)} className={field}>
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
          placeholder="Ej.: llevar resultados anteriores"
          className={field}
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-primary">
          {error}
        </p>
      )}
      <div className="flex gap-2">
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
