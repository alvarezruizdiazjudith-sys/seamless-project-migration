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
    ["endo-ref", "Mapa Federal · especialidad a confirmar"],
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
  sector: "publico" | "privado" | "sin-confirmar";
  sourceType?: "institucion" | "uba" | "mafe" | "profesional";
  registration?: string;
};
export const medicalDirectory: MedicalEntry[] = [
  {
    "id": "procthos-corrientes-ginecologia",
    "name": "Procthos Corrientes · Ginecología",
    "kind": "centro",
    "province": "Corrientes",
    "city": "Corrientes",
    "institution": "Procthos",
    "areas": [
      "tgi"
    ],
    "description": "El servicio anuncia PAP, colposcopía y toma de muestra de VPH. Confirmá profesional y modalidad de atención.",
    "source": "https://www.procthos.com/s/consultas/ginecologia-en-corrientes~argentina",
    "sector": "privado",
    "sourceType": "institucion"
  },
  {
    "id": "san-bernardo-citodiagnostico",
    "name": "Hospital San Bernardo · Citodiagnóstico",
    "kind": "centro",
    "province": "Salta",
    "city": "Salta",
    "institution": "Hospital San Bernardo",
    "areas": [
      "tgi"
    ],
    "description": "El hospital informa que su servicio aborda patología del tracto genital inferior y realiza colposcopías y biopsias.",
    "source": "https://www.hospitalsanbernardo.com.ar/web/noticias/analisis-de-citodiagnostico-del-hsb/",
    "sector": "publico",
    "sourceType": "institucion"
  },
  {
    "id": "posadas-patologia-cervical",
    "name": "Hospital Posadas · Patología cervical",
    "kind": "centro",
    "province": "Buenos Aires",
    "city": "El Palomar",
    "institution": "Hospital Nacional Prof. Alejandro Posadas",
    "areas": [
      "tgi"
    ],
    "description": "La página de Ginecología incluye atención de patología cervical y explica la modalidad para solicitar turnos con derivación.",
    "source": "https://www.argentina.gob.ar/salud/hospital-nacional-posadas/especialidades-medicas/ginecologia",
    "sector": "publico",
    "sourceType": "institucion"
  },
  {
    "id": "madariaga-tgi-posadas",
    "name": "Hospital Ramón Madariaga · Unidad de TGI",
    "kind": "centro",
    "province": "Misiones",
    "city": "Posadas",
    "institution": "Hospital Escuela de Agudos Dr. Ramón Madariaga",
    "areas": [
      "tgi"
    ],
    "description": "Una convocatoria oficial de capacitación de 2024 identifica la unidad de TGI. Confirmá vigencia y turnos directamente.",
    "source": "https://www.argentina.gob.ar/normativa/401364_disp70-8_pdf/archivo#page=66",
    "sector": "publico",
    "sourceType": "institucion"
  },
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
  },
  {
    "id": "uba-natalia-anunziato",
    "name": "Natalia Anunziato",
    "kind": "profesional",
    "province": "CABA",
    "city": "CABA",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-analia-mariel-blanco",
    "name": "Analía Mariel Blanco",
    "kind": "profesional",
    "province": "CABA",
    "city": "CABA",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-rita-caro",
    "name": "Rita Caro",
    "kind": "profesional",
    "province": "CABA",
    "city": "CABA",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-jimena-cruz-molina",
    "name": "Jimena Cruz Molina",
    "kind": "profesional",
    "province": "CABA",
    "city": "CABA",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-maria-julieta-giarmana",
    "name": "María Julieta Giarmana",
    "kind": "profesional",
    "province": "CABA",
    "city": "CABA",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-carmen-godino",
    "name": "Carmen Godino",
    "kind": "profesional",
    "province": "CABA",
    "city": "CABA",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-veronica-gonzalez",
    "name": "Verónica González",
    "kind": "profesional",
    "province": "CABA",
    "city": "CABA",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-belen-acuna",
    "name": "Belén Acuña",
    "kind": "profesional",
    "province": "Buenos Aires",
    "city": "Gran Buenos Aires",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-salome-baro",
    "name": "Salomé Baro",
    "kind": "profesional",
    "province": "Buenos Aires",
    "city": "Gran Buenos Aires",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-claudia-capandegui",
    "name": "Claudia Capandegui",
    "kind": "profesional",
    "province": "Buenos Aires",
    "city": "Gran Buenos Aires",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-juliana-caparroz",
    "name": "Juliana Caparroz",
    "kind": "profesional",
    "province": "Buenos Aires",
    "city": "Gran Buenos Aires",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-marisa-chaile",
    "name": "Marisa Chaile",
    "kind": "profesional",
    "province": "Buenos Aires",
    "city": "Gran Buenos Aires",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-maria-cecilia-de-moura",
    "name": "María Cecilia De Moura",
    "kind": "profesional",
    "province": "Buenos Aires",
    "city": "Gran Buenos Aires",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-daniela-encinas",
    "name": "Daniela Encinas",
    "kind": "profesional",
    "province": "Buenos Aires",
    "city": "Gran Buenos Aires",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-paulo-betti",
    "name": "Paulo Betti",
    "kind": "profesional",
    "province": "Buenos Aires",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-lorena-carceller",
    "name": "Lorena Carceller",
    "kind": "profesional",
    "province": "Buenos Aires",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-agustina-garcia-linheiro",
    "name": "Agustina García Linheiro",
    "kind": "profesional",
    "province": "Buenos Aires",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-florenci-grosso-carriazu",
    "name": "Florenci Grosso Carriazu",
    "kind": "profesional",
    "province": "Buenos Aires",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-monica-aguirre",
    "name": "Mónica Aguirre",
    "kind": "profesional",
    "province": "Chaco",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-florencia-echevarria-avellaneda",
    "name": "Florencia Echevarría Avellaneda",
    "kind": "profesional",
    "province": "Chaco",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-claudia-fontanini",
    "name": "Claudia Fontanini",
    "kind": "profesional",
    "province": "Chaco",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-romina-amicucci",
    "name": "Romina Amicucci",
    "kind": "profesional",
    "province": "Córdoba",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-paola-arcurio",
    "name": "Paola Arcurio",
    "kind": "profesional",
    "province": "Córdoba",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-maria-eugenia-baez-cabanillas",
    "name": "María Eugenia Baez Cabanillas",
    "kind": "profesional",
    "province": "Córdoba",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-maximiliano-caino",
    "name": "Maximiliano Caino",
    "kind": "profesional",
    "province": "Entre Ríos",
    "city": "Concordia",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-betiana-fornisari",
    "name": "Betiana Fornisari",
    "kind": "profesional",
    "province": "Entre Ríos",
    "city": "Paraná",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-judith-sand",
    "name": "Judith Sand",
    "kind": "profesional",
    "province": "Entre Ríos",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-ana-cecilia-jaime",
    "name": "Ana Cecilia Jaime",
    "kind": "profesional",
    "province": "Jujuy",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-lucia-guerrero",
    "name": "Lucía Guerrero",
    "kind": "profesional",
    "province": "Jujuy",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-maria-eva-vilamani",
    "name": "María Eva Vilamani",
    "kind": "profesional",
    "province": "Jujuy",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-marianela-caivano",
    "name": "Marianela Caivano",
    "kind": "profesional",
    "province": "La Pampa",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-maria-florencia-bassi",
    "name": "María Florencia Bassi",
    "kind": "profesional",
    "province": "Mendoza",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-roxana-cabrera",
    "name": "Roxana Cabrera",
    "kind": "profesional",
    "province": "Mendoza",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-maria-belen-diez",
    "name": "María Belén Diez",
    "kind": "profesional",
    "province": "Mendoza",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-carolina-rogoski",
    "name": "Carolina Rogoski",
    "kind": "profesional",
    "province": "Misiones",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-jose-sosa",
    "name": "José Sosa",
    "kind": "profesional",
    "province": "Misiones",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-edgar-adrian-aguirre",
    "name": "Edgar Adrián Aguirre",
    "kind": "profesional",
    "province": "Neuquén",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-leonela-duarte",
    "name": "Leonela Duarte",
    "kind": "profesional",
    "province": "Neuquén",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-luciana-hita",
    "name": "Luciana Hita",
    "kind": "profesional",
    "province": "Neuquén",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-jacqueline-condori",
    "name": "Jacqueline Condori",
    "kind": "profesional",
    "province": "Salta",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-julieta-del-milagro-haro",
    "name": "Julieta del Milagro Haro",
    "kind": "profesional",
    "province": "Salta",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-cesar-luis-pedro-madrazzo",
    "name": "César Luis Pedro Madrazzo",
    "kind": "profesional",
    "province": "Salta",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-agustina-buteler",
    "name": "Agustina Buteler",
    "kind": "profesional",
    "province": "San Juan",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-marisol-fernandez-gnecco",
    "name": "Marisol Fernández Gnecco",
    "kind": "profesional",
    "province": "San Juan",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-carolina-maturano",
    "name": "Carolina Maturano",
    "kind": "profesional",
    "province": "San Juan",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-griselda-lopez",
    "name": "Griselda López",
    "kind": "profesional",
    "province": "San Luis",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-analia-cocciro",
    "name": "Analía Cocciro",
    "kind": "profesional",
    "province": "San Luis",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-daniela-lopez-fonseca",
    "name": "Daniela López Fonseca",
    "kind": "profesional",
    "province": "San Luis",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-carolina-bonicelli",
    "name": "Carolina Bonicelli",
    "kind": "profesional",
    "province": "Santa Fe",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-maria-de-guadalupe-calcaterra",
    "name": "María de Guadalupe Calcaterra",
    "kind": "profesional",
    "province": "Santa Fe",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-selene-candiotti",
    "name": "Selene Candiotti",
    "kind": "profesional",
    "province": "Santa Fe",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-ana-cecilia-aguirre",
    "name": "Ana Cecilia Aguirre",
    "kind": "profesional",
    "province": "Tucumán",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-lina-estela-chaile",
    "name": "Lina Estela Chaile",
    "kind": "profesional",
    "province": "Tucumán",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-maria-carolina-fernandez-antruejo",
    "name": "María Carolina Fernández Antruejo",
    "kind": "profesional",
    "province": "Tucumán",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "uba-veronica-vazquez",
    "name": "Verónica Vázquez",
    "kind": "profesional",
    "province": "Chubut",
    "city": "",
    "institution": "",
    "areas": [
      "tgi"
    ],
    "description": "La SAEVPH incluye este nombre en su listado de título de TGI y colposcopía de la UBA. Confirmá el lugar de atención y la matrícula vigente.",
    "source": "https://www.hpvargentina.com/especialistas",
    "sourceType": "uba",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-pablo-silva-leripio",
    "name": "Pablo Silva Leripio",
    "kind": "profesional",
    "province": "Buenos Aires",
    "city": "Glew",
    "institution": "",
    "areas": [
      "endo-gin",
      "endo-cir",
      "endo-piso"
    ],
    "description": "Su sitio profesional describe experiencia en ginecología, endometriosis y cirugía de mínima invasión.",
    "source": "https://www.drpablosilva.com/index.php/quienes-somos/dr-pablo-silva",
    "sourceType": "profesional",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-roberto-ovando",
    "name": "Roberto Ovando",
    "kind": "profesional",
    "province": "Buenos Aires",
    "city": "Quilmes",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-celeste-sgarzini",
    "name": "Celeste Sgarzini",
    "kind": "profesional",
    "province": "Buenos Aires",
    "city": "Quilmes Oeste",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-patricio-boughen",
    "name": "Patricio Boughen",
    "kind": "profesional",
    "province": "Buenos Aires",
    "city": "Bahia Blanca",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-juan-pablo-bessia",
    "name": "Juan Pablo Bessia",
    "kind": "profesional",
    "province": "Buenos Aires",
    "city": "Martinez",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-edgardo-daniel-rolla",
    "name": "Edgardo Daniel Rolla",
    "kind": "profesional",
    "province": "Buenos Aires",
    "city": "San Isidro",
    "institution": "San Isidro Medicina",
    "areas": [
      "endo-gin",
      "endo-cir",
      "endo-fertilidad"
    ],
    "description": "En su sitio profesional informa experiencia en cirugía de endometriosis y medicina reproductiva.",
    "source": "https://edgardorolla.com.ar/",
    "sourceType": "profesional",
    "sector": "privado",
    "registration": "MN 41053"
  },
  {
    "id": "mafe-vanesa-martinoli",
    "name": "Vanesa Martinoli",
    "kind": "profesional",
    "province": "Buenos Aires",
    "city": "San Fernando",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-mariano-nestor-grilli",
    "name": "Mariano Nestor Grilli",
    "kind": "profesional",
    "province": "Buenos Aires",
    "city": "Mar del Plata",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-gustavo-rebagliati",
    "name": "Gustavo Rebagliati",
    "kind": "profesional",
    "province": "Buenos Aires",
    "city": "San Isidro",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-micaela-abadia",
    "name": "Micaela Abadia",
    "kind": "profesional",
    "province": "Buenos Aires",
    "city": "Mar del Plata",
    "institution": "Unidad Obstetrica y ginecológica de Mar del Plata",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-nicolas-andres-basanta",
    "name": "Nicolás Andrés Basanta",
    "kind": "profesional",
    "province": "CABA",
    "city": "CABA",
    "institution": "Hospital Juan A. Fernández",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/directory/basanta-nicolas-andres-2/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-maria-de-las-mercedes-fiuza",
    "name": "Maria de las Mercedes Fiuza",
    "kind": "profesional",
    "province": "CABA",
    "city": "CABA",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-agustina-worner",
    "name": "Agustina Wörner",
    "kind": "profesional",
    "province": "CABA",
    "city": "CABA",
    "institution": "Sanatorio Finochietto",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-nicolas-ferrari",
    "name": "Nicolás Ferrari",
    "kind": "profesional",
    "province": "CABA",
    "city": "CABA",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-rodolfo-agustin-pasqualini",
    "name": "Rodolfo Agustin Pasqualini",
    "kind": "profesional",
    "province": "CABA",
    "city": "CABA",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-alexandra-mariela-zambrano-barahona",
    "name": "Alexandra Mariela Zambrano Barahona",
    "kind": "profesional",
    "province": "CABA",
    "city": "CABA",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-agustin-quinones-maffassanti",
    "name": "Agustín Quiñones Maffassanti",
    "kind": "profesional",
    "province": "CABA",
    "city": "CABA",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-pablo-javier-avalos",
    "name": "Pablo Javier Avalos",
    "kind": "profesional",
    "province": "Catamarca",
    "city": "San Fernando del Valle",
    "institution": "IGOM",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-francisco-panzardi",
    "name": "Francisco Panzardi",
    "kind": "profesional",
    "province": "Chaco",
    "city": "Resistencia",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-camila-carcano",
    "name": "Camila Carcaño",
    "kind": "profesional",
    "province": "Chaco",
    "city": "Resistencia",
    "institution": "Sanatorio IPS",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-ariana-garcia-miranda",
    "name": "Ariana Garcia Miranda",
    "kind": "profesional",
    "province": "Chaco",
    "city": "Juan José Castelli",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-leandro-burguener",
    "name": "Leandro Burguener",
    "kind": "profesional",
    "province": "Chubut",
    "city": "Trelew",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-valeria-alejandra-castan",
    "name": "Valeria Alejandra Castan",
    "kind": "profesional",
    "province": "Chubut",
    "city": "Trelew",
    "institution": "Arcadia Centro Médico",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-maria-soledad-mamani",
    "name": "María Soledad Mamani",
    "kind": "profesional",
    "province": "Chubut",
    "city": "Comodoro Rivadavia",
    "institution": "Asociación Española de Socorros Mutuos",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-santiago-bechelli",
    "name": "Santiago Bechelli",
    "kind": "profesional",
    "province": "Entre Ríos",
    "city": "Concepción del Uruguay",
    "institution": "Clinica Uruguay",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-maria-mercedes-cabrera",
    "name": "María Mercedes Cabrera",
    "kind": "profesional",
    "province": "Entre Ríos",
    "city": "Paraná",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-juan-ignacio-ilarregui",
    "name": "Juan Ignacio Ilarregui",
    "kind": "profesional",
    "province": "Entre Ríos",
    "city": "Concordia",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-sergio-augusto-pereira",
    "name": "Sergio Augusto Pereira",
    "kind": "profesional",
    "province": "Formosa",
    "city": "Formosa Capital",
    "institution": "CETEM",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-romina-de-los-angeles-ayala",
    "name": "Romina de los Angeles Ayala",
    "kind": "profesional",
    "province": "Formosa",
    "city": "Formosa Capital",
    "institution": "Hospital de Alta Complejidad \"Pte. Juan Domingo Perón”",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-silvia-marcela-escobar",
    "name": "Silvia Marcela Escobar",
    "kind": "profesional",
    "province": "Formosa",
    "city": "Formosa Capital",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-cristina-gabriela-castells",
    "name": "Cristina Gabriela Castells",
    "kind": "profesional",
    "province": "Jujuy",
    "city": "San Salvador de Jujuy",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-evangelina-esther-de-caminos",
    "name": "Evangelina Esther De Caminos",
    "kind": "profesional",
    "province": "La Rioja",
    "city": "La Rioja",
    "institution": "Cdiem",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-matias-pelliza",
    "name": "Matías Pelliza",
    "kind": "profesional",
    "province": "Mendoza",
    "city": "Mendoza Capital",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-diego-horacio-moron",
    "name": "Diego Horacio Morón",
    "kind": "profesional",
    "province": "Mendoza",
    "city": "Mendoza Capital",
    "institution": "Hospital Central de Mendoza",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-javier-del-longo",
    "name": "Javier Del Longo",
    "kind": "profesional",
    "province": "Misiones",
    "city": "Posadas",
    "institution": "Sanatorio Boratti",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/directory/javier-del-longo/",
    "sourceType": "mafe",
    "sector": "sin-confirmar",
    "contact": "https://saendometriosis.com.ar/directory/javier-del-longo/"
  },
  {
    "id": "mafe-carla-maria-luisa-sosa",
    "name": "Carla María Luisa Sosa",
    "kind": "profesional",
    "province": "Misiones",
    "city": "Posadas",
    "institution": "Sanatorio Boratti",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-fiorela-fagiano",
    "name": "Fiorela Fagiano",
    "kind": "profesional",
    "province": "Misiones",
    "city": "Posadas",
    "institution": "Centro Médico San Andrés",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-hugo-ariel-di-fiore",
    "name": "Hugo Ariel Di Fiore",
    "kind": "profesional",
    "province": "Neuquén",
    "city": "Neuquén Capital",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-maria-andrea-barbero",
    "name": "María Andrea Barbero",
    "kind": "profesional",
    "province": "Neuquén",
    "city": "Neuquén Capital",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-gianfranco-alessandroni",
    "name": "Gianfranco Alessandroni",
    "kind": "profesional",
    "province": "Neuquén",
    "city": "Neuquén Capital",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-juan-pablo-castaldi",
    "name": "Juan Pablo Castaldi",
    "kind": "profesional",
    "province": "Río Negro",
    "city": "San Carlos de Bariloche",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-carolina-pasquali",
    "name": "Carolina Pasquali",
    "kind": "profesional",
    "province": "Río Negro",
    "city": "Bariloche",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-juan-pablo-cortez",
    "name": "Juan Pablo Cortez",
    "kind": "profesional",
    "province": "Río Negro",
    "city": "San Carlos de Bariloche",
    "institution": "Sanatorio San Carlos",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-sergio-federico-madrazo",
    "name": "Sergio Federico Madrazo",
    "kind": "profesional",
    "province": "Salta",
    "city": "Salta Capital",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-mauro-alejandro-carballo",
    "name": "Mauro Alejandro Carballo",
    "kind": "profesional",
    "province": "Salta",
    "city": "Salta Capital",
    "institution": "Centro médico Pueyrredón",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-sliman-salim",
    "name": "Sliman Salim",
    "kind": "profesional",
    "province": "Salta",
    "city": "Salta Capital",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-anibal-agliozzo",
    "name": "Aníbal Agliozzo",
    "kind": "profesional",
    "province": "San Juan",
    "city": "San Juan Capital",
    "institution": "Galus Ginecología",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-gustavo-andres-mofficone",
    "name": "Gustavo Andres Mofficone",
    "kind": "profesional",
    "province": "San Juan",
    "city": "San Juan Capital",
    "institution": "Augusta Centro Medico",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-ricardo-molina",
    "name": "Ricardo Molina",
    "kind": "profesional",
    "province": "San Juan",
    "city": "San Juan Capital",
    "institution": "Sanatorio Argentino, San Juan",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-natali-andreis",
    "name": "Natali Andreis",
    "kind": "profesional",
    "province": "San Luis",
    "city": "Villa Mercedes",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-daiana-marifil-sastre",
    "name": "Daiana Marifil Sastre",
    "kind": "profesional",
    "province": "Santa Cruz",
    "city": "Río Gallegos",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-facundo-martin-isnardi",
    "name": "Facundo Martin Isnardi",
    "kind": "profesional",
    "province": "Santa Fe",
    "city": "Rosario",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-trinidad-leiva",
    "name": "Trinidad Leiva",
    "kind": "profesional",
    "province": "Santa Fe",
    "city": "Rosario",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-justo-jose-cibils",
    "name": "Justo Jose Cibils",
    "kind": "profesional",
    "province": "Santa Fe",
    "city": "Santa Fe Capital",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-pablo-piacentini",
    "name": "Pablo Piacentini",
    "kind": "profesional",
    "province": "Santa Fe",
    "city": "Rosario",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-diego-iglesias",
    "name": "Diego Iglesias",
    "kind": "profesional",
    "province": "Santa Fe",
    "city": "Rosario",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-gonzalo-joaquin-martinez",
    "name": "Gonzalo Joaquin Martinez",
    "kind": "profesional",
    "province": "Santiago del Estero",
    "city": "Santiago del Estero",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-naiara-maria-serrano-sanchez",
    "name": "Naiara María Serrano Sánchez",
    "kind": "profesional",
    "province": "Santiago del Estero",
    "city": "Santiago del Estero",
    "institution": "Hospital Independencia",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-ricardo-aznarez",
    "name": "Ricardo Aznarez",
    "kind": "profesional",
    "province": "Santiago del Estero",
    "city": "Santiago del Estero",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-valeria-pastori",
    "name": "Valeria Pastori",
    "kind": "profesional",
    "province": "Tierra del Fuego",
    "city": "Rio Grande",
    "institution": "CEMEP",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-silvina-susana-tibaldi",
    "name": "Silvina Susana Tibaldi",
    "kind": "profesional",
    "province": "Tierra del Fuego",
    "city": "Rio Grande",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-gabriel-alejandro-miguel-ale",
    "name": "Gabriel Alejandro Miguel Ale",
    "kind": "profesional",
    "province": "Tucumán",
    "city": "Yerba Buena",
    "institution": "Fertilia",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-pablo-daniel-oliva",
    "name": "Pablo Daniel Oliva",
    "kind": "profesional",
    "province": "Tucumán",
    "city": "San Miguel de Tucuman",
    "institution": "Torre Médica Vitalia",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-viviana-ines-sandoval",
    "name": "Viviana Inés Sandoval",
    "kind": "profesional",
    "province": "Tucumán",
    "city": "Yerba Buena",
    "institution": "Fertilia",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-monica-cristina-bonin",
    "name": "Monica Cristina Bonin",
    "kind": "profesional",
    "province": "Córdoba",
    "city": "Córdoba Capital",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-cintia-anabella-cautures",
    "name": "Cintia Anabella Cautures",
    "kind": "profesional",
    "province": "Córdoba",
    "city": "Rio Ceballos",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-pablo-martin-garcia",
    "name": "Pablo Martín García",
    "kind": "profesional",
    "province": "Córdoba",
    "city": "Villa Belgrano",
    "institution": "Sanatorio Allende Cerro",
    "areas": [
      "endo-gin",
      "endo-cir"
    ],
    "description": "El Sanatorio Allende informa formación en cirugía ginecológica y endometriosis.",
    "source": "https://www.sanatorioallende.com/especialidades/ginecologia/?medico=garcia-pablo-martin",
    "sourceType": "institucion",
    "sector": "privado"
  },
  {
    "id": "mafe-maximiliano-abrego",
    "name": "Maximiliano Abrego",
    "kind": "profesional",
    "province": "Córdoba",
    "city": "Córdoba Capital",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
  },
  {
    "id": "mafe-carolina-torres",
    "name": "Carolina Torres",
    "kind": "profesional",
    "province": "Córdoba",
    "city": "Rio Cuarto",
    "institution": "",
    "areas": [
      "endo-ref"
    ],
    "description": "Figura en el Mapa Federal de Endometriosis. La subespecialidad y las condiciones de atención deben confirmarse directamente.",
    "source": "https://saendometriosis.com.ar/mapa-federal-de-endometriosis/",
    "sourceType": "mafe",
    "sector": "sin-confirmar"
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
  topic, query = "", province = "", city = "", area = "", kind = "", sector = "", favorites, sort = "relevancia",
}: {
  topic: MedicalTopic;
  query?: string;
  province?: string;
  city?: string;
  sort?: "relevancia" | "nombre";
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
    if (city && entry.city !== city) return false;
    if (kind && entry.kind !== kind) return false;
    if (sector && entry.sector !== sector) return false;
    if (favorites && !favorites.includes(medicalFavorite(entry))) return false;
    const text = normalize([entry.name, entry.city, entry.province, entry.institution, ...relevant.map(([, label]) => label), entry.areas.includes("tgi") ? "TGI" : "", topic === "vph" ? "VPH HPV" : "endometriosis endo", entry.province === "CABA" ? "capital federal ciudad autonoma buenos aires" : ""].join(" "));
    return terms.every((term) => text.includes(term));
  }).sort((a, b) => {
    if (sort === "relevancia") {
      const score = (e: MedicalEntry) => (query.trim() && normalize(e.name).includes(normalize(query.trim())) ? 20 : 0) + (e.sourceType === "mafe" ? 0 : e.sourceType === "uba" ? 2 : 4) + (e.contact ? 1 : 0);
      const delta = score(b) - score(a);
      if (delta) return delta;
    }
    return a.name.localeCompare(b.name, "es");
  });
}

export function medicalLocation(entry: MedicalEntry) {
  return !entry.city || normalize(entry.city) === normalize(entry.province) ? entry.province : entry.city + ", " + entry.province;
}
export function medicalSourceLabel(entry: MedicalEntry) {
  return entry.sourceType === "mafe" ? "Mapa Federal de Endometriosis" : entry.sourceType === "uba" ? "Listado SAEVPH · título UBA" : entry.sourceType === "profesional" ? "Sitio profesional" : "Fuente institucional";
}
