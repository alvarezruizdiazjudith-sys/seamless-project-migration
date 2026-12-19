import { copyFileSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";

// Mirror the Lovable asset paths locally so this APK works offline.
const dir = "src/assets/illustrations";
for (const file of readdirSync(dir).filter((name) => name.endsWith(".asset.json"))) {
  const { url } = JSON.parse(readFileSync(join(dir, file), "utf8"));
  if (!/^\/__l5e\/assets-v1\/[\da-f-]+\/[\w-]+\.webp$/.test(url))
    throw new Error("Invalid asset path");
  const out = join("android/dist", url);
  mkdirSync(dirname(out), { recursive: true });
  copyFileSync(join("expo/assets/illustrations", basename(url)), out);
}
