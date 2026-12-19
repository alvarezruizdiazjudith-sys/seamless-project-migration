import { createFileRoute } from "@tanstack/react-router";
import { CycleView } from "@/components/cycle/cycle-view";

const TITLE = "Ciclo — ATHENE";
const DESCRIPTION =
  "Estimación cuidadosa de tu ciclo menstrual, historial de inicios registrados y duración de tus ciclos.";

export const Route = createFileRoute("/ciclo")({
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
  component: CycleView,
});
