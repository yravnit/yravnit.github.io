import content from "@/data/content.json";
import type { Commit } from "@/lib/data";
import ActivityBars from "./ActivityBars";
import { TechIcon } from "./TechIcon";

const WEEK = 6048e5;

const day = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: content.meta.timezone,
});

function shortDate(iso: string) {
  return day.format(new Date(iso));
}

function weeklyActivity(commits: Commit[], now: number) {
  const oldest = Math.min(...commits.map((commit) => +new Date(commit.d)));
  const count = Math.min(
    content.github.maxWeeks,
    Math.max(content.github.minWeeks, Math.ceil((now - oldest) / WEEK)),
  );
  const weeks = Array<number>(count).fill(0);

  commits.forEach((commit) => {
    const index = Math.floor((now - +new Date(commit.d)) / WEEK);
    if (index < count) weeks[count - 1 - index] += 1;
  });

  const labels = weeks.map((_, index) => {
    const back = count - 1 - index;
    return `${day.format(now - (back + 1) * WEEK)}–${day.format(now - back * WEEK)}`;
  });

  return { weeks, labels };
}

export default async function GithubSection({ commits }: { commits: Commit[] }) {
  const { user, profile, excludeRepo, recentCount } = content.github;
  // Anchor the chart to the newest commit instead of the build clock (pure, deterministic).
  const { weeks, labels } = weeklyActivity(
    commits,
    Math.max(0, ...commits.map((c) => +new Date(c.d))),
  );
  const recent = commits
    .filter((commit) => commit.r.toLowerCase() !== excludeRepo.toLowerCase())
    .slice(0, recentCount);

  return (
    <section id="gh">
      <h2>
        GitHub
        <a className="gm" href={profile} target="_blank" rel="noopener">
          <TechIcon id="github" />
          <span>@{user}</span>
        </a>
      </h2>

      <ActivityBars weeks={weeks} labels={labels} />

      <div>
        {recent.map((commit) => (
          <a
            className="cm"
            key={commit.u}
            href={commit.u}
            target="_blank"
            rel="noopener"
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="8" cy="8" r="2.6" />
              <path d="M1 8h4.4M10.6 8H15" />
            </svg>
            <span className="m">
              {commit.m}
              <span>{commit.r}</span>
            </span>
            <span className="s">{commit.s}</span>
            <span className="dt">{shortDate(commit.d)}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
