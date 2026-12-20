import { addDays, isISODate, toISO } from "./dates";
import type { AppState, Control, VisitAlert } from "./types";

export type Appointment = Pick<Control, "date" | "time" | "reminder" | "status">;
export const alertLabels: Record<VisitAlert, string> = {
  off: "Sin aviso",
  previous: "El día anterior a las 9:00",
  "24h": "24 horas antes",
  "1h": "1 hora antes",
  "30m": "30 minutos antes",
  "15m": "15 minutos antes",
};

function localDate({ date, time }: Appointment) {
  if (!isISODate(date) || !time || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  const d = new Date(date + "T" + time);
  return toISO(d) === date &&
    d.getHours() === Number(time.slice(0, 2)) &&
    d.getMinutes() === Number(time.slice(3))
    ? d
    : null;
}
export function isUpcoming(c: Appointment, today: string, now = Date.now()) {
  return (
    (c.status ?? "Agendado") === "Agendado" &&
    c.date >= today &&
    (!c.time || (localDate(c)?.getTime() ?? 0) > now)
  );
}
export function compareVisits(a: Appointment, b: Appointment) {
  return a.date.localeCompare(b.date) || (a.time ?? "24:00").localeCompare(b.time ?? "24:00");
}

// Local wall times follow the phone's time zone. Never include visit IDs, notes or medical fields.
export function alertTime(c: Appointment, settings?: AppState["settings"]) {
  if (!isISODate(c.date) || (c.status ?? "Agendado") !== "Agendado" || c.reminder === "off")
    return null;
  if (!c.reminder) {
    if (!settings?.visits) return null;
    const time = settings.time ?? "09:00";
    return c.time && c.time < time ? null : c.date + "T" + time;
  }
  if (c.reminder === "previous") return addDays(c.date, -1) + "T09:00";
  const d = localDate(c);
  if (!d) return null;
  const minutes = { "24h": 1440, "1h": 60, "30m": 30, "15m": 15 }[c.reminder];
  d.setTime(d.getTime() - minutes * 60000);
  return (
    toISO(d) +
    "T" +
    String(d.getHours()).padStart(2, "0") +
    ":" +
    String(d.getMinutes()).padStart(2, "0")
  );
}
export function reminderConfig(state: Pick<AppState, "controls" | "settings">) {
  const s = state.settings;
  const alerts = new Set<string>();
  for (const c of state.controls) {
    const at = alertTime(c, s);
    if (at) alerts.add(at);
  }
  if (!s?.daily && !alerts.size) return "";
  return JSON.stringify({
    daily: !!s?.daily,
    time: s?.time ?? "09:00",
    dates: [],
    alerts: [...alerts].sort(),
  });
}

// Google Calendar uses an exclusive end date for all-day events and UTC for timed events.
export function calendarDates(c: Appointment) {
  if (!isISODate(c.date)) return null;
  if (!c.time) return [c.date, addDays(c.date, 1)].join("/").replaceAll("-", "");
  const start = localDate(c);
  if (!start) return null;
  return [start, new Date(start.getTime() + 30 * 60000)]
    .map((d) => d.toISOString().replace(/[-:]/g, "").replace(".000Z", "Z"))
    .join("/");
}
export function googleDraft(dates: string) {
  return (
    "https://calendar.google.com/calendar/render?" +
    new URLSearchParams({ action: "TEMPLATE", text: "Turno personal", dates })
  );
}
