import { useAppState } from "@/lib/storage";
import { useToday } from "@/lib/use-today";
import { PersonalHealth } from "./personal-health";
import { READINGS, readingsFor } from "@/lib/library";
import { Link, useLocation } from "@tanstack/react-router";
import { CarePaths, CareDetail } from "./care-paths";
import { ClipboardList, BookOpen, CalendarDays, ChevronLeft } from "lucide-react";
import { Hero, Row } from "../garden";
import { Consultation } from "./consultation";
import { MedicalDirectory } from "./medical-directory";
import { PsychologistDirectory } from "./psychologists";
import { Controls } from "./controls";
import { ReadingList } from "./reading-list";
export function HealthView() {
  const state = useAppState(),
    today = useToday();
  const hash = useLocation({ select: (l) => l.hash });
  if (!state?.profile) return null;
  const recommended = readingsFor(state.profile);
  const topic = hash.replace(/^oms-/, "");
  if (topic === "vph" || topic === "endometriosis")
    return <CareDetail key={topic} topic={topic} state={state} today={today} />;
  if (hash === "seguimientos" && state.settings?.discreet) {
    return (
      <div className="stack health-page">
        <Hero title="Salud" caption="Mis seguimientos" flower="crisantemo" />
        <CarePaths profile={state.profile} />
        <div className="inset-list">
          <Link className="row-link" to="/salud">
            <Row icon={<CalendarDays />} title="Mi agenda" caption="Turnos y controles" />
          </Link>
          <MedicalDirectory context="health" />
          <PsychologistDirectory context="health" />
          <PersonalHealth state={state} today={today} />
        </div>
      </div>
    );
  }
  return (
    <div className="stack health-page">
      <Link className="agenda-back" to={state.settings?.discreet ? "/salud" : "/"} hash={state.settings?.discreet ? "seguimientos" : ""}>
        <ChevronLeft aria-hidden size={20} />
        {state.settings?.discreet ? "Salud" : "Hoy"}
      </Link>
      <Hero title="Mi agenda" caption="Estudios y consultas" flower="crisantemo" />
      <Controls state={state} today={today} />
      <div className="inset-list"><PersonalHealth state={state} today={today} /></div>
      <div className="inset-list"><MedicalDirectory context="health" /></div>
      <div className="inset-list health-tools">
        <details className="fold">
          <summary>
            <ClipboardList aria-hidden />
            Preparar mi consulta
          </summary>
          <Consultation state={state} today={today} />
        </details>
        <details className="fold">
          <summary>
            <BookOpen aria-hidden />
            Biblioteca de salud
          </summary>
          <ReadingList readings={[...recommended, ...READINGS.filter(r => !recommended.some(x => x.id === r.id))]} />
        </details>
      </div>
    </div>
  );
}
