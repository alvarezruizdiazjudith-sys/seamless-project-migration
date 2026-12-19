import AsyncStorage from "@react-native-async-storage/async-storage";
import { colorScheme } from "nativewind";

const KEY = "athene-theme";
export type Appearance = "light" | "dark";

/** Applies the Bloom or Noir choice saved on this phone; without one the app follows the phone. */
export function restoreAppearance() {
  AsyncStorage.getItem(KEY)
    .then((v) => {
      if (v === "light" || v === "dark") colorScheme.set(v);
    })
    .catch(() => {});
}

export function setAppearance(value: Appearance) {
  colorScheme.set(value);
  AsyncStorage.setItem(KEY, value).catch(() => {});
}
