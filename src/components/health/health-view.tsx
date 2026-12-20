import { useAppState } from "@/lib/storage";
import { useToday } from "@/lib/use-today";
import { READINGS } from "@/lib/library";
import { Hero } from "../garden";
import { Consultation } from "./consultation";
import { PsychologistDirectory } from "./psychologists";
import { Controls } from "./controls";
import { ReadingList } from "./reading-list";
export function HealthView() {
  const state = useAppState(),
    today = useToday();
  if (!state?.profile) return null;
  return (
    <div className="stack">
      <Hero
        label="Mi agenda"
        title="Salud"
        caption="Tus controles y estudios en un solo lugar."
        flower="crisantemo"
      />
      <details className="fold">
        <summary>Preparar mi consulta</summary>
        <Consultation state={state} today={today} />
      </details>
      <Controls state={state} profile={state.profile} today={today} />
      <PsychologistDirectory />
      <details className="fold">
        <summary>Biblioteca de salud</summary>
        <ReadingList readings={READINGS} />
      </details>
    </div>
  );
}
