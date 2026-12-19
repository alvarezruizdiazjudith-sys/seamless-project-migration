import { useAppState } from "@/lib/storage";
import { formatLongDate, todayISO } from "@/lib/dates";
import { QuickLog } from "./quick-log";
import { Wellbeing } from "./wellbeing";
import { Botanical } from "../botanical";
import { Eyebrow, Note } from "../primitives";

export function DiaryView() {
  const state = useAppState();
  if (!state?.profile) return null;
  const today = todayISO();
  return (
    <div className="grid gap-14 md:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
      <div className="flex flex-col gap-14">
        <header className="flex flex-col gap-2">
          <Eyebrow>Diario</Eyebrow>
          <h1 className="font-serif text-5xl font-medium leading-tight first-letter:uppercase">{formatLongDate(today)}</h1>
        </header>
        <QuickLog state={state} profile={state.profile} today={today} />
        <Wellbeing state={state} today={today} />
        <Note>
          Próxima etapa: flujo, dolor por intensidad, sueño, estrés, notas libres y edición de días
          anteriores.
        </Note>
      </div>
      <div className="hidden md:block">
        <Botanical name="hibisco" className="sticky top-24" />
      </div>
    </div>
  );
}
