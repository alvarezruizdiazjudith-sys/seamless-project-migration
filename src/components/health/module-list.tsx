import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import type { RankedModule } from "@/lib/personalization";
import { Botanical } from "../botanical";
import { SectionHeading } from "../primitives";

function ModuleRow({ m }: { m: RankedModule }) {
  return (
    <li id={m.id} className="border-b border-border">
      <Link to={m.to} {...(m.hash ? { hash: m.hash } : {})} className="group flex items-center gap-5 py-5">
        <span className="w-14 shrink-0 md:w-20">
          <Botanical name={m.illustration} sizes="80px" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="font-serif text-2xl leading-tight group-hover:text-primary">{m.title}</span>
          <span className="text-sm leading-relaxed text-muted-foreground text-pretty">
            {m.reason ? <span className="text-foreground">{m.reason}. </span> : null}
            {m.description}
          </span>
        </span>
        <ArrowUpRight aria-hidden className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </Link>
    </li>
  );
}

export function ModuleList({ modules, featured = 3 }: { modules: RankedModule[]; featured?: number }) {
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
