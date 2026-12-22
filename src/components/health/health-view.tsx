import { useAppState } from "@/lib/storage";
import { useToday } from "@/lib/use-today";
import { READINGS } from "@/lib/library";
import { useLocation } from "@tanstack/react-router";
import { CarePaths, CareDetail } from "./care-paths";
import { ClipboardList, BookOpen } from "lucide-react";
import { Hero } from "../garden";
import { Consultation } from "./consultation";
import { PsychologistDirectory } from "./psychologists";
import { Controls } from "./controls";
import { ReadingList } from "./reading-list";
export function HealthView() {
  const state = useAppState(),
    today = useToday();
  const hash = useLocation({ select: (l) => l.hash });
  if (!state?.profile) return null;
  const topic = hash.replace(/^oms-/, "");
  if (topic === "vph" || topic === "endometriosis")
    return <CareDetail key={topic} topic={topic} state={state} today={today} />;
  return (
    <div className="stack health-page">
      <Hero title="Mis seguimientos" caption="Estudios, síntomas y consultas" flower="crisantemo" />
      <CarePaths profile={state.profile} />
      <PsychologistDirectory context="health" />
      <Controls state={state} today={today} />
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
          <ReadingList readings={READINGS} />
        </details>
      </div>
    </div>
  );
}
