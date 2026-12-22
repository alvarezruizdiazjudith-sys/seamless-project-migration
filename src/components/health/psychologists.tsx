import { useAppState } from "@/lib/storage";
import { preferences } from "@/lib/actions";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Bookmark,
  ChevronDown,
  ChevronRight,
  Info,
  Search,
  MapPin,
  HeartHandshake,
  X,
} from "lucide-react";
import { directoryBase, findPsychologists, psychologists } from "@/lib/psychologists";
import { Botanical } from "../botanical";
import { Eyebrow, Note } from "../primitives";

const regions = [...new Set(psychologists.map((p) => p.region))].sort((a, b) =>
  a.localeCompare(b, "es"),
);

type Context = "home" | "diary" | "health" | "vph" | "endometriosis";

const introductions = {
  health:
    "Esperar un resultado o convivir con dolor puede ser difícil. Si querés hablar de lo que te pasa, en ATHENE reunimos opciones de atención psicológica en Argentina.",
  vph: "Un resultado positivo de HPV de alto riesgo no significa que tengas cáncer. Consultá con tu equipo de salud cómo seguir.",
  endometriosis:
    "Cuando el dolor cambia tus planes, también puede afectar tu ánimo y tus vínculos. Si te sirve, podés buscar apoyo psicológico mientras seguís con tu atención médica.",
};

function FirstContact({ context }: { context: Context }) {
  const question =
    context === "vph"
      ? "¿Tenés experiencia acompañando a personas con HPV que sienten ansiedad por los controles o tienen dudas sobre cómo hablarlo en pareja?"
      : context === "endometriosis"
        ? "¿Trabajás con personas que viven con endometriosis o dolor persistente? Me gustaría hablar de cómo afecta mi día a día."
        : "Estoy buscando un espacio para hablar de cómo me siento. ¿Cómo trabajás y qué opciones de atención ofrecés?";
  return (
    <details className="contact-guide">
      <summary>
        ¿Cómo pedir una primera consulta?
        <ChevronDown aria-hidden />
      </summary>
      <p>
        No hace falta que cuentes toda tu historia al pedir turno. Podés empezar con una pregunta
        como esta.
      </p>
      <blockquote>«{question}»</blockquote>
      <p>
        Antes de elegir, confirmá la matrícula, los honorarios y si atiende por tu obra social o
        prepaga.
      </p>
    </details>
  );
}

