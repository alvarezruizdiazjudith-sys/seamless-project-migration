import { periodDayKind, type CycleInsight } from "@/lib/cycle";
import { addDays, formatLongDate, formatWeekdayShort, parseISO } from "@/lib/dates";
import type { AppState } from "@/lib/types";
import { cn } from "@/lib/cn";

const KIND_LABEL = {
  start: "inicio de menstruación registrado",
  period: "sangrado estimado",
  estimated: "posible inicio estimado",
} as const;

export function WeekStrip({
  state,
  insight,
  today,
}: {
  state: AppState;
  insight: CycleInsight;
  today: string;
}) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 3));
  return (
    <div className="flex flex-col gap-3">
      <ol className="grid grid-cols-7 gap-1" aria-label="Semana actual">
        {days.map((d) => {
          const kind = periodDayKind(state, insight, d);
          const logged = Boolean(
            state.entries[d]?.symptoms.length || state.entries[d]?.mood || state.entries[d]?.energy,
          );
          const isToday = d === today;
          const desc = [
            formatLongDate(d),
            isToday && "hoy",
            kind && KIND_LABEL[kind],
            logged && "con registro",
          ]
            .filter(Boolean)
            .join(", ");
          return (
            <li key={d} aria-label={desc} className="flex flex-col items-center gap-2">
              <span aria-hidden className="text-xs capitalize text-muted-foreground">
                {formatWeekdayShort(d)}
              </span>
              <span
                aria-hidden
                className={cn(
                  "flex aspect-square w-full max-w-10 items-center justify-center rounded-full text-sm tabular-nums",
                  kind === "start" && "bg-primary text-primary-foreground",
                  kind === "period" && "bg-accent text-accent-foreground",
                  kind === "estimated" && "border border-dashed border-primary text-foreground",
                  !kind && isToday && "border border-foreground",
                  isToday && kind && "ring-2 ring-foreground ring-offset-2 ring-offset-background",
                )}
              >
                {parseISO(d).getDate()}
              </span>
              <span
                aria-hidden
                className={cn("size-1 rounded-full", logged ? "bg-sage" : "bg-transparent")}
              />
            </li>
          );
        })}
      </ol>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 rounded-full bg-primary" /> Inicio registrado
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 rounded-full bg-accent" /> Sangrado estimado
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 rounded-full border border-dashed border-primary" />{" "}
          Próximo inicio estimado
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="size-1.5 rounded-full bg-sage" /> Con registro
        </li>
      </ul>
    </div>
  );
}
