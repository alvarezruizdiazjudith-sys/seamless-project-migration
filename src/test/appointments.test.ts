import { expect, it, describe } from "vitest";
import {
  calendarDates,
  compareVisits,
  isUpcoming,
  reminderConfig,
  alertTime,
  googleDraft,
} from "@/lib/appointments";
import { parseState } from "@/lib/schema";
import { unpack } from "@/lib/backup";
import { emptyState } from "@/lib/storage";
import type { Control } from "@/lib/types";

const visit: Control = {
  id: "id-sensible",
  date: "2027-01-01",
  time: "00:15",
  type: "PAP",
  note: "privado",
  reminder: "30m",
};
const state = {
  ...emptyState,
  profile: { completedAt: "2026-01-01" },
  controls: [visit],
  settings: { daily: true, visits: true },
};
describe("Agenda", () => {
  it("cambia de año y calcula la anticipación respetando el horario local", () => {
    expect(alertTime(visit)).toBe("2026-12-31T23:45");
    expect(alertTime({ ...visit, reminder: "24h" })).toBe("2026-12-31T00:15");
    expect(alertTime({ date: "2024-03-01", reminder: "previous" })).toBe("2024-02-29T09:00");
    expect(alertTime({ date: "", reminder: "previous" })).toBeNull();
  });
  it("conserva la preferencia anterior, admite excepciones y no avisa después del turno", () => {
    const prefs = { visits: true };
    expect(alertTime({ date: visit.date }, prefs)).toBe("2027-01-01T09:00");
    expect(alertTime({ date: visit.date, time: "08:30" }, prefs)).toBeNull();
    expect(alertTime({ ...visit, reminder: "off" }, prefs)).toBeNull();
    expect(alertTime({ ...visit, status: "Suspendido" }, prefs)).toBeNull();
    expect(reminderConfig({ controls: [] })).toBe("");
  });
  it("solo pasa horarios y elimina avisos repetidos", () => {
    const result = JSON.parse(
      reminderConfig({ controls: [visit, visit], settings: { visits: true } }),
    );
    expect(result).toEqual({
      time: "09:00",
      daily: false,
      dates: [],
      alerts: ["2026-12-31T23:45"],
    });
  });
  it("usa fin exclusivo para turnos sin hora, incluso el 29 de febrero", () => {
    expect(calendarDates({ date: "2024-02-29" })).toBe("20240229/20240301");
    expect(calendarDates({ date: "2025-02-29" })).toBeNull();
    expect(calendarDates({ ...visit, time: "25:00" })).toBeNull();
  });
  it("el borrador solo usa título genérico y un intervalo de media hora", () => {
    const d = calendarDates(visit)!;
    const begin = new Date(2027, 0, 1, 0, 15);
    const utc = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    expect(d).toBe(utc(+begin) + "/" + utc(+begin + 1800000));
    const url = new URL(googleDraft(d));
    expect(url.origin).toBe("https://calendar.google.com");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      action: "TEMPLATE",
      text: "Turno personal",
      dates: d,
    });
  });
  it("ordena los turnos del día y excluye los pasados de la portada", () => {
    expect(compareVisits(visit, { date: visit.date, time: "18:30" })).toBeLessThan(0);
    expect(isUpcoming(visit, visit.date, +new Date(2027, 0, 1, 0, 16))).toBe(false);
    expect(isUpcoming(visit, visit.date, +new Date(2027, 0, 1, 0, 14))).toBe(true);
  });
  it("guarda hora y aviso, pero al restaurar exige otra activación", async () => {
    const raw = JSON.stringify(state);
    expect(parseState(raw).controls[0]).toEqual(visit);
    expect(() => parseState(raw.replace("00:15", "37:99"))).toThrow();
    const restored = await unpack(raw, "");
    expect(restored.controls[0]).toEqual({ ...visit, reminder: "off" });
    expect(reminderConfig(restored)).toBe("");
  });
});
