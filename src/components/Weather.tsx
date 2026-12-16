"use client";

import { useState } from "react";
import { TextMorph } from "torph/react";
import content from "@/data/content.json";

type Unit = "c" | "f";

const UI = content.ui.weather;

const formatTemp = (celsius: number, unit: Unit) =>
  `${unit === "c" ? Math.round(celsius) : Math.round((celsius * 9) / 5 + 32)}°${unit.toUpperCase()}`;

export default function Weather({
  temp,
  icon,
  location,
}: {
  temp: number;
  icon: string;
  location: string;
}) {
  const [unit, setUnit] = useState<Unit>("c");
  const label = formatTemp(temp, unit);
  const next = unit === "c" ? UI.fahrenheit : UI.celsius;

  return (
    <span className="wx">
      <button
        type="button"
        className="wt"
        onClick={() => setUnit((current) => (current === "c" ? "f" : "c"))}
        aria-label={UI.label.replace("{value}", label).replace("{unit}", next)}
      >
        <TextMorph as="span" duration={300}>
          {label}
        </TextMorph>
      </button>
      <span>{location}</span>
      <img
        className="wi"
        src={`/icons/weather/${icon}.svg`}
        alt=""
        aria-hidden="true"
        width={26}
        height={26}
      />
    </span>
  );
}
