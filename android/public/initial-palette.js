// Synchronous and local to avoid a light first frame while React starts.
// next-themes takes over after mount. Never write or override its preference.
try {
  const theme = localStorage.getItem("theme") || "system";
  if (
    theme === "dark" ||
    (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches)
  ) {
    document.documentElement.classList.add("dark");
  }
} catch {
  // Storage may be unavailable. Let the regular theme provider initialize.
}
