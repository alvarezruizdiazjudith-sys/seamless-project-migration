import { useEffect, useRef, type ReactNode } from "react";
import { buttonStyles } from "../primitives";

export function ConfirmDelete({
  title,
  children,
  trigger,
  onConfirm,
}: {
  title: string;
  children: ReactNode;
  trigger: ReactNode;
  onConfirm: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const handleBack = (event: Event) => {
      if (!dialog.current?.open || event.defaultPrevented) return;
      event.preventDefault();
      dialog.current.close();
    };
    window.addEventListener("athene-back", handleBack);
    return () => window.removeEventListener("athene-back", handleBack);
  }, []);
  return (
    <>
      <button
        aria-label={title}
        aria-haspopup="dialog"
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="inline-flex max-w-full min-h-12 min-w-0 items-center justify-center rounded-md px-2 text-sm font-medium text-destructive hover:bg-muted"
      >
        {trigger}
      </button>
      <dialog
        ref={dialog}
        aria-label={title}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl bg-surface p-5 text-foreground backdrop:bg-black/50"
      >
        <h3 className="font-serif text-2xl font-medium">{title}</h3>
        <p className="mt-3 leading-relaxed text-muted-foreground">{children}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className={buttonStyles.secondary}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              dialog.current?.close();
              onConfirm();
            }}
            className="min-h-11 rounded-md bg-destructive px-5 text-sm font-medium text-destructive-foreground"
          >
            Sí, borrar
          </button>
        </div>
      </dialog>
    </>
  );
}
