import { Botanical } from "./botanical";
import type { Illustration } from "@/lib/illustrations";
import { ChevronRight } from "lucide-react";
export function Hero({
  label,
  title,
  caption,
  flower,
}: {
  label?: string;
  title: string;
  caption?: string;
  flower: Illustration;
}) {
  return (
    <header className="garden-hero">
      <div>
        {label && <div className="kicker">{label}</div>}
        <h1 id="hello">{title}</h1>
        {caption && <p className="hint">{caption}</p>}
      </div>
      <Botanical name={flower} priority />
    </header>
  );
}
export function Row({
  icon,
  title,
  caption,
}: {
  icon: React.ReactNode;
  title: string;
  caption: string;
}) {
  return (
    <>
      {icon}
      <span className="flex-1">
        <strong>{title}</strong>
        <span className="hint block">{caption}</span>
      </span>
      <ChevronRight aria-hidden />
    </>
  );
}
