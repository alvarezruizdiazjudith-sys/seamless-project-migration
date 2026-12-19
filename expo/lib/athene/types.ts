export type Profile = {
  name: string | null;
  ageRange: string | null;
  goals: string[];
  cycleRegularity: string | null;
  cycleLength: string | null;
  contraception: string | null;
  symptoms: string[];
  history: string[];
  hpv: string | null;
  endometriosis: string | null;
  lastScreening: string | null;
  emotional: string | null;
  notifications: string[];
  completedAt: string;
};

export type Answers = Omit<Profile, "completedAt">;

export type DailyEntry = {
  symptoms: string[];
  mood: number | null;
  energy: number | null;
};

export const CONTROL_TYPES = [
  "Consulta ginecológica",
  "PAP",
  "Test de VPH",
  "Colposcopía",
  "Ecografía",
  "Mamografía",
  "Otro",
] as const;

export type ControlType = (typeof CONTROL_TYPES)[number];

export type Control = {
  id: string;
  type: ControlType;
  date: string;
  note: string;
};

export type AppState = {
  version: 1;
  profile: Profile | null;
  /** ISO dates on which a period started, sorted ascending. */
  periods: string[];
  entries: Record<string, DailyEntry>;
  controls: Control[];
};

export const emptyAnswers: Answers = {
  name: null,
  ageRange: null,
  goals: [],
  cycleRegularity: null,
  cycleLength: null,
  contraception: null,
  symptoms: [],
  history: [],
  hpv: null,
  endometriosis: null,
  lastScreening: null,
  emotional: null,
  notifications: [],
};
