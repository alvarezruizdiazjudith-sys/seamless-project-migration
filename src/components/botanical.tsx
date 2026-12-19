import { ILLUSTRATIONS, type Illustration } from "@/lib/illustrations";
import { cn } from "@/lib/utils";

export function Botanical({
  name,
  className,
  decorative = true,
  priority = false,
  sizes = "(min-width: 768px) 40vw, 80vw",
}: {
  name: Illustration;
  className?: string;
  decorative?: boolean;
  priority?: boolean;
  sizes?: string;
}) {
  const art = ILLUSTRATIONS[name];
  return (
    <img
      src={art.src}
      alt={decorative ? "" : art.alt}
      width={1200}
      height={1300}
      sizes={sizes}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      className={cn("botanical h-auto w-full select-none object-contain", className)}
      draggable={false}
    />
  );
}
