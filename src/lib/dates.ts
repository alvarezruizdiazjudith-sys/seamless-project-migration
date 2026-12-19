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

const dayMonth = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "long" });
const longDate = new Intl.DateTimeFormat("es-AR", {
  weekday: "long",
  day: "numeric",
  month: "long",
});
const weekdayShort = new Intl.DateTimeFormat("es-AR", { weekday: "short" });

export const formatDayMonth = (s: string) => dayMonth.format(parseISO(s));
export const formatLongDate = (s: string) => longDate.format(parseISO(s));
export const formatWeekdayShort = (s: string) =>
  weekdayShort.format(parseISO(s)).replace(".", "");

export function formatRange(a: string, b: string): string {
  const da = parseISO(a);
  const db = parseISO(b);
  if (da.getMonth() === db.getMonth()) {
    return `${da.getDate()} y ${dayMonth.format(db)}`;
  }
  return `${dayMonth.format(da)} y ${dayMonth.format(db)}`;
}
