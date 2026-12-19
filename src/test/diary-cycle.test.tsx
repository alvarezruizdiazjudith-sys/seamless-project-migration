import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { saveProfile, addPeriodStart } from "@/lib/actions";
import { addDays, todayISO } from "@/lib/dates";
import { clearState, exportState } from "@/lib/storage";
import { emptyAnswers } from "@/lib/types";
import { CycleView } from "@/components/cycle/cycle-view";
import { DiaryView } from "@/components/diary/diary-view";

function renderView(View: typeof DiaryView, run: (host: HTMLDivElement) => void) {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  try {
    saveProfile(emptyAnswers);
    act(() => root.render(<View />));
    run(host);
  } finally {
    act(() => root.unmount());
    host.remove();
    clearState();
    vi.unstubAllGlobals();
  }
}

it("edits the chosen day without changing today's record and lets the user clear energy", () => {
  renderView(DiaryView, (host) => {
    const next = host.querySelector<HTMLButtonElement>('button[aria-label="Día siguiente"]')!;
    expect(next).toBeDisabled();
    act(() => host.querySelector<HTMLButtonElement>('button[aria-label="Día anterior"]')!.click());
    const previous = addDays(todayISO(), -1);
    expect(next).toBeEnabled();
    act(() => host.querySelector<HTMLInputElement>('input[name^="energy-"][value="4"]')!.click());
    expect(JSON.parse(exportState()).entries[previous].energy).toBe(4);
    act(() =>
      host
        .querySelector<HTMLButtonElement>('button[aria-label="Quitar selección de energía"]')!
        .click(),
    );
    expect(JSON.parse(exportState()).entries[previous]?.energy ?? null).toBeNull();
    act(() => next.click());
    expect(JSON.parse(exportState()).entries[todayISO()]).toBeUndefined();
    expect(next).toBeDisabled();
  });
});

it("uses one start form and only deletes a period after confirmation", () => {
  renderView(CycleView, (host) => {
    expect(host.querySelectorAll('input[type="date"]')).toHaveLength(1);
    act(() => addPeriodStart(todayISO()));
    const request = () =>
      host.querySelector<HTMLButtonElement>('button[aria-label^="Eliminar el registro"]')!.click();
    const confirm = (label: string) =>
      Array.from(host.querySelectorAll("button"))
        .find((button) => button.textContent === label)!
        .click();
    act(request);
    act(() => confirm("Cancelar"));
    expect(JSON.parse(exportState()).periods).toEqual([todayISO()]);
    act(request);
    act(() => confirm("Eliminar"));
    expect(JSON.parse(exportState()).periods).toEqual([]);
  });
});
