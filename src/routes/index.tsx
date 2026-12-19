import { createFileRoute } from "@tanstack/react-router";
import { HomeView } from "@/components/home/home-view";

const TITLE = "ATHENE — Tu salud ginecológica en un solo lugar";
const DESCRIPTION =
  "Tu inicio en ATHENE: el día de tu ciclo, el registro de hoy y tus próximos controles, ordenados según lo que te importa.";

export const Route = createFileRoute("/")({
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
  component: HomeView,
});
