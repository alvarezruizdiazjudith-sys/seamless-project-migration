// Small source-linked editorial selection, not a credential registry.
// Review the source before changing a record. Never infer a specialty from a diagnosis,
// copy private contact details, or advertise unconfirmed insurance/availability.
export const reviewedOn = "23/12/2026";
export const MEDICAL_AREAS = {
  vph: [
    ["tgi", "Tracto genital inferior y colposcopía"],
    ["onco", "Ginecología oncológica"],
    ["colo-vph", "Coloproctología"],
    ["derma", "Dermatología"],
    ["orl", "Otorrinolaringología"],
    ["infecto", "Infectología"],
  ],
  endometriosis: [
    ["endo-gin", "Ginecología con experiencia en endometriosis"],
    ["endo-cir", "Cirugía ginecológica"],
    ["endo-equipo", "Equipos multidisciplinarios"],
    ["endo-colo", "Coloproctología"],
    ["endo-imagen", "Diagnóstico por imágenes"],
    ["endo-fertilidad", "Fertilidad"],
    ["endo-dolor", "Medicina del dolor"],
    ["endo-piso", "Piso pélvico"],
    ["endo-uro", "Urología"],
  ],
} as const;
export type MedicalTopic = keyof typeof MEDICAL_AREAS;
export type MedicalArea = (typeof MEDICAL_AREAS)[MedicalTopic][number][0];
export type MedicalEntry = {
  id: string;
  name: string;
  kind: "profesional" | "centro";
  province: string;
  city: string;
  institution: string;
  areas: MedicalArea[];
  description: string;
  source: string;
  contact?: string;
  sector: "publico" | "privado";
  registration?: string;
};
export const medicalDirectory: MedicalEntry[] = [
  {
    "id": "florencia-arbach",
    "name": "Florencia Arbach",
    "kind": "profesional",
    "province": "Córdoba",
    "city": "Córdoba",
    "institution": "Hospital Privado Universitario de Córdoba",
    "areas": [
      "tgi"
    ],
    "description": "Referente de la sección de TGI según su ficha institucional.",
    "source": "https://www.hospitalprivado.com.ar/profesionales/florencia-arbach.html",
    "sector": "privado"
  },
  {
    "id": "paola-ponzi",
    "name": "Paola Ponzi",
    "kind": "profesional",
    "province": "Córdoba",
    "city": "Córdoba",
    "institution": "Hospital Privado Universitario de Córdoba",
    "areas": [
      "tgi"
    ],
    "description": "Especialidad en TGI y colposcopía indicada por el hospital.",
    "source": "https://www.hospitalprivado.com.ar/profesionales/paola-ponzi.html",
    "sector": "privado"
  },
  {
    "id": "alejandra-di-gregorio",
    "name": "María Alejandra Di Gregorio",
    "kind": "profesional",
    "province": "Santa Fe",
    "city": "Rosario",
    "institution": "Grupo Gamma",
    "areas": [
      "tgi"
    ],
    "description": "Acreditación en TGI y colposcopía informada en la ficha.",
    "source": "https://grupogamma.com/profesional/di-gregorio-maria-alejandra",
    "sector": "privado",
    "registration": "MP 11952"
  },
  {
    "id": "dario-escobar",
    "name": "Darío Escobar Martino",
    "kind": "profesional",
    "province": "Santa Fe",
    "city": "Rosario",
    "institution": "Sanatorio Aliare",
    "areas": [
      "tgi",
      "endo-gin",
      "endo-cir"
    ],
    "description": "La ficha informa atención de endometriosis, TGI y cirugía ginecológica.",
    "source": "https://www.sanatorioaliare.com/profesional/dr-dario-escobar-martino/",
    "sector": "privado",
    "registration": "Matrícula 19878"
  },
  {
    "id": "casa-salud-mendoza",
    "name": "Casa de la Salud de la Mujer",
    "kind": "centro",
    "province": "Mendoza",
    "city": "Mendoza",
    "institution": "Ministerio de Salud de Mendoza",
    "areas": [
      "tgi"
    ],
    "description": "Efector provincial de referencia en TGI.",
    "source": "https://pap.mendoza.gov.ar/cmujer/pages.php?page=servicios",
    "sector": "publico",
    "contact": "https://pap.mendoza.gov.ar/cmujer/pages.php?page=soliturnos"
  },
  {
    "id": "tgi-hpc",
    "name": "Hospital Privado Universitario de Córdoba · TGI",
    "kind": "centro",
    "province": "Córdoba",
    "city": "Córdoba",
    "institution": "Hospital Privado Universitario de Córdoba",
    "areas": [
      "tgi"
    ],
    "description": "Sección dedicada a patología del tracto genital inferior.",
    "source": "https://hospitalprivado.com.ar/especialidades-medicas/ginecologia-y-obstetricia/seccion-de-patologia-de-tracto-genital-inferior.html",
    "sector": "privado"
  },
  {
    "id": "tgi-unc",
    "name": "Hospital Universitario de Maternidad y Neonatología",
    "kind": "centro",
    "province": "Córdoba",
    "city": "Córdoba",
    "institution": "Universidad Nacional de Córdoba",
    "areas": [
      "tgi"
    ],
    "description": "El servicio informa atención de TGI y colposcopía.",
    "source": "https://maternidad.fcm.unc.edu.ar/ginecologia/",
    "sector": "publico"
  },
  {
    "id": "tgi-fernandez",
    "name": "Hospital Fernández · Ginecología",
    "kind": "centro",
    "province": "CABA",
    "city": "Palermo",
    "institution": "Hospital General de Agudos Dr. Juan A. Fernández",
    "areas": [
      "tgi",
      "onco"
    ],
    "description": "El servicio publica áreas de TGI y ginecología oncológica.",
    "source": "https://www.hospital-fernandez.org/index.php?sec=especialidades_ginecologia",
    "sector": "publico"
  },
  {
    "id": "onco-posadas",
    "name": "Hospital Posadas · Ginecología oncológica",
    "kind": "centro",
    "province": "Buenos Aires",
    "city": "El Palomar",
    "institution": "Hospital Nacional Profesor Alejandro Posadas",
    "areas": [
      "onco"
    ],
    "description": "Sección de ginecología oncológica; para consultas indicadas por el equipo tratante.",
    "source": "https://www.argentina.gob.ar/node/413868",
    "sector": "publico"
  },
  {
    "id": "coloprocto-austral",
    "name": "Hospital Universitario Austral · Coloproctología",
    "kind": "centro",
    "province": "Buenos Aires",
    "city": "Pilar",
    "institution": "Hospital Universitario Austral",
    "areas": [
      "colo-vph",
      "endo-colo"
    ],
    "description": "El servicio incluye lesiones por VPH anal y endometriosis profunda.",
    "source": "https://www.hospitalaustral.edu.ar/servicios-medicos/coloproctologia/",
    "sector": "privado"
  },
  {
    "id": "derma-austral",
    "name": "Hospital Universitario Austral · Dermatología",
    "kind": "centro",
    "province": "Buenos Aires",
    "city": "Pilar",
    "institution": "Hospital Universitario Austral",
    "areas": [
      "derma"
    ],
    "description": "El servicio informa atención de verrugas genitales.",
    "source": "https://www.hospitalaustral.edu.ar/servicios-medicos/dermatologia/",
    "sector": "privado"
  },
  {
    "id": "martin-larraza",
    "name": "Martín Larraza",
    "kind": "profesional",
    "province": "Santa Fe",
    "city": "Rosario",
    "institution": "Grupo Gamma",
    "areas": [
      "endo-gin",
      "endo-cir"
    ],
    "description": "Coordinador de la unidad de endometriosis y dolor pélvico según la ficha institucional.",
    "source": "https://grupogamma.com/profesional/larraza-martin",
    "sector": "privado",
    "registration": "MP 14337"
  },
  {
    "id": "endo-italiano",
    "name": "Hospital Italiano · Patología pelviana benigna",
    "kind": "centro",
    "province": "CABA",
    "city": "Almagro",
    "institution": "Hospital Italiano de Buenos Aires",
    "areas": [
      "endo-gin",
      "endo-equipo"
    ],
    "description": "Equipo interdisciplinario que incluye atención de endometriosis. Confirmar sede.",
    "source": "https://www.hospitalitaliano.org.ar/hiba/es/news/patologia-pelviana-benigna",
    "sector": "privado"
  },
  {
    "id": "santiago-gil",
    "name": "Santiago Gil",
    "kind": "profesional",
    "province": "CABA",
    "city": "Almagro",
    "institution": "Hospital Italiano de Buenos Aires",
    "areas": [
      "endo-gin",
      "endo-equipo"
    ],
    "description": "Jefe de la sección de patología pelviana benigna que atiende endometriosis, según el hospital. Confirmar sede.",
    "source": "https://www.hospitalitaliano.org.ar/hiba/es/news/patologia-pelviana-benigna",
    "sector": "privado"
  },
  {
    "id": "endo-allende",
    "name": "Sanatorio Allende · Unidad de Endometriosis",
    "kind": "centro",
    "province": "Córdoba",
    "city": "Córdoba",
    "institution": "Sanatorio Allende",
    "areas": [
      "endo-gin",
      "endo-equipo"
    ],
    "description": "Unidad de endometriosis y dolor pelviano; confirmar sede y turnos.",
    "source": "https://www.sanatorioallende.com.ar/unidades/endometriosis-y-dolor-pelviano/",
    "sector": "privado"
  },
  {
    "id": "endo-dionisi",
    "name": "Centro Dionisi de Ginecología",
    "kind": "centro",
    "province": "Córdoba",
    "city": "Córdoba",
    "institution": "Centro Dionisi",
    "areas": [
      "endo-gin",
      "endo-cir",
      "endo-equipo"
    ],
    "description": "Equipo de ginecología y cirugía avanzada que publica atención de endometriosis.",
    "source": "https://centrodionisi.com/",
    "sector": "privado"
  },
  {
    "id": "humberto-dionisi",
    "name": "Humberto Dionisi",
    "kind": "profesional",
    "province": "Córdoba",
    "city": "Córdoba",
    "institution": "Centro Dionisi",
    "areas": [
      "endo-gin",
      "endo-cir"
    ],
    "description": "Director del centro; su página informa experiencia en cirugía de endometriosis.",
    "source": "https://centrodionisi.com/",
    "sector": "privado"
  },
  {
    "id": "endo-avellaneda",
    "name": "Hospital Nicolás Avellaneda",
    "kind": "centro",
    "province": "Tucumán",
    "city": "San Miguel de Tucumán",
    "institution": "Programa Provincial de Endometriosis",
    "areas": [
      "endo-gin"
    ],
    "description": "Hospital incluido en el programa provincial de atención de endometriosis.",
    "source": "https://msptucuman.gov.ar/programa-provincial-de-endometriosis/",
    "sector": "publico"
  },
  {
    "id": "endo-maternidad-tuc",
    "name": "Instituto de Maternidad Nuestra Señora de las Mercedes",
    "kind": "centro",
    "province": "Tucumán",
    "city": "San Miguel de Tucumán",
    "institution": "Programa Provincial de Endometriosis",
    "areas": [
      "endo-gin"
    ],
    "description": "Centro de atención incluido en el programa provincial.",
    "source": "https://msptucuman.gov.ar/programa-provincial-de-endometriosis/",
    "sector": "publico"
  },
  {
    "id": "endo-eva-peron",
    "name": "Hospital Eva Perón",
    "kind": "centro",
    "province": "Tucumán",
    "city": "Banda del Río Salí",
    "institution": "Programa Provincial de Endometriosis",
    "areas": [
      "endo-gin"
    ],
    "description": "Hospital incluido en el programa provincial.",
    "source": "https://msptucuman.gov.ar/programa-provincial-de-endometriosis/",
    "sector": "publico"
  },
  {
    "id": "endo-padilla",
    "name": "Hospital Ángel C. Padilla",
    "kind": "centro",
    "province": "Tucumán",
    "city": "San Miguel de Tucumán",
    "institution": "Programa Provincial de Endometriosis",
    "areas": [
      "endo-gin"
    ],
    "description": "Hospital incluido en el programa provincial.",
    "source": "https://msptucuman.gov.ar/programa-provincial-de-endometriosis/",
    "sector": "publico"
  },
  {
    "id": "endo-aleman",
    "name": "Hospital Alemán · Ginecología",
    "kind": "centro",
    "province": "CABA",
    "city": "Recoleta",
    "institution": "Hospital Alemán",
    "areas": [
      "endo-gin"
    ],
    "description": "El servicio de ginecología incluye endometriosis entre sus áreas de atención.",
    "source": "https://www.hospitalaleman.org.ar/nuestro-hospital/servicios-medicos/ginecologia/",
    "sector": "privado"
  }
];
export const ARGENTINE_PROVINCES = ["Buenos Aires","CABA","Catamarca","Chaco","Chubut","Córdoba","Corrientes","Entre Ríos","Formosa","Jujuy","La Pampa","La Rioja","Mendoza","Misiones","Neuquén","Río Negro","Salta","San Juan","San Luis","Santa Cruz","Santa Fe","Santiago del Estero","Tierra del Fuego","Tucumán"];
export const nationalDirectories = {
  vph: { label: "Listado nacional de especialistas en TGI y colposcopía", url: "https://www.hpvargentina.com/especialistas" },
  endometriosis: { label: "Mapa Federal de Endometriosis", url: "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/" },
};
export const registryUrl = "https://www.argentina.gob.ar/salud/buscador-nacional-de-profesionales-de-la-salud";
export const medicalFavorite = (entry: MedicalEntry) => "med:" + entry.id;
const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export function findMedicalEntries({
  topic, query = "", province = "", area = "", kind = "", sector = "", favorites,
}: {
  topic: MedicalTopic;
  query?: string;
  province?: string;
  area?: string;
  kind?: MedicalEntry["kind"] | "";
  sector?: MedicalEntry["sector"] | "";
  favorites?: string[];
}) {
  const categories = MEDICAL_AREAS[topic];
  const terms = normalize(query).split(/[^a-z0-9]+/).filter(Boolean);
  if (query.trim() && !terms.length) return [];
  return medicalDirectory.filter((entry) => {
    const relevant = categories.filter(([id]) => entry.areas.includes(id));
    if (!relevant.length || (area && !relevant.some(([id]) => area === id))) return false;
    if (province && entry.province !== province) return false;
    if (kind && entry.kind !== kind) return false;
    if (sector && entry.sector !== sector) return false;
    if (favorites && !favorites.includes(medicalFavorite(entry))) return false;
    const text = normalize([entry.name, entry.city, entry.province, entry.institution, ...relevant.map(([, label]) => label), topic === "vph" ? "VPH HPV" : "endometriosis", entry.province === "CABA" ? "capital federal ciudad autonoma buenos aires" : ""].join(" "));
    return terms.every((term) => text.includes(term));
  }).sort((a, b) => a.name.localeCompare(b.name, "es"));
}
