import { SheetHandle } from "../sheet-handle";
import { controlLabel, typeLabel, belongsTo, type Topic } from "@/lib/follow-up";
import { useState, useEffect, useRef } from "react";
import {
  FolderClosed,
  Syringe,
  Stethoscope,
  Plus,
  Pencil,
  Trash2,
  Bell,
  CalendarPlus,
  Ellipsis,
  ChevronRight,
} from "lucide-react";
import { device } from "@/lib/device";
import {
  alertLabels,
  alertTime,
  calendarDates,
  isUpcoming,
  compareVisits,
  type Appointment,
} from "@/lib/appointments";
import { VISIT_ALERTS, type VisitAlert } from "@/lib/types";
import { CalendarDraft } from "./calendar-draft";
import { ConfirmDelete } from "./confirm-delete";
import { addControl, removeControl, editControl } from "@/lib/actions";
import { diffDays, formatDayMonth, isISODate } from "@/lib/dates";
import {
  HPV_STUDIES,
  HPV_VACCINES,
  HPV_DOSES,
  HPV_REASONS,
  CONTROL_TYPES,
  type AppState,
  type Control,
  type ControlType,
} from "@/lib/types";
import { buttonStyles, Note, SectionHeading } from "../primitives";

const groups = {
  Estudios: {
    type: "Test de VPH",
    action: "Agregar estudio",
    icon: FolderClosed,
    empty: "Todavía no hay estudios",
    help: "Acá podés registrar test de VPH, PAP, colposcopías y biopsias cervicales.",
  },
  Vacunas: {
    type: "Vacunación",
    action: "Agregar vacuna",
    icon: Syringe,
    empty: "Todavía no hay vacunas",
    help: "Anotá las dosis que recibiste y los turnos que tengas.",
  },
  Consultas: {
    type: "Consulta ginecológica",
    action: "Agregar consulta",
    icon: Stethoscope,
    empty: "Todavía no hay consultas",
    help: "Agendá una consulta por VPH o anotá cómo te fue.",
  },
} as const;
type Group = keyof typeof groups;
function groupFor(type: ControlType): Group | undefined {
  if (type === "Vacunación") return "Vacunas";
  if (type === "Consulta ginecológica") return "Consultas";
  if (HPV_STUDIES.includes(type)) return "Estudios";
  return undefined;
}

function statusLabel(status: string, group?: Group) {
  if (group !== "Vacunas" && group !== "Consultas") return status;
  const labels: Record<string, string> = {
    Agendado: "Agendada",
    Realizado: group === "Vacunas" ? "Aplicada" : "Realizada",
    Anotado: "Sin confirmar",
    Suspendido: "Suspendida",
    Indicado: "Indicada",
  };
  return labels[status] ?? status;
}

function HpvChoice<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T | undefined;
  onChange: (v: T) => void;
}) {
  return (
    <label className="flex min-w-0 flex-col gap-2 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <select
        required
        className="min-h-12 w-full min-w-0"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value as T)}
      >
        <option disabled value="">
          Elegí una opción
        </option>
        {options.map((x) => (
          <option key={x} value={x}>{x.replace(/HPV/g, "VPH")}</option>
        ))}
      </select>
    </label>
  );
}

function ControlSheet({
  children,
  cancel,
  title,
}: {
  children: React.ReactNode;
  cancel: () => void;
  title: string;
}) {
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = modal.current!;
    const previous = document.activeElement;
    dialog.showModal();
    const back = (e: Event) => {
      if (!e.defaultPrevented && dialog.open) {
        e.preventDefault();
        dialog.close();
      }
    };
    window.addEventListener("athene-back", back);
    return () => {
      window.removeEventListener("athene-back", back);
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      className="sheet control-sheet"
      ref={modal}
      aria-labelledby="form-title"
      onClose={cancel}
    >
      <SheetHandle />
      <h2 id="form-title">{title}</h2>
      {children}
    </dialog>
  );
}

function relative(date: string, today: string) {
  const d = diffDays(date, today);
  if (d === 0) return "Hoy";
  if (d === 1) return "Mañana";
  if (d < 0) return "Pasado";
  if (d < 60) return `En ${d} días`;
  return `En ${Math.round(d / 30)} meses`;
}

