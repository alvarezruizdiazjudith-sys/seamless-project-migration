import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react";
import type { AppState, Profile } from "@/lib/types";
import { orderTopics, type Topic } from "@/lib/follow-up";
import { READINGS } from "@/lib/library";
import { Botanical } from "../botanical";
import { Controls } from "./controls";
import { ReadingList } from "./reading-list";
import { PainJournal } from "./pain-journal";
import { Consultation } from "./consultation";

const paths = {
  vph: {
    title: "VPH (HPV)",
    flower: "magnolia",
    line: "Estudios y resultados",
    intro:
      "Reuní tus estudios, anotá los resultados y organizá el próximo control que te indiquen.",
  },
  endometriosis: {
    title: "Endometriosis",
    flower: "hibisco",
    line: "Dolor y vida cotidiana",
    intro: "Podés registrar dolor aunque no menstrúes o estés en estudio.",
  },
} as const;

export function CarePaths({ profile, compact = false }: { profile: Profile; compact?: boolean }) {
  const Indicator = compact ? ChevronRight : ArrowRight;
  return (
    <nav
      className="care-paths"
      data-compact={compact || undefined}
      aria-label="Seguimientos de salud"
    >
      {orderTopics(profile).map((id) => {
        const info = paths[id];
        return (
          <Link key={id} to="/salud" hash={id} aria-label={info.title} data-topic={id}>
            <Botanical name={info.flower} />
            <span>
              <strong>{info.title}</strong>
              <span>{info.line}</span>
            </span>
            <Indicator size={20} aria-hidden />
          </Link>
        );
      })}
    </nav>
  );
}

export function CareDetail({
  state,
  today,
  topic,
}: {
  state: AppState;
  today: string;
  topic: Topic;
}) {
  const info = paths[topic];
  const vph = topic === "vph";
  return (
    <div className="stack care-detail">
      <Link
        to="/salud"
        replace
        className="flex min-h-12 items-center gap-2 self-start text-primary"
      >
        <ArrowLeft size={18} />
        Volver a Salud
      </Link>
      <header className="care-head" data-topic={topic}>
        <div>
          <div className="kicker">Seguimiento</div>
          <h1 id="hello">{info.title}</h1>
        </div>
        <Botanical priority name={info.flower} />
      </header>
      <p>{info.intro}</p>
      <details className="fold">
        <summary>Preparar mi consulta</summary>
        <p className="mb-4">
          {vph
            ? "¿Qué significa mi resultado? ¿Qué seguimiento me recomendás y cuándo? ¿Qué debería saber sobre la vacuna?"
            : "¿Cómo podemos abordar el dolor y su impacto en mi rutina? ¿Qué opciones tengo y cómo vamos a evaluar si me ayudan?"}
        </p>
        <Consultation state={state} today={today} topic={topic} />
      </details>
      {!vph && <PainJournal state={state} today={today} />}
      <Controls state={state} today={today} topic={topic} />
      <details className="fold">
        <summary>
          {vph ? "¿Qué diferencia hay entre el test y el PAP?" : "¿Qué es la endometriosis?"}
        </summary>
        {vph ? (
          <div className="stack">
            <p>
              El test de VPH busca tipos del virus del papiloma humano de alto riesgo. El PAP
              observa si hay cambios en las células del cuello uterino.
            </p>
            <p>
              Un test de VPH positivo no significa que tengas cáncer. Muchas infecciones se
              resuelven solas. Revisá el informe con tu equipo de salud para definir qué seguimiento
              corresponde en tu caso.
            </p>
          </div>
        ) : (
          <div className="stack">
            <p>
              En la endometriosis, un tejido similar al revestimiento interno del útero crece fuera
              de él. Puede haber dolor pélvico durante la menstruación o en otros momentos, y
              también puede no haber síntomas.
            </p>
            <p>
              El registro ayuda a contar qué te pasa en la consulta. Por sí solo no confirma ni
              descarta la enfermedad. Si el dolor interfiere con tu vida, podés consultar sin
              esperar a completar el seguimiento.
            </p>
          </div>
        )}
      </details>
      <ReadingList readings={READINGS.filter((r) => r.tags.includes(topic))} />
    </div>
  );
}
