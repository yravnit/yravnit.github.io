import { cacheLife } from "next/cache";
import content from "@/data/content.json";
import snapshot from "@/data/github-snapshot.json";

export type Commit = {
  d: string;
  s: string;
  r: string;
  m: string;
  u: string;
};

type Snapshot = { items: Commit[] };

const gh = content.github;

export async function getCommits(): Promise<Commit[]> {
  "use cache";
  cacheLife("hours");

  try {
    const res = await fetch(
      `https://api.github.com/search/commits?q=author:${gh.user}&sort=author-date&order=desc&per_page=100`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          ...(process.env.GITHUB_TOKEN
            ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
            : {}),
        },
      },
    );

    if (!res.ok) throw new Error(`GitHub ${res.status}`);
    const json = (await res.json()) as {
      items?: Array<{
        sha: string;
        html_url: string;
        repository: { full_name: string };
        commit: { author: { date: string }; message: string };
      }>;
    };

    if (!json.items?.length) throw new Error("GitHub returned no commits");

    return json.items.map((item) => ({
      d: item.commit.author.date,
      s: item.sha.slice(0, 7),
      r: item.repository.full_name,
      m: item.commit.message.split("\n")[0],
      u: item.html_url,
    }));
  } catch {
    return (snapshot as Snapshot).items;
  }
}

export type Weather = { temp: number; code: number; day: boolean };

export async function getWeather(): Promise<Weather> {
  "use cache";
  cacheLife("minutes");

  const { lat, lon, fallbackTemp, fallbackCode } = content.meta.weather;

  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day`,
    );
    if (!res.ok) throw new Error(`Open-Meteo ${res.status}`);
    const json = (await res.json()) as {
      current?: { temperature_2m?: number; weather_code?: number; is_day?: number };
    };
    if (typeof json.current?.temperature_2m !== "number") throw new Error("No temperature");
    return {
      temp: Math.round(json.current.temperature_2m),
      code: json.current.weather_code ?? fallbackCode,
      day: json.current.is_day !== 0,
    };
  } catch {
    return { temp: fallbackTemp, code: fallbackCode, day: true };
  }
}
