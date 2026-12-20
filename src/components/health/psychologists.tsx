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
  SlidersHorizontal,
  UsersRound,
  X,
} from "lucide-react";
import { directoryBase, findPsychologists, psychologists } from "@/lib/psychologists";
import { Botanical } from "../botanical";
import { Eyebrow, Note } from "../primitives";

const regions = [...new Set(psychologists.map((p) => p.region))].sort((a, b) =>
  a.localeCompare(b, "es"),
);
const field =
  "min-h-12 w-full min-w-0 rounded-md border border-border bg-surface px-3 text-base text-foreground";

export function PsychologistDirectory() {
  const favorites = useAppState()?.settings?.favorites ?? [];
  const [only, filter] = useState(false);
  const modal = useRef<HTMLDialogElement>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const toggleFilters = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [online, setOnline] = useState(false);
  const [region, setRegion] = useState("");
  const [query, setQuery] = useState("");
  const matches = findPsychologists(query, region, online).filter(
    (p) => !only || favorites.includes(p.slug),
  );
  useEffect(() => {
    if (searchOpen) search.current?.focus();
  }, [searchOpen]);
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
    <div className="min-w-0">
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          modal.current?.showModal();
          modal.current?.scrollTo(0, 0);
        }}
        className="flex w-full items-center gap-3 rounded-xl border border-border bg-surface p-4 text-left hover:border-primary"
      >
        <UsersRound className="size-6 shrink-0 text-primary" aria-hidden />
        <span className="flex-1">
          <span className="block font-serif text-2xl font-medium leading-tight">
            Directorio de psicólogos
          </span>
          <span className="mt-1 block text-sm text-muted-foreground">
            Argentina · Presencial y online
          </span>
        </span>
        <ChevronRight aria-hidden className="size-5 shrink-0 text-primary" />
      </button>
      <dialog
        ref={modal}
        onClose={() => {
          setQuery("");
          setRegion("");
          filter(false);
          setFiltersOpen(false);
          setSearchOpen(false);
        }}
        aria-label="Directorio de psicólogos"
        className="directory m-auto h-dvh max-h-none w-full max-w-xl overflow-y-auto overscroll-contain bg-background text-foreground backdrop:bg-black/50 sm:h-[90dvh] sm:rounded-xl"
      >
        <div className="directory-top">
          <Eyebrow className="mr-auto">Bienestar emocional</Eyebrow>
          <button
            type="button"
            aria-label="Buscar en el directorio"
            aria-expanded={searchOpen}
            className="directory-icon"
            onClick={() => {
              modal.current?.scrollTo(0, 0);
              if (searchOpen && query) search.current?.focus();
              else setSearchOpen(!searchOpen);
            }}
          >
            <Search aria-hidden />
          </button>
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
          <div className="directory-heading">
            <h2 className="font-serif font-semibold text-primary">
              Psicólogos<span className="sr-only"> en Argentina</span>
            </h2>
            <Botanical name="hibisco" />
          </div>
          {searchOpen && (
            <label className="mb-3 flex flex-col gap-1 text-sm">
              Nombre o localidad
              <input
                ref={search}
                type="search"
                autoComplete="off"
                enterKeyHint="search"
                placeholder="Buscá en el directorio"
                className={field}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.currentTarget.blur();
                }}
              />
            </label>
          )}
          <div className="directory-actions">
            <button
              type="button"
              ref={toggleFilters}
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen(!filtersOpen)}
            >
              <SlidersHorizontal aria-hidden />
              {filtersOpen ? "Filtros" : online ? "Online" : "Presencial"}
              <ChevronDown aria-hidden />
            </button>
            <button type="button" aria-pressed={only} onClick={() => filter(!only)}>
              <Bookmark aria-hidden fill={only ? "currentColor" : "none"} /> Favoritos
            </button>
          </div>
          {filtersOpen && (
            <div className="directory-filters">
              <div className="seg" role="group" aria-label="Modalidad">
                {[false, true].map((remote) => (
                  <button
                    type="button"
                    key={String(remote)}
                    aria-pressed={online === remote}
                    onClick={() => setOnline(remote)}
                  >
                    {remote ? "Online" : "Presencial"}
                  </button>
                ))}
              </div>
              {!online && (
                <label className="flex flex-col gap-1 text-sm">
                  Provincia o zona
                  <select
                    className={field}
                    value={region}
                    onChange={(event) => setRegion(event.target.value)}
                  >
                    <option value="">Todo el país</option>
                    {regions.map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                </label>
              )}
              <button
                type="button"
                className="font-medium text-primary"
                onClick={() => {
                  setFiltersOpen(false);
                  toggleFilters.current?.focus();
                }}
              >
                Ver resultados
              </button>
            </div>
          )}
          <details className="directory-info">
            <summary>
              <Info aria-hidden />
              <span className="flex-1">Matrícula y modalidad sin verificar</span>
              <ChevronDown aria-hidden />
            </summary>
            <div className="pb-3">
              <p>
                Las fichas de MundoPsicologos se abren en el navegador y requieren conexión. Antes
                de pedir turno, verificá la matrícula con el colegio o la autoridad de la
                jurisdicción. Confirmá especialidad, orientación, modalidad, disponibilidad,
                honorarios y cobertura.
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
                        <h3 className="font-serif font-semibold">{person.name}</h3>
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