/** Reuse the real agenda editor from Hoy without introducing a new data format or form. */
export function AgendaControlDialog({
  state,
  today,
  original,
  close,
  initial,
}: {
  state: AppState;
  today: string;
  original: Control | undefined;
  close: () => void;
  initial?: { type: ControlType; topic: Topic; note: string };
}) {
  const [draft, setDraft] = useState<Appointment>();
  if (draft) return <CalendarDraft appointment={draft} close={close} />;
  return (
    <ControlSheet title={original ? "Editar control" : "Agregar consulta"} cancel={close}>
      <ControlForm
        defaultType={initial?.type ?? "Consulta ginecológica"}
        initialArea={initial?.topic}
        initialNote={initial?.note}
        original={original}
        topic={undefined}
        today={today}
        settings={state.settings}
        onDone={(appointment) => {
          if (appointment) setDraft(appointment);
          else close();
        }}
      />
    </ControlSheet>
  );
}

export function Controls({
  state,
  topic,
  today,
  targetId,
}: {
  state: AppState;
  topic?: Topic;
  today: string;
  targetId?: string;
}) {
  const [draft, setDraft] = useState<Appointment>();
  const [, refresh] = useState(0);
  useEffect(() => {
    const sync = () => refresh((x) => x + 1);
    window.addEventListener("athene-settings", sync);
    return () => window.removeEventListener("athene-settings", sync);
  }, []);
  const [editing, setEditing] = useState<Control>();
  const [limit, more] = useState(12);
  const [adding, setAdding] = useState(false);
  const hpv = topic === "vph";
  const [group, setGroup] = useState<Group>("Estudios");
  const current = groups[group];
  const items = (topic
    ? state.controls.filter((c) => belongsTo(c, topic) && (!hpv || groupFor(c.type) === group))
    : state.controls).filter(c=>!targetId || c.id===targetId);
  const [onlyPending, filterPending] = useState(false);
  const pending = items.filter((c) => c.status === "Resultado pendiente");
  const filtered = onlyPending && pending.length ? pending : items;
  const upcoming = filtered.filter((c) => c.date >= today).sort(compareVisits);
  const past = filtered.filter((c) => c.date < today).sort((a, b) => compareVisits(b, a));

  return (
    <section
      id="control-list"
      aria-labelledby="controls"
      className="flex min-w-0 scroll-mt-24 flex-col gap-5"
    >
      {draft && <CalendarDraft appointment={draft} close={() => setDraft(undefined)} />}
      {hpv && (
        <>
          <div className="care-segments" role="group" aria-label="Mis controles">
            {(Object.keys(groups) as Group[]).map((g) => (
              <button
                key={g}
                aria-pressed={group === g}
                onClick={() => {
                  setGroup(g);
                  filterPending(false);
                  more(12);
                }}
              >
                {g}
              </button>
            ))}
          </div>
          <div className={items.length ? "care-add" : "care-empty"}>
            {!items.length && (
              <>
                <span>
                  <current.icon aria-hidden />
                </span>
                <h2>{current.empty}</h2>
                <p className="hint">{current.help}</p>
              </>
            )}
            <button className="cta" onClick={() => setAdding(true)}>
              <Plus aria-hidden />
              {current.action}
            </button>
          </div>
        </>
      )}
      {hpv && state.controls.some((c) => c.topic === "vph" && !groupFor(c.type)) && (
        <p className="hint">Los registros anteriores de otros tipos siguen en Hoy → Mi agenda.</p>
      )}
      {topic && !hpv && (
        <button className="secondary" onClick={() => setAdding(true)}>
          <Plus aria-hidden />
          Agregar consulta o tratamiento
        </button>
      )}
      {hpv ? (
        <h2 className="sr-only" id="controls">
          {group}
        </h2>
      ) : (
        <SectionHeading
          id="controls"
          title={topic ? "Consultas y tratamientos" : "Turnos y controles"}
          action={
            !topic && (
              <button type="button" onClick={() => setAdding(true)} className={buttonStyles.ghost}>
                <Plus aria-hidden className="size-4" />
                Agregar
              </button>
            )
          }
        />
      )}

      {(adding || editing) && (
        <ControlSheet
          title={editing ? "Editar control" : hpv ? current.action : "Agregar control"}
          cancel={() => {
            setAdding(false);
            setEditing(undefined);
          }}
        >
          <ControlForm
            defaultType={hpv ? current.type : "Consulta ginecológica"}
            key={editing?.id ?? "new"}
            original={editing}
            topic={topic}
            today={today}
            settings={state.settings}
            onDone={(appointment, saved) => {
              if (hpv && saved) setGroup(groupFor(saved) ?? group);
              if (appointment) setDraft(appointment);
              filterPending(false);
              setEditing(undefined);
              setAdding(false);
            }}
          />
        </ControlSheet>
      )}

      <>
        {topic && pending.length > 0 && (
          <button
            className="text-left text-primary underline"
            aria-pressed={onlyPending}
            onClick={() => filterPending(!onlyPending)}
          >
            {onlyPending
              ? "Ver todos los controles"
              : "Ver solo resultados pendientes (" + pending.length + ")"}
          </button>
        )}
        {upcoming.length > 0 ? (
          <ControlList
            settings={state.settings}
            calendar={setDraft}
            showDetails={!!topic}
            edit={setEditing}
            controls={upcoming}
            today={today}
          />
        ) : (
          !past.length &&
          !hpv && (
            <p className="leading-relaxed text-muted-foreground text-pretty">
              {topic
                ? "Podés anotar un turno, una pregunta, un estudio o cómo te fue con un tratamiento."
                : "Agregá una consulta, un estudio o un registro de salud."}
            </p>
          )
        )}
        {past.length > 0 && (
          <details open={topic || targetId ? true : undefined}>
            <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium text-primary">
              Historial médico ({past.length})
            </summary>
            <ControlList
              settings={state.settings}
              calendar={setDraft}
              showDetails={!!topic}
              edit={setEditing}
              controls={past.slice(0, limit)}
              today={today}
            />
            {past.length > limit && <button onClick={() => more(limit + 12)}>Ver más</button>}
          </details>
        )}
      </>
    </section>
  );
}

