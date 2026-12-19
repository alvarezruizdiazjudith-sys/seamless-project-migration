import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { RankedModule } from "@/lib/personalization";
import { Botanical } from "../botanical";
import { SectionHeading } from "../primitives";

function ModuleRow({ m }: { m: RankedModule }) {
  return (
    <li id={m.id} className="scroll-mt-24 border-b border-border">
      <Link
        to={m.to}
        {...(m.hash ? { hash: m.hash } : {})}
        className="group flex items-center gap-4 py-4 md:gap-6"
      >
        <Botanical
          name={m.illustration}
          className="size-[clamp(5rem,24vw,7.5rem)] shrink-0"
          sizes="120px"
        />
        <span className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="font-serif text-2xl font-medium leading-tight group-hover:text-primary">
            {m.title}
          </span>
          <span className="text-sm leading-relaxed text-primary">
            {m.description} <ArrowRight aria-hidden className="inline size-4" />
          </span>
        </span>
      </Link>
    </li>
  );
}

export function ModuleList({
  modules,
  featured = 3,
}: {
  modules: RankedModule[];
  featured?: number;
}) {
  const top = modules.slice(0, featured);
  const rest = modules.slice(featured);
  return (
    <section aria-labelledby="modules" className="flex flex-col gap-5">
      <SectionHeading id="modules" eyebrow="Para vos" title="Elegido según tus respuestas" />
      <ul className="flex flex-col border-t border-border">
        {top.map((m) => (
          <ModuleRow key={m.id} m={m} />
        ))}
      </ul>
      {rest.length > 0 && (
        <details className="group">
          <summary className="min-h-11 cursor-pointer list-none py-2 text-sm text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">Ver otros {rest.length} módulos</span>
            <span className="hidden group-open:inline">Ocultar módulos</span>
          </summary>
          <ul className="flex flex-col border-t border-border">
            {rest.map((m) => (
              <ModuleRow key={m.id} m={m} />
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