export function PsychologistDirectory({ context }: { context: Context }) {
  const compact = context === "home" || context === "diary";
  const favorites = useAppState()?.settings?.favorites ?? [];
  const [opened, setOpened] = useState(0);
  const [only, filter] = useState(false);
  const modal = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [online, setOnline] = useState(false);
  const [region, setRegion] = useState("");
  const [query, setQuery] = useState("");
  const matches = findPsychologists(query, region, online).filter(
    (p) => !only || favorites.includes(p.slug),
  );

  useEffect(() => {
    const back = (event: Event) => {
      if (!modal.current?.open || event.defaultPrevented) return;
      event.preventDefault();
      modal.current.close();
    };
    window.addEventListener("athene-back", back);
    return () => window.removeEventListener("athene-back", back);
  }, []);
  return (
    <div className={compact ? "support-short" : "support-card"}>
      {!compact && (
        <>
          <h2>
            <HeartHandshake aria-hidden />
            Bienestar emocional
          </h2>
          <p>{introductions[context]}</p>
          {context === "vph" && (
            <p>
              Sabemos que la espera puede generar ansiedad o dudas sobre tu intimidad. Por eso en
              ATHENE reunimos opciones de apoyo psicológico.
            </p>
          )}
        </>
      )}
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          modal.current?.showModal();
          modal.current?.scrollTo(0, 0);
        }}
        className="directory-link row-link"
      >
        {compact && <HeartHandshake aria-hidden />}
        <span className="flex-1">
          {compact && <strong>Bienestar emocional</strong>}
          <span className={compact ? "hint block" : "block font-medium"}>
            Directorio de psicólogos
          </span>
          {!compact && <span className="hint block">Presencial y online</span>}
        </span>
        <ChevronRight aria-hidden className="size-5 shrink-0 text-primary" />
      </button>
      <dialog
        ref={modal}
        onClose={() => {
          setOpened((n) => n + 1);
          setQuery("");
          setRegion("");
          filter(false);
          setOnline(false);
        }}
        aria-label="Directorio de psicólogos"
        className="directory m-auto h-dvh max-h-none w-full max-w-xl overflow-y-auto overscroll-contain bg-background text-foreground backdrop:bg-black/50 sm:h-[90dvh] sm:rounded-xl"
      >
        <div className="directory-top">
          <Eyebrow className="mr-auto">Bienestar emocional</Eyebrow>
          <button
            aria-label="Cerrar directorio"
            type="button"
            onClick={() => modal.current?.close()}
            className="directory-icon"
          >
            <X aria-hidden />
          </button>
        </div>
        <div className="directory-content">
          <div className="directory-heading" ref={heading}>
            <h2 className="font-serif font-semibold text-primary">
              Psicólogos<span className="sr-only"> en Argentina</span>
            </h2>
            <Botanical name="hibisco" />
          </div>

          <p className="directory-intro">
            {context === "vph"
              ? "La espera entre controles o la idea de contárselo a alguien pueden pesar. Un espacio de escucha puede ayudarte a pensar qué necesitás y qué querés compartir."
              : context === "endometriosis"
                ? "Podés buscar un espacio para hablar del cansancio, la intimidad o lo que cambia cuando aparece el dolor."
                : "En ATHENE sabemos que cuidar tu salud también incluye cómo te sentís. Si querés hablar de un resultado, del dolor o de algo que te preocupa, acá podés buscar apoyo en Argentina."}
          </p>
          <FirstContact key={opened} context={context} />
          <div className="directory-search" role="search">
            <div>
              <Search aria-hidden />
              <input
                ref={search}
                type="search"
                aria-label="Nombre, localidad o provincia"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="search"
                placeholder="Nombre, ciudad o provincia"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (modal.current && modal.current.scrollTop > 0)
                    modal.current.scrollTop = Math.min(
                      modal.current.scrollTop,
                      (heading.current?.offsetHeight ?? 0) + 10,
                    );
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.nativeEvent.isComposing) e.currentTarget.blur();
                }}
              />
              {query && (
                <button
                  type="button"
                  aria-label="Borrar búsqueda"
                  onClick={() => {
                    setQuery("");
                    search.current?.focus();
                  }}
                >
                  <X aria-hidden />
                </button>
              )}
            </div>
          </div>
          <div className="care-segments directory-mode" role="group" aria-label="Modalidad">
            {[false, true].map((remote) => (
              <button
                key={String(remote)}
                type="button"
                aria-pressed={remote === online}
                onClick={() => setOnline(remote)}
              >
                {remote ? "Online" : "Presencial"}
              </button>
            ))}
          </div>
          <div className="directory-actions">
            {!online && (
              <label>
                <MapPin aria-hidden />
                <span>{region || "Todo el país"}</span>
                <ChevronDown aria-hidden />
                <select
                  aria-label="Provincia o zona"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                >
                  <option value="">Todo el país</option>
                  {regions.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </label>
            )}
            <button type="button" aria-pressed={only} onClick={() => filter(!only)}>
              <Bookmark aria-hidden fill={only ? "currentColor" : "none"} /> Favoritos
            </button>
          </div>
          <details className="directory-info">
            <summary>
              <Info aria-hidden />
              <span className="flex-1">Fichas externas sin verificar</span>
              <ChevronDown aria-hidden />
            </summary>
            <div className="pb-3">
              <p>
                ATHENE no verifica matrículas, especialidades ni modalidades. Las fichas de
                MundoPsicologos se abren en el navegador y requieren conexión. Antes de pedir turno,
                verificá la matrícula con el colegio o la autoridad de la jurisdicción. Confirmá
                especialidad, orientación, modalidad, disponibilidad, honorarios y cobertura.
              </p>
              <a
                className="inline-flex min-h-12 items-center gap-1 text-primary underline"
                href="https://www.argentina.gob.ar/salud/buscador-nacional-de-profesionales-de-la-salud"
                target="_blank"
                rel="noopener noreferrer"
              >
                Consultar el buscador oficial <ArrowUpRight aria-hidden />
              </a>
            </div>
          </details>
          <p role="status" className="directory-count">
            {matches.length === 1 ? "1 perfil" : matches.length + " perfiles"}
            {!online && region && " · " + region}
          </p>
          {matches.length ? (
            <ul className="grid gap-3">
              {matches.map((person) => {
                const saved = favorites.includes(person.slug);
                return (
                  <li key={person.slug} className="directory-card">
                    <div className="flex items-start gap-1">
                      <div className="min-w-0 flex-1">
                        <h3>{person.name}</h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {person.city} · {person.region}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={"Favorito · " + person.name}
                        aria-pressed={saved}
                        className="directory-icon"
                        onClick={() =>
                          preferences({
                            favorites: saved
                              ? favorites.filter((x) => x !== person.slug)
                              : [...favorites, person.slug],
                          })
                        }
                      >
                        <Bookmark aria-hidden fill={saved ? "currentColor" : "none"} />
                      </button>
                    </div>
                    <div className="directory-card-actions">
                      <span>{person.online ? "Presencial y online" : "Presencial"}</span>
                      <a
                        href={directoryBase + "/procard/" + person.slug}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={
                          "Ver ficha de " +
                          person.name +
                          " en MundoPsicologos, se abre en el navegador"
                        }
                      >
                        Ver ficha <ArrowUpRight aria-hidden />
                      </a>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="py-4">
              <p>
                {only && !favorites.length
                  ? "Todavía no guardaste favoritos. Tocá el marcador de una ficha para guardarla."
                  : "Sin coincidencias en esta selección."}
              </p>
              <button
                type="button"
                className="min-h-12 text-primary underline"
                onClick={() => {
                  filter(false);
                  setRegion("");
                  setOnline(false);
                  setQuery("");
                }}
              >
                Limpiar filtros
              </button>
            </div>
          )}
          <a
            className="my-4 flex min-h-12 items-center justify-center gap-2 rounded-md border border-primary px-3 text-center font-medium text-primary"
            href={directoryBase + (online ? "/centros/online" : "/centros")}
            target="_blank"
            rel="noopener noreferrer"
          >
            Más perfiles en MundoPsicologos <ArrowUpRight className="size-4 shrink-0" aria-hidden />
          </a>
          <Note>
            El listado se consulta sin conexión y puede cambiar. ATHENE no valida credenciales ni
            recomienda profesionales individuales.
          </Note>
        </div>
      </dialog>
    </div>
  );
}
