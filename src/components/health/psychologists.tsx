import { useAppState } from "@/lib/storage";
import { preferences } from "@/lib/actions";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronRight, UsersRound, X } from "lucide-react";
import { directoryBase, findPsychologists, psychologists } from "@/lib/psychologists";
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
    <div className="min-w-0">
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => modal.current?.showModal()}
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
        }}
        aria-label="Directorio de psicólogos"
        className="m-auto h-dvh max-h-none w-full max-w-xl overflow-y-auto overscroll-contain bg-background text-foreground backdrop:bg-black/50 sm:h-[90dvh] sm:rounded-xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background px-5 py-2">
          <Eyebrow>Bienestar emocional</Eyebrow>
          <button
            aria-label="Cerrar directorio"
            type="button"
            onClick={() => modal.current?.close()}
            className="grid size-11 place-items-center rounded-full hover:bg-accent"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <div className="flex flex-col gap-4 px-5 py-6">
          <h2 className="font-serif text-4xl font-medium leading-tight">Psicólogos en Argentina</h2>
          <div
            className="grid grid-cols-2 rounded-xl bg-muted p-1"
            role="group"
            aria-label="Modalidad"
          >
            {[false, true].map((remote) => (
              <button
                className="min-h-11 rounded-lg font-medium aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                type="button"
                key={String(remote)}
                aria-pressed={online === remote}
                onClick={() => {
                  setOnline(remote);
                  setQuery("");
                }}
              >
                {remote ? "Online" : "Presencial"}
              </button>
            ))}
          </div>
          {!online && (
            <label className="flex flex-col gap-2 text-sm">
              Provincia o zona
              <select
                className={field}
                value={region}
                onChange={(event) => {
                  setRegion(event.target.value);
                  setQuery("");
                }}
              >
                <option value="">Todo el país</option>
                {regions.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
          )}
          <label className="flex flex-col gap-2 text-sm">
            Nombre o localidad
            <input
              type="search"
              autoComplete="off"
              placeholder="Buscá en el directorio"
              className={field}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <label className="setting">
            Solo favoritos
            <input type="checkbox" checked={only} onChange={(e) => filter(e.target.checked)} />
          </label>
          <details className="fold">
            <summary>Antes de pedir turno</summary>
            <p>
              Verificá la habilitación con el colegio o autoridad de la jurisdicción. Preguntá por
              especialidad, orientación, horarios, modalidad, honorarios y cobertura.
            </p>
            <a
              className="underline"
              href="https://www.argentina.gob.ar/salud/buscador-nacional-de-profesionales-de-la-salud"
              target="_blank"
              rel="noreferrer"
            >
              Consultar el buscador oficial ↗
            </a>
          </details>
          <Note>
            Fichas externas de MundoPsicologos. Modalidad y matrícula sin verificar. Confirmá
            matrícula, modalidad, cobertura y disponibilidad antes de pedir turno. Las fichas se
            abren en el navegador con conexión.
          </Note>
          <p role="status" className="text-sm font-medium text-primary">
            {matches.length === 1 ? "1 perfil" : matches.length + " perfiles"} ·{" "}
            {online ? "Online" : "Presencial"}
          </p>
          {matches.length ? (
            <ul className="divide-y divide-border border-y border-border">
              {matches.map((person) => (
                <li key={person.slug}>
                  <a
                    className="flex items-center gap-3 py-4"
                    href={directoryBase + "/procard/" + person.slug}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="font-serif text-2xl font-medium leading-tight">
                        {person.name}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {person.city} · {person.region}
                      </span>
                      <span className="text-sm text-primary">
                        {person.online ? "Presencial y online" : "Presencial"}
                      </span>
                    </span>
                    <span className="flex items-center gap-1 text-sm font-medium text-primary">
                      Ver ficha <ArrowUpRight className="size-4" aria-hidden />
                    </span>
                  </a>
                  <button
                    className="text-primary"
                    aria-pressed={favorites.includes(person.slug)}
                    onClick={() =>
                      preferences({
                        favorites: favorites.includes(person.slug)
                          ? favorites.filter((x) => x !== person.slug)
                          : [...favorites, person.slug],
                      })
                    }
                  >
                    {favorites.includes(person.slug)
                      ? "★ Quitar de favoritos"
                      : "☆ Guardar en favoritos"}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div>
              <p>Sin coincidencias en esta selección.</p>
              <button
                type="button"
                className="min-h-11 text-primary underline"
                onClick={() => {
                  filter(false);
                  setRegion("");
                  setQuery("");
                }}
              >
                Limpiar filtros
              </button>
            </div>
          )}
          <a
            className="flex min-h-12 items-center justify-center gap-2 rounded-md border border-primary px-3 text-center font-medium text-primary"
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
