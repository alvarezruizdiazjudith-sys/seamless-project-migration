import { setWellbeing } from "@/lib/actions";
import type { AppState } from "@/lib/types";
import { cn } from "@/lib/cn";
import { SectionHeading } from "../primitives";

const SCALES = {
  mood: { legend: "Ánimo", labels: ["Muy bajo", "Bajo", "Neutro", "Bien", "Muy bien"] },
  energy: { legend: "Energía", labels: ["Agotada", "Baja", "Media", "Buena", "Alta"] },
} as const;

export function Wellbeing({ state, today }: { state: AppState; today: string }) {
  const entry = state.entries[today];
  return (
    <section aria-labelledby="wellbeing" className="flex flex-col gap-5">
      <SectionHeading id="wellbeing" eyebrow="Bienestar" title="¿Y cómo te sentís?" />
      {(Object.keys(SCALES) as (keyof typeof SCALES)[]).map((field) => {
        const scale = SCALES[field];
        const current = entry?.[field] ?? null;
        return (
          <fieldset key={field} className="flex flex-col gap-2">
            <legend className="mb-2 text-sm text-muted-foreground">{scale.legend}</legend>
            <div className="grid grid-cols-5 overflow-hidden rounded-md border border-border">
              {scale.labels.map((label, i) => {
                const value = i + 1;
                const checked = current === value;
                return (
                  <label
                    key={label}
                    className={cn(
                      "flex min-h-12 cursor-pointer items-center justify-center border-border px-1 text-center text-xs transition-colors has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ring sm:text-sm",
                      i > 0 && "border-l",
                      checked ? "bg-primary text-primary-foreground" : "hover:bg-muted",
                    )}
                  >
                    <input
                      type="radio"
                      name={`${field}-${today}`}
                      value={value}
                      checked={checked}
                      onChange={() => setWellbeing(today, field, value)}
                      className="sr-only"
                    />
                    {label}
                  </label>
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </section>
  );
}
