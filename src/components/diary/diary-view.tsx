import { useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, NotebookPen, Activity } from "lucide-react";
import { useLocation } from "@tanstack/react-router";
import { useAppState } from "@/lib/storage";
import { addDays, formatDayMonth, isISODate, todayISO } from "@/lib/dates";
import { DayDialog } from "../cycle/day-editor";
import { PsychologistDirectory } from "../health/psychologists";
import { useToday } from "@/lib/use-today";
import { Reflection } from "./reflection";
import { Wellbeing } from "./wellbeing";
import { Botanical } from "../botanical";

function DayNavigation({
  date,
  today,
  choose,
}: {
  date: string;
  today: string;
  choose: (date: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const previous = addDays(date, -1);
  return (
    <header className="diary-nav">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <button
            type="button"
            className="date-toggle"
            aria-label="Elegir fecha"
            aria-expanded={expanded}
            aria-controls="date-options"
            onClick={() => setExpanded(!expanded)}
          >
            <span aria-live="polite">
              {date === today ? "Hoy, " : ""}
              {formatDayMonth(date)}
              {date.slice(0, 4) !== today.slice(0, 4) && " de " + date.slice(0, 4)}
            </span>
            <ChevronDown aria-hidden />
          </button>
          <h1
            aria-live="polite"
            className="mt-2 font-serif text-4xl font-medium leading-[1.05] first-letter:uppercase md:text-5xl"
          >
            {date === today ? "¿Cómo te sentís?" : "¿Cómo te sentiste?"}
          </h1>
        </div>
        <Botanical name="hibisco" className="w-[39%] max-w-36 shrink-0" />
      </div>
      <div hidden={!expanded} id="date-options" role="group" aria-label="Elegir día">
        <button
          type="button"
          aria-label="Día anterior"
          disabled={!isISODate(previous)}
          onClick={() => choose(previous)}
        >
          <ChevronLeft aria-hidden />
        </button>
        <input
          type="date"
          aria-label="Fecha del diario"
          max={today}
          value={date}
          className="diary-date"
          onChange={(e) => {
            const day = e.target.value;
            if (isISODate(day) && day <= today) choose(day);
          }}
        />
        <button
          type="button"
          aria-label="Día siguiente"
          disabled={date === today}
          onClick={() => choose(addDays(date, 1))}
        >
          <ChevronRight aria-hidden />
        </button>
        <button type="button" disabled={date === today} onClick={() => choose(today)}>
          Hoy
        </button>
      </div>
    </header>
  );
}
export function DiaryView() {
  const state = useAppState();
  const hash = useLocation({select:l=>l.hash});
  const initial = hash.startsWith("dia/") ? hash.slice(4) : "";
  const [selected, setSelected] = useState<string | null>(()=>isISODate(initial)?initial:null);
  const [open, setOpen] = useState<{ date: string; part: "notes" | "body" | "all" }>();
  const today = useToday();
  if (!state?.profile) return null;
  const date = selected && selected < today ? selected : today;
  const e = state.entries[date];
  const body = [
    state.periods.includes(date) && "Inicio del período",
    e?.flow &&
      (e.flow.toLowerCase() === "manchado" ? "Manchado" : "Sangrado " + e.flow.toLowerCase()),
    e?.pain && "Dolor " + e.pain + "/10",
    e?.symptoms.length
      ? e.symptoms[0] === "Sin síntomas"
        ? "Sin síntomas"
        : e.symptoms.length === 1
          ? "1 síntoma"
          : e.symptoms.length + " síntomas"
      : null,
    e?.sleep && "Sueño " + e.sleep.toLowerCase(),
    e?.stress && "Estrés " + e.stress.toLowerCase(),
    e?.impact,
  ].filter(Boolean);
  const writing = !!(e?.note || e?.emotion || e?.moments?.length);
  const current = () => (date === today ? todayISO() : date);
  const wellbeing = <Wellbeing key={date} state={state} today={date} live={date === today} />;
  return (
    <div className="diary-page">
      <DayNavigation
        date={date}
        today={today}
        choose={(d) => setSelected(d === today ? null : d)}
      />
      {state.profile.emotional && state.profile.emotional !== "si" ? (
        <details className="fold">
          <summary>Ánimo y energía</summary>
          {wellbeing}
        </details>
      ) : (
        wellbeing
      )}
      <div className="inset-list">
        <button
          className="row-link"
          aria-haspopup="dialog"
          onClick={() => setOpen({ date: current(), part: "body" })}
        >
          <Activity aria-hidden />
          <span className="min-w-0 flex-1">
            <strong>Síntomas y ciclo</strong>
            <span className="hint block">
              {body.length
                ? body.slice(0, 2).join(" · ") + (body.length > 2 ? " y más" : "")
                : e?.intimacy || e?.discharge || e?.relief
                  ? "Registro guardado · Editar"
                  : null}
            </span>
          </span>
          <ChevronRight aria-hidden />
        </button>
        <button
          className="row-link"
          aria-haspopup="dialog"
          onClick={() => setOpen({ date: current(), part: "notes" })}
        >
          <NotebookPen aria-hidden />
          <span className="min-w-0 flex-1">
            <strong>{writing ? "Mi nota privada" : "Escribir una nota"}</strong>
            <span className="hint block">
              {writing ? "Guardada · Tocá para leer o editar" : null}
            </span>
          </span>
          <ChevronRight aria-hidden />
        </button>
      </div>
      {open && (
        <DayDialog
          date={open.date}
          state={state}
          part={open.part}
          close={() => setOpen(undefined)}
        />
      )}
      {((e?.mood != null && e.mood <= 2) || e?.impact === "Tuve que parar") && (
        <div className="inset-list">
          <PsychologistDirectory context="diary" />
        </div>
      )}
      <Reflection state={state} today={today} edit={(d) => setOpen({ date: d, part: "all" })} />
      <p className="hint">
        ATHENE no monitorea tus respuestas. Si necesitás ayuda urgente, acudí a una guardia o
        contactá a emergencias locales.
      </p>
    </div>
  );
}
