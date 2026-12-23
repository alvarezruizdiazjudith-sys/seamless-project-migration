import { useEffect, useState } from "react";
import { device } from "@/lib/device";
import { download, protect, unpack } from "@/lib/backup";
import {
  archivedRecord,
  recoverFromBackup,
  recoveryRequired,
  originalRecord,
  exportState,
  updateState,
  useAppState,
} from "@/lib/storage";
import { preferences } from "@/lib/actions";
import type { AppState } from "@/lib/types";

export function Backup({ restore = false }: { restore?: boolean }) {
  const state = useAppState();
  const [copy, setCopy] = useState<AppState>();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [snapshot, setSnapshot] = useState<AppState>();
  return (
    <details
      className="fold"
      onToggle={(e) => {
        if (!e.currentTarget.open) {
          setCopy(undefined);
          setNotice("");
          e.currentTarget.querySelector("form")?.reset();
        }
      }}
    >
      <summary>{restore ? "Restaurar una copia" : "Crear copia cifrada"}</summary>
      <form
        className="stack"
        onChange={() => {
          setCopy(undefined);
          setNotice("");
        }}
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget,
            data = new FormData(form);
          const pass = String(data.get("password"));
          setBusy(true);
          setCopy(undefined);
          setNotice("");
          try {
            if (restore) {
              const file = data.get("file") as File;
              if (file.size > 12000000) throw Error();
              setSnapshot(state);
              const opened = await unpack(await file.text(), pass);
              if (!device() && opened.documents?.some(d => d.file)) throw Error("Adjuntos requieren Android");
              setCopy(opened);
            } else {
              if (pass !== data.get("again") || pass.trim().length < 12) {
                setNotice("Usá al menos 12 caracteres y repetí la misma contraseña.");
                return;
              }
              const raw = exportState();
              const encrypted = await protect(raw, pass);
              await unpack(encrypted, pass);
              download(encrypted);
              setNotice(
                "Confirmá dónde guardar el archivo y comprobá que esté disponible antes de cambiar de equipo.",
              );
            }
            form.reset();
          } catch {
            setNotice(
              restore
                ? "No se pudo verificar la copia. Revisá archivo, tamaño y contraseña. Tus datos siguen igual."
                : "No se pudo preparar la copia. Probá de nuevo.",
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        {restore ? (
          <label>
            Archivo .athene o JSON anterior
            <input name="file" type="file" required />
          </label>
        ) : (
          <p>
            Guardá la contraseña por separado. No podemos recuperarla. La copia incluye todo tu
            historial, los archivos de estudios y las notas privadas.
          </p>
        )}
        <label>
          Contraseña {restore ? "(dejala vacía para JSON sin cifrar)" : "de 12 caracteres o más"}
          <input name="password" type="password" required={!restore} autoComplete="off" />
        </label>
        {!restore && (
          <label>
            Repetí la contraseña
            <input name="again" required type="password" autoComplete="off" />
          </label>
        )}
        <button className="cta" disabled={busy}>
          {busy ? "Verificando…" : restore ? "Verificar copia" : "Cifrar y descargar"}
        </button>
      </form>
      {copy && (
        <div className="stack">
          <p>
            Copia verificada · {copy.periods.length} inicios, {Object.keys(copy.entries).length}{" "}
            días, {copy.controls.length} elementos de salud, {copy.careTeam?.length ?? 0} contactos y {copy.documents?.length ?? 0} estudios.
          </p>
          <p>
            Si continuás, se reemplazarán todos los registros locales. Los avisos quedarán apagados.
            Guardá primero una copia de tus datos actuales.
          </p>
          <button
            className="cta"
            onClick={() => {
              if (
                snapshot !== state ||
                !(recoveryRequired()
                  ? recoverFromBackup(copy)
                  : updateState((s) => (s === snapshot ? copy : s)))
              ) {
                setNotice(
                  "No se reemplazaron tus datos. Revisá el espacio y verificá la copia de nuevo.",
                );
                return;
              }
              setCopy(undefined);
              setNotice("Copia restaurada.");
            }}
          >
            Confirmar restauración
          </button>
          <button onClick={() => setCopy(undefined)}>Cancelar</button>
        </div>
      )}
      <p role="status">{notice}</p>
    </details>
  );
}
export function Recovery() {
  const [message, setMessage] = useState("");
  return (
    <main className="stack mx-auto max-w-md p-6">
      <h1>No pudimos abrir tus registros</h1>
      <p>
        Suspendimos los cambios para conservar el original. Evitá desinstalar ATHENE o borrar sus
        datos. Desbloqueá el teléfono y reintentá con la última versión.
      </p>
      <p>
        Si tenés una copia que funciona, podés restaurarla. Antes de hacerlo se conservará el
        original en un espacio separado. Si no hay lugar, se cancelará el cambio.
      </p>
      <Backup restore />
      <button className="cta" onClick={() => location.reload()}>
        Reintentar
      </button>
      <p>
        Podés conservar el archivo original para recuperación técnica. Puede contener datos sin
        cifrar o depender de la clave de este equipo.
      </p>
      <button
        className="secondary"
        onClick={() => {
          try {
            const raw = originalRecord();
            if (!raw) throw Error();
            download(raw, true);
          } catch {
            setMessage("No pudimos acceder al original.");
          }
        }}
      >
        Guardar el original
      </button>
      <p role="alert">{message}</p>
    </main>
  );
}
export function Security({ state }: { state: AppState }) {
  const bridge = device();
  const [, refresh] = useState(0);
  useEffect(() => {
    const sync = () => refresh((x) => x + 1);
    window.addEventListener("athene-settings", sync);
    return () => window.removeEventListener("athene-settings", sync);
  }, []);
  const s = state.settings;
  return (
    <section>
      <h2 className="kicker">Privacidad</h2>
      <div className="inset-list">
        {bridge?.toggleLock && (
          <button
            className="setting"
            role="switch"
            aria-checked={bridge.lockEnabled()}
            onClick={() => bridge.toggleLock()}
          >
            Bloqueo al salir <strong>{bridge.lockEnabled() ? "Activo" : "Activar"}</strong>
          </button>
        )}
        <button
          className="setting"
          role="switch"
          aria-checked={!!s?.discreet}
          aria-describedby="discreet-help"
          onClick={() => preferences({ discreet: !s?.discreet })}
        >
          Portada discreta <strong>{s?.discreet ? "Activa" : "Activar"}</strong>
        </button>
        <p id="discreet-help" className="hint px-3 pb-3">
          Oculta el resumen de Hoy y agrupa los seguimientos bajo Salud en el menú.
          Si abrís un seguimiento, su contenido sigue visible.
        </p>
        {bridge?.reminders && (
          <details className="fold">
            <summary>Avisos discretos</summary>
            <p>Se mostrará «Un momento para vos» sin detalles. Android puede demorar los avisos.</p>
            <p className="hint">
              El horario general se aplica a los controles que usan «Según Perfil». Los avisos
              personalizados se cambian en cada turno desde Salud.
            </p>
            {(["daily", "visits"] as const).map((k) => (
              <label className="setting" key={k}>
                {k === "daily" ? "Cada día" : "El día del control"}
                <input
                  type="checkbox"
                  checked={!!s?.[k]}
                  onChange={(e) => {
                    if (preferences({ [k]: e.target.checked }) && e.target.checked)
                      bridge.reminders("", true);
                  }}
                />
              </label>
            ))}
            <label>
              Horario
              <input
                type="time"
                value={s?.time ?? "09:00"}
                onChange={(e) => e.target.value && preferences({ time: e.target.value })}
              />
            </label>
            {(s?.daily ||
              s?.visits ||
              state.controls.some((c) => c.reminder && c.reminder !== "off")) &&
              !bridge.permitted() && (
                <p role="alert">Activá los permisos de notificaciones de ATHENE en Android.</p>
              )}
          </details>
        )}
      </div>
      <h2 className="kicker mt-6">Mis datos</h2>
      <div className="inset-list">
        <Backup />
        <Backup restore />
        {archivedRecord() && (
          <div className="stack">
            <p className="hint">
              Conservamos el archivo original de una recuperación anterior. Puede necesitar la clave
              de este teléfono.
            </p>
            <button className="secondary" onClick={() => download(archivedRecord()!, true)}>
              Guardar original de recuperación
            </button>
          </div>
        )}
      </div>
      <p className="hint">
        {bridge
          ? "Android cifra los registros locales con una clave de este dispositivo."
          : "En la web, el navegador guarda tus datos sin cifrado propio."}{" "}
        Si desinstalás o borrás datos, solo podrás recuperarlos con una copia externa.
      </p>
    </section>
  );
}
