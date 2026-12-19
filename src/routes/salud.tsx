import { createFileRoute } from "@tanstack/react-router";
import { HealthView } from "@/components/health/health-view";

const TITLE = "Salud — ATHENE";
const DESCRIPTION =
  "Próximos controles ginecológicos, módulos elegidos según tu perfil y lecturas de organismos de salud pública.";

export const Route = createFileRoute("/salud")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HealthView,
});
