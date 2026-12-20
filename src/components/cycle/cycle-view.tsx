import { useState } from "react";
import { Trash2 } from "lucide-react";
import { useAppState } from "@/lib/storage";
import { cycleLengths, getCycleInsight } from "@/lib/cycle";
import { diffDays, formatDayMonth, isISODate, parseISO } from "@/lib/dates";
import { moveStart, overlaps, addPeriodStart, removePeriodStart } from "@/lib/actions";
import { useToday } from "@/lib/use-today";
import { CycleRing } from "./cycle-ring";
import { CycleSummary } from "./cycle-summary";
import { buttonStyles, Eyebrow, Note, SectionHeading } from "../primitives";

export function CycleView() {
  const state = useAppState();
  const [move, setMove] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const today = useToday();
  if (!state?.profile) return null;

  const insight = getCycleInsight(state, today);
  const lengths = cycleLengths(state.periods);
  const history = [...state.periods].reverse();

  return (
    <div className="flex flex-col gap-10 md:gap-16">
      <h1 className="sr-only">Calendario</h1>
      <section className="grid items-center gap-6 md:grid-cols-2">
        <CycleRing state={state} today={today} insight={insight} />
        <CycleSummary insight={insight} />
      </section>
      <section aria-labelledby="history" className="flex flex-col gap-5">
        <SectionHeading id="history" eyebrow="Historial" title="Inicios registrados" />
        <form
          noValidate
          className="flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!isISODate(date) || date > today) {
              setError("Elegí una fecha válida que no sea futura.");
              return;
            }
            if (overlaps(state, date)) {
              setError(
                "Hay un inicio vecino o un período superpuesto. Revisá las fechas o anotá solo sangrado.",
              );
              return;
            }
            if (history.includes(date)) {
              setError("Ya registraste el inicio de ese día.");
              return;
            }
            setRemoving(null);
            if (!addPeriodStart(date)) return;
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
                    {state.ends?.[d] && (
                      <span className="text-sm">Hasta el {formatDayMonth(state.ends[d]!)}</span>
                    )}
                    <span className="text-sm text-muted-foreground tabular-nums">
                      {gap
                        ? `${gap} ${gap === 1 ? "día" : "días"} desde el anterior`
                        : "Primer registro"}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="text-primary underline"
                    onClick={() => setMove(move === d ? "" : d)}
                  >
                    Corregir fecha
                  </button>
                  {move === d && (
                    <form
                      className="stack w-full"
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (moveStart(d, String(new FormData(e.currentTarget).get("start"))))
                          setMove("");
                      }}
                    >
                      <label>
                        Nuevo inicio
                        <input
                          required
                          type="date"
                          name="start"
                          defaultValue={d}
                          max={state.ends?.[d] ?? today}
                        />
                      </label>
                      <p className="hint">
                        Solo cambia el inicio. Las notas, los síntomas y el fin mantienen sus
                        fechas.
                      </p>
                      <button className="secondary">Mover inicio</button>
                      <button type="button" onClick={() => setMove("")}>
                        Cancelar
                      </button>
                    </form>
                  )}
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
                          if (!removePeriodStart(d)) return;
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
      <section
        id="patrones"
        className="scroll-mt-24 flex flex-col gap-3"
        aria-labelledby="patterns"
      >
        <SectionHeading id="patterns" eyebrow="Patrones" title="Tiempo entre inicios" />
        {lengths.length >= 2 ? (
          <p className="leading-relaxed">
            Tus {lengths.length} intervalos duraron entre {Math.min(...lengths)} y{" "}
            {Math.max(...lengths)} días.
          </p>
        ) : (
          <p className="leading-relaxed text-muted-foreground">
            Para ver la variación necesitás al menos tres inicios registrados.
          </p>
        )}
        <Note>
          Se incluyen todos los intervalos, incluso si faltó registrar un inicio. Se cuentan hasta
          el día anterior al inicio de la siguiente.
        </Note>
      </section>
    </div>
  );
}
