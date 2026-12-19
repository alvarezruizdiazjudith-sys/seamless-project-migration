import { InteractionFeedback } from "./interaction-feedback";
import { ThemeProvider as NextThemes } from "next-themes";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemes attribute="class" defaultTheme="system" enableSystem>
      <InteractionFeedback />
      {children}
    </NextThemes>
  );
}
