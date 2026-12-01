import { cacheLife } from "next/cache";
import content from "@/data/content.json";
import type { Commit } from "@/lib/data";
import { TechIcon } from "./TechIcon";

const WEEK = 6048e5;

async function currentTime() {
  "use cache";
  cacheLife("hours");
  return Date.now();
}

function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "Asia/Kolkata",
  });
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

  return weeks;
}

export default async function GithubSection({ commits }: { commits: Commit[] }) {
  const { user, profile, excludeRepo, recentCount } = content.github;
  const weeks = weeklyActivity(commits, await currentTime());
  const max = Math.max(...weeks, 1);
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

      <div className="gb">
        {weeks.map((count, index) => {
          const ratio = count / max;
          return (
            <i
              key={index}
              title={`${count} commit${count === 1 ? "" : "s"}`}
              style={{
                height: count ? 6 + Math.round(ratio * 14) : 4,
                background: count
                  ? `rgba(var(--ac), ${(0.35 + 0.65 * ratio).toFixed(2)})`
                  : "rgba(var(--fg-rgb), .14)",
              }}
            />
          );
        })}
      </div>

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
