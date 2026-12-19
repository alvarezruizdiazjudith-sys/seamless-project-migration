import { useAppState } from "@/lib/storage";
import { getCycleInsight } from "@/lib/cycle";
import { diffDays, formatDayMonth, formatLongDate, todayISO } from "@/lib/dates";
import { controlsFirst, rankModules, tracksWellbeing } from "@/lib/personalization";
import { readingsFor } from "@/lib/library";
import type { AppState, Profile } from "@/lib/types";
import { CycleRing } from "../cycle/cycle-ring";
import { CycleSummary } from "../cycle/cycle-summary";
import { WeekStrip } from "../cycle/week-strip";
import { QuickLog } from "../diary/quick-log";
import { Wellbeing } from "../diary/wellbeing";
import { Controls } from "../health/controls";
import { ModuleList } from "../health/module-list";
import { ReadingList } from "../health/reading-list";

function greeting() {
  const h = new Date().getHours();
  if (h < 6) return "Buenas noches";
  if (h < 13) return "Buen día";
  if (h < 20) return "Buenas tardes";
  return "Buenas noches";
}

function contextLine(state: AppState, today: string) {
  const next = state.controls
    .filter((c) => c.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  if (next && diffDays(next.date, today) <= 14) {
    return `Tenés ${next.type.toLowerCase() === "pap" ? "un PAP" : next.type.toLowerCase()} el ${formatDayMonth(next.date)}.`;
  }
  return "Un momento para registrar cómo estás hoy.";
}

export function HomeView() {
  const state = useAppState();
  if (!state?.profile) return null;
  return <Home state={state} profile={state.profile} />;
}

function Home({ state, profile }: { state: AppState; profile: Profile }) {
  const today = todayISO();
  const insight = getCycleInsight(state, today);
  const modules = rankModules(profile);
  const controls = <Controls state={state} profile={profile} today={today} />;
  const wellbeing = tracksWellbeing(profile) ? <Wellbeing state={state} today={today} /> : null;
  const first = controlsFirst(profile);

  return (
    <div className="flex flex-col gap-16 md:gap-20">
      <section aria-labelledby="hello" className="rise grid items-center gap-10 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-14">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <p className="text-sm text-muted-foreground first-letter:uppercase">{formatLongDate(today)}</p>
            <h1 id="hello" className="font-serif text-5xl font-medium leading-[1.05] text-balance md:text-6xl">
              {greeting()}
              {profile.name ? `, ${profile.name}` : ""}.
            </h1>
            <p className="text-lg leading-relaxed text-muted-foreground">{contextLine(state, today)}</p>
          </div>
          <div className="md:hidden">
            <CycleRing insight={insight} />
          </div>
          <CycleSummary insight={insight} today={today} />
          {insight.status !== "not-tracking" && (
            <WeekStrip state={state} insight={insight} today={today} />
          )}
        </div>
        <div className="hidden md:block">
          <CycleRing insight={insight} />
        </div>
      </section>

      <div className="grid gap-16 md:grid-cols-2 md:gap-14">
        <div className="flex flex-col gap-16">
          <QuickLog state={state} profile={profile} today={today} />
          {first ? null : wellbeing}
        </div>
        <div className="flex flex-col gap-16">
          {controls}
          {first ? wellbeing : null}
        </div>
      </div>

      <ModuleList modules={modules} />
      <ReadingList readings={readingsFor(profile)} />
    </div>
  );
}
