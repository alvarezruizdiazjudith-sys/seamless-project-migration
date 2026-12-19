import type { AndroidSymbol, SFSymbol } from "expo-symbols";

import { palette } from "./theme";

export type AppTab = {
  name: string;
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: AndroidSymbol;
  web: AndroidSymbol;
};

// The one list both tab layouts map over.
export const tabs: AppTab[] = [
  { name: "index", title: "Inicio", sf: { default: "house", selected: "house.fill" }, md: "home", web: "home" },
  { name: "ciclo", title: "Ciclo", sf: { default: "circle.dashed", selected: "circle.dashed" }, md: "data_usage", web: "data_usage" },
  { name: "diario", title: "Diario", sf: { default: "square.and.pencil", selected: "square.and.pencil" }, md: "edit_note", web: "edit_note" },
  { name: "salud", title: "Salud", sf: { default: "heart.text.square", selected: "heart.text.square.fill" }, md: "monitor_heart", web: "monitor_heart" },
  { name: "perfil", title: "Perfil", sf: { default: "person", selected: "person.fill" }, md: "person", web: "person" },
];

export const accent = palette.light.primary;
export const accentDark = palette.dark.primary;
export const accentTint = palette.light.accent;
export const accentTintDark = palette.dark.accent;
