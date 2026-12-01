import type { CSSProperties } from "react";
import tech from "@/data/tech.json";

type TechEntry = {
  name: string;
  icon: string;
  brandLight: string;
  brandDark: string;
};

const icons = tech as Record<string, TechEntry>;

export function TechIcon({ id, className }: { id: string; className?: string }) {
  const item = icons[id];
  if (!item) return null;

  return (
    <span
      className={className ? `lg ${className}` : "lg"}
      aria-hidden="true"
      style={
        {
          "--b": item.brandLight,
          "--bd": item.brandDark,
        } as CSSProperties
      }
    >
      <svg viewBox="0 0 24 24">
        <use href={`/icons/sprite.svg#i-${id}`} />
      </svg>
    </span>
  );
}

export function TechName({ id }: { id: string }) {
  return <span className="tk"><TechIcon id={id} />{icons[id]?.name ?? id}</span>;
}
