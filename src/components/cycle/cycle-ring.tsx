import { PHASES, phaseSegments, type CycleInsight, type Phase } from "@/lib/cycle";

const SIZE = 240;
const C = SIZE / 2;
const R = 100;
const CIRC = 2 * Math.PI * R;

const PHASE_COLOR: Record<Phase, string> = {
  menstrual: "var(--phase-menstrual)",
  folicular: "var(--phase-folicular)",
  ovulatoria: "var(--phase-ovulatoria)",
  lutea: "var(--phase-lutea)",
};

export function CycleRing({ insight }: { insight: CycleInsight }) {
  const ok = insight.status === "ok" ? insight : null;
  const length = insight.status === "not-tracking" ? 28 : insight.length;
  const segments = ok?.segments ?? phaseSegments(length, 5);
  const low = ok?.confidence === "baja";

  const markerDay = ok ? Math.min(ok.day, length) : null;
  const angle = markerDay ? ((markerDay - 0.5) / length) * 2 * Math.PI - Math.PI / 2 : 0;

  const label = ok
    ? ok.overdue
      ? `Día ${ok.day} del ciclo, más allá de la duración estimada de ${length} días`
      : `Día ${ok.day} de un ciclo estimado de ${length} días, fase ${ok.phase ? PHASES[ok.phase].label : ""}`
    : "Sin datos del ciclo todavía";

  return (
    <figure className="relative mx-auto aspect-square w-full max-w-72">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={label} className="size-full">
        <circle cx={C} cy={C} r={R} fill="none" stroke="var(--muted)" strokeWidth={14} />
        {ok &&
          segments.map((s) => {
            const start = (s.from - 1) / length;
            const frac = (s.to - s.from + 1) / length;
            return (
              <circle
                key={s.phase}
                cx={C}
                cy={C}
                r={R}
                fill="none"
                stroke={PHASE_COLOR[s.phase]}
                strokeWidth={14}
                strokeDasharray={`${Math.max(frac * CIRC - 3, 0)} ${CIRC}`}
                strokeDashoffset={-start * CIRC}
                transform={`rotate(-90 ${C} ${C})`}
                opacity={low ? 0.7 : 1}
              />
            );
          })}
        {low && (
          <circle
            cx={C}
            cy={C}
            r={R + 14}
            fill="none"
            stroke="var(--muted-foreground)"
            strokeWidth={1}
            strokeDasharray="1 5"
            strokeLinecap="round"
            opacity={0.7}
          />
        )}
        {ok && (
          <circle
            cx={C + R * Math.cos(angle)}
            cy={C + R * Math.sin(angle)}
            r={10}
            fill="var(--foreground)"
            stroke="var(--background)"
            strokeWidth={4}
          />
        )}
      </svg>
      <figcaption aria-hidden className="absolute inset-0 flex flex-col items-center justify-center gap-0.5">
        {ok ? (
          <>
            <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Día</span>
            <span className="font-serif text-7xl font-medium leading-none tabular-nums">{ok.day}</span>
            <span className="text-sm text-muted-foreground">de ~{length}</span>
          </>
        ) : (
          <span className="font-serif text-2xl text-muted-foreground">Sin datos</span>
        )}
      </figcaption>
    </figure>
  );
}
