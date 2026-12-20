import { todayISO } from "@/lib/dates";
import { setWellbeing } from "@/lib/actions";
import type { AppState } from "@/lib/types";
import { cn } from "@/lib/cn";
import { SectionHeading } from "../primitives";

const SCALES = {
  mood: { legend: "Ánimo", labels: ["Muy bajo", "Bajo", "Neutro", "Bien", "Muy bien"] },
  energy: { legend: "Energía", labels: ["Agotada", "Baja", "Media", "Buena", "Alta"] },
} as const;

export function Wellbeing({
  state,
  today,
  live = false,
}: {
  state: AppState;
  today: string;
  live?: boolean;
}) {
  const entry = state.entries[today];
  return (
    <section aria-labelledby="wellbeing" className="flex flex-col gap-5">
      <SectionHeading id="wellbeing" eyebrow="Bienestar" title="¿Y cómo te sentís?" />
      {(Object.keys(SCALES) as (keyof typeof SCALES)[]).map((field) => {
        const scale = SCALES[field];
        const current = entry?.[field] ?? null;
        return (
          <fieldset key={field} className="@container flex min-w-0 flex-col gap-2">
            <legend className="sr-only">{scale.legend}</legend>
            <div className="flex min-h-11 items-center justify-between text-sm">
              <span aria-hidden>{scale.legend}</span>
              {current !== null && (
                <button
                  type="button"
                  aria-label={"Quitar selección de " + scale.legend.toLowerCase()}
                  className="min-h-11 px-2 text-primary underline underline-offset-4"
                  onClick={() => setWellbeing(live ? todayISO() : today, field, null)}
                >
                  Quitar
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2 @min-[24rem]:grid @min-[24rem]:grid-cols-5">
              {scale.labels.map((label, i) => {
                const value = i + 1;
                const checked = current === value;
                return (
                  <label
                    key={label}
                    className={cn(
                      "flex min-h-11 flex-auto cursor-pointer items-center justify-center rounded-md border border-border px-2 text-center text-sm @min-[24rem]:px-1 transition-colors has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ring sm:text-sm",
                      checked ? "bg-primary text-primary-foreground" : "hover:bg-muted",
                    )}
                  >
                    <input
                      type="radio"
                      name={`${field}-${today}`}
                      value={value}
                      checked={checked}
                      onChange={() => setWellbeing(live ? todayISO() : today, field, value)}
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
