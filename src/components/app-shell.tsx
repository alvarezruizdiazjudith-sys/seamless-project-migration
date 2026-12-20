import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { House, CircleDashed, NotebookPen, HeartPulse, UserRound, Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { device } from "@/lib/device";
import { useAppState, useStorageError, recoveryRequired } from "@/lib/storage";
import { saveProfile } from "@/lib/actions";
import { emptyAnswers } from "@/lib/types";
import { Backup, Recovery } from "./profile/security";
import { Botanical } from "./botanical";

const NAV = [
  { href: "/", label: "Hoy", Icon: House },
  { href: "/ciclo", label: "Calendario", Icon: CircleDashed },
  { href: "/diario", label: "Diario", Icon: NotebookPen },
  { href: "/salud", label: "Salud", Icon: HeartPulse },
] as const;
export function Wordmark() {
  return <span className="font-serif text-2xl tracking-[.24em] text-primary">ATHENE</span>;
}
function Welcome() {
  const [name, setName] = useState("");
  const navigate = useNavigate();
  const error = useStorageError();
  return (
    <main className="welcome mx-auto max-w-md px-6 py-7 text-center">
      <Wordmark />
      <Botanical name="magnolia" priority className="mx-auto my-3 h-[clamp(135px,26dvh,245px)]" />
      <h1>Un espacio para vos</h1>
      <p className="hint my-3">
        Anotá cómo estás, seguí tu ciclo o prepará una consulta. Podés empezar sin responder
        preguntas de salud.
      </p>
      <label>
        Nombre o apodo (opcional)
        <input
          className="text-center"
          autoComplete="off"
          value={name}
          maxLength={40}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <p className="hint my-3">
        Versión de prueba. Usá datos ficticios.{" "}
        {device()
          ? "Guardado local cifrado en Android."
          : "Guardado sin cifrado en este navegador."}{" "}
        No realiza diagnósticos ni reemplaza la consulta profesional.
      </p>
      <button
        className="cta"
        onClick={() => {
          if (saveProfile({ ...emptyAnswers, name })) void navigate({ to: "/" });
        }}
      >
        Comenzar
      </button>
      <button
        className="my-2 text-primary"
        onClick={() => {
          if (saveProfile({ ...emptyAnswers, name, cycleRegularity: "none" }))
            void navigate({ to: "/" });
        }}
      >
        Empezar sin seguimiento menstrual
      </button>
      {error && <p role="alert">{error}</p>}
      <Backup restore />
    </main>
  );
}
export function AppShell({ children }: { children: React.ReactNode }) {
  const state = useAppState(),
    error = useStorageError();
  const path = useLocation({ select: (l) => l.pathname });
  const hash = useLocation({ select: (l) => (l.pathname === "/salud" ? l.hash : "") });
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  const active = NAV.findIndex((i) => i.href === path);
  useEffect(() => {
    if (!state?.profile) return;
    document.documentElement.dataset["look"] = state.settings?.look ?? "jardin";
    const s = state.settings;
    const dates = state.controls
      .filter((c) => (c.status ?? "Agendado") === "Agendado")
      .map((c) => c.date);
    device()?.reminders?.(
      s?.daily || s?.visits
        ? JSON.stringify({
            daily: !!s.daily,
            time: s.time ?? "09:00",
            dates: s.visits ? dates : [],
          })
        : "",
      false,
    );
  }, [state?.settings, state?.controls, state?.profile]);
  const loaded = !!state?.profile;
  useEffect(() => {
    const name = NAV.find((i) => i.href === path)?.label ?? "Perfil";
    if (loaded) {
      document.title = name + " · ATHENE";
      document.querySelector<HTMLElement>("#contenido")?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    } else delete document.documentElement.dataset["look"];
  }, [path, hash, loaded]);
  if (!state) return <div role="status">Cargando ATHENE…</div>;
  if (recoveryRequired()) return <Recovery />;
  if (!state.profile) return <Welcome />;
  return (
    <div className="garden">
      <a href="#contenido" className="sr-only focus:not-sr-only">
        Saltar al contenido
      </a>
      <header className="mast">
        <div>
          <Link to="/" aria-label="ATHENE, ir a Hoy">
            <Wordmark />
          </Link>
          <button
            onClick={() => setTheme(dark ? "light" : "dark")}
            aria-label={dark ? "Tema claro" : "Tema oscuro"}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <Link
            to="/perfil"
            aria-label="Perfil"
            aria-current={path === "/perfil" ? "page" : undefined}
          >
            <UserRound />
          </Link>
        </div>
        {error && (
          <p role="alert" className="mx-auto max-w-lg p-2 text-sm text-destructive">
            {error}
          </p>
        )}
      </header>
      <main id="contenido" key={path} tabIndex={-1}>
        {children}
      </main>
      <nav className="dock" aria-label="Principal">
        <div>
          {NAV.map(({ href, Icon, label }, i) => (
            <Link key={href} to={href} aria-current={active === i ? "page" : undefined}>
              <Icon aria-hidden />
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
