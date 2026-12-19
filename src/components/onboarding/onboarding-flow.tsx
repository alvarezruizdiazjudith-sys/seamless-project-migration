import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Lock } from "lucide-react";
import { QUESTIONS, type Question } from "@/lib/onboarding";
import { rankModules } from "@/lib/personalization";
import { saveProfile } from "@/lib/actions";
import { emptyAnswers, type Answers } from "@/lib/types";
import { cn } from "@/lib/cn";
import { Botanical } from "../botanical";
import { Wordmark } from "../app-shell";
import { buttonStyles, Eyebrow, Note } from "../primitives";

type Stage = "intro" | "questions" | "summary";

export function OnboardingFlow({ initial, onClose }: { initial?: Answers; onClose?: () => void }) {
  const [stage, setStage] = useState<Stage>(initial ? "questions" : "intro");
  const [answers, setAnswers] = useState<Answers>(initial ?? emptyAnswers);
  const [index, setIndex] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const steps = useMemo(() => QUESTIONS.filter((q) => !q.when || q.when(answers)), [answers]);
  const question = (steps[Math.min(index, steps.length - 1)] ?? QUESTIONS[0]) as Question;

  useLayoutEffect(() => {
    const heading = headingRef.current;
    heading?.closest("[data-onboarding-page]")?.scrollIntoView({ block: "start" });
    heading?.focus({ preventScroll: true });
  }, [stage, index]);

  const next = () => {
    if (index >= steps.length - 1) setStage("summary");
    else setIndex(index + 1);
  };
  const back = () => {
    if (index === 0) {
      if (onClose) onClose();
      else setStage("intro");
    } else setIndex(index - 1);
  };
  const skip = () => {
    const q = question;
    setAnswers((a) => ({ ...a, [q.id]: q.kind === "multi" ? [] : null }));
    next();
  };
  const finish = () => {
    saveProfile(answers);
    onClose?.();
  };

  if (stage === "intro") {
    return <Intro headingRef={headingRef} onStart={() => setStage("questions")} />;
  }

  if (stage === "summary") {
    return (
      <Summary
        headingRef={headingRef}
        answers={answers}
        onBack={() => setStage("questions")}
        onFinish={finish}
        editing={Boolean(initial)}
      />
    );
  }

  const value = answers[question.id];
  const answered = Array.isArray(value) ? value.length > 0 : Boolean(value);

  return (
    <div data-onboarding-page className="flex h-dvh flex-col bg-background">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-1 px-3 pt-2 md:px-8 md:pt-5">
        <button type="button" onClick={back} className={buttonStyles.ghost}>
          <ArrowLeft aria-hidden className="size-4" />
          {index === 0 && onClose ? "Cancelar" : "Atrás"}
        </button>
        <p className="text-xs text-muted-foreground" aria-live="polite">
          <span className="sr-only">Pregunta </span>
          {index + 1} de {steps.length}
        </p>
        <button type="button" onClick={skip} className={buttonStyles.ghost}>
          Omitir
        </button>
      </header>
      <div className="mx-auto mt-1 h-px shrink-0 md:mt-3 w-full max-w-5xl px-5 md:px-8" aria-hidden>
        <div className="h-px w-full bg-border">
          <div
            className="h-px bg-primary transition-[width] duration-500"
            style={{ width: `${((index + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>

      <div
        key={question.id}
        className="mx-auto grid min-h-0 w-full max-w-5xl flex-1 grid-cols-1 grid-rows-[minmax(0,1fr)] px-4 md:py-5 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center md:gap-14 md:px-8"
      >
        <div className="hidden md:block">
          <Botanical
            name={question.illustration}
            className="mx-auto max-h-[60vh] w-auto"
            priority
          />
        </div>

        <form
          className="flex min-h-0 min-w-0 flex-col md:max-h-full md:gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            next();
          }}
        >
          <fieldset
            aria-labelledby="question-title"
            className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 [&>*]:shrink-0 overflow-y-auto overscroll-contain py-4 md:flex-initial md:gap-5 md:py-0"
          >
            <div className="flex items-start gap-3">
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <Eyebrow>{question.section}</Eyebrow>
                <h1
                  id="question-title"
                  ref={headingRef}
                  tabIndex={-1}
                  className="font-serif text-[clamp(1.75rem,8vw,2.25rem)] font-medium leading-[1.1] text-balance outline-none md:text-5xl"
                >
                  {question.title}
                </h1>
              </div>
              <Botanical
                name={question.illustration}
                className="size-16 shrink-0 md:hidden"
                sizes="64px"
              />
            </div>

            {question.help && (
              <p className="leading-relaxed text-muted-foreground text-pretty">{question.help}</p>
            )}

            {question.sensitive && (
              <p className="flex items-center gap-2 rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
                <Lock aria-hidden className="size-4 shrink-0" />
                Pregunta sensible. Es opcional y podés cambiarla desde tu perfil.
              </p>
            )}

            <QuestionInput
              question={question}
              value={value}
              onChange={(v) => setAnswers((a) => ({ ...a, [question.id]: v }))}
            />
          </fieldset>

          <button
            type="submit"
            disabled={question.kind !== "text" && !answered}
            className={cn(
              buttonStyles.primary,
              "my-3 w-full shrink-0 md:my-0 md:w-auto md:self-start",
            )}
          >
            Continuar
          </button>
        </form>
      </div>
    </div>
  );
}

function QuestionInput({
  question,
  value,
  onChange,
}: {
  question: Question;
  value: Answers[keyof Answers];
  onChange: (v: string | string[] | null) => void;
}) {
  if (question.kind === "text") {
    return (
      <label className="flex flex-col gap-2">
        <span className="sr-only">{question.title}</span>
        <input
          type="text"
          autoComplete="given-name"
          maxLength={40}
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(e.target.value.trim() ? e.target.value : null)}
          placeholder="Tu nombre"
          className="min-h-14 w-full min-w-0 border-b border-border bg-transparent font-serif text-3xl outline-none placeholder:text-muted-foreground/50 focus:border-primary"
        />
      </label>
    );
  }

  const multi = question.kind === "multi";
  const selected = Array.isArray(value) ? value : value ? [value] : [];

  const toggle = (v: string) => {
    if (!multi) return onChange(v);
    const exclusive = question.exclusive ?? [];
    if (exclusive.includes(v)) return onChange(selected.includes(v) ? [] : [v]);
    const base = selected.filter((s) => !exclusive.includes(s));
    onChange(base.includes(v) ? base.filter((s) => s !== v) : [...base, v]);
  };

  return (
    <ul className="flex flex-col border-t border-border">
      {question.options?.map((o) => {
        const checked = selected.includes(o.value);
        return (
          <li key={o.value} className="border-b border-border">
            <label
              className={cn(
                "flex min-h-14 cursor-pointer items-center gap-4 py-3 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-ring",
                checked ? "text-foreground" : "text-foreground/85 hover:text-foreground",
              )}
            >
              <input
                type={multi ? "checkbox" : "radio"}
                name={question.id}
                value={o.value}
                checked={checked}
                onChange={() => toggle(o.value)}
                className="sr-only"
              />
              <span
                aria-hidden
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center border transition-colors",
                  multi ? "rounded-sm" : "rounded-full",
                  checked ? "border-primary bg-primary" : "border-muted-foreground/60",
                )}
              >
                {checked && (
                  <span
                    className={cn(
                      "bg-primary-foreground",
                      multi ? "size-2 rounded-[1px]" : "size-2 rounded-full",
                    )}
                  />
                )}
              </span>
              <span className="flex flex-col">
                <span className="text-base">{o.label}</span>
                {o.hint && <span className="text-sm text-muted-foreground">{o.hint}</span>}
              </span>
            </label>
          </li>
        );
      })}
    </ul>
  );
}

function Intro({
  headingRef,
  onStart,
}: {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onStart: () => void;
}) {
  return (
    <main
      data-onboarding-page
      className="mx-auto grid min-h-dvh grid-cols-1 w-full max-w-5xl items-center gap-4 px-5 py-5 md:grid-cols-2 md:gap-14 md:px-8"
    >
      <div className="mx-auto w-full max-w-xs md:order-2 md:max-w-sm">
        <Botanical
          name="mujer"
          className="max-h-[28dvh] md:max-h-none"
          priority
          decorative={false}
        />
      </div>
      <div className="flex flex-col gap-6">
        <Wordmark />
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="font-serif text-4xl font-medium leading-[1.05] text-balance outline-none md:text-6xl"
        >
          Tu salud ginecológica, <em className="text-primary">en un solo lugar.</em>
        </h1>
        <p className="max-w-md leading-relaxed text-muted-foreground text-pretty">
          Unas preguntas breves para ordenar tu inicio según lo que te importa. Todas son opcionales
          y podés cambiarlas cuando quieras.
        </p>
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={onStart}
            className={cn(buttonStyles.primary, "self-start")}
          >
            Comenzar
          </button>
          <Note>
            Prototipo: tus respuestas se guardan solo en este dispositivo. ATHENE no realiza
            diagnósticos ni reemplaza la consulta con una profesional de la salud.
          </Note>
        </div>
      </div>
    </main>
  );
}

function Summary({
  headingRef,
  answers,
  onBack,
  onFinish,
  editing,
}: {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  answers: Answers;
  onBack: () => void;
  onFinish: () => void;
  editing: boolean;
}) {
  const top = rankModules({ ...answers, completedAt: "" }).slice(0, 3);
  return (
    <main
      data-onboarding-page
      className="mx-auto grid min-h-dvh grid-cols-1 w-full max-w-5xl items-center gap-10 px-5 py-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14 md:px-8"
    >
      <div className="mx-auto hidden w-full max-w-sm md:block">
        <Botanical name="camelia" priority />
      </div>
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-3">
          <Eyebrow>Listo</Eyebrow>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="font-serif text-4xl md:text-5xl font-medium leading-tight text-balance outline-none"
          >
            {answers.name ? `Gracias, ${answers.name}.` : "Gracias."} Tu inicio va a priorizar:
          </h1>
        </div>
        <ol className="flex flex-col border-t border-border">
          {top.map((m) => (
            <li key={m.id} className="flex flex-col gap-1 border-b border-border py-4">
              <span className="font-serif text-2xl">{m.title}</span>
              <span className="text-sm text-muted-foreground">{m.reason ?? m.description}</span>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={onFinish} className={buttonStyles.primary}>
            {editing ? "Guardar cambios" : "Entrar a ATHENE"}
          </button>
          <button type="button" onClick={onBack} className={buttonStyles.ghost}>
            Revisar respuestas
          </button>
        </div>
      </div>
    </main>
  );
}
