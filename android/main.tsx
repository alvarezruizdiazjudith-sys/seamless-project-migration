import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { getRouter } from "../src/router";
import "../src/styles.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/cormorant-garamond/latin-400.css";
import "@fontsource/cormorant-garamond/latin-400-italic.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/cormorant-garamond/latin-600-italic.css";
createRoot(document.getElementById("root")!).render(<RouterProvider router={getRouter()} />);

// Keep Android system icons legible when the in-app theme changes.
const bridge = (window as Window & { Athene?: { theme?: (dark: boolean) => void } }).Athene;
function updateSystemBars() {
  bridge?.theme?.(document.documentElement.classList.contains("dark"));
}
new MutationObserver(updateSystemBars).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["class"],
});
updateSystemBars();
