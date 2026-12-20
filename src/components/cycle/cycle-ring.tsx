import { useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { type CycleInsight } from "@/lib/cycle";
import { monthRing } from "@/lib/month-ring";
import { DayDialog } from "./day-editor";
import type { AppState } from "@/lib/types";

import { formatDayMonth, formatLongDate, parseISO } from "@/lib/dates";

const title = new Intl.DateTimeFormat("es-AR", { month: "long", year: "numeric" });
const center = 170;
const radius = 122;
const arrow = "grid size-12 place-items-center rounded-full text-primary hover:bg-accent";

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
  state,
}: {
  insight: CycleInsight;
  today: string;
  state: AppState;
}) {
  const starts = state.periods;
  const [grid, setGrid] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [offset, setOffset] = useState(0);
  const [list, setList] = useState(false);
  const [focus, setFocus] = useState(1);
  const [picker, showPicker] = useState(false);
  function changeMonth(next: number) {
    if (next < -1200 || next > 120) return;
    setOffset(next);
    setFocus(1);
  }
  const { first, days } = monthRing(today, offset, starts, insight, state.ends);
  const month = title.format(first);
  const step = (2 * Math.PI) / days.length;
  const arc = radius * step;
  const recorded = days.filter((day) => day.start);
  return (
    <figure aria-label="Calendario del ciclo" className="mx-auto w-full max-w-[22rem]">
      <div className="month-nav flex items-center">
        <button
          type="button"
          aria-expanded={picker}
          onClick={() => showPicker(!picker)}
          aria-live="polite"
          className="mr-auto min-w-0 text-left font-serif text-[1.75rem] leading-tight font-semibold first-letter:uppercase"
        >
          <span className="first-letter:uppercase">{month}</span>
          <ChevronDown aria-hidden size={17} />
        </button>
        <button
          type="button"
          aria-label="Mes anterior"
          className={arrow}
          onClick={() => changeMonth(offset - 1)}
        >
          <ChevronLeft className="size-5" />
        </button>
        <button
          type="button"
          aria-label="Mes siguiente"
          className={arrow}
          onClick={() => changeMonth(offset + 1)}
        >
          <ChevronRight className="size-5" />
        </button>
      </div>
      {picker && (
        <label>
          Ir al mes
          <input
            type="month"
            value={days[0]!.iso.slice(0, 7)}
            onChange={(e) => {
              if (!e.target.value) return;
              const chosen = parseISO(e.target.value + "-01"),
                base = parseISO(today);
              changeMonth(
                (chosen.getFullYear() - base.getFullYear()) * 12 +
                  chosen.getMonth() -
                  base.getMonth(),
              );
              showPicker(false);
            }}
          />
        </label>
      )}
      <div className="seg">
        {["Circular", "Grilla", "Lista"].map((t, i) => (
          <button
            key={t}
            aria-pressed={(list ? 2 : grid ? 1 : 0) === i}
            onClick={() => {
              setList(i === 2);
              setGrid(i === 1);
            }}
          >
            {t}
          </button>
        ))}
      </div>
      {list ? (
        <div>
          {days.map((d) => (
            <button
              key={d.iso}
              className="setting"
              disabled={d.iso > today}
              onClick={() => setSelected(d.iso)}
            >
              {formatDayMonth(d.iso)}
              <span>
                {d.start
                  ? "Inicio"
                  : d.bleeding
                    ? "Período"
                    : state.entries[d.iso]
                      ? "Con registro"
                      : d.iso > today
                        ? ""
                        : "Anotar"}
              </span>
            </button>
          ))}
        </div>
      ) : grid ? (
        <div className="mb-4 grid grid-cols-7 gap-y-1">
          {["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"].map((label) => (
            <span key={label} className="py-2 text-center text-xs text-muted-foreground">
              {label}
            </span>
          ))}
          {days.map((d, i) => (
            <button
              key={d.iso}
              type="button"
              aria-haspopup="dialog"
              aria-label={
                fullDate(d.iso) +
                (d.start ? ", inicio del período" : "") +
                (state.entries[d.iso] ? ", con registro" : "")
              }
              disabled={d.iso > today}
              onClick={() => setSelected(d.iso)}
              style={i === 0 ? { gridColumnStart: ((first.getDay() + 6) % 7) + 1 } : undefined}
              className={`flex min-h-12 flex-col items-center justify-center rounded-xl disabled:opacity-50 ${d.start ? "bg-primary text-primary-foreground" : d.bleeding ? "bg-accent text-accent-foreground" : "hover:bg-muted"} ${d.today ? "ring-2 ring-inset ring-primary" : ""}`}
            >
              {d.number}
              <span
                className={`size-1.5 rounded-full ${state.entries[d.iso] ? "bg-current" : ""}`}
              />
            </button>
          ))}
        </div>
      ) : (
        <div className="relative aspect-square">
          <svg
            key={offset}
            viewBox="0 0 340 340"
            role="group"
            aria-label="Días del mes"
            className="size-full month-wheel"
          >
            {days.map((d, i) => {
              const angle = i * step - Math.PI / 2;
              const x = Math.cos(angle),
                y = Math.sin(angle);
              const available = d.iso <= today;
              const description = d.start
                ? "Inicio registrado"
                : d.iso > today
                  ? "Fecha futura"
                  : "Editar día";
              const label =
                description +
                ", " +
                fullDate(d.iso) +
                (d.bleeding ? ", período registrado" : "") +
                (state.entries[d.iso] ? ", con registro" : "");
              return (
                <g
                  key={d.iso}
                  data-date={d.iso}
                  role={available ? undefined : "img"}
                  aria-label={available ? undefined : label}
                >
                  <g aria-hidden="true" pointerEvents="none">
                    <circle
                      cx={center}
                      cy={center}
                      r={radius}
                      fill="none"
                      stroke={
                        d.bleeding || state.entries[d.iso]?.flow
                          ? "var(--primary)"
                          : state.entries[d.iso]
                            ? "var(--sage)"
                            : "var(--border)"
                      }
                      className="month-segment"
                      style={{ animationDelay: i * 3 + "ms" }}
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
                    {state.entries[d.iso] && (
                      <circle
                        cx={center + 108 * x}
                        cy={center + 108 * y}
                        r="2.5"
                        fill="var(--foreground)"
                      />
                    )}
                  </g>
                  {available && (
                    <path
                      d={hitArea(angle, step)}
                      fill="transparent"
                      role="button"
                      aria-haspopup="dialog"
                      aria-label={label}
                      tabIndex={focus === d.number ? 0 : -1}
                      onFocus={() => setFocus(d.number)}
                      className="cursor-pointer hover:fill-primary/10 focus-visible:fill-primary/15 focus-visible:stroke-primary focus-visible:stroke-2"
                      onClick={() => setSelected(d.iso)}
                      onKeyDown={(event) => {
                        if (
                          [
                            "ArrowLeft",
                            "ArrowRight",
                            "ArrowUp",
                            "ArrowDown",
                            "Home",
                            "End",
                          ].includes(event.key)
                        ) {
                          event.preventDefault();
                          const targets =
                            event.currentTarget.ownerSVGElement?.querySelectorAll<SVGPathElement>(
                              "path[role=button]",
                            );
                          if (targets?.length)
                            targets[
                              Math.min(
                                targets.length - 1,
                                Math.max(
                                  0,
                                  event.key === "Home"
                                    ? 0
                                    : event.key === "End"
                                      ? targets.length - 1
                                      : i +
                                        (event.key === "ArrowLeft" || event.key === "ArrowUp"
                                          ? -1
                                          : 1),
                                ),
                              )
                            ]?.focus();
                        }
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setSelected(d.iso);
                        }
                      }}
                    />
                  )}
                </g>
              );
            })}
          </svg>
          <div className="pointer-events-none absolute inset-[21%] flex flex-col items-center justify-center text-center">
            {offset === 0 && insight.status === "ok" ? (
              <>
                <span className="text-sm font-medium text-primary">
                  Hoy, {formatDayMonth(today)}
                </span>
                <span className="order-last mt-1 text-sm text-muted-foreground">Día del ciclo</span>
                <strong className="mt-1 text-5xl font-medium leading-none tabular-nums">
                  {insight.day}
                </strong>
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
      )}
      <figcaption className="mt-1 flex flex-wrap justify-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
        <span
          className={
            recorded.length && days.some((d) => d.iso <= today)
              ? "sr-only"
              : "w-full text-center text-sm font-medium text-primary"
          }
        >
          {days.some((d) => d.iso <= today)
            ? "Tocá una fecha para registrar o editar."
            : "No se pueden registrar fechas futuras."}
        </span>
        {recorded.length > 0 && (
          <span className="w-full text-center">
            ● {recorded.length === 1 ? "Inicio registrado" : "Inicios registrados"} ·{" "}
            {recorded.map((d) => formatDayMonth(d.iso)).join(", ")}
          </span>
        )}
        {grid && offset !== 0 && (
          <button
            className="min-h-11 w-full text-primary underline"
            type="button"
            onClick={() => changeMonth(0)}
          >
            Volver a hoy
          </button>
        )}
        {grid && <span>Fondo intenso · Inicio. Fondo suave · Días registrados.</span>}
        {days.some((d) => state.entries[d.iso]) && (
          <span className="w-full text-center">• Día con datos del diario</span>
        )}
        <span className="w-full text-center">
          <span className="blood-key" aria-hidden /> Sangrado registrado
        </span>
        {list && offset !== 0 && <button onClick={() => changeMonth(0)}>Volver a hoy</button>}
      </figcaption>
      {selected && <DayDialog state={state} date={selected} close={() => setSelected(null)} />}
    </figure>
  );
}
