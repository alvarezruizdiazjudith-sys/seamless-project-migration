import { useAppState } from "@/lib/storage";
import { todayISO } from "@/lib/dates";
import { rankModules } from "@/lib/personalization";
import { READINGS } from "@/lib/library";
import { Controls } from "./controls";
import { ModuleList } from "./module-list";
import { ReadingList } from "./reading-list";
import { Eyebrow, Note } from "../primitives";

export function HealthView() {
  const state = useAppState();
  if (!state?.profile) return null;
  const today = todayISO();
  const modules = rankModules(state.profile);
  return (
    <div className="flex flex-col gap-16">
      <header className="flex flex-col gap-3">
        <Eyebrow>Salud</Eyebrow>
        <h1 className="font-serif text-5xl font-medium leading-tight">Tu salud, por capítulos</h1>
        <Note>
          Los módulos clínicos (VPH, endometriosis, mapa corporal, historia y profesionales) se
          construyen en las próximas etapas. Su orden ya responde a tu perfil.
        </Note>
      </header>
      <Controls state={state} profile={state.profile} today={today} />
      <ModuleList modules={modules} featured={modules.length} />
      <ReadingList readings={READINGS} />
    </div>
  );
}
