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
import { selectedTopics, topics } from "@/lib/follow-up";
import { Backup, Recovery } from "./profile/security";
import { Botanical } from "./botanical";
import { GlobalSearch } from "./global-search";

const BASE_NAV = [
  { href: "/", hash: "", label: "Hoy", Icon: House },
  { href: "/ciclo", hash: "", label: "Calendario", Icon: CalendarDays },
  { href: "/diario", hash: "", label: "Diario", Icon: NotebookPen },
] as const;
const FOLLOWUP_NAV = [
  { href: "/salud", hash: "vph", label: "VPH", Icon: ShieldPlus },
  { href: "/salud", hash: "endometriosis", label: "Endometriosis", Icon: Flower2 },
] as const;
const DISCREET_NAV = {
  href: "/salud", hash: "seguimientos", label: "Salud", Icon: HeartPulse,
} as const;
const NAV = [...BASE_NAV, ...FOLLOWUP_NAV, DISCREET_NAV] as const;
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
  const contentHash = useLocation({ select: (l) => l.hash });
  const hash = path === "/salud" ? contentHash : "";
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
    if (item && !profileOpen) previous.current = { to: item.href, hash: path === "/diario" ? contentHash : hash };
  }, [profileOpen, path, hash, contentHash]);
  const topic = detail ? hash.replace(/^oms-/, "") : "";
  const activeTopic = detail ? topic : hash;
  const selected = state?.profile ? selectedTopics(state.profile) : [];
  // The discreet dock remains generic across every page. An explicitly opened
  // follow-up still works, but its label is not repeated in the permanent dock.
  const discreetNav = !!state?.settings?.discreet;
  const active =
    discreetNav && path === "/salud"
      ? DISCREET_NAV
      : NAV.find((i) => i.href === path && i.hash === activeTopic);
  const visibleNav = discreetNav
    ? [...BASE_NAV, DISCREET_NAV]
    : [...BASE_NAV, ...FOLLOWUP_NAV.filter((item) => selected.includes(item.hash))];
  const pageTitle = active?.label ?? (path === "/salud" ? (/^mi[s]?-(equipo|estudios|historia|estadisticas|tratamientos|ficha)/.test(hash) ? "Mi salud" : "Mi agenda") : "Perfil");
  useEffect(() => {
    if (!state?.profile) return;
    device()?.reminders?.(
      reminderConfig({ controls: state.controls, settings: state.settings ?? {} }),
      false,
    );
  }, [state?.settings, state?.controls, state?.profile]);
  const loaded = !!state?.profile;
  useEffect(()=>{
    document.documentElement.dataset["textScale"] = state?.settings?.textScale ?? "normal";
    document.documentElement.toggleAttribute("data-extra-contrast", !!state?.settings?.extraContrast);
  },[state?.settings?.textScale,state?.settings?.extraContrast]);
  useEffect(() => {
    const name = pageTitle;
    if (loaded) {
      document.title = name + " · ATHENE";
      document.querySelector<HTMLElement>("#contenido")?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }, [path, contentHash, loaded, pageTitle]);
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
        <div>
            <Link
              className={path !== "/" && !profileOpen ? "sr-only focus:not-sr-only" : undefined}
              to="/"
              aria-label={profileOpen ? "Hoy" : "ATHENE, ir a Hoy"}
            >
              <Wordmark />
            </Link>
            {path === "/diario" && <span className="page-name">{pageTitle}</span>}
            <div id="save-slot" role="status" />
            <div className="top-tools">
              <GlobalSearch state={state} />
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
                    const previousTopic = topics.find(
                      (t) => previous.current.hash.replace(/^oms-/, "") === t,
                    );
                    if (
                      (previousTopic && !selected.includes(previousTopic)) ||
                      (previous.current.hash === "seguimientos" && !state.settings?.discreet)
                    ) {
                      void navigate({ to: "/", replace: true });
                    } else {
                      void navigate({ ...previous.current, replace: true });
                    }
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
        {error && (
          <p role="alert" className="mx-auto max-w-lg p-2 text-sm text-destructive">
            {error}
          </p>
        )}
      </header>
      <main id="contenido" key={path + contentHash} tabIndex={-1}>
        {children}
      </main>
      {!profileOpen && (
        <nav className="dock" aria-label="Principal" data-count={visibleNav.length}>
          <div>
            {visibleNav.map(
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
                  <span>{label === "Endometriosis" ? <>Endo<wbr />metriosis</> : label}</span>
                </Link>
              ),
            )}
          </div>
        </nav>
      )}
    </div>
  );
}
