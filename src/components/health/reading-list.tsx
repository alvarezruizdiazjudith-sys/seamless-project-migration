import { ArrowUpRight } from "lucide-react";
import type { Reading } from "@/lib/library";
import { Note, SectionHeading } from "../primitives";

export function ReadingList({ readings }: { readings: Reading[] }) {
  return (
    <section aria-labelledby="reading" className="flex flex-col gap-5">
      <SectionHeading id="reading" eyebrow="Lectura" title="Fuentes para profundizar" />
      <ul className="grid gap-x-8 md:grid-cols-3">
        {readings.map((r) => (
          <li
            key={r.id}
            id={r.id}
            className="scroll-mt-24 border-t border-border target:border-primary"
          >
            <a
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-full flex-col gap-2 py-5"
            >
              <span className="text-xs uppercase tracking-[0.16em] text-primary">{r.category}</span>
              <span className="flex items-start justify-between gap-3 font-serif text-2xl leading-tight group-hover:text-primary">
                {r.title}
                <ArrowUpRight aria-hidden className="mt-1 size-4 shrink-0 text-muted-foreground" />
              </span>
              <span className="text-sm leading-relaxed text-muted-foreground text-pretty">
                {r.summary}
              </span>
              <span className="mt-auto pt-2 text-xs text-muted-foreground">
                {r.source}
                <span className="sr-only"> (se abre en una pestaña nueva)</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <Note>
        Estas lecturas se abren en el navegador y requieren conexión. La información general no
        reemplaza la consulta profesional.
      </Note>
    </section>
  );
}
