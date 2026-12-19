import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
// ATHENE: engraved botanical plates on paper. Bloom is the light plate, Noir the dark one; burgundy ink carries
// the ring, the main action and the engravings. Type: Cormorant Garamond for display, Inter for text. Motion: settle.
export const palette = {
  light: {
    background: "#f7f2ea",
    foreground: "#2a1c20",
    card: "#fbf8f3",
    cardForeground: "#2a1c20",
    primary: "#6f1d36",
    primaryForeground: "#fbf8f3",
    secondary: "#efe6da",
    secondaryForeground: "#2a1c20",
    muted: "#efe6da",
    mutedForeground: "#6b575c",
    accent: "#ecd3d0",
    accentForeground: "#4a1426",
    sage: "#5f7359",
    destructive: "#a3262b",
    destructiveForeground: "#fbf8f3",
    border: "#e2d6c9",
    input: "#fbf8f3",
    phaseMenstrual: "#6f1d36",
    phaseFolicular: "#9aab93",
    phaseOvulatoria: "#d9a6a9",
    phaseLutea: "#b98290",
  },
  dark: {
    background: "#1a1214",
    foreground: "#f1e6e1",
    card: "#221a1c",
    cardForeground: "#f1e6e1",
    primary: "#dfa3b0",
    primaryForeground: "#2a0f18",
    secondary: "#2d2225",
    secondaryForeground: "#f1e6e1",
    muted: "#2d2225",
    mutedForeground: "#b9a5a8",
    accent: "#4d1d2c",
    accentForeground: "#f3d9dd",
    sage: "#a3b59b",
    destructive: "#e5807f",
    destructiveForeground: "#2a0f18",
    border: "#3a2c2f",
    input: "#221a1c",
    phaseMenstrual: "#b4475f",
    phaseFolicular: "#7e9277",
    phaseOvulatoria: "#dfa3b0",
    phaseLutea: "#8e5a68",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = { readonly [K in keyof (typeof palette)["light"]]: string };

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
