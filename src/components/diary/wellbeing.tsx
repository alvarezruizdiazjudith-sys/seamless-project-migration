import { X } from "lucide-react";
import { useState, type PointerEvent } from "react";
import { todayISO } from "@/lib/dates";
import { setWellbeing } from "@/lib/actions";
import type { AppState } from "@/lib/types";
import { SCALES } from "@/lib/journal";

function LevelMark({ level }: { level: number }) {
  return (
    <svg
      aria-hidden="true"
      width="25"
      height="25"
      viewBox="0 0 28 28"
      stroke="currentColor"
      strokeWidth="1.6"
      fill="none"
      strokeLinecap="round"
    >
      <>
        <circle cx="14" cy="14" r="11" />
        <path
          d={level === 5 ? "M8 12q1.8-3 3.6 0M16.4 12q1.8-3 3.6 0" : "M10 11.5v.8M18 11.5v.8"}
        />
        <path
          d={
            [
              "M9 20Q14 13 19 20",
              "M10 19Q14 16 18 19",
              "M10 18h8",
              "M10 17Q14 21 18 17",
              "M9 16Q14 23 19 16",
            ][level - 1]
          }
        />
      </>
    </svg>
  );
}

export function Wellbeing({
  state,
  today,
  live = false,
}: {
  state: AppState;
  today: string;
  live?: boolean;
}) {
  const [drag, setDrag] = useState<number | null>(null);
  function levelAt(event: PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    return Math.max(1, Math.min(5, 1 + Math.floor((5 * (event.clientX - left)) / width)));
  }
  const entry = state.entries[today];
  const date = () => (live ? todayISO() : today);
  return (
    <section aria-labelledby="wellbeing" className="diary-check">
      <h2 className="sr-only" id="wellbeing">
        {live ? "¿Cómo te sentís?" : "¿Cómo te sentiste?"}
      </h2>

      {(["mood", "energy"] as const).map((field) => {
        const scale = SCALES[field];
        const current = entry?.[field] ?? null;
        const energy = field === "energy";
        const shown = energy ? (drag ?? current) : current;
        return (
          <fieldset key={field} className="min-w-0" data-scale={field}>
            <legend className="sr-only">{scale.legend}</legend>
            <div className="flex min-h-12 items-center justify-between gap-1">
              <span aria-hidden className="font-medium">
                {scale.legend}
              </span>
              {current !== null && (
                <button
                  type="button"
                  className="scale-clear"
                  aria-label={"Quitar selección de " + scale.legend.toLowerCase()}
                  onClick={() => setWellbeing(date(), field, null)}
                >
                  {scale.labels[(shown ?? current) - 1]} <X size={15} aria-hidden />
                </button>
              )}
            </div>
            <div
              className="diary-scale"
              {...(energy
                ? {
                    onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
                      if (!event.isPrimary || event.button !== 0) return;
                      event.currentTarget.setPointerCapture(event.pointerId);
                      setDrag(levelAt(event));
                    },
                    onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
                      if (event.currentTarget.hasPointerCapture(event.pointerId))
                        setDrag(levelAt(event));
                    },
                    onLostPointerCapture: () => setDrag(null),
                    onPointerUp: (event: PointerEvent<HTMLDivElement>) => {
                      if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
                      setDrag(null);
                      setWellbeing(date(), field, levelAt(event));
                    },
                  }
                : {})}
            >
              {scale.labels.map((label, i) => (
                <label
                  key={label}
                  data-filled={energy && i < (shown ?? 0)}
                  data-chosen={shown === i + 1}
                >
                  <input
                    type="radio"
                    className="sr-only"
                    name={field + "-" + today}
                    value={i + 1}
                    checked={current === i + 1}
                    onChange={() => setWellbeing(date(), field, i + 1)}
                  />
                  {energy ? (
                    <span className="energy-step" aria-hidden />
                  ) : (
                    <LevelMark level={i + 1} />
                  )}
                  <span className="sr-only">{label}</span>
                </label>
              ))}
            </div>
            <div className="scale-ends" aria-hidden>
              <span>{scale.labels[0]}</span>
              <span>{scale.labels[4]}</span>
            </div>
          </fieldset>
        );
      })}
    </section>
  );
}
