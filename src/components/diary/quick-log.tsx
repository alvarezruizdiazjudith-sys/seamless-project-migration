import { Droplet } from "lucide-react";
import { toggleSymptom, togglePeriodStart } from "@/lib/actions";
import { quickSymptoms } from "@/lib/personalization";
import type { AppState, Profile } from "@/lib/types";
import { cn } from "@/lib/cn";
import { Chip, SectionHeading } from "../primitives";

export function QuickLog({
  state,
  profile,
  today,
}: {
  state: AppState;
  profile: Profile;
  today: string;
}) {
  const entry = state.entries[today];
  const started = state.periods.includes(today);
  const symptoms = quickSymptoms(profile);
  const count = entry?.symptoms.length ?? 0;

  return (
    <section aria-labelledby="quick-log" className="flex flex-col gap-5">
      <SectionHeading id="quick-log" eyebrow="Registro de hoy" title="¿Cómo está tu cuerpo?" />
      <ul className="flex flex-wrap gap-2" aria-label="Síntomas de hoy">
        {symptoms.map((s) => (
          <li key={s}>
            <Chip pressed={Boolean(entry?.symptoms.includes(s))} onClick={() => toggleSymptom(today, s)}>
              {s}
            </Chip>
          </li>
        ))}
      </ul>
      <button
        type="button"
        aria-pressed={started}
        onClick={() => togglePeriodStart(today)}
        className={cn(
          "flex min-h-12 items-center gap-3 self-start rounded-md border px-4 text-sm transition-colors",
          started
            ? "border-primary bg-accent text-accent-foreground"
            : "border-border hover:border-primary/60",
        )}
      >
        <Droplet aria-hidden className={cn("size-4", started ? "fill-current text-primary" : "text-primary")} />
        {started ? "Registraste el inicio de tu menstruación hoy" : "Hoy empezó mi menstruación"}
      </button>
      <p role="status" className="text-xs text-muted-foreground">
        {count > 0
          ? `${count} ${count === 1 ? "síntoma registrado" : "síntomas registrados"} hoy. Se guarda automáticamente.`
          : "Tocá lo que sientas; se guarda automáticamente."}
      </p>
    </section>
  );
}
