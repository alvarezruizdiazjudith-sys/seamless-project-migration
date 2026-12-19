import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { PHASES, type CycleInsight } from "@/lib/cycle";
import { formatRange, isISODate } from "@/lib/dates";
import { addPeriodStart } from "@/lib/actions";
import { buttonStyles, Eyebrow, Note } from "../primitives";

export function CycleSummary({ insight, today }: { insight: CycleInsight; today: string }) {
  if (insight.status === "not-tracking") {
    return (
      <div className="flex flex-col gap-3">
        <Eyebrow>Tu ciclo</Eyebrow>
        <p className="font-serif text-3xl leading-tight text-balance">
          Indicaste que no menstruás actualmente.
        </p>
        <p className="leading-relaxed text-muted-foreground text-pretty">
          Igual podés registrar síntomas, dolor y bienestar en tu diario. Si vuelve el sangrado,
          registralo y vamos a estimar tu ciclo.
        </p>
        <Link to="/diario" className={`${buttonStyles.secondary} self-start`}>
          Ir al diario
        </Link>
      </div>
    );
  }

  if (insight.status === "no-data") {
    return <FirstPeriodForm today={today} />;
  }

  const elapsed = insight.nextWindow[1] < today;
  const phase = insight.phase ? PHASES[insight.phase] : null;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Eyebrow>Fase estimada de hoy</Eyebrow>
        <p className="font-serif text-4xl font-medium leading-tight">
          {phase ? phase.label : "Ciclo más largo de lo estimado"}
        </p>
        <p className="leading-relaxed text-muted-foreground text-pretty">
          {phase
            ? phase.description
            : "Los ciclos pueden variar. Si empezó tu menstruación, registrala para ajustar la estimación."}
        </p>
      </div>
      <dl className="grid grid-cols-2 gap-4 border-t border-border pt-4 text-sm">
        <div className="flex flex-col gap-1">
          <dt className="text-muted-foreground">
            {elapsed ? "Estimación anterior" : "Próximo inicio estimado"}
          </dt>
          <dd className="font-medium">Entre {formatRange(...insight.nextWindow)}</dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-muted-foreground">Confianza de la estimación</dt>
          <dd className="font-medium capitalize">{insight.confidence}</dd>
        </div>
      </dl>
      <Note>
        {insight.confidence === "baja"
          ? "Con pocos registros o ciclos variables la estimación es amplia. Mejora con cada inicio que registres. "
          : ""}
        No es un método anticonceptivo ni un diagnóstico.
      </Note>
    </div>
  );
}

function FirstPeriodForm({ today }: { today: string }) {
  const [date, setDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!isISODate(date) || date > today) {
          setError("Elegí una fecha válida que no sea futura.");
          return;
        }
        addPeriodStart(date);
      }}
    >
      <Eyebrow>Empecemos</Eyebrow>
      <p className="font-serif text-3xl leading-tight text-balance">
        ¿Cuándo empezó tu última menstruación?
      </p>
      <label className="flex flex-col gap-2 text-sm">
        <span className="text-muted-foreground">Fecha de inicio</span>
        <input
          type="date"
          required
          max={today}
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            setError(null);
          }}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "first-period-error" : undefined}
          className="min-h-11 w-full min-w-0 text-base rounded-md border border-border bg-surface px-3 text-foreground"
        />
      </label>
      {error && (
        <p id="first-period-error" role="alert" className="text-sm text-primary">
          {error}
        </p>
      )}
      <button type="submit" className={`${buttonStyles.primary} sm:self-start`}>
        Guardar fecha
      </button>
      <Note>Con una fecha alcanza para una primera estimación, aunque será aproximada.</Note>
    </form>
  );
}