function ControlList({
  settings,
  calendar,
  showDetails,
  edit,
  controls,
  today,
}: {
  settings: AppState["settings"];
  calendar: (c: Appointment) => void;
  showDetails: boolean;
  edit: (c: Control) => void;
  controls: Control[];
  today: string;
}) {
  return (
    <ul className="care-timeline">
      {controls.map((c) => {
        const scheduled = isUpcoming(c, today);
        const alert = alertTime(c, settings);
        const date = formatDayMonth(c.date) + " de " + c.date.slice(0, 4);
        return (
          <li key={c.id} className={showDetails ? "py-3" : "agenda-entry"}>
            {!showDetails && (
              <div aria-hidden className="stamp">
                <span>
                  {
                    [
                      "Ene",
                      "Feb",
                      "Mar",
                      "Abr",
                      "May",
                      "Jun",
                      "Jul",
                      "Ago",
                      "Sep",
                      "Oct",
                      "Nov",
                      "Dic",
                    ][Number(c.date.slice(5, 7)) - 1]
                  }
                </span>
                {Number(c.date.slice(-2))}
              </div>
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="font-medium">{controlLabel(c)}</span>
              <span className={scheduled && !showDetails ? "sr-only" : "hint"}>
                {!c.status && c.date < today
                  ? "Sin estado registrado"
                  : statusLabel(
                      c.status ?? "Agendado",
                      c.topic === "vph" ? groupFor(c.type) : undefined,
                    )}
              </span>
              <time
                dateTime={c.time ? c.date + "T" + c.time : c.date}
                className="text-sm text-primary"
              >
                {showDetails && c.date >= today && relative(c.date, today) + " · "}
                {date}
                {c.time && " · " + c.time + " h"}
              </time>
              {scheduled && alert && device()?.reminders && (
                <p className="hint flex items-start gap-2">
                  <Bell className="mt-1 size-4 shrink-0" aria-hidden />
                  {!device()?.permitted()
                    ? "Aviso bloqueado. Habilitá las notificaciones de ATHENE en Android."
                    : new Date(alert).getTime() <= Date.now()
                      ? "Ya pasó la hora del aviso."
                      : "Aviso · " +
                        formatDayMonth(alert.slice(0, 10)) +
                        " a las " +
                        alert.slice(11)}
                </p>
              )}
              {showDetails && c.result && <p className="text-sm">Resultado · {c.result}</p>}
              {showDetails && c.nextStep && <p className="text-sm">Próximo paso · {c.nextStep}</p>}
              {!showDetails && (c.result || c.nextStep) && (
                <span className="hint">Datos del informe disponibles al editar</span>
              )}
              {c.note && <p className="text-sm leading-relaxed text-muted-foreground">{c.note}</p>}
            </div>
            <details className="agenda-options">
              <summary aria-label={"Opciones de " + controlLabel(c) + " del " + date}>
                <Ellipsis aria-hidden />
              </summary>
              <div className="visit-actions">
                <button
                  type="button"
                  aria-haspopup="dialog"
                  className="text-primary"
                  onClick={(event) => {
                    event.currentTarget.closest("details")?.removeAttribute("open");
                    edit(c);
                  }}
                >
                  <Pencil aria-hidden className="size-4" /> Editar
                </button>
                <ConfirmDelete
                  title={`Borrar ${controlLabel(c)} del ${date}`}
                  onConfirm={() => removeControl(c.id)}
                  trigger={
                    <>
                      <Trash2 aria-hidden className="size-4" /> Borrar
                    </>
                  }
                >
                  Se borrará el control con sus notas y resultados de la agenda y del seguimiento.
                  Si lo copiaste a Google Calendar, borralo allí también.
                </ConfirmDelete>
              </div>
            </details>
            {scheduled && (
              <button
                type="button"
                className="visit-calendar"
                aria-haspopup="dialog"
                onClick={() => calendar({ date: c.date, ...(c.time && { time: c.time }) })}
              >
                <CalendarPlus className="size-5 shrink-0" aria-hidden />
                Agregar a Google Calendar {!showDetails && <ChevronRight size={16} aria-hidden />}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function ControlForm({
  defaultType,
  initialArea,
  initialNote,
  settings,
  original,
  topic,
  today,
  onDone,
}: {
  defaultType: ControlType;
  initialArea?: Topic | undefined;
  initialNote?: string | undefined;
  original: Control | undefined;
  topic: Topic | undefined;
  today: string;
  settings: AppState["settings"];
  onDone: (appointment?: Appointment, saved?: ControlType) => void;
}) {
  const bridge = device();
  const [time, setTime] = useState(original?.time ?? "");
  const [reminder, setReminder] = useState<VisitAlert | undefined>(original?.reminder);
  const [exportEvent, setExportEvent] = useState(false);
  const [selectedStatus, setStatus] = useState(original?.status ?? (initialNote ? "Anotado" : undefined));
  const [type, setType] = useState<ControlType>(original?.type ?? defaultType);
  const [area, setArea] = useState<Control["topic"]>(original?.topic ?? topic ?? initialArea);
  const group = area === "vph" ? groupFor(type) : undefined;
  const [hpvVaccine, setVaccine] = useState(original?.hpvVaccine);
  const [hpvDose, setDose] = useState(original?.hpvDose);
  const [hpvReason, setReason] = useState(original?.hpvReason);
  const [result, setResult] = useState(original?.result ?? "");
  const [nextStep, setNextStep] = useState(original?.nextStep ?? "");
  const [date, setDate] = useState(original?.date ?? "");
  const status =
    selectedStatus ??
    (["Pregunta", "Alergia", "Antecedente"].includes(type) || (date && date < today)
      ? "Anotado"
      : "Agendado");
  const appointment = { date, ...(time && { time }), status, ...(reminder && { reminder }) };
  const scheduling = status === "Agendado" && (!date || date >= today);
  const at = date && alertTime(appointment, settings);
  const [note, setNote] = useState(original?.note ?? initialNote ?? "");
  const [error, setError] = useState<string | null>(null);
  const field =
    "min-h-12 w-full min-w-0 text-base rounded-md border border-border bg-surface px-3 text-foreground";

  return (
    <form
      className="flex flex-col gap-4 rounded-lg bg-muted p-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (
          !isISODate(date) ||
          (date > today &&
            (["Realizado", "Revisado", "Resultado pendiente"].includes(status) || result.trim()))
        ) {
          setError("Revisá la fecha. Un control realizado no puede estar en el futuro.");
          return;
        }
        if (type === "Pregunta" && !note.trim()) {
          setError("Escribí la pregunta que querés recordar.");
          return;
        }
        if ((scheduling || time) && !calendarDates(appointment)) {
          setError("Revisá la hora del turno.");
          return;
        }
        const future = isUpcoming(appointment, today);
        if (scheduling && !future && (exportEvent || (reminder && reminder !== "off"))) {
          setError("La hora del turno ya pasó. Revisá la fecha o la hora.");
          return;
        }
        if (
          future &&
          reminder &&
          reminder !== "off" &&
          (!at || new Date(at).getTime() <= Date.now())
        ) {
          setError("Ese aviso quedaría en el pasado. Elegí otro horario o Sin aviso.");
          return;
        }
        const record = {
          ...(time && { time }),
          ...(scheduling && reminder && { reminder }),
          type,
          date,
          status,
          note: note.trim(),
          ...(area && { topic: area }),
          ...(group === "Vacunas" && hpvVaccine && hpvDose && { hpvVaccine, hpvDose }),
          ...(group === "Consultas" && hpvReason && { hpvReason }),
          ...(result.trim() && { result: result.trim() }),
          ...(nextStep.trim() && { nextStep: nextStep.trim() }),
        };
        if (
          !(original ? editControl({ ...record, id: original.id }, original) : addControl(record))
        ) {
          setError("No se guardó. Revisá tus datos y volvé a intentar.");
          return;
        }
        if (
          future &&
          at &&
          new Date(at).getTime() > Date.now() &&
          bridge?.reminders &&
          !bridge.permitted()
        )
          bridge.reminders("", true);
        onDone(future && exportEvent ? { date, ...(time && { time }) } : undefined, type);
      }}
    >
      {initialNote && <p className="hint">Este registro no reserva un turno. Cambiá el estado a Agendado cuando lo confirmes con el equipo.</p>}
      <div className="grid grid-cols-1 gap-4">
        {group === "Vacunas" ? (
          <>
            <HpvChoice
              label="Vacuna contra el VPH"
              options={HPV_VACCINES}
              value={hpvVaccine}
              onChange={setVaccine}
            />
            <p className="hint">
              Según tu carnet: Cervarix (bivalente), Gardasil (tetravalente) o Gardasil 9
              (nonavalente).
            </p>
            <HpvChoice label="Dosis" options={HPV_DOSES} value={hpvDose} onChange={setDose} />
            <details className="text-sm leading-relaxed">
              <summary className="min-h-11 py-3 font-medium text-primary">
                Esquemas en Argentina
              </summary>
              <p>
                El calendario indica una dosis a los 11 años. Para quienes pueden recuperar el
                esquema, corresponde una dosis hasta los 20 años o dos si lo inician entre los 21 y
                26 años (meses 0 y 6).
              </p>
              <p className="my-2">
                Entre los 11 y 26 años, en situaciones específicas como VIH o trasplante, se indican
                tres dosis (meses 0, 2 y 6). Confirmá tu esquema en el vacunatorio con tu carnet.
              </p>
              <a
                className="text-primary underline"
                target="_blank"
                rel="noreferrer"
                href="https://www.argentina.gob.ar/salud/vacunas/vph"
              >
                Consultar al Ministerio de Salud ↗
              </a>
            </details>
          </>
        ) : group === "Consultas" ? (
          <>
            <HpvChoice
              label="Motivo de la consulta"
              options={HPV_REASONS}
              value={hpvReason}
              onChange={setReason}
            />
          </>
        ) : (
          <label className="flex flex-col gap-2 text-sm">
            <span className="text-muted-foreground">
              {group === "Estudios" ? "Tipo de estudio" : "Tipo"}
            </span>
            <select
              value={type}
              onChange={(e) => {
                setType(e.target.value as ControlType);
                if (["Pregunta", "Alergia", "Antecedente"].includes(e.target.value))
                  setStatus("Anotado");
                else if (status === "Anotado") setStatus(undefined);
              }}
              className={field}
            >
              {(group === "Estudios" ? HPV_STUDIES : CONTROL_TYPES).map((t) => (
                <option key={t} value={t}>
                  {typeLabel(t)}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="flex flex-col gap-2 text-sm">
          <span className="text-muted-foreground">Fecha</span>
          <input
            type="date"
            required
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setError(null);
            }}
            aria-invalid={Boolean(error)}
            className={field}
          />
        </label>
      </div>
      <label className="flex flex-col gap-2 text-sm">
        Estado
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          {[
            "Agendado",
            "Indicado",
            "Realizado",
            "Resultado pendiente",
            "Revisado",
            "En curso",
            "Suspendido",
            "Anotado",
          ]
            .filter(
              (x) =>
                x === status ||
                !group ||
                (x !== "En curso" &&
                  (group === "Estudios" || !["Resultado pendiente", "Revisado"].includes(x))),
            )
            .map((x) => (
              <option key={x} value={x}>
                {statusLabel(x, group)}
              </option>
            ))}
        </select>
      </label>
      {scheduling && (
        <Note>
          Las fechas las define tu profesional. Los avisos de ATHENE son opcionales y Android puede
          demorarlos.
        </Note>
      )}
      {(scheduling || time) && (
        <div className="visit-options">
          <label>
            Hora local (opcional)
            <input
              type="time"
              value={time}
              onChange={(e) => {
                setTime(e.target.value);
                if (!e.target.value && reminder && !["off", "previous"].includes(reminder))
                  setReminder(undefined);
                setError(null);
              }}
              className={field}
            />
          </label>
          {scheduling && bridge?.reminders && (
            <>
              <label>
                Recordatorio en ATHENE
                <select
                  value={reminder ?? ""}
                  onChange={(e) => {
                    setReminder((e.target.value || undefined) as VisitAlert | undefined);
                    setError(null);
                  }}
                >
                  <option value="">
                    {settings?.visits
                      ? "Según Perfil · " + (settings.time ?? "09:00")
                      : "Según Perfil · sin aviso"}
                  </option>
                  {VISIT_ALERTS.filter((v) => time || v === "off" || v === "previous").map((v) => (
                    <option key={v} value={v}>
                      {alertLabels[v]}
                    </option>
                  ))}
                </select>
              </label>
              {!time && (
                <p className="hint">Agregá la hora para elegir un aviso en minutos u horas.</p>
              )}
              {date && time && !reminder && settings?.visits && !at && (
                <p className="hint">
                  El horario de Perfil es posterior al turno. Elegí otro aviso para recibirlo antes.
                </p>
              )}
              {at && <p className="hint">El aviso es discreto. Android puede demorarlo.</p>}
            </>
          )}
          {scheduling && (
            <label className="visit-google">
              <input
                type="checkbox"
                checked={exportEvent}
                onChange={(e) => setExportEvent(e.target.checked)}
              />
              <span>
                Agregar a Google Calendar
                <span className="hint block">
                  Al guardar, revisá el evento «Turno personal» antes de compartirlo.
                  {!time && " Sin hora, ocupa todo el día."}
                </span>
              </span>
            </label>
          )}
        </div>
      )}
      {original && (
        <p className="hint">
          Si ya lo agregaste a Google Calendar, actualizá también el evento allí.
        </p>
      )}
      {(!topic || original) && !original?.hpvReason && !original?.hpvVaccine && (
        <label>
          Seguimiento
          <select
            value={area ?? ""}
            onChange={(e) => setArea((e.target.value || undefined) as Control["topic"])}
          >
            <option value="">Según el tipo de estudio</option>
            {(groupFor(type) || area === "vph") && <option value="vph">VPH</option>}
            <option value="endometriosis">Endometriosis</option>
            <option value="general">Solo agenda general</option>
          </select>
        </label>
      )}
      {((type !== "Pregunta" &&
        (group === "Estudios" ||
          area === "endometriosis" ||
          (!area && HPV_STUDIES.includes(type)))) ||
        result ||
        nextStep) && (
        <>
          <label>
            Resultado del informe (opcional)
            <textarea
              maxLength={600}
              rows={2}
              value={result}
              onChange={(e) => setResult(e.target.value)}
              placeholder="Copiá lo que dice tu informe"
            />
          </label>
          <label>
            Próximo paso indicado (opcional)
            <textarea
              maxLength={400}
              rows={2}
              value={nextStep}
              onChange={(e) => setNextStep(e.target.value)}
            />
          </label>
          <p className="hint">
            Para recibir un aviso, agregá el próximo turno como otro control con estado Agendado y
            elegí un recordatorio.
          </p>
        </>
      )}
      <label>
        <span className="text-muted-foreground">
          {type === "Pregunta" ? "Pregunta para la consulta" : "Nota (opcional)"}
        </span>
        <input
          type="text"
          maxLength={300}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={
            group === "Vacunas"
              ? "Lote o vacunatorio"
              : group === "Consultas"
                ? "Preguntas para tu consulta"
                : "Llevar resultados"
          }
          className={field}
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-primary">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className={buttonStyles.primary}>
          Guardar control
        </button>
        <button type="button" onClick={() => onDone()} className={buttonStyles.ghost}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

// Examples are not records. A draft becomes a regular agenda question only on submit.
const scenes = [
  {
    first: "Salí del consultorio y ahí me acordé",
    last: "de lo que quería preguntar.",
    cue: "¿Qué te quedó dando vueltas cuando saliste?",
    question: "¿Me explicás de nuevo qué sigue y por qué?",
  },
  {
    first: "Dije «me duele». Me faltó contar",
    last: "que me tuve que volver antes del trabajo.",
    cue: "¿Qué cambió en tu día que te gustaría contar?",
    question: "¿Cómo te puedo mostrar lo que cambia en mi rutina cuando me duele?",
  },
  {
    first: "Abrí el informe. Lo leí tres veces.",
    last: "Seguí con la misma duda.",
    cue: "¿Qué parte del informe querés entender mejor?",
    question: "¿Qué significa este resultado en mi caso y cuál es el próximo paso?",
  },
  {
    first: "Me dijeron «te avisamos».",
    last: "¿Y si no me llaman?",
    cue: "¿Qué necesitás saber mientras esperás?",
    question: "¿Cuándo voy a tener el resultado y a quién le escribo si no llega?",
  },
  {
    first: "Me preguntaron desde cuándo.",
    last: "Me acordé de un cumpleaños, no de una fecha.",
    cue: "¿Qué te ayudó a ubicar ese momento?",
    question: "No sé el día exacto en que empezó. ¿Qué otros datos te sirven?",
  },
];

export function VisitStories({ today }: { today: string }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [note, setNote] = useState("");
  const [failed, setFailed] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const story = scenes[index]!;
  const dismiss = () => { setOpen(false); setNote(""); setFailed(false); };
  return (
    <div className="cala-story">
      <div className="cala-top">
        <span className="cala-label">Para mi consulta</span>
        <button type="button" onClick={()=>{
          setSaved(false);
          setIndex((index + 1) % scenes.length);
        }}>Otra escena <ChevronRight size={16} aria-hidden /></button>
      </div>
      <p className="cala-line" aria-live="polite" aria-atomic="true">
        {story.first} <em>{story.last}</em>
      </p>
      <div className="cala-bottom">
        <button type="button" className="cala-ask" aria-haspopup="dialog"
          onClick={()=>{setSaved(false);setOpen(true);}}>
          <Pencil size={16} aria-hidden />{saved?"Anotar otra pregunta":"Anotar mi pregunta"}
        </button>
      </div>
      {saved && <p className="hint" role="status">Guardada en tu agenda. Cuando tengas turno, podés elegirla en «Organizar mi turno».</p>}
      {open && <ControlSheet title="Para mi consulta" cancel={dismiss}>
        <form className="cala-draft" onSubmit={event=>{
          event.preventDefault();
          if(!note.trim()) {field.current?.focus();return;}
          if(!addControl({type:"Pregunta",date:today,status:"Anotado",note:note.trim()})){
            setFailed(true);return;
          }
          dismiss();
          setSaved(true);
        }}>
          <p className="cala-line">{story.cue}</p>
          <label>Mi pregunta
            <textarea value={note} ref={field} rows={4} maxLength={300} required
              placeholder="Escribila como te salga…"
              onChange={event=>{setFailed(false);setNote(event.target.value)}} />
          </label>
          {!note.trim() && <button type="button" className="cala-example"
            onClick={()=>{setNote(story.question);field.current?.focus()}}>
            <span>Usar este ejemplo</span>{story.question}
          </button>}
          <p className="hint">Se guarda en tu agenda con la fecha de hoy, sin crear un turno. No se envía a nadie.</p>
          {failed&&<p role="alert">No se pudo guardar. Tu pregunta sigue acá. Volvé a intentar.</p>}
          <div className="cala-buttons">
            <button type="button" onClick={dismiss}>Cancelar</button>
            <button type="submit" className="cta" disabled={!note.trim()}>Guardar pregunta</button>
          </div>
        </form>
      </ControlSheet>}
    </div>
  );
}
