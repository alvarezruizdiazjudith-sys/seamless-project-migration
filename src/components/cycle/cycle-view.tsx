import { useState } from "react";
import { X } from "lucide-react";
import { useAppState } from "@/lib/storage";
import { cycleLengths, getCycleInsight } from "@/lib/cycle";
import { diffDays, formatDayMonth, isISODate, parseISO, todayISO } from "@/lib/dates";
import { addPeriodStart, removePeriodStart } from "@/lib/actions";
import { CycleRing } from "./cycle-ring";
import { CycleSummary } from "./cycle-summary";
import { buttonStyles, Eyebrow, Note, SectionHeading } from "../primitives";

export function CycleView() {
  const state = useAppState();
  const [date, setDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  if (!state?.profile) return null;

  const today = todayISO();
  const insight = getCycleInsight(state, today);
  const lengths = cycleLengths(state.periods);
  const history = [...state.periods].reverse();

  return (
    <div className="flex flex-col gap-16">
      <header className="flex flex-col gap-2">
        <Eyebrow>Ciclo</Eyebrow>
        <h1 className="font-serif text-5xl font-medium leading-tight">Tu ciclo, estimado con cuidado</h1>
      </header>

      <section className="grid items-center gap-10 md:grid-cols-2 md:gap-14" aria-label="Estado del ciclo">
        <CycleRing insight={insight} />
        <CycleSummary insight={insight} today={today} />
      </section>

      <section aria-labelledby="history" className="flex flex-col gap-5">
        <SectionHeading id="history" eyebrow="Historial" title="Inicios registrados" />
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!isISODate(date) || date > today) {
              setError("Elegí una fecha válida que no sea futura.");
              return;
            }
            addPeriodStart(date);
            setDate("");
          }}
        >
          <label className="flex flex-col gap-2 text-sm">
            <span className="text-muted-foreground">Agregar inicio de menstruación</span>
            <input
              type="date"
              required
              max={today}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setError(null);
              }}
              aria-invalid={Boolean(error)}
              className="min-h-11 rounded-md border border-border bg-surface px-3 text-foreground"
            />
          </label>
          <button type="submit" className={buttonStyles.secondary}>
            Agregar
          </button>
          {error && (
            <p role="alert" className="w-full text-sm text-primary">
              {error}
            </p>
          )}
        </form>

        {history.length ? (
          <ul className="flex flex-col border-t border-border">
            {history.map((d, i) => {
              const prev = history[i + 1];
              const gap = prev ? diffDays(d, prev) : null;
              return (
                <li key={d} className="flex items-center gap-4 border-b border-border py-3">
                  <span className="flex-1">
                    <span className="font-medium">{formatDayMonth(d)}</span>{" "}
                    <span className="text-muted-foreground">{parseISO(d).getFullYear()}</span>
                  </span>
                  <span className="text-sm text-muted-foreground tabular-nums">
                    {gap ? `${gap} días desde el anterior` : "Primer registro"}
                  </span>
                  <button
                    type="button"
                    onClick={() => removePeriodStart(d)}
                    aria-label={`Eliminar el registro del ${formatDayMonth(d)}`}
                    className="flex size-10 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <X aria-hidden className="size-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-muted-foreground">Todavía no registraste ningún inicio.</p>
        )}
      </section>

      <section id="patrones" aria-labelledby="patterns" className="flex flex-col gap-3">
        <SectionHeading id="patterns" eyebrow="Patrones" title="Duración de tus ciclos" />
        {lengths.length >= 2 ? (
          <p className="leading-relaxed">
            Tus últimos {lengths.length} ciclos duraron entre {Math.min(...lengths)} y{" "}
            {Math.max(...lengths)} días.
          </p>
        ) : (
          <p className="leading-relaxed text-muted-foreground">
            Con al menos tres inicios registrados vas a ver aquí la variación de tus ciclos.
          </p>
        )}
        <Note>
          Los gráficos de 30, 90 y 180 días llegan en una próxima etapa. Mostramos datos, no
          conclusiones médicas.
        </Note>
      </section>
    </div>
  );
}
