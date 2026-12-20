import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Lock } from "lucide-react";
import { QUESTIONS, type Question } from "@/lib/onboarding";
import { rankModules } from "@/lib/personalization";
import { saveProfile } from "@/lib/actions";
import { emptyAnswers, type Answers } from "@/lib/types";
import { cn } from "@/lib/cn";
import { Botanical } from "../botanical";
import { Wordmark } from "../app-shell";
import { buttonStyles, Eyebrow, Note } from "../primitives";

type Stage = "intro" | "questions" | "summary";

export function OnboardingFlow({
  initial,
  onClose,
  editField,
}: {
  initial?: Answers;
  onClose?: () => void;
  editField?: keyof Answers | undefined;
}) {
  const [failed, setFailed] = useState(false);
  const [baseline] = useState(initial);
  const [stage, setStage] = useState<Stage>(initial ? "questions" : "intro");
  const [answers, setAnswers] = useState<Answers>(initial ?? emptyAnswers);
  const [index, setIndex] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const steps = useMemo(
    () => QUESTIONS.filter((q) => (editField ? q.id === editField : !q.when || q.when(answers))),
    [answers, editField],
  );
  const question = (steps[Math.min(index, steps.length - 1)] ?? QUESTIONS[0]) as Question;

  useLayoutEffect(() => {
    const heading = headingRef.current;
    heading?.closest("[data-onboarding-page]")?.scrollIntoView({ block: "start" });
    heading?.focus({ preventScroll: true });
    const panel = heading?.closest("fieldset");
    if (!panel) return;
    const updateFade = () =>
      panel.toggleAttribute(
        "data-more",
        panel.scrollHeight - panel.clientHeight - panel.scrollTop > 4,
      );
    const observer = new ResizeObserver(updateFade);
    observer.observe(panel);
    for (const el of panel.children) observer.observe(el);
    panel.addEventListener("scroll", updateFade, { passive: true });
    return () => {
      observer.disconnect();
      panel.removeEventListener("scroll", updateFade);
    };
  }, [stage, index]);

  const [reverse, setReverse] = useState(false);
  const next = () => {
    setReverse(false);
    if (index >= steps.length - 1) setStage("summary");
    else setIndex(index + 1);
  };
  const back = () => {
    setReverse(true);
    if (index === 0) {
      if (onClose) onClose();
      else setStage("intro");
    } else setIndex(index - 1);
  };
  useLayoutEffect(() => {
    if (stage === "intro") return;
    const handleBack = (event: Event) => {
      event.preventDefault();
      setReverse(true);
      if (stage === "summary") setStage("questions");
      else back();
    };
    window.addEventListener("athene-back", handleBack, true);
    return () => window.removeEventListener("athene-back", handleBack, true);
  });

  const skip = () => {
    if (initial) {
      setAnswers((a) => ({ ...a, [question.id]: initial[question.id] }));
      return next();
    }
    const q = question;
    setAnswers((a) => ({ ...a, [q.id]: q.kind === "multi" ? [] : null }));
    next();
  };
  const finish = () => {
    if (
      (baseline && JSON.stringify(baseline) !== JSON.stringify(initial)) ||
      !saveProfile(answers)
    ) {
      setFailed(true);
      return;
    }
    if (!initial) window.scrollTo(0, 0);
    onClose?.();
  };

  if (stage === "intro") {
    return <Intro headingRef={headingRef} onStart={() => setStage("questions")} />;
  }

  if (stage === "summary" && failed)
    return (
      <div role="alert" className="stack p-6">
        No pudimos guardar. Revisá el espacio disponible o si cambió tu perfil en otra ventana.
        <button onClick={() => setFailed(false)}>Volver al resumen</button>
        <button onClick={onClose}>Cancelar</button>
      </div>
    );
  if (stage === "summary") {
    return (
      <Summary
        headingRef={headingRef}
        answers={answers}
        onBack={() => {
          setReverse(true);
          setStage("questions");
        }}
        onFinish={finish}
        editing={Boolean(initial)}
      />
    );
  }

  const value = answers[question.id];
  const answered = Array.isArray(value) ? value.length > 0 : Boolean(value);

  const isName = question.kind === "text";
  return (
    <div data-onboarding-page className="flex h-dvh flex-col bg-background">
      {failed && <p role="alert">No pudimos guardar. Volvé a intentarlo.</p>}
      <header className="mx-auto grid w-full max-w-5xl grid-cols-[1fr_auto_1fr] items-center gap-1 px-2 pt-2 md:px-8 md:pt-5">
        <button
          type="button"
          onClick={back}
          className={cn(buttonStyles.ghost, "justify-self-start")}
        >
          <ArrowLeft aria-hidden className="size-4" />
          {index === 0 && onClose ? "Cancelar" : "Atrás"}
        </button>
        <p className="text-xs text-muted-foreground" aria-live="polite">
          <span className="sr-only">Pregunta </span>
          {editField ? "Perfil" : `${index + 1} de ${steps.length}`}
        </p>
        <button
          type="button"
          onClick={
            editField
              ? () => setAnswers((a) => ({ ...a, [editField]: emptyAnswers[editField] }))
              : skip
          }
          className={cn(buttonStyles.ghost, "justify-self-end text-primary")}
        >
          {editField ? "Limpiar" : initial ? "Conservar" : "Omitir"}
        </button>
      </header>
      <div
        className="mx-auto mt-1 h-0.5 shrink-0 md:mt-3 w-full max-w-5xl px-5 md:px-8"
        aria-hidden
      >
        <div className="h-0.5 w-full bg-border">
          <div
            className="h-0.5 bg-primary transition-[width] duration-500"
            style={{ width: `${((index + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>

      <div
        key={question.id}
        data-step={reverse ? "back" : "forward"}
        role={initial ? undefined : "main"}
        className="mx-auto grid min-h-0 w-full max-w-5xl flex-1 grid-cols-1 grid-rows-[minmax(0,1fr)] px-5 md:py-5 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center md:gap-14 md:px-8"
      >
        <div className="hidden md:block">
          <Botanical
            name={question.illustration}
            className="mx-auto max-h-[60vh] w-auto"
            priority
          />
        </div>

        <form
          className="-mx-3 flex min-h-0 min-w-0 flex-col px-3 md:max-h-full md:gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (editField) finish();
            else next();
          }}
        >
          <fieldset
            aria-labelledby="question-title"
            data-layout={isName ? "name" : "choices"}
            className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 [&>*]:shrink-0 overflow-y-auto overscroll-contain py-4 md:flex-initial md:gap-5 md:py-0"
          >
            <div className="question-intro flex items-center gap-3">
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <Eyebrow className="text-primary">{question.section}</Eyebrow>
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
                className="question-art shrink-0 md:hidden"
                priority
                sizes={isName ? "70vw" : "35vw"}
              />
            </div>

            {question.help && (
              <p className="question-help leading-relaxed text-muted-foreground text-pretty">
                {question.help}
              </p>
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
            disabled={!editField && question.kind !== "text" && !answered}
            className={cn(
              buttonStyles.primary,
              "my-3 w-full min-h-12 shrink-0 md:my-0 md:w-auto md:self-start",
            )}
          >
            {editField ? (
              <>
                Guardar <Check aria-hidden className="size-4" />
              </>
            ) : (
              <>
                Continuar <ArrowRight aria-hidden className="size-4" />
              </>
            )}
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
          enterKeyHint="next"
          maxLength={40}
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(e.target.value.trim() ? e.target.value : null)}
          placeholder="Tu nombre"
          className="min-h-14 w-full min-w-0 border-b border-primary/45 bg-transparent max-md:text-center font-serif text-3xl outline-none placeholder:text-muted-foreground focus:border-primary"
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
                "flex min-h-14 cursor-pointer items-center gap-3 px-2 py-3 transition-colors has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ring",
                checked
                  ? "bg-accent/50 text-primary font-medium"
                  : "text-foreground hover:bg-muted/50",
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
                {checked &&
                  (multi ? (
                    <Check className="size-4 text-primary-foreground" strokeWidth={3} />
                  ) : (
                    <span className="size-2 rounded-full bg-primary-foreground" />
                  ))}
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
            className={cn(buttonStyles.primary, "w-full min-h-12 md:w-auto md:self-start")}
          >
            Comenzar
          </button>
          <Note>
            Versión de prueba. Tus respuestas se guardan en este dispositivo sin cifrado propio.
            Evitá usar datos médicos reales. ATHENE no realiza diagnósticos ni reemplaza la consulta
            con una profesional de la salud.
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
      className="mx-auto grid min-h-dvh grid-cols-1 w-full max-w-5xl items-center gap-4 px-5 py-5 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14 md:px-8"
    >
      <div className="mx-auto w-full max-w-sm">
        <Botanical name="camelia" className="max-md:h-36" priority />
      </div>
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-3">
          <Eyebrow>Listo</Eyebrow>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="font-serif text-4xl md:text-5xl font-medium leading-tight text-balance outline-none"
          >
            {answers.name ? `Gracias, ${answers.name}.` : "Gracias."} Estos son tus temas
            destacados.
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
