import { createPortal } from "react-dom";
import { canUndo, undoChange } from "@/lib/storage";
import { useEffect, useLayoutEffect, useState } from "react";
import { Check } from "lucide-react";

type Preference = "motion" | "haptics";
type FeedbackBridge = { tap?: () => void; motionEnabled?: () => boolean };
function nativeFeedback() {
  return (window as Window & { Athene?: FeedbackBridge }).Athene;
}
function enabled(key: Preference) {
  try {
    return localStorage.getItem("athene-" + key) !== "off";
  } catch {
    return true;
  }
}

export function FeedbackSettings() {
  const [motion, setMotion] = useState(() => enabled("motion"));
  const [haptics, setHaptics] = useState(() => enabled("haptics"));
  const [failed, setFailed] = useState(false);
  function toggle(key: Preference, value: boolean) {
    if (key === "motion") setMotion(value);
    else setHaptics(value);
    document.documentElement.toggleAttribute("data-no-" + key, !value);
    try {
      localStorage.setItem("athene-" + key, value ? "on" : "off");
    } catch {
      setFailed(true);
    }
  }
  return (
    <div>
      {(["motion", "haptics"] as const).map((key) => {
        if (key === "haptics" && !nativeFeedback()?.tap) return null;
        const active = key === "motion" ? motion : haptics;
        return (
          <button
            key={key}
            type="button"
            role="switch"
            aria-checked={active}
            onClick={() => toggle(key, !active)}
            className="flex min-h-14 w-full items-center justify-between gap-3 border-b border-border text-left"
          >
            {key === "motion" ? "Animaciones" : "Vibración al guardar"}
            <span
              className={`flex h-6 w-11 shrink-0 items-center rounded-full p-1 ${active ? "bg-primary" : "bg-muted-foreground"}`}
              aria-hidden
            >
              <span
                className={`size-4 rounded-full bg-background transition-transform ${active ? "translate-x-5" : ""}`}
              />
            </span>
          </button>
        );
      })}
      <p className="mt-3 text-sm text-muted-foreground">
        Se respetan los ajustes de accesibilidad del dispositivo.
      </p>
      {failed && <p role="alert">La preferencia solo se aplicará durante esta sesión.</p>}
    </div>
  );
}

export function InteractionFeedback() {
  const [saved, setSaved] = useState(0);
  useLayoutEffect(() => {
    const root = document.documentElement;
    for (const key of ["motion", "haptics"] as const)
      root.toggleAttribute("data-no-" + key, !enabled(key));
    const bridge = nativeFeedback();
    root.toggleAttribute("data-system-reduce", bridge?.motionEnabled?.() === false);
  }, []);
  useEffect(() => {
    let timer: number;
    function reset() {
      window.clearTimeout(timer);
      setSaved(0);
    }
    function confirm() {
      if (!document.documentElement.hasAttribute("data-no-haptics")) nativeFeedback()?.tap?.();
      window.clearTimeout(timer);
      setSaved((n) => n + 1);
      timer = window.setTimeout(reset, canUndo() ? 5500 : 1250);
    }
    window.addEventListener("athene-saved", confirm);
    window.addEventListener("athene-save-error", reset);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("athene-saved", confirm);
      window.removeEventListener("athene-save-error", reset);
    };
  }, []);
  if (!saved) return null;
  const slot = document.getElementById("save-slot");
  const notice = (
    <span
      key={saved}
      className="save-check flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background shadow-md"
    >
      <Check className="size-4" aria-hidden />
      <span>Guardado</span>
      {canUndo() && (
        <button
          type="button"
          className="pointer-events-auto min-h-12 px-2 underline"
          onClick={() => undoChange()}
        >
          Deshacer
        </button>
      )}
    </span>
  );
  return slot ? (
    createPortal(notice, slot)
  ) : (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(6rem+env(safe-area-inset-bottom))] z-50 flex justify-center"
    >
      {notice}
    </div>
  );
}
