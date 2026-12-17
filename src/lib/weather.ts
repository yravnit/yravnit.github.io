import content from "@/data/content.json";

export type WeatherNow = { temp: number; code: number; day: boolean };

export const weatherIcon = (code: number, day: boolean) => {
  const t = day ? "day" : "night";
  if (code === 0 || code === 1) return `clear-${t}`;
  if (code === 2) return `partly-cloudy-${t}`;
  if (code === 3) return `overcast-${t}`;
  if (code === 45 || code === 48) return `fog-${t}`;
  if (code >= 51 && code <= 55) return "drizzle";
  if (code === 56 || code === 57) return "sleet";
  if (code === 66 || code === 67) return "sleet";
  if (code >= 61 && code <= 65) return "rain";
  if (code >= 71 && code <= 77) return "snow";
  if (code >= 80 && code <= 82) return "rain";
  if (code === 85 || code === 86) return "snow";
  if (code === 95) return `thunderstorms-${t}`;
  if (code >= 96) return "hail";
  return `clear-${t}`;
};

/** Browser-side refresh so the weather follows the visit instead of the build. */
export async function fetchWeatherNow(): Promise<WeatherNow | null> {
  const { lat, lon } = content.meta.weather;
  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day`,
      { cache: "no-store" },
    );
    if (!res.ok) return null;
    const json = (await res.json()) as {
      current?: { temperature_2m?: number; weather_code?: number; is_day?: number };
    };
    if (typeof json.current?.temperature_2m !== "number") return null;
    return {
      temp: Math.round(json.current.temperature_2m),
      code: json.current.weather_code ?? 0,
      day: json.current.is_day !== 0,
    };
  } catch {
    return null;
  }
}
