import { createFileRoute } from "@tanstack/react-router";
import { Botanical } from "@/components/botanical";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonStyles, Eyebrow, SectionHeading } from "@/components/primitives";
import { ILLUSTRATIONS, type Illustration } from "@/lib/illustrations";

const TITLE = "Sistema de diseño — ATHENE";
const DESCRIPTION =
  "Paleta Bloom y Noir, tipografías, acciones y grabados botánicos que dan forma a ATHENE.";

export const Route = createFileRoute("/sistema")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SistemaPage,
});

const TOKENS = [
  ["background", "Papel"],
  ["surface", "Superficie"],
  ["foreground", "Tinta"],
  ["muted-foreground", "Tinta suave"],
  ["primary", "Bordó"],
  ["accent", "Rosa empolvado"],
  ["sage", "Salvia"],
  ["border", "Línea"],
] as const;

const PHASES = [
  ["phase-menstrual", "Menstrual"],
  ["phase-folicular", "Folicular"],
  ["phase-ovulatoria", "Ovulatoria"],
  ["phase-lutea", "Lútea"],
] as const;

function SistemaPage() {
  return (
    <div className="flex flex-col gap-16">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex flex-col gap-2">
          <Eyebrow>ATHENE · Bloom &amp; Noir</Eyebrow>
          <h1 className="font-serif text-5xl font-medium leading-tight">Sistema de diseño</h1>
        </div>
        <ThemeToggle withLabels />
      </header>

      <section className="flex flex-col gap-5" aria-labelledby="colors">
        <SectionHeading id="colors" eyebrow="Color" title="Paleta" />
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {TOKENS.map(([token, name]) => (
            <li key={token} className="flex flex-col gap-2">
              <span
                className="h-16 rounded-md border border-border"
                style={{ background: `var(--${token})` }}
              />
              <span className="text-sm">{name}</span>
              <code className="font-mono text-xs text-muted-foreground">--{token}</code>
            </li>
          ))}
        </ul>
        <ul className="flex flex-wrap gap-4">
          {PHASES.map(([token, name]) => (
            <li key={token} className="flex items-center gap-2 text-sm">
              <span className="size-4 rounded-full" style={{ background: `var(--${token})` }} />
              {name}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-5" aria-labelledby="type">
        <SectionHeading id="type" eyebrow="Tipografía" title="Cormorant Garamond e Inter" />
        <p className="font-serif text-6xl font-medium leading-none">Día 14</p>
        <p className="font-serif text-4xl italic text-primary">en un solo lugar.</p>
        <p className="max-w-prose leading-relaxed">
          Inter para texto de lectura e interfaz: alta legibilidad en pantallas pequeñas, cuerpo
          mínimo de 14 px e interlineado de 1,6.
        </p>
      </section>

      <section className="flex flex-col gap-5" aria-labelledby="controls-demo">
        <SectionHeading id="controls-demo" eyebrow="Componentes" title="Acciones" />
        <div className="flex flex-wrap gap-3">
          <button type="button" className={buttonStyles.primary}>
            Primaria
          </button>
          <button type="button" className={buttonStyles.secondary}>
            Secundaria
          </button>
          <button type="button" className={buttonStyles.ghost}>
            Terciaria
          </button>
        </div>
      </section>

      <section className="flex flex-col gap-5" aria-labelledby="art">
        <SectionHeading id="art" eyebrow="Ilustración" title="Grabados botánicos" />
        <p className="max-w-prose leading-relaxed text-muted-foreground">
          En Bloom el papel blanco se funde por multiplicación. En Noir la lámina se invierte y se
          proyecta en pantalla, para que el trazo bordó se lea como luz rosada.
        </p>
        <ul className="grid grid-cols-3 gap-6 md:grid-cols-6">
          {(Object.keys(ILLUSTRATIONS) as Illustration[]).map((name) => (
            <li key={name}>
              <Botanical name={name} decorative={false} sizes="160px" />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
