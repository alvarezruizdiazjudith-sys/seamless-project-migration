import { storageWriteFailed } from "@/lib/storage";
import { Droplet } from "lucide-react";
import { overlaps, toggleSymptom, togglePeriodStart } from "@/lib/actions";
import { formatDayMonth } from "@/lib/dates";
import { quickSymptoms } from "@/lib/personalization";
import type { AppState, Profile } from "@/lib/types";
import { cn } from "@/lib/cn";
import { Chip, SectionHeading } from "../primitives";

export function QuickLog({
  state,
  profile,
  today,
  date = today,
}: {
  state: AppState;
  profile: Profile;
  today: string;
  date?: string;
}) {
  const entry = state.entries[date];
  const started = state.periods.includes(date);
  const symptoms = [...new Set([...quickSymptoms(profile), ...(entry?.symptoms ?? [])])];
  const when = date === today ? "hoy" : "el " + formatDayMonth(date);
  const count = entry?.symptoms.length ?? 0;

  return (
    <section aria-labelledby="quick-log" className="flex flex-col gap-5">
      <SectionHeading
        id="quick-log"
        eyebrow={date === today ? "Registro de hoy" : "Registro del " + formatDayMonth(date)}
        title="¿Cómo está tu cuerpo?"
      />
      <ul
        className="flex flex-wrap gap-2"
        aria-label={"Síntomas de " + (date === today ? "hoy" : "ese día")}
      >
        {symptoms.map((s) => (
          <li key={s}>
            <Chip
              pressed={Boolean(entry?.symptoms.includes(s))}
              onClick={() => toggleSymptom(date, s)}
            >
              {s}
            </Chip>
          </li>
        ))}
      </ul>
      {overlaps(state, date) ? (
        <p className="text-primary">Día de período registrado</p>
      ) : (
        <button
          type="button"
          aria-pressed={started}
          onClick={() => togglePeriodStart(date)}
          className={cn(
            "flex min-h-12 items-center gap-3 rounded-md border px-4 py-2 text-left text-sm sm:self-start transition-colors",
            started
              ? "border-primary bg-accent text-accent-foreground"
              : "border-border hover:border-primary/60",
          )}
        >
          <Droplet
            aria-hidden
            className={cn(
              "size-5 shrink-0",
              started ? "fill-current text-primary" : "text-primary",
            )}
          />
          <span>{started ? "Inicio registrado " + when : "Empezó mi menstruación " + when}</span>
          {started && <span className="ml-auto underline underline-offset-4">Deshacer</span>}
        </button>
      )}
      <p role="status" className="text-xs text-muted-foreground">
        {count > 0
          ? `${count} ${count === 1 ? "síntoma registrado" : "síntomas registrados"} ${when}.`
          : "Tocá cada síntoma para marcarlo o quitarlo."}
        {!storageWriteFailed() && " Se guarda automáticamente."}
      </p>
    </section>
  );
}
