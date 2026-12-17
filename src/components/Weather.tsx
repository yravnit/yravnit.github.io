"use client";

import { useEffect, useState } from "react";
import { TextMorph } from "torph/react";
import content from "@/data/content.json";
import { fetchWeatherNow, weatherIcon } from "@/lib/weather";

type Unit = "c" | "f";

const UI = content.ui.weather;

const formatTemp = (celsius: number, unit: Unit) =>
  `${unit === "c" ? Math.round(celsius) : Math.round((celsius * 9) / 5 + 32)}°${unit.toUpperCase()}`;

export default function Weather({
  temp,
  code,
  day,
  location,
}: {
  temp: number;
  code: number;
  day: boolean;
  location: string;
}) {
  const [unit, setUnit] = useState<Unit>("c");
  const [now, setNow] = useState({ temp, code, day });

  useEffect(() => {
    let alive = true;

    const refresh = async () => {
      const latest = await fetchWeatherNow();
      if (alive && latest) setNow(latest);
    };

    refresh();
    const timer = setInterval(refresh, 60 * 60 * 1000);

    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, []);

  const label = formatTemp(now.temp, unit);
  const next = unit === "c" ? UI.fahrenheit : UI.celsius;
  const icon = weatherIcon(now.code, now.day);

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
