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
  "Biopsia cervical",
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

export const HPV_STUDIES: readonly ControlType[] = [
  "Test de VPH",
  "PAP",
  "Colposcopía",
  "Biopsia cervical",
];
export const HPV_VACCINES = [
  "Cervarix",
  "Gardasil",
  "Gardasil 9",
  "Otra vacuna contra HPV",
  "No sé la marca",
] as const;
export const HPV_DOSES = [
  "Dosis única",
  "1.ª dosis",
  "2.ª dosis",
  "3.ª dosis",
  "No sé qué dosis es",
] as const;
export const HPV_REASONS = [
  "Consulta inicial por HPV",
  "Revisión del test de HPV o PAP",
  "Evaluación del cuello uterino",
  "Revisión de colposcopía o biopsia",
  "Control de lesiones cervicales",
  "Control después del tratamiento",
  "Vacunación contra HPV",
  "Otra consulta por HPV",
] as const;
export type Control = {
  hpvVaccine?: (typeof HPV_VACCINES)[number];
  hpvDose?: (typeof HPV_DOSES)[number];
  hpvReason?: (typeof HPV_REASONS)[number];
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

export type CareContact = { id: string; name: string; specialty: string; institution: string; phone: string; note: string };
export type StudyFile = { name: string; mime: "application/pdf" | "image/jpeg" | "image/png"; data: string };
export type StudyDocument = { category?: import("./study-categories").StudyCategory; id: string; title: string; date: string; note: string; controlId?: string; file?: StudyFile };
export type AppState = {
  medicalCard?: import("./treatments").MedicalCard;
  treatments?: import("./treatments").Treatment[];
  careTeam?: CareContact[];
  documents?: StudyDocument[];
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
    hideHomeWeek?: boolean;
    hideHomeCycle?: boolean;
    textScale?: "normal" | "large" | "extra";
    extraContrast?: boolean;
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
