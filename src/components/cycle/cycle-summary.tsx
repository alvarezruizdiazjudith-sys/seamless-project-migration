import type { CycleInsight } from "@/lib/cycle";
import { formatDayMonth } from "@/lib/dates";
export function CycleSummary({ insight }: { insight: CycleInsight }) {
  return (
    <div className="stack">
      <div className="kicker">Tu calendario</div>
      <h2>
        {insight.status === "ok"
          ? "Último inicio · " +
            formatDayMonth(insight.lastStart) +
            " de " +
            insight.lastStart.slice(0, 4)
          : insight.status === "no-data"
            ? "Empezá por una fecha"
            : "Seguimiento en pausa"}
      </h2>
      <p className="hint">
        {insight.status === "not-tracking"
          ? "Podés registrar cómo estás y mantener tu historial. Para reanudar, cambiá tu preferencia en Perfil."
          : "Solo mostramos tus registros. Un día vacío no indica ausencia de síntomas. El calendario no identifica ovulación ni días fértiles y no sirve como método anticonceptivo."}
      </p>
    </div>
  );
}
