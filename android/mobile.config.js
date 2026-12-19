import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { resolve } from "node:path";

export default {
  root: resolve("android"),
  plugins: [react(), tailwind()],
  resolve: { alias: { "@": resolve("src") } },
  build: { target: "chrome111" },
};
