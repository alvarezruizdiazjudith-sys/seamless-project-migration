import { device } from "./device";
import { parseState } from "./schema";
const encoder = new TextEncoder();
function base64(bytes: Uint8Array) {
  let str = "";
  for (let i = 0; i < bytes.length; i += 8192)
    str += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(str);
}
function bytes(s: string) {
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
}
async function derive(password: string, salt: Uint8Array<ArrayBuffer>) {
  const material = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, [
    "deriveKey",
  ]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", iterations: 600000, hash: "SHA-256", salt },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
export async function protect(raw: string, password: string) {
  if (password.trim().length < 12) throw Error("Contraseña corta");
  const salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await derive(password, salt);
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, encoder.encode(raw));
  return JSON.stringify({
    format: "athene-1",
    salt: base64(salt),
    iv: base64(iv),
    data: base64(new Uint8Array(data)),
  });
}
export async function unpack(raw: string, password: string) {
  const envelope = JSON.parse(raw);
  if (envelope.format === "athene-1") {
    const salt = bytes(envelope.salt),
      iv = bytes(envelope.iv);
    if (iv.length !== 12 || salt.length !== 16) throw Error("Formato");
    const key = await derive(password, salt);
    const data = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, bytes(envelope.data));
    raw = new TextDecoder().decode(data);
  } else if (password) throw Error("Archivo sin cifrado");
  const parsed = parseState(raw);
  if (!parsed.profile) throw Error("Sin perfil");
  // Restoring a file never activates reminders without local consent.
  return {
    ...parsed,
    controls: parsed.controls.map((c) => (c.reminder ? { ...c, reminder: "off" as const } : c)),
    settings: { ...parsed.settings, daily: false, visits: false },
  };
}
export function download(data: string, plain = false) {
  const native = device();
  if (native) return plain ? native.save(data) : native.backup(data);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type: "application/json" }));
  a.download = plain ? "athene-datos.json" : "athene-copia.athene";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 6000);
}
