import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { formatDayMonth, isISODate } from "@/lib/dates";
import type { AppState } from "@/lib/types";
import { painHistory, pelvicSymptoms } from "@/lib/follow-up";
import { DayDialog } from "../cycle/day-editor";
import { Chip } from "../primitives";

export function PainJournal({ state, today }: { state: AppState; today: string }) {
  const [date, select] = useState(today);
  const [edit, open] = useState("");
  const [days, change] = useState(30);
  const [limit, more] = useState(7);
  const valid = isISODate(date) && date <= today;
  const { rows, rated, painful, affected, assessed } = painHistory(state.entries, today, days);
  return (
    <>
      <div>
        <label className="pain-date">
          Fecha del registro
          <input type="date" max={today} value={date} onChange={(e) => select(e.target.value)} />
        </label>
        {!valid && <p role="alert">Elegí hoy o una fecha anterior.</p>}
        <button className="cta" disabled={!valid} onClick={() => open(date)}>
          Registrar dolor y síntomas
        </button>
      </div>
      <section className="stack">
        <h2>Dolor y vida cotidiana</h2>
        <div className="seg" role="group" aria-label="Período del resumen">
          {[30, 90, 365].map((n) => (
            <Chip
              key={n}
              pressed={n === days}
              onClick={() => {
                change(n);
                more(7);
              }}
            >
              {n} días
            </Chip>
          ))}
        </div>
        <div aria-live="polite">
          {!rows.length ? (
            <p className="hint">
              Todavía no hay registros de dolor, impacto o síntomas relacionados en estos {days}{" "}
              días. También podés anotar un día sin dolor.
            </p>
          ) : (
            <>
              <div className="pain-summary">
                <div>
                  <strong>{rated ? painful + " de " + rated : "—"}</strong> Días con dolor
                </div>
                <div>
                  <strong>{assessed ? affected + " de " + assessed : "—"}</strong> Días con cambios
                  en tu rutina
                </div>
              </div>
              <p className="hint mt-3">
                Se cuentan solo los días en que puntuaste el dolor o indicaste el impacto,
                respectivamente. Incluye tus registros del diario, sin atribuirles una causa.
              </p>
            </>
          )}
        </div>
        <div>
          {rows.slice(0, limit).map(([d, e]) => (
            <button className="row-link" key={d} onClick={() => open(d)}>
              <span className="min-w-0 flex-1">
                <strong>
                  {formatDayMonth(d)} de {d.slice(0, 4)}
                </strong>
                <span className="hint block">
                  {[
                    e.pain && "Dolor " + e.pain + "/10",
                    e.impact,
                    ...e.symptoms.filter((s) => pelvicSymptoms.includes(s)),
                    e.relief && "Ver medidas de alivio",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </span>
              <ChevronRight aria-hidden />
            </button>
          ))}
          {rows.length > limit && (
            <button className="secondary" onClick={() => more(limit + 7)}>
              Ver más días
            </button>
          )}
        </div>
        {valid && date < today && (
          <button className="text-primary" onClick={() => open(date)}>
            Revisar el {formatDayMonth(date)} de {date.slice(0, 4)}
          </button>
        )}
      </section>
      {edit && <DayDialog pelvic date={edit} state={state} close={() => open("")} />}
    </>
  );
}
