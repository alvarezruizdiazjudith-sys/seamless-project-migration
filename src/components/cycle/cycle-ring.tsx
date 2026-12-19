import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PHASES, type CycleInsight } from "@/lib/cycle";
import { monthRing } from "@/lib/month-ring";
import { addPeriodStart } from "@/lib/actions";
import { buttonStyles, Eyebrow } from "../primitives";
import { formatDayMonth, formatLongDate, todayISO } from "@/lib/dates";

const title = new Intl.DateTimeFormat("es-AR", { month: "long", year: "numeric" });
const center = 170;
const radius = 122;
const arrow = "grid size-11 place-items-center rounded-full text-primary hover:bg-accent";

// Each hit area spans the date and its colored segment without overlapping adjacent days.
function hitArea(angle: number, step: number) {
  const point = (r: number, a: number) => `${center + r * Math.cos(a)} ${center + r * Math.sin(a)}`;
  const left = angle - step / 2,
    right = angle + step / 2;
  return `M ${point(108, left)} L ${point(169, left)} A 169 169 0 0 1 ${point(169, right)} L ${point(108, right)} A 108 108 0 0 0 ${point(108, left)} Z`;
}

function fullDate(date: string) {
  return formatLongDate(date) + " de " + date.slice(0, 4);
}

export function CycleRing({
  insight,
  today,
  starts,
}: {
  insight: CycleInsight;
  today: string;
  starts: string[];
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const modal = dialog.current;
    if (!selected || !modal) return;
    modal.showModal();
    function back(event: Event) {
      if (!event.defaultPrevented && modal?.open) {
        event.preventDefault();
        modal.close();
      }
    }
    window.addEventListener("athene-back", back);
    return () => window.removeEventListener("athene-back", back);
  }, [selected]);
  const [offset, setOffset] = useState(0);
  const [direction, setDirection] = useState(0);
  function changeMonth(next: number) {
    setDirection(Math.sign(next - offset));
    setOffset(next);
  }
  const { first, days } = monthRing(today, offset, starts, insight);
  const month = title.format(first);
  const step = (2 * Math.PI) / days.length;
  const arc = radius * step;
  const recorded = days.filter((day) => day.start);
  const phases = Object.entries(PHASES).filter(([phase]) =>
    days.some((day) => day.phase === phase),
  );
  return (
    <figure aria-label="Calendario del ciclo" className="mx-auto w-full max-w-[22rem]">
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label="Mes anterior"
          className={arrow}
          onClick={() => changeMonth(offset - 1)}
        >
          <ChevronLeft className="size-5" />
        </button>
        <p aria-live="polite" className="font-serif text-2xl font-medium first-letter:uppercase">
          {month}
        </p>
        <button
          type="button"
          aria-label="Mes siguiente"
          className={arrow}
          onClick={() => changeMonth(offset + 1)}
        >
          <ChevronRight className="size-5" />
        </button>
      </div>
      <div className="relative aspect-square">
        <svg
          key={offset}
          viewBox="0 0 340 340"
          role="group"
          aria-label="Días del mes"
          className="size-full month-wheel"
          style={{ "--turn": direction * 9 + "deg" } as React.CSSProperties}
        >
          {days.map((d, i) => {
            const angle = i * step - Math.PI / 2;
            const x = Math.cos(angle),
              y = Math.sin(angle);
            const available = d.iso <= today && !d.start;
            const description = d.start
              ? "Inicio registrado"
              : d.iso > today
                ? "Fecha futura"
                : "Registrar inicio del período";
            return (
              <g key={d.iso} data-date={d.iso}>
                <g aria-hidden="true" pointerEvents="none">
                  <circle
                    cx={center}
                    cy={center}
                    r={radius}
                    fill="none"
                    stroke={d.phase ? "var(--phase-" + d.phase + ")" : "var(--border)"}
                    className="month-segment"
                    style={{ animationDelay: i * 11 + "ms" }}
                    strokeWidth="13"
                    strokeDasharray={`${arc - 2.5} ${2 * Math.PI * radius}`}
                    transform={`rotate(${((angle - step / 2 + 1.25 / radius) * 180) / Math.PI} 170 170)`}
                  />
                  {d.start && (
                    <circle
                      cx={center + radius * x}
                      cy={center + radius * y}
                      r={5}
                      fill="var(--foreground)"
                      stroke="var(--background)"
                      strokeWidth={2}
                    />
                  )}
                  {d.today && (
                    <circle
                      cx={center + 151 * x}
                      cy={center + 151 * y}
                      className="today-mark"
                      r={14}
                      fill="var(--primary)"
                    />
                  )}
                  <text
                    x={center + 151 * x}
                    y={center + 151 * y}
                    textAnchor="middle"
                    dy=".35em"
                    fontSize="14.5"
                    fontWeight={d.today ? 600 : 500}
                    fill={d.today ? "var(--primary-foreground)" : "var(--foreground)"}
                  >
                    {d.number}
                  </text>
                </g>
                <path
                  d={hitArea(angle, step)}
                  fill="transparent"
                  role="button"
                  aria-haspopup="dialog"
                  aria-disabled={!available}
                  aria-label={
                    description +
                    ", " +
                    fullDate(d.iso) +
                    (d.phase ? ", fase estimada " + PHASES[d.phase].label : "")
                  }
                  tabIndex={available ? 0 : -1}
                  className={
                    available
                      ? "cursor-pointer outline-none hover:fill-primary/10 focus-visible:fill-primary/15 focus-visible:stroke-primary"
                      : "cursor-default"
                  }
                  onClick={() => {
                    if (available) setSelected(d.iso);
                  }}
                  onKeyDown={(event) => {
                    if (available && (event.key === "Enter" || event.key === " ")) {
                      event.preventDefault();
                      setSelected(d.iso);
                    }
                  }}
                />
              </g>
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-[21%] flex flex-col items-center justify-center text-center">
          {offset === 0 && insight.status === "ok" ? (
            <>
              <span className="text-sm font-medium text-primary">Hoy, {formatDayMonth(today)}</span>
              <span className="mt-2 text-xs uppercase tracking-widest text-muted-foreground">
                Día del ciclo
              </span>
              <strong className="text-5xl font-normal leading-none tabular-nums">
                {insight.day}
              </strong>
              <span className="mt-1 text-sm text-muted-foreground">
                {insight.overdue ? "Estimación superada" : `de ~${insight.length} días`}
              </span>
            </>
          ) : (
            <>
              <span className="font-serif text-3xl">{days.length} días</span>
              {offset !== 0 && (
                <button
                  className="pointer-events-auto min-h-11 text-sm font-medium text-primary underline underline-offset-4"
                  onClick={() => changeMonth(0)}
                >
                  Volver a hoy
                </button>
              )}
            </>
          )}
        </div>
      </div>
      <figcaption className="mt-1 flex flex-wrap justify-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
        <span className="w-full text-center text-sm font-medium text-primary">
          {days.some((d) => d.iso <= today && !d.start)
            ? "Tocá un día para registrar el inicio del período."
            : "No se pueden registrar fechas futuras."}
        </span>
        {recorded.length > 0 && (
          <span className="w-full text-center">
            ● {recorded.length === 1 ? "Inicio registrado" : "Inicios registrados"} ·{" "}
            {recorded.map((d) => formatDayMonth(d.iso)).join(", ")}
          </span>
        )}
        {phases.length > 0 && (
          <>
            <span className="sr-only">Fases estimadas</span>
            {phases.map(([id, p]) => (
              <span key={id} className="inline-flex items-center gap-1">
                <span
                  aria-hidden
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: "var(--phase-" + id + ")" }}
                />
                {p.label}
              </span>
            ))}
            <span className="w-full text-center">
              Fases estimadas · Sin color cuando faltan datos
            </span>
          </>
        )}
        {phases.length === 0 && <span>Sin estimaciones para este mes</span>}
      </figcaption>
      {selected && (
        <dialog
          ref={dialog}
          onClose={() => setSelected(null)}
          aria-label="Registrar inicio del período"
          className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl bg-surface p-6 text-foreground backdrop:bg-black/45"
        >
          <Eyebrow>Inicio del período</Eyebrow>
          <h2 className="mt-3 font-serif text-3xl font-medium leading-tight text-balance">
            ¿Empezó tu período el {fullDate(selected)}?
          </h2>
          <div className="mt-6 flex flex-col gap-2">
            <button
              type="button"
              className={buttonStyles.primary}
              onClick={() => {
                if (selected <= todayISO() && !starts.includes(selected)) addPeriodStart(selected);
                dialog.current?.close();
              }}
            >
              Registrar inicio
            </button>
            <button
              type="button"
              className={buttonStyles.ghost}
              onClick={() => dialog.current?.close()}
            >
              Cancelar
            </button>
          </div>
        </dialog>
      )}
    </figure>
  );
}
