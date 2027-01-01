import type { DailyEntry } from "@/lib/types";
import { impacts, pelvicSymptoms } from "@/lib/follow-up";
import { Chip } from "../primitives";

export function PelvicRecord({
  entry,
  setEntry,
}: {
  entry: DailyEntry;
  setEntry: (value: DailyEntry) => void;
}) {
  const update = (changes: Partial<DailyEntry>) => setEntry({ ...entry, ...changes });
  return (
    <div className="stack p-5">
      <fieldset>
        <legend className="font-medium">¿Cuánto dolor sentiste?</legend>
        <p className="hint mb-3">
          0 sin dolor · 10 el peor dolor imaginable. Tocá de nuevo para quitar la selección.
        </p>
        <div className="pain-scale">
          {Array.from({ length: 11 }, (_, n) => String(n)).map((n) => (
            <Chip
              key={n}
              pressed={entry.pain === n}
              onClick={() => update({ pain: entry.pain === n ? "" : n })}
            >
              {n}
            </Chip>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 font-medium">Impacto en mi rutina</legend>
        <p className="hint mb-3">¿Pudiste seguir con tus planes? Si hiciste lo de siempre pero tardaste el doble, también podés contarlo.</p>
        <div className="flex flex-wrap gap-2">
          {impacts.map((v) => (
            <Chip
              key={v}
              pressed={entry.impact === v}
              onClick={() => update({ impact: entry.impact === v ? "" : v })}
            >
              {v}
            </Chip>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 font-medium">¿Qué notaste?</legend>
        <div className="flex flex-wrap gap-2">
          {pelvicSymptoms.map((s) => (
            <Chip
              key={s}
              pressed={entry.symptoms.includes(s)}
              onClick={() =>
                update({
                  symptoms: entry.symptoms.includes(s)
                    ? entry.symptoms.filter((x) => x !== s)
                    : [...entry.symptoms.filter((x) => x !== "Sin síntomas"), s],
                })
              }
            >
              {s}
            </Chip>
          ))}
        </div>
      </fieldset>
      <label>
        ¿Qué probaste y cómo te resultó?
        <textarea
          rows={3}
          maxLength={600}
          placeholder="¿Qué estabas haciendo? ¿Qué pasó después de probarlo?"
          value={entry.relief ?? ""}
          onChange={(e) => update({ relief: e.target.value })}
        />
      </label>
      <p className="hint">
        El dolor, el impacto y los síntomas se actualizan también en el registro del día. Se
        conservan tus otras anotaciones.
      </p>
    </div>
  );
}
