import { useEffect, useRef, useState } from "react";
import type { AppState } from "@/lib/types";
import { addDays, formatDayMonth, isISODate } from "@/lib/dates";
import { Chip } from "../primitives";

const fields = [
  "Sangrado",
  "Síntomas",
  "Dolor e impacto",
  "Ánimo y energía",
  "Sueño y estrés",
  "Controles",
  "Preguntas",
] as const;
export function Consultation({ state, today }: { state: AppState; today: string }) {
  const [from, start] = useState(addDays(today, -29));
  const [until, end] = useState(today);
  const [chosen, set] = useState<string[]>([]);
  const [summary, show] = useState<string[]>([]);
  const ref = useRef<HTMLDialogElement>(null);
  const valid = isISODate(from) && isISODate(until) && from <= until && until <= today;
  useEffect(() => {
    const dialog = ref.current!;
    function dismiss() {
      if (document.hidden) dialog.close();
    }
    function back(e: Event) {
      if (dialog.open) {
        e.preventDefault();
        dialog.close();
      }
    }
    window.addEventListener("athene-back", back);
    document.addEventListener("visibilitychange", dismiss);
    return () => {
      window.removeEventListener("athene-back", back);
      document.removeEventListener("visibilitychange", dismiss);
    };
  }, []);
  const reveal = () => {
    const has = (i: number) => chosen.includes(fields[i]!);
    const dates = [
      ...new Set([
        ...state.periods,
        ...Object.values(state.ends ?? {}),
        ...Object.keys(state.entries),
        ...state.controls.map((c) => c.date),
      ]),
    ].sort();
    const lines: string[] = [];
    for (const k of dates) {
      if (k < from || k > until) continue;
      const e = state.entries[k],
        values: string[] = [];
      if (has(0)) {
        if (state.periods.includes(k)) values.push("Inicio del período");
        if (Object.values(state.ends ?? {}).includes(k)) values.push("Fin del período");
        if (e?.flow) values.push("Sangrado " + e.flow.toLowerCase());
      }
      if (e) {
        if (has(1)) values.push(...e.symptoms);
        if (has(2)) {
          if (e.pain) values.push("Dolor " + e.pain + "/10");
          if (e.impact) values.push(e.impact);
        }
        if (has(3)) {
          if (e.mood) values.push("Ánimo " + e.mood + "/5");
          if (e.energy) values.push("Energía " + e.energy + "/5");
        }
        if (has(4)) {
          if (e.sleep) values.push("Sueño " + e.sleep);
          if (e.stress) values.push("Estrés " + e.stress);
        }
      }
      for (const c of state.controls.filter((c) => c.date === k)) {
        if (c.type === "Pregunta") {
          if (has(6) && c.note) values.push(c.note);
        } else if (has(5)) values.push(c.type + " · " + (c.status ?? "Agendado"));
      }
      if (values.length)
        lines.push(formatDayMonth(k) + " de " + k.slice(0, 4) + "\n" + values.join(" · "));
    }
    show(lines);
    ref.current?.showModal();
  };
  return (
    <section className="stack">
      <div className="flex gap-2">
        <label className="min-w-0 flex-1">
          Desde
          <input type="date" max={until} value={from} onChange={(e) => start(e.target.value)} />
        </label>
        <label className="min-w-0 flex-1">
          Hasta
          <input
            type="date"
            min={from}
            max={today}
            value={until}
            onChange={(e) => end(e.target.value)}
          />
        </label>
      </div>
      {!valid && <p role="alert">Elegí un intervalo válido hasta hoy.</p>}
      <div className="flex flex-wrap gap-2">
        {fields.map((f) => (
          <Chip
            key={f}
            pressed={chosen.includes(f)}
            onClick={() => set(chosen.includes(f) ? chosen.filter((x) => x !== f) : [...chosen, f])}
          >
            {f}
          </Chip>
        ))}
      </div>
      <p className="hint">
        Solo se mostrarán las categorías elegidas. Se excluyen notas privadas y salud íntima.
        Preguntas incluye el texto que escribiste para tu consulta.
      </p>
      <button className="cta" disabled={!valid || !chosen.length} onClick={reveal}>
        Mostrar resumen
      </button>
      <dialog ref={ref} className="sheet" aria-label="Mi resumen" onClose={() => show([])}>
        <div className="stack p-5">
          <div className="kicker">ATHENE · Para mi consulta</div>
          <h2>Mi resumen</h2>
          <p>
            {from} → {until}
          </p>
          {!summary.length && <p>No hay registros en esta selección.</p>}
          {summary.map((line) => (
            <p className="whitespace-pre-line border-t border-border pt-3" key={line}>
              {line}
            </p>
          ))}
          <p className="hint">
            Información registrada por la usuaria. Los días sin datos no indican ausencia de
            síntomas.
          </p>
          <button className="cta sticky bottom-2" onClick={() => ref.current?.close()}>
            Cerrar resumen
          </button>
        </div>
      </dialog>
    </section>
  );
}
