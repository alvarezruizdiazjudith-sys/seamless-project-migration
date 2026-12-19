export function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function todayISO(): string {
  return toISO(new Date());
}

export function parseISO(s: string): Date {
  const [y = NaN, m = NaN, d = NaN] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function isISODate(s: unknown): s is string {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = parseISO(s);
  return !Number.isNaN(d.getTime()) && toISO(d) === s;
}

export function addDays(s: string, n: number): string {
  const d = parseISO(s);
  d.setDate(d.getDate() + n);
  return toISO(d);
}

/** Whole days from b to a (a - b). */
export function diffDays(a: string, b: string): number {
  const [ay = NaN, am = NaN, ad = NaN] = a.split("-").map(Number);
  const [by = NaN, bm = NaN, bd = NaN] = b.split("-").map(Number);
  return Math.round((Date.UTC(ay, am - 1, ad) - Date.UTC(by, bm - 1, bd)) / 86_400_000);
}

// Spelled out rather than Intl: a phone's locale data for es-AR is not guaranteed.
const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const WEEKDAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const WEEKDAYS_SHORT = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];

export const monthName = (s: string) => MONTHS[parseISO(s).getMonth()] ?? "";
export const formatDayMonth = (s: string) => `${parseISO(s).getDate()} de ${monthName(s)}`;
export const formatLongDate = (s: string) => `${WEEKDAYS[parseISO(s).getDay()]}, ${formatDayMonth(s)}`;
export const formatWeekdayShort = (s: string) => WEEKDAYS_SHORT[parseISO(s).getDay()] ?? "";

export function formatRange(a: string, b: string): string {
  const da = parseISO(a);
  const db = parseISO(b);
  if (da.getMonth() === db.getMonth()) return `${da.getDate()} y ${formatDayMonth(b)}`;
  return `${formatDayMonth(a)} y ${formatDayMonth(b)}`;
}
