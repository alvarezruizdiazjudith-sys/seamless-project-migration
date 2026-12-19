import camelia from "@/assets/illustrations/camelia.webp.asset.json";
import crisantemo from "@/assets/illustrations/crisantemo.webp.asset.json";
import hibisco from "@/assets/illustrations/hibisco.webp.asset.json";
import magnolia from "@/assets/illustrations/magnolia.webp.asset.json";
import mujer from "@/assets/illustrations/mujer-sentada.webp.asset.json";
import silueta from "@/assets/illustrations/silueta.webp.asset.json";

export const ILLUSTRATIONS = {
  camelia: { src: camelia.url, alt: "Grabado botánico de una camelia" },
  magnolia: { src: magnolia.url, alt: "Grabado botánico de una magnolia estrellada" },
  crisantemo: { src: crisantemo.url, alt: "Grabado botánico de un crisantemo" },
  hibisco: { src: hibisco.url, alt: "Grabado botánico de un hibisco" },
  mujer: { src: mujer.url, alt: "Dibujo lineal de una mujer sentada de espaldas" },
  silueta: { src: silueta.url, alt: "Silueta femenina en vista frontal y posterior" },
} as const;

export type Illustration = keyof typeof ILLUSTRATIONS;
