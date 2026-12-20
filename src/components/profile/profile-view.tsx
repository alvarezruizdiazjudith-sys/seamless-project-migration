import { Security } from "./security";
import { preferences } from "@/lib/actions";
import { Hero } from "../garden";
import { useLayoutEffect, useRef, useState } from "react";
import { Pencil } from "lucide-react";
import { ConfirmDelete } from "../health/confirm-delete";
import { clearState, exportState, useAppState } from "@/lib/storage";
import { QUESTIONS } from "@/lib/onboarding";
import type { Profile } from "@/lib/types";
import { OnboardingFlow } from "../onboarding/onboarding-flow";
import { FeedbackSettings } from "../interaction-feedback";
import { ThemeToggle } from "../theme-toggle";
import { buttonStyles, Note, SectionHeading } from "../primitives";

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
  const [editField, setEditField] = useState<(typeof QUESTIONS)[number]["id"]>();
  const editor = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const modal = editor.current;
    if (!modal || !editing) return;
    modal.showModal();
    return () => modal.close();
  }, [editing]);
  if (!state?.profile) return null;
  const profile = state.profile;

  const answers = Object.fromEntries(
    Object.entries(profile).filter(([k]) => k !== "completedAt"),
  ) as Omit<Profile, "completedAt">;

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
    <div className="flex max-w-2xl flex-col gap-10 md:gap-16">
      <dialog
        ref={editor}
        aria-label="Editar respuestas"
        onCancel={() => setEditing(false)}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-background p-0 text-foreground"
      >
        {editing && (
          <OnboardingFlow
            editField={editField}
            initial={answers}
            onClose={() => setEditing(false)}
          />
        )}
      </dialog>
      <Hero
        label="Perfil"
        title={profile.name ?? "Mi espacio"}
        caption="ATHENE 2.0 · Versión de prueba"
        flower="magnolia"
      />
      <Security state={state} />
      <section className="stack">
        <h2>Mi experiencia</h2>
        <label>
          Estilo
          <select
            value={state.settings?.look ?? "jardin"}
            onChange={(e) => preferences({ look: e.target.value })}
          >
            <option value="jardin">Jardín de días</option>
            <option value="herbario">Herbario</option>
            <option value="cuaderno">Cuaderno</option>
          </select>
        </label>
        <label>
          Etapa personal · opcional
          <select
            value={state.settings?.stage ?? ""}
            onChange={(e) => preferences({ stage: e.target.value })}
          >
            <option value="">Sin indicar</option>
            {[
              "Adolescencia",
              "Ciclos menstruales",
              "Anticoncepción",
              "Embarazo",
              "Posparto",
              "Lactancia",
              "Perimenopausia",
              "Menopausia",
              "Otra",
            ].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <p className="hint">
          Podés pausar el contador en cualquier etapa. Se conservan tus fechas y podés seguir
          anotando sangrado y síntomas.
        </p>
        <button
          className="setting"
          role="switch"
          aria-checked={!(state.settings?.paused ?? profile.cycleRegularity === "none")}
          onClick={() =>
            preferences({ paused: !(state.settings?.paused ?? profile.cycleRegularity === "none") })
          }
        >
          Seguimiento del ciclo{" "}
          <strong>
            {(state.settings?.paused ?? profile.cycleRegularity === "none") ? "Pausado" : "Activo"}
          </strong>
        </button>
      </section>
      <details className="fold">
        <summary>Mis respuestas personales</summary>
        <section aria-labelledby="answers" className="flex flex-col gap-5">
          <SectionHeading
            id="answers"
            title="Tus respuestas"
            action={
              <button
                type="button"
                onClick={() => {
                  setEditField(undefined);
                  setEditing(true);
                }}
                className={buttonStyles.secondary}
              >
                Editar
              </button>
            }
          />
          <dl className="flex flex-col border-t border-border">
            {QUESTIONS.filter((q) => !q.when || q.when(profile)).map((q) => (
              <div
                key={q.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 border-b border-border py-3"
              >
                <dt className="text-sm text-muted-foreground">{q.title}</dt>
                <dd className="col-start-1 text-base">{answerLabel(profile, q.id)}</dd>
                <dd className="col-start-2 row-start-1 row-span-2">
                  <button
                    type="button"
                    className="grid size-11 place-items-center rounded-full text-primary hover:bg-muted"
                    aria-label={`Editar respuesta a «${q.title}»`}
                    onClick={() => {
                      setEditField(q.id);
                      setEditing(true);
                    }}
                  >
                    <Pencil className="size-4" aria-hidden />
                  </button>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </details>
      <section aria-labelledby="appearance" className="flex flex-col gap-4">
        <SectionHeading id="appearance" title="Apariencia" />
        <div>
          <ThemeToggle withLabels />
          <FeedbackSettings />
        </div>
      </section>

      <section aria-labelledby="privacy" className="flex flex-col gap-4">
        <SectionHeading id="privacy" title="Exportar o borrar" />
        <p className="leading-relaxed text-muted-foreground text-pretty">
          Los datos se guardan en este dispositivo. Si borrás el almacenamiento de la app o del
          navegador, se pierden. Usá datos de prueba.
        </p>
        <Note>
          La descarga incluye tus respuestas y registros en un archivo JSON sin cifrar. Guardalo en
          un lugar privado.
        </Note>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  "Este archivo contiene todas tus notas sin protección. ¿Descargar igual?",
                )
              )
                download();
            }}
            className={buttonStyles.secondary}
          >
            Descargar JSON sin cifrar
          </button>
          <ConfirmDelete
            title="Borrar todos mis datos"
            trigger="Borrar todos mis datos"
            onConfirm={clearState}
          >
            Se borrarán tu perfil, tus controles y tus registros de ciclo y diario en este
            dispositivo. Se eliminará también el original de recuperación, si existe. Las copias
            externas no se borran. No se puede deshacer.
          </ConfirmDelete>
        </div>
        <Note>
          ATHENE no realiza diagnósticos ni reemplaza la consulta con una profesional de la salud.
        </Note>
      </section>
    </div>
  );
}
