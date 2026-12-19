import { Link, useLocation } from "@tanstack/react-router";
import { CircleDashed, HeartPulse, House, NotebookPen, UserRound } from "lucide-react";
import { useAppState } from "@/lib/storage";
import { cn } from "@/lib/cn";
import { ThemeToggle } from "./theme-toggle";
import { OnboardingFlow } from "./onboarding/onboarding-flow";

const NAV = [
  { href: "/", label: "Inicio", Icon: House },
  { href: "/ciclo", label: "Ciclo", Icon: CircleDashed },
  { href: "/diario", label: "Diario", Icon: NotebookPen },
  { href: "/salud", label: "Salud", Icon: HeartPulse },
  { href: "/perfil", label: "Perfil", Icon: UserRound },
] as const;

export function Wordmark() {
  return (
    <span className="font-serif text-xl font-medium tracking-[0.32em] text-primary">ATHENE</span>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = useLocation({ select: (l) => l.pathname });
  const state = useAppState();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  if (state === undefined) {
    return (
      <div className="flex min-h-dvh items-center justify-center" role="status">
        <Wordmark />
        <span className="sr-only">Cargando tus datos</span>
      </div>
    );
  }

  if (!state.profile && pathname !== "/sistema") {
    return <OnboardingFlow />;
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2"
      >
        Saltar al contenido
      </a>
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-6 px-5 md:px-8">
          <Link to="/" aria-label="ATHENE, ir al inicio">
            <Wordmark />
          </Link>
          <nav aria-label="Principal" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {NAV.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    to={href}
                    aria-current={isActive(href) ? "page" : undefined}
                    className={cn(
                      "inline-flex min-h-10 items-center rounded-md px-3 text-sm transition-colors",
                      isActive(href)
                        ? "text-primary underline decoration-1 underline-offset-8"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <ThemeToggle />
        </div>
      </header>

      <main id="contenido" className="mx-auto w-full max-w-5xl flex-1 px-5 pb-32 pt-8 md:px-8 md:pb-20">
        {children}
      </main>

      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        <ul className="mx-auto flex max-w-md items-stretch justify-between px-2">
          {NAV.map(({ href, label, Icon }) => {
            const active = isActive(href);
            return (
              <li key={href} className="flex-1">
                <Link
                  to={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-16 flex-col items-center justify-center gap-1 text-xs transition-colors",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  <Icon aria-hidden className="size-5" strokeWidth={active ? 2 : 1.5} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
