import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/cn";

const noop = () => () => {};

export function ThemeToggle({ withLabels = false }: { withLabels?: boolean }) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const current = mounted ? resolvedTheme : undefined;

  const options = [
    { value: "light", label: "Bloom", Icon: Sun },
    { value: "dark", label: "Noir", Icon: Moon },
  ] as const;

  return (
    <div
      role="group"
      aria-label="Tema visual"
      className="inline-flex rounded-md border border-border p-0.5"
    >
      {options.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          aria-label={value === "light" ? "Bloom, tema claro" : "Noir, tema oscuro"}
          aria-pressed={current === value}
          onClick={() => setTheme(value)}
          className={cn(
            "inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-sm px-2.5 text-xs font-medium tracking-wide transition-colors",
            current === value
              ? "bg-accent text-accent-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Icon aria-hidden className="size-4" />
          <span className={withLabels ? "" : "sr-only sm:not-sr-only"}>{label}</span>
        </button>
      ))}
    </div>
  );
}
