import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  House,
  ShieldPlus,
  Flower2,
  CalendarDays,
  NotebookPen,
  HeartPulse,
  UserRound,
  Sun,
  Moon,
  X,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState, useRef } from "react";
import { reminderConfig } from "@/lib/appointments";
import { device } from "@/lib/device";
import { useAppState, useStorageError, recoveryRequired } from "@/lib/storage";
import { OnboardingFlow } from "./onboarding/onboarding-flow";
import { saveProfile } from "@/lib/actions";
import { emptyAnswers } from "@/lib/types";
import { Backup, Recovery } from "./profile/security";
import { Botanical } from "./botanical";

const NAV = [
  { href: "/", hash: "", label: "Hoy", Icon: House },
  { href: "/ciclo", hash: "", label: "Calendario", Icon: CalendarDays },
  { href: "/salud", hash: "vph", label: "HPV", Icon: ShieldPlus },
  { href: "/salud", hash: "endometriosis", label: "Endometriosis", Icon: Flower2 },
  { href: "/diario", hash: "", label: "Diario", Icon: NotebookPen },
  { href: "/salud", hash: "", label: "Salud", Icon: HeartPulse },
] as const;
export function Wordmark() {
  return <span className="font-serif text-2xl tracking-[.24em] text-primary">ATHENE</span>;
}
function Welcome() {
  const [survey, setSurvey] = useState(false);
  const navigate = useNavigate();
  const error = useStorageError();
  if (survey)
    return (
      <OnboardingFlow
        onClose={() => setSurvey(false)}
        onComplete={() => void navigate({ to: "/", replace: true })}
      />
    );
  return (
    <main className="welcome mx-auto max-w-md px-6 py-7 text-center">
      <Wordmark />
      <Botanical name="magnolia" priority className="mx-auto my-3 h-[clamp(135px,26dvh,245px)]" />
      <h1>Un espacio para vos</h1>
      <p className="hint my-3">
        Personalizá ATHENE con hasta 13 preguntas opcionales. Podés omitir cualquiera y cambiar tus
        respuestas desde Perfil.
      </p>
      <button className="cta" onClick={() => setSurvey(true)}>
        Comenzar encuesta
      </button>
      <button
        className="mt-2 text-primary"
        onClick={() => {
          if (saveProfile(emptyAnswers)) void navigate({ to: "/", replace: true });
        }}
      >
        Omitir encuesta
      </button>
      <button
        className="block mx-auto text-primary"
        onClick={() => {
          if (saveProfile({ ...emptyAnswers, cycleRegularity: "none" }))
            void navigate({ to: "/", replace: true });
        }}
      >
        Empezar sin seguimiento menstrual
      </button>
      <p className="hint my-3">
        Versión de prueba. Usá datos ficticios.{" "}
        {device()
          ? "Guardado local cifrado en Android."
          : "Guardado sin cifrado en este navegador."}{" "}
        No realiza diagnósticos ni reemplaza la consulta profesional.
      </p>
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
  const navigate = useNavigate();
  const previous = useRef<{ to: (typeof NAV)[number]["href"]; hash: string }>({
    to: "/",
    hash: "",
  });
  const detail = /^(oms-)?(vph|endometriosis)$/.test(hash);
  const profileOpen = path === "/perfil";
  useEffect(() => {
    const item = NAV.find((i) => i.href === path);
    if (item) previous.current = { to: item.href, hash };
  }, [profileOpen, path, hash]);
  const topic = detail ? hash.replace(/^oms-/, "") : "";
  const active = NAV.find((i) => i.href === path && i.hash === topic);
  const discreetHome = path === "/" && state?.settings?.discreet;
  useEffect(() => {
    if (!state?.profile) return;
    device()?.reminders?.(
      reminderConfig({ controls: state.controls, settings: state.settings ?? {} }),
      false,
    );
  }, [state?.settings, state?.controls, state?.profile]);
  const loaded = !!state?.profile;
  useEffect(() => {
    const name = active?.label ?? "Perfil";
    if (loaded) {
      document.title = name + " · ATHENE";
      document.querySelector<HTMLElement>("#contenido")?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }, [path, hash, loaded, active]);
  if (!state) return <div role="status">Cargando ATHENE…</div>;
  if (recoveryRequired()) return <Recovery />;
  if (!state.profile) return <Welcome />;
  return (
    <div
      className="garden"
      data-page={path}
      data-topic={topic || undefined}
      data-detail={detail || undefined}
    >
      <a href="#contenido" className="sr-only focus:not-sr-only">
        Saltar al contenido
      </a>
      <header className="mast">
        {!detail && (
          <div>
            <Link
              className={path !== "/" && !profileOpen ? "sr-only focus:not-sr-only" : undefined}
              to="/"
              aria-label={profileOpen ? "Hoy" : "ATHENE, ir a Hoy"}
            >
              <Wordmark />
            </Link>
            {(path === "/salud" || path === "/diario") && (
              <span className="page-name">{active?.label}</span>
            )}
            <div id="save-slot" role="status" />
            <div className="top-tools">
              <button
                onClick={() => setTheme(dark ? "light" : "dark")}
                aria-label={dark ? "Tema claro" : "Tema oscuro"}
              >
                {dark ? <Sun /> : <Moon />}
              </button>
              {profileOpen ? (
                <button
                  aria-label="Cerrar perfil"
                  onClick={() => {
                    void navigate({ ...previous.current, replace: true });
                  }}
                >
                  <X />
                </button>
              ) : (
                <Link to="/perfil" aria-label="Perfil">
                  <UserRound />
                </Link>
              )}
            </div>
          </div>
        )}
        {error && (
          <p role="alert" className="mx-auto max-w-lg p-2 text-sm text-destructive">
            {error}
          </p>
        )}
      </header>
      <main id="contenido" key={path + hash} tabIndex={-1}>
        {children}
      </main>
      {!profileOpen && (
        <nav className="dock" aria-label="Principal">
          <div>
            {NAV.filter((item) => !discreetHome || !item.hash).map(
              ({ href, hash: target, Icon, label }) => (
                <Link
                  key={label}
                  to={href}
                  hash={target}
                  activeOptions={{ exact: true, includeHash: true }}
                  aria-current={active?.label === label ? "page" : undefined}
                  aria-label={label}
                >
                  <Icon aria-hidden />
                  <span>{label}</span>
                </Link>
              ),
            )}
          </div>
        </nav>
      )}
    </div>
  );
}
