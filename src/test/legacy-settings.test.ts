import { describe, it, expect } from "vitest";
import { unpack } from "@/lib/backup";
import { getCycleInsight } from "@/lib/cycle";
import { parseState } from "@/lib/schema";
import { emptyState } from "@/lib/storage";

const fixture = {
  ...emptyState,
  profile: { completedAt: "2026-01-01" },
  periods: ["2026-01-07"],
  entries: { "2026-01-08": { symptoms: ["Acidez"], note: "texto de prueba", mood: 3, energy: 4 } },
};
describe("Compatibilidad al retirar Mi experiencia", () => {
  it.each(["jardin", "herbario", "cuaderno"])(
    "restaura %s sin perder registros ni reactivar avisos",
    async (look) => {
      const settings = { look, stage: "Embarazo", paused: true, visits: true, discreet: true };
      const raw = JSON.stringify({ ...fixture, settings });
      const parsed = parseState(raw);
      expect(parsed.settings).toEqual(settings);
      const restored = await unpack(raw, "");
      expect(restored.entries).toEqual(fixture.entries);
      expect(restored.periods).toEqual(fixture.periods);
      expect(restored.settings).toEqual({ ...settings, visits: false, daily: false });
      expect(getCycleInsight(restored, "2026-01-08").status).toBe("not-tracking");
    },
  );
  it("no agrega las preferencias retiradas a perfiles nuevos", () => {
    const current = parseState(JSON.stringify(fixture));
    expect(current.settings).toBeUndefined();
    expect(getCycleInsight(current, "2026-01-08")).toMatchObject({ status: "ok", day: 2 });
  });
});
