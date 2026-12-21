import { useRef, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Info, ClipboardList, BookOpen, Link2 } from "lucide-react";
import type { AppState, Profile } from "@/lib/types";
import { orderTopics, type Topic } from "@/lib/follow-up";
import { READINGS } from "@/lib/library";
import { Botanical } from "../botanical";
import { PsychologistDirectory } from "./psychologists";
import { Controls } from "./controls";
import { ReadingList } from "./reading-list";
import { PainJournal } from "./pain-journal";
import { Consultation } from "./consultation";

const paths = {
  vph: {
    title: "HPV",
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
            <ChevronRight size={20} aria-hidden />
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
  const locationHash = useLocation({ select: (l) => l.hash });
  const [showInfo, setShowInfo] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const back = useRef<HTMLAnchorElement>(null);
  return (
    <div
      className="stack care-detail"
      onTouchStart={(e) => {
        const t = e.touches[0];
        start.current =
          t &&
          e.touches.length === 1 &&
          t.clientX < 32 &&
          !(e.target as Element).closest("dialog,input,textarea,select,button,a,summary")
            ? { x: t.clientX, y: t.clientY }
            : null;
      }}
      onTouchCancel={() => {
        start.current = null;
      }}
      onTouchEnd={(e) => {
        const t = e.changedTouches[0],
          from = start.current;
        start.current = null;
        if (
          t &&
          from &&
          t.clientX - from.x > 85 &&
          Math.abs(t.clientY - from.y) < 35 &&
          !document.querySelector("dialog[open]")
        )
          back.current?.click();
      }}
    >
      <div className="care-bar">
        <Link ref={back} to="/salud" replace aria-label="Volver a Salud">
          <ChevronLeft aria-hidden />
          Salud
        </Link>
        <div id="save-slot" role="status" />
        <button
          aria-label="Información del seguimiento"
          aria-expanded={showInfo}
          aria-controls="care-info"
          onClick={() => setShowInfo(!showInfo)}
        >
          <Info aria-hidden />
        </button>
      </div>
      <p id="care-info" className="hint" hidden={!showInfo}>
        {info.intro} Registrar datos no implica un diagnóstico. Los avisos son opcionales y Android
        puede demorarlos.
      </p>
      <header className="care-head" data-topic={topic}>
        <div>
          <h1 id="hello">{info.title}</h1>
          <p className="hint">{vph ? "Mis controles" : "Mi seguimiento"}</p>
        </div>
        <Botanical priority name={info.flower} />
      </header>
      <PsychologistDirectory context={topic} />
      {!vph && <PainJournal state={state} today={today} />}
      <Controls state={state} today={today} topic={topic} />
      <h2 className="guide-title">Para tu consulta</h2>
      <div className="inset-list guide">
        <details className="fold">
          <summary>
            <ClipboardList aria-hidden />
            Preparar mis preguntas
          </summary>
          <p className="mb-3">{info.intro}</p>
          <p className="mb-4">
            {vph
              ? "¿Qué significa mi resultado? ¿Qué seguimiento me recomendás y cuándo? ¿Qué debería saber sobre la vacuna?"
              : "¿Cómo podemos abordar el dolor y su impacto en mi rutina? ¿Qué opciones tengo y cómo vamos a evaluar si me ayudan?"}
          </p>
          <Consultation state={state} today={today} topic={topic} />
        </details>
        <details className="fold">
          <summary>
            <BookOpen aria-hidden />
            {vph ? "Test de HPV y PAP" : "¿Qué es la endometriosis?"}
          </summary>
          {vph ? (
            <div className="stack">
              <p>
                El test de HPV busca tipos del virus del papiloma humano de alto riesgo. El PAP
                observa si hay cambios en las células del cuello uterino.
              </p>
              <p>
                Un test de HPV positivo no significa que tengas cáncer. Muchas infecciones se
                resuelven solas. Revisá el informe con tu equipo de salud para definir qué
                seguimiento corresponde en tu caso.
              </p>
            </div>
          ) : (
            <div className="stack">
              <p>
                En la endometriosis, un tejido similar al revestimiento interno del útero crece
                fuera de él. Puede haber dolor pélvico durante la menstruación o en otros momentos,
                y también puede no haber síntomas.
              </p>
              <p>
                El registro ayuda a contar qué te pasa en la consulta. Por sí solo no confirma ni
                descarta la enfermedad. Si el dolor interfiere con tu vida, podés consultar sin
                esperar a completar el seguimiento.
              </p>
            </div>
          )}
        </details>
        <details className="fold" open={locationHash.startsWith("oms-")}>
          <summary>
            <Link2 aria-hidden />
            Fuentes de información
          </summary>
          <ReadingList readings={READINGS.filter((r) => r.tags.includes(topic))} />
        </details>
      </div>
      <p className="hint control-note">Definí con tu profesional cuándo hacer cada control.</p>
    </div>
  );
}
