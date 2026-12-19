import { useAppState } from "@/lib/storage";
import { getCycleInsight } from "@/lib/cycle";
import { diffDays, formatDayMonth, formatLongDate, todayISO } from "@/lib/dates";
import { controlsFirst, rankModules, tracksWellbeing } from "@/lib/personalization";
import { readingsFor } from "@/lib/library";
import type { AppState, Profile } from "@/lib/types";
import { Botanical } from "../botanical";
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
    const title = next.type === "Otro" ? "Control" : next.type;
    const date = next.date === today ? "hoy" : `el ${formatDayMonth(next.date)}`;
    return `${title} ${date}.`;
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
  const showCalendar = insight.status !== "not-tracking";

  return (
    <div className="flex flex-col gap-6 md:gap-16">
      <section
        aria-labelledby="hello"
        className="grid grid-cols-[minmax(0,1fr)_37%] items-center gap-x-2 gap-y-3 border-b border-border pb-6 md:grid-cols-[minmax(0,1fr)_14rem]"
      >
        <div className="flex flex-col gap-3">
          <time dateTime={today} className="text-sm text-muted-foreground first-letter:uppercase">
            {formatLongDate(today)}
          </time>
          <h1
            id="hello"
            className="font-serif text-[clamp(2rem,9.6vw,3rem)] font-medium leading-[1.06] text-balance md:text-6xl"
          >
            {greeting()}
            {profile.name ? `, ${profile.name}` : ""}.
          </h1>
        </div>
        <Botanical
          name="camelia"
          sizes="(min-width: 768px) 224px, 37vw"
          className="row-span-2 max-h-48 md:max-h-56"
          priority
        />
        <p className="text-base leading-relaxed text-muted-foreground text-pretty md:text-lg">
          {contextLine(state, today)}
        </p>
      </section>

      {first && controls}

      <div
        className={showCalendar ? "grid items-center gap-5 md:grid-cols-2 md:gap-12" : "max-w-xl"}
      >
        {showCalendar && (
          <div className="mx-auto w-full max-w-[22rem] md:order-last">
            <CycleRing insight={insight} today={today} starts={state.periods} />
          </div>
        )}
        <div className="flex min-w-0 flex-col gap-6">
          <CycleSummary insight={insight} today={today} />
          {(insight.status === "ok" ||
            (insight.status === "no-data" && Object.keys(state.entries).length > 0)) && (
            <WeekStrip state={state} insight={insight} today={today} />
          )}
        </div>
      </div>

      <div className="grid gap-12 md:grid-cols-2 md:gap-14">
        <QuickLog state={state} profile={profile} today={today} />
        {wellbeing}
        {!first && controls}
      </div>

      <ModuleList modules={modules} />
      <ReadingList readings={readingsFor(profile)} />
    </div>
  );
}
