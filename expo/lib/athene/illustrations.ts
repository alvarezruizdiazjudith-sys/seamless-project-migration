export const ILLUSTRATIONS = {
  camelia: { src: require("../../assets/illustrations/camelia.webp"), ratio: 1, alt: "Grabado botánico de una camelia" },
  magnolia: { src: require("../../assets/illustrations/magnolia.webp"), ratio: 822 / 900, alt: "Grabado botánico de una magnolia estrellada" },
  crisantemo: { src: require("../../assets/illustrations/crisantemo.webp"), ratio: 822 / 900, alt: "Grabado botánico de un crisantemo" },
  hibisco: { src: require("../../assets/illustrations/hibisco.webp"), ratio: 852 / 900, alt: "Grabado botánico de un hibisco" },
  mujer: { src: require("../../assets/illustrations/mujer-sentada.webp"), ratio: 834 / 900, alt: "Dibujo lineal de una mujer sentada de espaldas" },
  silueta: { src: require("../../assets/illustrations/silueta.webp"), ratio: 900 / 822, alt: "Silueta femenina en vista frontal y posterior" },
} as const;

export type Illustration = keyof typeof ILLUSTRATIONS;
