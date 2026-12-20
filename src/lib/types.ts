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

export const FLOW = ["Manchado", "Leve", "Moderado", "Abundante"] as const;
export type DailyEntry = {
  note?: string;
  emotion?: string;
  pain?: string;
  relief?: string;
  sleep?: string;
  impact?: string;
  stress?: string;
  discharge?: string;
  intimacy?: string;
  moments?: string[];
  flow?: (typeof FLOW)[number];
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
  "Laboratorio",
  "Medicación",
  "Vacunación",
  "Antecedente",
  "Alergia",
  "Anticonceptivo",
  "Pregunta",
  "Otro",
] as const;

export type ControlType = (typeof CONTROL_TYPES)[number];

export const VISIT_ALERTS = ["off", "previous", "24h", "1h", "30m", "15m"] as const;
export type VisitAlert = (typeof VISIT_ALERTS)[number];

export type Control = {
  time?: string;
  reminder?: VisitAlert;
  id: string;
  type: ControlType;
  date: string;
  note: string;
  status?: string;
  topic?: "vph" | "endometriosis" | "general";
  result?: string;
  nextStep?: string;
};

export type AppState = {
  version: 2;
  settings?: {
    paused?: boolean;
    /** @deprecated Legacy backups only. Ignored by the UI. */
    look?: string;
    discreet?: boolean;
    /** @deprecated Never infer current health status from a saved stage. */
    stage?: string;
    favorites?: string[];
    time?: string;
    daily?: boolean;
    visits?: boolean;
  };
  profile: Profile | null;
  /** ISO dates on which a period started, sorted ascending. */
  periods: string[];
  /** Last bleeding date, inclusive, keyed by the corresponding start. */
  ends?: Record<string, string>;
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
