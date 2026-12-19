import { createFileRoute } from "@tanstack/react-router";
import { DiaryView } from "@/components/diary/diary-view";

const TITLE = "Diario — ATHENE";
const DESCRIPTION =
  "Registrá cada día tus síntomas, tu ánimo y tu energía. Se guarda automáticamente en tu dispositivo.";

export const Route = createFileRoute("/diario")({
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
  component: DiaryView,
});
