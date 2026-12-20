import { useState } from "react";
import { ChevronDown, BookOpen, ChartNoAxesColumn } from "lucide-react";
import { addDays, formatLongDate, formatDayMonth } from "@/lib/dates";
import { dailySummary, journalDates } from "@/lib/journal";
import type { AppState } from "@/lib/types";

const normalize = (value: string) =>
  value
    .trim()
    .toLocaleLowerCase("es-AR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
export function Reflection({
  state,
  today,
  edit,
}: {
  state: AppState;
  today: string;
  edit: (k: string) => void;
}) {
  const [range, setRange] = useState(7);
  const [filter, setFilter] = useState("");
  const [notes, onlyNotes] = useState(false);
  const [limit, setLimit] = useState(12);
  const dates = journalDates(state);
  const current = dailySummary(state, dates, today, range);
  const previous = dailySummary(state, dates, addDays(today, -range), range);
  const query = normalize(filter);
  const filtered = dates.filter((k) => {
    const e = state.entries[k];
    if (notes && !e?.note && !e?.moments?.length && !e?.emotion) return false;
    return (
      !query ||
      normalize(
        [e?.note, e?.emotion, e?.flow, ...(e?.symptoms ?? []), ...(e?.moments ?? [])].join(" "),
      ).includes(query)
    );
  });
  return (
    <div className="diary-tools">
      <details>
        <summary>
          <BookOpen aria-hidden />
          <span>Historial y notas</span>
          <ChevronDown aria-hidden />
        </summary>
        <div className="stack pb-4">
          {dates.length ? (
            <>
              <input
                type="search"
                placeholder="Buscar notas, emociones o síntomas"
                aria-label="Buscar en el diario"
                value={filter}
                onChange={(e) => {
                  setFilter(e.target.value);
                  setLimit(12);
                }}
              />
              <label className="flex min-h-12 items-center gap-2">
                <input
                  type="checkbox"
                  className="size-5 accent-primary"
                  checked={notes}
                  onChange={(e) => {
                    onlyNotes(e.target.checked);
                    setLimit(12);
                  }}
                />
                Solo días con notas o emociones
              </label>
              {filtered.slice(0, limit).map((k) => (
                <button
                  key={k}
                  className="setting text-left"
                  aria-haspopup="dialog"
                  onClick={() => edit(k)}
                >
                  {formatLongDate(k)} de {k.slice(0, 4)} <span>Editar</span>
                </button>
              ))}
              {!filtered.length && (
                <p role="status">
                  No encontramos coincidencias. Probá con otra palabra o cambiá el filtro.
                </p>
              )}
              {filtered.length > limit && (
                <button className="secondary" onClick={() => setLimit(limit + 12)}>
                  Ver más
                </button>
              )}
            </>
          ) : (
            <p className="hint">Tus registros van a aparecer acá cuando guardes el primero.</p>
          )}
        </div>
      </details>
      <details>
        <summary>
          <ChartNoAxesColumn aria-hidden />
          <span>Resumen de {range} días</span>
          <ChevronDown aria-hidden />
        </summary>
        <div className="stack pb-4">
          <div className="seg" role="group" aria-label="Período del resumen">
            {[7, 30].map((n) => (
              <button key={n} aria-pressed={range === n} onClick={() => setRange(n)}>
                {n} días
              </button>
            ))}
          </div>
          <div className="stack" aria-live="polite">
            {[current, previous].map(({ count, measures, start, end }, i) => {
              if (i === 1 && !count) return null;
              return (
                <div key={i}>
                  <div className="kicker">{i ? "Período anterior" : "Hasta hoy"}</div>
                  <p className="hint">
                    {formatDayMonth(start)} al {formatDayMonth(end)}
                  </p>
                  <p className="font-medium mt-1">
                    {count === 0
                      ? "Todavía no hay registros en estos días."
                      : count === 1
                        ? "1 día con registros"
                        : count + " días con registros"}
                  </p>
                  {measures.map((line) => (
                    <p key={line} className="mt-2">
                      {line}
                    </p>
                  ))}
                </div>
              );
            })}
            {(current.measures.length > 0 || previous.measures.length > 0) && (
              <p className="hint">
                Cada medida incluye solo los días que la anotaste. Un día sin registrar no cuenta
                como cero.
              </p>
            )}
          </div>
        </div>
      </details>
    </div>
  );
}
