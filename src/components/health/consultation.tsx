import { SheetHandle } from "../sheet-handle";
import { useEffect, useRef, useState } from "react";
import type { AppState } from "@/lib/types";
import { addDays, formatDayMonth, isISODate } from "@/lib/dates";
import { controlLabel, belongsTo, pelvicSymptoms, type Topic } from "@/lib/follow-up";
import { Chip } from "../primitives";
import { exportHealthFile, summaryPdf } from "@/lib/personal-health";

const fields = [
  "Sangrado",
  "Síntomas",
  "Dolor e impacto",
  "Ánimo y energía",
  "Sueño y estrés",
  "Controles",
  "Preguntas",
  "Medidas de alivio",
  "Resultados y próximos pasos",
] as const;
export function Consultation({
  state,
  today,
  topic,
}: {
  state: AppState;
  today: string;
  topic?: Topic;
}) {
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
  const categories =
    topic === "vph" ? [5, 6, 8] : topic ? [0, 1, 2, 5, 6, 7, 8] : [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const reveal = () => {
    const records = topic ? state.controls.filter((c) => belongsTo(c, topic)) : state.controls;
    const has = (i: number) => chosen.includes(fields[i]!);
    const dates = [
      ...new Set([
        ...state.periods,
        ...Object.values(state.ends ?? {}),
        ...Object.keys(state.entries),
        ...records.map((c) => c.date),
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
        if (has(1)) values.push(...e.symptoms.filter((s) => !topic || pelvicSymptoms.includes(s)));
        if (has(7) && e.relief) values.push("Medidas de alivio · " + e.relief);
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
      for (const c of records.filter((c) => c.date === k)) {
        if (c.type === "Pregunta") {
          if (has(6) && c.note) values.push(c.note);
        } else {
          if (has(5))
            values.push(
              controlLabel(c) +
                " · " +
                (c.status ?? (c.date < today ? "Sin estado registrado" : "Agendado")),
            );
          if (has(8) && c.result) values.push(controlLabel(c) + " · Resultado · " + c.result);
          if (has(8) && c.nextStep)
            values.push(controlLabel(c) + " · Próximo paso · " + c.nextStep);
        }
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
        {fields
          .filter((_, i) => categories.includes(i))
          .map((f) => (
            <Chip
              key={f}
              pressed={chosen.includes(f)}
              onClick={() =>
                set(chosen.includes(f) ? chosen.filter((x) => x !== f) : [...chosen, f])
              }
            >
              {f}
            </Chip>
          ))}
      </div>
      <p className="hint">
        Elegí qué mostrar en pantalla. Se excluyen tus notas privadas y el apartado Salud íntima.
        Las categorías de texto incluyen lo que escribiste.
        {topic && " Solo se incluyen los controles de este seguimiento."}
        {topic !== "vph" &&
          " Síntomas puede incluir dolor en las relaciones. El dolor y el impacto provienen del registro diario, sin determinar su causa."}
      </p>
      <button className="cta" disabled={!valid || !chosen.length} onClick={reveal}>
        Mostrar resumen
      </button>
      <dialog ref={ref} className="sheet" aria-label="Mi resumen" onClose={() => show([])}>
        <SheetHandle />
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
          <button className="cta" disabled={!summary.length} onClick={() => {
            if (window.confirm("El PDF no está cifrado. Guardalo en un lugar privado. ¿Continuar?"))
              exportHealthFile(summaryPdf([from + " a " + until, ...summary, "Información registrada por la usuaria. Los días sin datos no indican ausencia de síntomas."]));
          }}>Guardar PDF</button>
          <button className="cta sticky bottom-2" onClick={() => ref.current?.close()}>
            Cerrar resumen
          </button>
        </div>
      </dialog>
    </section>
  );
}
