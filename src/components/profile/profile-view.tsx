import { Security } from "./security";
import { preferences, setFollowup } from "@/lib/actions";
import { selectedTopics, topics } from "@/lib/follow-up";
import { Hero } from "../garden";
import { useLayoutEffect, useRef, useState } from "react";
import { Pencil, ClipboardList, ChevronRight } from "lucide-react";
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
  const paused = state.settings?.paused ?? profile.cycleRegularity === "none";
  const selected = selectedTopics(profile);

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
    <div className="flex max-w-2xl flex-col gap-6">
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
      <Hero label="Mi perfil" title={profile.name ?? "Mi espacio"} flower="magnolia" />
      <div className="inset-list">
        <button
          className="row-link"
          type="button"
          aria-haspopup="dialog"
          onClick={() => {
            setEditField(undefined);
            setEditing(true);
          }}
        >
          <ClipboardList aria-hidden />
          <span className="flex-1">
            <strong>Encuesta inicial</strong>
            <span className="hint block">Completar o revisar mis respuestas</span>
          </span>
          <ChevronRight aria-hidden />
        </button>
      </div>
      <Security state={state} />
      <section aria-labelledby="followup-settings">
        <h2 className="kicker" id="followup-settings">Mis seguimientos</h2>
        <div className="inset-list">
          {topics.map((topic) => {
            const active = selected.includes(topic);
            return (
              <button
                key={topic}
                type="button"
                className="setting followup-switch"
                role="switch"
                aria-checked={active}
                aria-describedby="followup-help"
                onClick={() => setFollowup(topic, !active)}
              >
                {topic === "vph" ? "VPH" : "Endometriosis"}
                <strong aria-hidden>{active ? "Activo" : "Oculto"}</strong>
              </button>
            );
          })}
        </div>
        <p className="hint mt-2" id="followup-help">
          Elegí qué seguimientos querés ver. Ocultarlos no borra tus registros; podés volver a activarlos cuando quieras.
          {state.settings?.discreet && " En la portada discreta se agrupan bajo Salud."}
        </p>
      </section>
      <section>
        <h2 className="kicker">Preferencias</h2>
        <div className="inset-list">
          <button
            type="button"
            className="setting"
            role="switch"
            aria-checked={!paused}
            aria-describedby={paused ? "cycle-paused" : undefined}
            onClick={() => preferences({ paused: !paused })}
          >
            Seguimiento del ciclo
            <strong aria-hidden>{paused ? "Pausado" : "Activo"}</strong>
          </button>
          {paused && (
            <p className="hint pb-3" id="cycle-paused">
              Conservás tu historial y podés seguir registrando síntomas y sangrado.
            </p>
          )}
          <button type="button" className="setting" role="switch" aria-checked={!state.settings?.hideHomeWeek} onClick={() => preferences({hideHomeWeek: !state.settings?.hideHomeWeek})}>Semana en Hoy <strong>{state.settings?.hideHomeWeek ? "Oculta" : "Visible"}</strong></button>
          <button type="button" className="setting" role="switch" aria-checked={!state.settings?.hideHomeCycle} onClick={() => preferences({hideHomeCycle: !state.settings?.hideHomeCycle})}>Ciclo o diario en Hoy <strong>{state.settings?.hideHomeCycle ? "Oculto" : "Visible"}</strong></button>
          <details className="fold">
            <summary>Mis respuestas personales</summary>
            <section aria-labelledby="answers" className="flex flex-col gap-5">
              <SectionHeading id="answers" title="Tus respuestas" />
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
        </div>
      </section>
      <p className="hint">{import.meta.env["VITE_ATHENE_VARIANT"] === "beta" ? "ATHENE Beta" : "ATHENE"} 2.8.1 · Versión de prueba</p>
      <section aria-labelledby="appearance" className="flex flex-col gap-4">
        <SectionHeading id="appearance" title="Apariencia" />
        <div>
          <ThemeToggle withLabels />
          <div className="accessibility-settings">
            <label htmlFor="athene-text-size">Tamaño del texto</label>
            <select id="athene-text-size" value={state.settings?.textScale??"normal"} onChange={e=>preferences({textScale:e.target.value as "normal"|"large"|"extra"})}>
              <option value="normal">Habitual</option><option value="large">Grande</option><option value="extra">Extra grande</option>
            </select>
            <button className="setting" type="button" role="switch" aria-checked={!!state.settings?.extraContrast} onClick={()=>preferences({extraContrast:!state.settings?.extraContrast})}>Mayor contraste <strong>{state.settings?.extraContrast?"Activo":"Inactivo"}</strong></button>
          </div>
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
