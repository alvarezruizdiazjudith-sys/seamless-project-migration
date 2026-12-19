import { createFileRoute } from "@tanstack/react-router";
import { ProfileView } from "@/components/profile/profile-view";

const TITLE = "Perfil — ATHENE";
const DESCRIPTION =
  "Tus respuestas, la apariencia de ATHENE y el control de tus datos: descargalos o borralos cuando quieras.";

export const Route = createFileRoute("/perfil")({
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
  component: ProfileView,
});
