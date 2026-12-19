import { useState } from "react";
import { Trash2 } from "lucide-react";
import { useAppState } from "@/lib/storage";
import { cycleLengths, getCycleInsight } from "@/lib/cycle";
import { diffDays, formatDayMonth, isISODate, parseISO, todayISO } from "@/lib/dates";
import { addPeriodStart, removePeriodStart } from "@/lib/actions";
import { Botanical } from "../botanical";
import { CycleRing } from "./cycle-ring";
import { CycleSummary } from "./cycle-summary";
import { buttonStyles, Eyebrow, Note, SectionHeading } from "../primitives";

export function CycleView() {
  const state = useAppState();
  const [date, setDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  if (!state?.profile) return null;

  const today = todayISO();
  const insight = getCycleInsight(state, today);
  const lengths = cycleLengths(state.periods);
  const history = [...state.periods].reverse();

  return (
    <div className="flex flex-col gap-10 md:gap-16">
      <header className="flex flex-col gap-2">
        <Eyebrow>Ciclo</Eyebrow>
        <h1 className="font-serif text-4xl font-medium leading-tight text-balance md:text-5xl">
          Tu ciclo, estimado con cuidado
        </h1>
      </header>

      <section
        className="grid grid-cols-1 items-center gap-4 md:grid-cols-2 md:gap-14"
        aria-label="Estado del ciclo"
      >
        {insight.status !== "not-tracking" ? (
          <CycleRing insight={insight} today={today} starts={state.periods} />
        ) : (
          <Botanical name="magnolia" className="mx-auto max-h-[23dvh] md:max-h-80" />
        )}
        <CycleSummary insight={insight} today={today} />
      </section>

      {insight.status !== "no-data" && (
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
              if (history.includes(date)) {
                setError("Ya registraste el inicio de ese día.");
                return;
              }
              setRemoving(null);
              addPeriodStart(date);
              setDate("");
            }}
          >
            <label className="flex w-full min-w-0 flex-col gap-2 text-sm sm:w-auto">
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
                aria-describedby={error ? "period-error" : undefined}
                className="min-h-11 w-full min-w-0 text-base rounded-md border border-border bg-surface px-3 text-foreground"
              />
            </label>
            <button type="submit" className={`${buttonStyles.secondary} w-full sm:w-auto`}>
              Agregar
            </button>
            {error && (
              <p id="period-error" role="alert" className="w-full text-sm text-primary">
                {error}
              </p>
            )}
          </form>

          {history.length ? (
            <ul className="flex flex-col border-t border-border">
              {history.map((d, i) => {
                const prev = history[i + 1];
                const gap = prev ? diffDays(d, prev) : null;
                const fullDate = formatDayMonth(d) + " de " + parseISO(d).getFullYear();
                return (
                  <li
                    key={d}
                    className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-3"
                  >
                    <div className="flex flex-col gap-1">
                      <span className="font-medium">{fullDate}</span>
                      <span className="text-sm text-muted-foreground tabular-nums">
                        {gap
                          ? `${gap} ${gap === 1 ? "día" : "días"} desde el anterior`
                          : "Primer registro"}
                      </span>
                    </div>
                    {removing === d ? (
                      <div
                        className="flex w-full flex-wrap items-center gap-2"
                        role="group"
                        aria-label={"Eliminar el registro del " + fullDate}
                      >
                        <p role="status" className="w-full text-sm">
                          ¿Querés eliminar este inicio?
                        </p>
                        <button
                          type="button"
                          className={buttonStyles.secondary}
                          onClick={() => setRemoving(null)}
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          className={buttonStyles.primary}
                          onClick={() => {
                            removePeriodStart(d);
                            setRemoving(null);
                            setError(null);
                          }}
                        >
                          Eliminar
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setRemoving(d)}
                        aria-label={`Eliminar el registro del ${fullDate}`}
                        className="flex size-11 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                      >
                        <Trash2 aria-hidden className="size-5" />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-muted-foreground">Todavía no registraste ningún inicio.</p>
          )}
        </section>
      )}

      <section
        id="patrones"
        className="scroll-mt-24 flex flex-col gap-3"
        aria-labelledby="patterns"
      >
        <SectionHeading id="patterns" eyebrow="Patrones" title="Duración de tus ciclos" />
        {lengths.length >= 2 ? (
          <p className="leading-relaxed">
            Tus últimos {lengths.length} ciclos duraron entre {Math.min(...lengths)} y{" "}
            {Math.max(...lengths)} días.
          </p>
        ) : (
          <p className="leading-relaxed text-muted-foreground">
            Para ver la variación necesitás al menos dos intervalos de entre 15 y 90 días.
          </p>
        )}
        <Note>
          La duración se cuenta desde el primer día de una menstruación hasta el día anterior al
          inicio de la siguiente.
        </Note>
      </section>
    </div>
  );
}
