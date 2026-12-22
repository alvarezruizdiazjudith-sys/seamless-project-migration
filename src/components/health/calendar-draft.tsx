import { SheetHandle } from "../sheet-handle";
import { useEffect, useRef } from "react";
import { CalendarPlus } from "lucide-react";
import { calendarDates, googleDraft, type Appointment } from "@/lib/appointments";
import { device } from "@/lib/device";
import { formatLongDate } from "@/lib/dates";

export function CalendarDraft({
  appointment,
  close,
}: {
  appointment: Appointment;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const dates = calendarDates(appointment);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    function back(e: Event) {
      if (!e.defaultPrevented && dialog.open) {
        e.preventDefault();
        dialog.close();
      }
    }
    window.addEventListener("athene-back", back);
    return () => window.removeEventListener("athene-back", back);
  }, []);
  const native = device();
  const action = (
    <>
      <CalendarPlus aria-hidden />
      Abrir Google Calendar
    </>
  );
  return (
    <dialog ref={ref} className="sheet" aria-labelledby="draft-title" onClose={close}>
      <SheetHandle />
      <div className="stack p-5">
        <div className="kicker mb-0">Google Calendar</div>
        <h2 id="draft-title" className="font-serif text-3xl">
          Turno personal
        </h2>
        <p className="first-letter:uppercase">
          {formatLongDate(appointment.date)} de {appointment.date.slice(0, 4)}
          <span className="block font-medium text-primary">
            {appointment.time ? appointment.time + " h · 30 minutos" : "Todo el día"}
          </span>
        </p>
        <p>Solo se comparten el título, la fecha y la hora. Tus datos médicos quedan en ATHENE.</p>
        <p className="hint">
          Elegí tu cuenta de Gmail y un calendario privado. Revisá los avisos y tocá Guardar en
          Google.
        </p>
        <p className="hint">
          Si ya lo agregaste, editalo en Google. Los cambios y las bajas no se sincronizan.
        </p>
        {!dates ? (
          <p role="alert">Revisá la fecha y la hora del turno.</p>
        ) : native?.calendar ? (
          <button
            type="button"
            className="cta"
            onClick={() => {
              native.calendar?.(dates);
              ref.current?.close();
            }}
          >
            {action}
          </button>
        ) : (
          <a
            className="cta"
            href={googleDraft(dates)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => ref.current?.close()}
          >
            {action}
          </a>
        )}
        <button type="button" className="text-primary" onClick={() => ref.current?.close()}>
          Cerrar
        </button>
      </div>
    </dialog>
  );
}
