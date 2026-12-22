// Public professional listings, not a register of credentials.
// Recheck each /procard/ page and its location before updating the offline list.
export const directoryBase = "https://www.mundopsicologos.com.ar";
export const psychologists = [
  {
    name: "Valentina Frola",
    region: "CABA",
    city: "Barrio Norte",
    slug: "valentina-frola",
    online: true,
  },
  {
    name: "Nicole Agustina Ibarrola",
    region: "Buenos Aires · GBA",
    city: "Morón",
    slug: "nicole-agustina-ibarrola",
    online: false,
  },
  {
    name: "Juan Pedro Fernández",
    region: "Buenos Aires · Provincia",
    city: "La Plata",
    slug: "juan-pedro-fernandez",
    online: false,
  },
  {
    name: "Lorena Verón Delgado",
    region: "Catamarca",
    city: "San Fernando del Valle de Catamarca",
    slug: "lic-lorena-veron-delgado",
    online: false,
  },
  {
    name: "Araceli Nuñez",
    region: "Chaco",
    city: "Resistencia",
    slug: "araceli-nunez",
    online: true,
  },
  {
    name: "Moira Biedma",
    region: "Chubut",
    city: "Rawson",
    slug: "lic-moira-biedma",
    online: false,
  },
  {
    name: "Alicia Rossetti",
    region: "Córdoba",
    city: "Córdoba",
    slug: "alicia-rossetti",
    online: true,
  },
  {
    name: "María Constanza Botello",
    region: "Corrientes",
    city: "Corrientes",
    slug: "maria-constanza-botello",
    online: true,
  },
  {
    name: "Silvina Popelka",
    region: "Entre Ríos",
    city: "Paraná",
    slug: "silvina-popelka",
    online: false,
  },
  {
    name: "Ailén Magalí Gayoso Werning",
    region: "Formosa",
    city: "Formosa",
    slug: "ailen-magali-gayoso-werning",
    online: false,
  },
  {
    name: "Carla Peralta",
    region: "Jujuy",
    city: "San Salvador de Jujuy",
    slug: "lic-carla-peralta",
    online: false,
  },
  {
    name: "María Florencia Lawler",
    region: "La Pampa",
    city: "Santa Rosa",
    slug: "maria-florencia-lawler",
    online: false,
  },
  {
    name: "Eliana López",
    region: "La Rioja",
    city: "La Rioja",
    slug: "lic-eliana-lopez",
    online: true,
  },
  {
    name: "Matías Coll Fresquet",
    region: "Mendoza",
    city: "Mendoza",
    slug: "lic-matias-coll-fresquet",
    online: false,
  },
  {
    name: "Mariana Melgarejo",
    region: "Misiones",
    city: "Posadas",
    slug: "mariana-melgarejo",
    online: true,
  },
  {
    name: "Roberto David Díaz Fridman",
    region: "Neuquén",
    city: "Neuquén",
    slug: "roberto-david-diaz-fridman",
    online: false,
  },
  {
    name: "Sandra De Candia",
    region: "Río Negro",
    city: "San Carlos de Bariloche",
    slug: "sandra-de-candia",
    online: true,
  },
  {
    name: "Mariana Gauna",
    region: "Salta",
    city: "Salta",
    slug: "lic-mariana-gauna",
    online: true,
  },
  {
    name: "Salma Prado Falduti",
    region: "San Juan",
    city: "San Juan",
    slug: "salma-prado-falduti",
    online: true,
  },
  {
    name: "Maria Noelia Sorokin",
    region: "San Luis",
    city: "San Luis",
    slug: "maria-noelia-sorokin",
    online: true,
  },
  {
    name: "Camila Belén Potschka",
    region: "Santa Cruz",
    city: "Lago Posadas",
    slug: "camila-belen-potschka",
    online: false,
  },
  {
    name: "Agustín Iván Piscione",
    region: "Santa Fe",
    city: "Rosario",
    slug: "agustin-ivan-piscione",
    online: true,
  },
  {
    name: "María Florencia Castaño",
    region: "Santiago del Estero",
    city: "Santiago del Estero",
    slug: "maria-florencia-castano",
    online: false,
  },
  {
    name: "Verónica Alejandra Dacharry",
    region: "Tierra del Fuego",
    city: "Ushuaia",
    slug: "lic-veronica-alejandra-dacharry",
    online: false,
  },
  {
    name: "María Victoria Sosa López",
    region: "Tucumán",
    city: "Yerba Buena",
    slug: "maria-victoria-sosa-lopez",
    online: false,
  },
].sort((a, b) => a.name.localeCompare(b.name, "es"));

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function findPsychologists(query: string, region: string, online: boolean) {
  const terms = normalize(query)
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  if (query.trim() && !terms.length) return [];
  return psychologists.filter((p) => {
    if (online ? !p.online : region && p.region !== region) return false;
    const text = normalize(
      [
        p.name,
        p.city,
        p.region,
        p.region === "CABA" ? "Capital Federal Ciudad Autónoma de Buenos Aires" : "",
      ].join(" "),
    );
    return terms.every((term) => text.includes(term));
  });
}
