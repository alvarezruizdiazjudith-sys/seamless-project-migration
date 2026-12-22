import { useRef, type PointerEvent } from "react";

function reducedMotion() {
  return (
    document.documentElement.matches("[data-no-motion], [data-system-reduce]") ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function settle(sheet: HTMLDialogElement, dismiss: boolean) {
  const start = sheet.style.transform || "translateY(0)";
  sheet.style.removeProperty("transform");
  if (reducedMotion() || !sheet.animate) {
    if (dismiss) sheet.close();
    return;
  }
  const end = dismiss ? window.innerHeight - sheet.getBoundingClientRect().top : 0;
  const motion = sheet.animate([{ transform: start }, { transform: `translateY(${end}px)` }], {
    duration: dismiss ? 180 : 150,
    easing: "cubic-bezier(.2,.75,.3,1)",
  });
  if (dismiss) {
    sheet.dataset["closing"] = "";
    motion.onfinish = () => {
      delete sheet.dataset["closing"];
      if (sheet.open) sheet.close();
    };
    sheet.addEventListener(
      "close",
      () => {
        motion.cancel();
        delete sheet.dataset["closing"];
      },
      { once: true },
    );
  }
}

export function SheetHandle() {
  const drag = useRef<{ id: number; x: number; y: number; sheet: HTMLDialogElement } | null>(null);
  const moved = useRef(false);
  function track(e: PointerEvent<HTMLButtonElement>, finish = false) {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    const dx = Math.abs(e.clientX - d.x);
    const dy = e.clientY - d.y;
    if (dx > 7 || Math.abs(dy) > 7) moved.current = true;
    if (finish) {
      drag.current = null;
      if (moved.current) settle(d.sheet, dy >= 56 && dy > dx);
    } else if (moved.current && !reducedMotion()) {
      d.sheet.style.transform = `translateY(${Math.max(0, dy)}px)`;
    }
  }
  function cancel(e: PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    moved.current = true;
    settle(d.sheet, false);
  }
  return (
    <div className="sheet-grip">
      <button
        type="button"
        aria-label="Cerrar panel"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          const sheet = e.currentTarget.closest("dialog")!;
          if (sheet.hasAttribute("data-closing")) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          moved.current = false;
          drag.current = { sheet, id: e.pointerId, x: e.clientX, y: e.clientY };
        }}
        onPointerMove={(e) => track(e)}
        onPointerUp={(e) => track(e, true)}
        onPointerCancel={cancel}
        onLostPointerCapture={cancel}
        onClick={(e) => {
          // A short drag may also generate a click. Keep keyboard activation available.
          if (e.detail && moved.current) return;
          const sheet = e.currentTarget.closest("dialog")!;
          if (!sheet.hasAttribute("data-closing")) settle(sheet, true);
        }}
      />
    </div>
  );
}
