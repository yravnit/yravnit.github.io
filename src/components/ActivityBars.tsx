"use client";

import { useEffect, useRef, useState } from "react";
import content from "@/data/content.json";

const UI = content.ui.activity;

export default function ActivityBars({
  weeks,
  labels,
}: {
  weeks: number[];
  labels: string[];
}) {
  const [active, setActive] = useState<number | null>(null);
  const chart = useRef<HTMLDivElement>(null);
  const max = Math.max(...weeks, 1);

  useEffect(() => {
    if (active === null) return;

    const close = (event: PointerEvent) => {
      if (!chart.current?.contains(event.target as Node)) setActive(null);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [active]);

  return (
    <div className="gb" ref={chart} role="group" aria-label={UI.label}>
      {weeks.map((count, index) => {
        const ratio = count / max;
        const summary = (count === 1 ? UI.one : UI.other)
          .replace("{count}", String(count))
          .replace("{range}", labels[index]);

        return (
          <button
            key={index}
            type="button"
            className="gbar"
            data-active={active === index || undefined}
            aria-label={summary}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setActive(index);
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === "mouse") {
                setActive((current) => (current === index ? null : current));
              }
            }}
            onFocus={() => setActive(index)}
            onBlur={() => setActive((current) => (current === index ? null : current))}
            onClick={() => setActive(index)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setActive(null);
            }}
          >
            <i
              style={{
                height: count ? 6 + Math.round(ratio * 14) : 4,
                background: count
                  ? `rgba(var(--ac), ${(0.35 + 0.65 * ratio).toFixed(2)})`
                  : "rgba(var(--fg-rgb), .14)",
              }}
            />
            <span
              className={`gtip${index < 3 ? " start" : index >= weeks.length - 3 ? " end" : ""}`}
              aria-hidden="true"
            >
              {summary}
            </span>
          </button>
        );
      })}
    </div>
  );
}
