import { useState, useEffect } from "react";
import { addDays, formatLongDate } from "@/lib/dates";
import type { AppState } from "@/lib/types";
function Pause() {
  const [tick, set] = useState(0);
  useEffect(() => {
    if (!tick) return;
    const id = setTimeout(() => set(tick >= 40 ? 0 : tick + 1), 1000);
    return () => clearTimeout(id);
  }, [tick]);
  return (
    <section>
      <div className="kicker">Una pausa de 40 segundos</div>
      <h2>
        {tick
          ? (tick - 1) % 8 < 4
            ? "Inspirá suavemente"
            : "Soltá el aire"
          : "Un momento para vos"}
      </h2>
      <p className="hint">
        Respirá a tu ritmo. Si sentís incomodidad, frená y volvé a respirar normalmente.
      </p>
      <button className="secondary my-3" onClick={() => set(tick ? 0 : 1)}>
        {tick ? "Terminar · " + (41 - tick) + " s" : "Empezar pausa"}
      </button>
      <p className="hint">
        ATHENE no monitorea tus respuestas. Si estás en peligro o necesitás ayuda urgente, buscá una
        guardia o contactá a emergencias locales.
      </p>
    </section>
  );
}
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
  const [limit, setLimit] = useState(12);
  const dates = [...new Set([...Object.keys(state.entries), ...state.periods])].sort().reverse();
  const windows = [0, 1].map((n) =>
    dates.filter(
      (k) => k >= addDays(today, 1 - (n + 1) * range) && k <= addDays(today, -n * range),
    ),
  );
  const filtered = dates.filter((k) => {
    const e = state.entries[k];
    return (
      !filter ||
      [e?.note, e?.emotion, e?.flow, ...(e?.symptoms ?? []), ...(e?.moments ?? [])]
        .join(" ")
        .toLocaleLowerCase()
        .includes(filter.toLocaleLowerCase())
    );
  });
  return (
    <>
      <section className="stack">
        <h2>Tu ritmo</h2>
        <select
          aria-label="Comparar registros"
          value={range}
          onChange={(e) => setRange(Number(e.target.value))}
        >
          <option value="7">Últimos 7 días</option>
          <option value="30">Últimos 30 días</option>
        </select>
        {windows.map((keys, i) => {
          const entries = keys.map((k) => state.entries[k]);
          const mood = entries.filter((d) => d?.mood);
          const pain = entries.filter((d) => d?.pain);
          return (
            <div key={i}>
              <div className="kicker">
                {i ? "Período anterior" : "Hasta hoy"} · {keys.length} de {range} días
              </div>
              <p>
                {mood.length
                  ? "Ánimo medio " +
                    (mood.reduce((a, d) => a + (d?.mood ?? 0), 0) / mood.length).toFixed(1) +
                    " de 5 (" +
                    mood.length +
                    " registros)"
                  : "Sin datos de ánimo"}
              </p>
              <p>
                {pain.length
                  ? "Dolor en " +
                    pain.filter((e) => Number(e?.pain) > 0).length +
                    " de " +
                    pain.length +
                    " días evaluados"
                  : "Sin datos de dolor"}
              </p>
            </div>
          );
        })}
        <p className="hint">
          Los días sin datos quedan afuera. Estos números describen tus registros y no explican sus
          causas.
        </p>
      </section>
      <details className="fold">
        <summary>Historial y notas ({dates.length})</summary>
        <input
          type="search"
          placeholder="Buscar una emoción o síntoma"
          aria-label="Buscar en el diario"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        {filtered.slice(0, limit).map((k) => (
          <button key={k} className="setting" onClick={() => edit(k)}>
            {formatLongDate(k)} de {k.slice(0, 4)} <span>Editar</span>
          </button>
        ))}
        {!filtered.length && <p>Sin registros para mostrar.</p>}
        {filtered.length > limit && <button onClick={() => setLimit(limit + 12)}>Ver más</button>}
      </details>
      <Pause />
    </>
  );
}
