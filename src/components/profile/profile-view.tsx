import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { clearState, exportState, useAppState } from "@/lib/storage";
import { QUESTIONS } from "@/lib/onboarding";
import type { Profile } from "@/lib/types";
import { OnboardingFlow } from "../onboarding/onboarding-flow";
import { ThemeToggle } from "../theme-toggle";
import { buttonStyles, Eyebrow, Note, SectionHeading } from "../primitives";

function answerLabel(profile: Profile, id: (typeof QUESTIONS)[number]["id"]) {
  const q = QUESTIONS.find((x) => x.id === id);
  const v = profile[id];
  if (!q) return "—";
  if (q.kind === "text") return (v as string | null) ?? "Sin responder";
  const values = Array.isArray(v) ? v : v ? [v] : [];
  if (!values.length) return "Sin responder";
  return values.map((x) => q.options?.find((o) => o.value === x)?.label ?? x).join(", ");
}

export function ProfileView() {
  const state = useAppState();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  if (!state?.profile) return null;
  const profile = state.profile;

  if (editing) {
    const answers = Object.fromEntries(
      Object.entries(profile).filter(([k]) => k !== "completedAt"),
    ) as Omit<Profile, "completedAt">;
    return (
      <div className="fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-background">
        <OnboardingFlow initial={answers} onClose={() => setEditing(false)} />
      </div>
    );
  }

  const download = () => {
    const bridge = (window as Window & { Athene?: { save(data: string): void } }).Athene;
    if (bridge) return bridge.save(exportState());
    const blob = new Blob([exportState()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "athene-datos.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex max-w-2xl flex-col gap-16">
      <header className="flex flex-col gap-2">
        <Eyebrow>Perfil</Eyebrow>
        <h1 className="font-serif text-5xl font-medium leading-tight">{profile.name ?? "Tu perfil"}</h1>
      </header>

      <section aria-labelledby="answers" className="flex flex-col gap-5">
        <SectionHeading
          id="answers"
          title="Tus respuestas"
          action={
            <button type="button" onClick={() => setEditing(true)} className={buttonStyles.secondary}>
              Editar
            </button>
          }
        />
        <dl className="flex flex-col border-t border-border">
          {QUESTIONS.map((q) => (
            <div key={q.id} className="grid gap-1 border-b border-border py-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-6">
              <dt className="text-sm text-muted-foreground">{q.title}</dt>
              <dd className="text-sm">{answerLabel(profile, q.id)}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="appearance" className="flex flex-col gap-4">
        <SectionHeading id="appearance" title="Apariencia" />
        <ThemeToggle withLabels />
        <Link to="/sistema" className="text-sm text-primary underline underline-offset-4">
          Ver el sistema de diseño
        </Link>
      </section>

      <section aria-labelledby="privacy" className="flex flex-col gap-4">
        <SectionHeading id="privacy" title="Privacidad y datos" />
        <p className="leading-relaxed text-muted-foreground text-pretty">
          En este prototipo tus datos se guardan solo en este navegador. No se envían a ningún
          servidor ni se comparten. Si borrás los datos del navegador, se pierden.
        </p>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={download} className={buttonStyles.secondary}>
            Descargar mis datos
          </button>
          {confirming ? (
            <div role="alert" className="flex flex-wrap items-center gap-3">
              <span className="text-sm">¿Borrar todo? No se puede deshacer.</span>
              <button type="button" onClick={clearState} className={buttonStyles.primary}>
                Sí, borrar
              </button>
              <button type="button" onClick={() => setConfirming(false)} className={buttonStyles.ghost}>
                Cancelar
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirming(true)} className={buttonStyles.ghost}>
              Borrar todos mis datos
            </button>
          )}
        </div>
        <Note>ATHENE no realiza diagnósticos ni reemplaza la consulta con una profesional de la salud.</Note>
      </section>
    </div>
  );
}
