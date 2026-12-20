import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useAppState } from "@/lib/storage";
import { addDays, formatLongDate, isISODate, todayISO } from "@/lib/dates";
import { DayDialog } from "../cycle/day-editor";
import { PsychologistDirectory } from "../health/psychologists";
import { useToday } from "@/lib/use-today";
import { Reflection } from "./reflection";
import { Wellbeing } from "./wellbeing";
import { Botanical } from "../botanical";
import { Eyebrow } from "../primitives";

export function DiaryView() {
  const state = useAppState();
  const [selected, setSelected] = useState<string | null>(null);
  const [open, setOpen] = useState("");
  const today = useToday();
  if (!state?.profile) return null;

  const date = selected && selected < today ? selected : today;
  const previous = addDays(date, -1);
  const arrow =
    "grid size-11 shrink-0 place-items-center rounded-full border border-border text-primary disabled:opacity-35";
  return (
    <div className="grid grid-cols-1 gap-14 md:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
      <div className="flex min-w-0 flex-col gap-9 md:gap-12">
        <header className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-2">
              <Eyebrow>Diario</Eyebrow>
              <h1
                aria-live="polite"
                className="font-serif text-4xl font-medium leading-[1.05] first-letter:uppercase md:text-5xl"
              >
                {formatLongDate(date)}
              </h1>
            </div>
            <Botanical name="hibisco" className="w-[32%] max-w-36 shrink-0 md:hidden" />
          </div>
          <div role="group" aria-label="Elegir día" className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              aria-label="Día anterior"
              className={arrow}
              disabled={!isISODate(previous)}
              onClick={() => setSelected(previous)}
            >
              <ChevronLeft aria-hidden className="size-5" />
            </button>
            <input
              type="date"
              aria-label="Fecha del diario"
              max={today}
              value={date}
              onChange={(event) => {
                const day = event.target.value;
                if (isISODate(day) && day <= today) setSelected(day);
              }}
              className="min-h-11 w-0 min-w-0 flex-1 rounded-md border border-border bg-surface px-1 text-base text-foreground"
            />
            <button
              type="button"
              aria-label="Día siguiente"
              className={arrow}
              disabled={date === today}
              onClick={() => setSelected(addDays(date, 1))}
            >
              <ChevronRight aria-hidden className="size-5" />
            </button>
            <button
              type="button"
              className="min-h-11 min-w-11 text-sm font-medium text-primary disabled:text-muted-foreground"
              disabled={date === today}
              onClick={() => setSelected(null)}
            >
              Hoy
            </button>
          </div>
        </header>
        <div className="stack">
          <button className="cta" onClick={() => setOpen(selected ? date : todayISO())}>
            {state.entries[date] || state.periods.includes(date)
              ? "Editar registro"
              : "Registrar mi día"}
          </button>
          {state.entries[date] && (
            <p className="hint">
              {[
                state.entries[date]?.flow,
                state.entries[date]?.emotion,
                ...(state.entries[date]?.symptoms ?? []),
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}
        </div>
        {open && <DayDialog date={open} state={state} close={() => setOpen("")} />}
        {state.profile.emotional === "si" ? (
          <Wellbeing state={state} today={date} live={!selected} />
        ) : (
          <details className="fold">
            <summary>Registrar ánimo y energía</summary>
            <Wellbeing state={state} today={date} live={!selected} />
          </details>
        )}
        <Reflection state={state} today={today} edit={setOpen} />
        <PsychologistDirectory />
      </div>
      <div className="hidden md:block">
        <Botanical name="hibisco" className="sticky top-24" />
      </div>
    </div>
  );
}
