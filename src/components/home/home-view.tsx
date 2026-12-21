import { compareVisits, isUpcoming } from "@/lib/appointments";
import { Link } from "@tanstack/react-router";
import { Orbit, Plus, HeartPulse, NotebookPen } from "lucide-react";
import { useState } from "react";
import { useAppState } from "@/lib/storage";
import {
  todayISO,
  formatWeekdayShort,
  formatLongDate,
  formatDayMonth,
  addDays,
  diffDays,
} from "@/lib/dates";
import { useToday } from "@/lib/use-today";
import { Hero, Row } from "../garden";
import { PsychologistDirectory } from "../health/psychologists";
import { CarePaths } from "../health/care-paths";
import { DayDialog } from "../cycle/day-editor";
export function HomeView() {
  const state = useAppState();
  const today = useToday();
  const [day, set] = useState("");
  if (!state?.profile) return null;
  const { profile, settings } = state;
  const hidden = settings?.discreet;
  const h = new Date().getHours();
  const greeting = h < 6 || h >= 20 ? "Buenas noches" : h < 13 ? "Buen día" : "Buenas tardes";
  const next = state.controls.filter((c) => isUpcoming(c, today)).sort(compareVisits)[0];
  const days = [...new Set([...Object.keys(state.entries), ...state.periods])].filter(
    (k) => k >= addDays(today, -6) && k <= today,
  );
  const start = state.periods.filter((k) => k <= today).at(-1);
  const done = days.includes(today);
  const paused = settings?.paused ?? profile.cycleRegularity === "none";
  const agenda = next && (
    <Link className="row-link" to="/salud">
      <Row
        icon={<HeartPulse />}
        title="Próximo control"
        caption={
          formatDayMonth(next.date) +
          (next.time ? " · " + next.time + " h" : "") +
          " · Ver mi agenda"
        }
      />
    </Link>
  );
  return (
    <>
      <Hero
        label={formatLongDate(today)}
        title={greeting + (!hidden && profile.name ? ", " + profile.name : "")}
        flower="camelia"
      />
      <button className="cta my-5" onClick={() => set(todayISO())}>
        <Plus />
        {!hidden && done ? "Editar mi día" : "Registrar mi día"}
      </button>
      {hidden ? (
        <p className="hint">Portada discreta · Podés cambiarla desde Perfil.</p>
      ) : (
        <>
          <CarePaths profile={profile} compact />
          <div className="inset-list">
            {next?.date === today && agenda}
            {!paused ? (
              <Link className="row-link" to="/ciclo">
                <Row
                  icon={<Orbit />}
                  title="Tu ciclo"
                  caption={
                    start
                      ? "Día " +
                        (diffDays(today, start) + 1) +
                        " · Inicio el " +
                        formatDayMonth(start)
                      : "Ver el mes y anotar un inicio"
                  }
                />
              </Link>
            ) : (
              <Link className="row-link" to="/diario">
                <Row icon={<NotebookPen />} title="Tu diario" caption="Revisá tus últimos días" />
              </Link>
            )}
            {next && next.date !== today && agenda}
            <PsychologistDirectory context="home" />
          </div>
          <section className="pt-6">
            <div className="kicker">Últimos siete días</div>
            <h2 className="sr-only">
              {days.length === 0
                ? "Tu semana"
                : days.length === 1
                  ? "Un día con registros"
                  : days.length + " días con registros"}
            </h2>
            <div className="week">
              {Array.from({ length: 7 }, (_, i) => addDays(today, i - 6)).map((d) => (
                <button
                  key={d}
                  aria-label={formatLongDate(d) + (days.includes(d) ? ", con registro" : "")}
                  aria-current={d === today ? "date" : undefined}
                  data-saved={days.includes(d)}
                  onClick={() => set(d)}
                >
                  <span aria-hidden>{formatWeekdayShort(d).charAt(0).toUpperCase()}</span>
                  <b>{Number(d.slice(-2))}</b>
                </button>
              ))}
            </div>
            <Link className="inline-flex min-h-12 items-center text-primary" to="/diario">
              Revisar mi semana →
            </Link>
          </section>
        </>
      )}
      {day && <DayDialog state={state} date={day} close={() => set("")} />}
    </>
  );
}
