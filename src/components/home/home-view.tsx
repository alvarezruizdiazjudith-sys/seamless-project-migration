import { compareVisits, isUpcoming } from "@/lib/appointments";
import { Link } from "@tanstack/react-router";
import { Orbit, Plus, NotebookPen, ChevronRight } from "lucide-react";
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
import { Row } from "../garden";
import { PersonalHealth } from "../health/personal-health";
import { PrepareVisit } from "../health/prepare-visit";
import { MedicalDirectory } from "../health/medical-directory";
import { PsychologistDirectory } from "../health/psychologists";
import { AgendaControlDialog } from "../health/controls";
import { typeLabel } from "@/lib/follow-up";
import type { Control } from "@/lib/types";
import { DayDialog } from "../cycle/day-editor";
export function HomeView() {
  const state = useAppState();
  const today = useToday();
  const [day, set] = useState("");
  const [editing, setEditing] = useState<{ original: Control | undefined }>();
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
  const logButton = (
    <button type="button" className="cta home-log" onClick={() => set(todayISO())}>
      <Plus aria-hidden />
      {!hidden && done ? "Editar mi día" : "Registrar mi día"}
    </button>
  );
  return (
    <>
      <header className="garden-hero eclipse-hero">
        <div>
          <div className="kicker">{formatWeekdayShort(today)}, {formatDayMonth(today)}</div>
          <h1 id="hello">
            {greeting}{!hidden && profile.name ? <>, <em>{profile.name}</em></> : null}
          </h1>
        </div>
      </header>
      {hidden ? (
        <>
          {logButton}
          <p className="hint">Portada discreta · Podés cambiarla desde Perfil.</p>
        </>
      ) : (
        <>
          <section className="home-agenda" aria-labelledby="home-agenda-heading">
            <div className="home-section-header">
              <h2 id="home-agenda-heading">Mi agenda</h2>
              <Link to="/salud" className="home-section-link">
                Ver agenda <ChevronRight size={17} aria-hidden />
              </Link>
            </div>
            <div className="inset-list">
              {next ? (
                <button
                  type="button"
                  className="row-link home-visit"
                  aria-haspopup="dialog"
                  onClick={() => setEditing({ original: next })}
                >
                  <span className="home-stamp" aria-hidden>
                    <b>{Number(next.date.slice(-2))}</b>
                    <span>{new Intl.DateTimeFormat("es-AR", { month: "short" }).format(new Date(next.date + "T12:00:00"))}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <strong>{typeLabel(next.type)}</strong>
                    <span className="hint block">
                      {formatDayMonth(next.date)}
                      {next.time ? " · " + next.time + " h" : ""}
                      {" · Agendado"}
                    </span>
                  </span>
                  <ChevronRight aria-hidden />
                </button>
              ) : (
                <div className="home-agenda-empty">
                  <strong>No hay próximos turnos</strong>
                  <p className="hint">Podés agendar una consulta cuando quieras.</p>
                </div>
              )}
              {next&&<PrepareVisit key={next.id} state={state} visit={next}/>}
              <button
                type="button"
                className="row-link"
                aria-haspopup="dialog"
                onClick={() => setEditing({ original: undefined })}
              >
                <Row icon={<Plus />} title="Agregar consulta" caption="" />
              </button>
            </div>
          </section>
          {logButton}
          <PersonalHealth state={state} today={today} tiles />
          {!settings?.hideHomeCycle && <div className="inset-list home-cycle">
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
          </div>}
          {!settings?.hideHomeWeek && <section className="home-week-section" aria-labelledby="home-week-title">
            <div className="home-week-top">
              <h2 id="home-week-title" className="home-week-heading">Últimos 7 días</h2>
              <Link className="home-week-link" to="/diario">
                Ver diario <ChevronRight size={16} aria-hidden />
              </Link>
            </div>
            <div className="week home-week">
              {Array.from({ length: 7 }, (_, i) => addDays(today, i - 6)).map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-label={formatLongDate(d) + (d === today ? ", hoy" : "") + (days.includes(d) ? ", con registro" : ", sin registro")}
                  aria-current={d === today ? "date" : undefined}
                  data-saved={days.includes(d)}
                  onClick={() => set(d)}
                >
                  <span className="home-week-day" aria-hidden>{formatWeekdayShort(d)}</span>
                  <b>{Number(d.slice(-2))}</b>
                  <span className="home-week-dot" aria-hidden />
                </button>
              ))}
            </div>
            <p className="home-week-summary hint">
              {days.length > 0 && <span className="home-week-key" aria-hidden />}
              {days.length === 0
                ? "Sin registros en estos días"
                : days.length === 1
                  ? "1 día con registro"
                  : days.length + " días con registros"}
            </p>
          </section>}
          <div className="inset-list home-support">
            <MedicalDirectory context="home" />
            <PsychologistDirectory context="home" />
          </div>
        </>
      )}
      {day && <DayDialog state={state} date={day} close={() => set("")} />}
      {editing && (
        <AgendaControlDialog
          state={state}
          today={today}
          original={editing.original}
          close={() => setEditing(undefined)}
        />
      )}
    </>
  );
}
