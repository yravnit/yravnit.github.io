import { Fragment, type CSSProperties } from "react";
import content from "@/data/content.json";
import tech from "@/data/tech.json";
import { getCommits, getWeather } from "@/lib/data";
import Clock from "@/components/Clock";
import CloudTilt from "@/components/CloudTilt";
import CopyEmail from "@/components/CopyEmail";
import GiftNote from "@/components/GiftNote";
import GithubSection from "@/components/GithubSection";
import Motion from "@/components/Motion";
import { TechIcon } from "@/components/TechIcon";
import ThemeToggle from "@/components/ThemeToggle";
import Weather from "@/components/Weather";

const techNames = Object.fromEntries(
  Object.entries(tech).map(([id, item]) => [id, item.name]),
) as Record<string, string>;

const letters = (text: string) =>
  [...text].map((character, index) => (
    <i key={index} style={{ "--i": index } as CSSProperties}>
      {character}
    </i>
  ));

const stack = (ids: string[]) =>
  ids.map((id) => (
    <span className="tk" key={id}>
      <TechIcon id={id} />
      {techNames[id] ?? id}
    </span>
  ));

// Bold the stats wrapped in **...** so numbers pop off the plain line.
const rich = (text: string) =>
  text.split("**").map((part, index) => (index % 2 ? <b key={index}>{part}</b> : part));

// WMO weather code + day/night, mapped to the local Meteocons SVGs.
const weatherIcon = (code: number, day: boolean) => {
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

export default async function Home() {
  const [commits, weather] = await Promise.all([getCommits(), getWeather()]);

  const [bioBefore, bioAfter] = content.bio[1].split("BankIQ");

  return (
    <>
      <div id="top">
        <img className="sk l" src="/images/sky-light.webp" alt="" fetchPriority="high" />
        <img className="sk d" src="/images/sky-dark.webp" alt="" fetchPriority="high" />
      </div>

      <p className="rv" id="rv" aria-label="RVNT">
        {letters(content.meta.logoWordmark)}
      </p>

      <div className="bar">
        <div>
          <ThemeToggle />
        </div>
      </div>

      <main>
        <header>
          <h1 id="nm" aria-label="Ravnit">
            <span className="n" aria-hidden="true">
              {letters(content.meta.nameDisplayed)}
            </span>
          </h1>
        </header>

        <div className="bio">
          <div className="leadrow">
            <p className="lead">{content.bio[0]}</p>
            <div className="sub">
              <span className="tm">
                <span className="tw">
                  <Clock timeZone={content.meta.timezone} />,
                </span>
                <Weather
                  temp={weather.temp}
                  icon={weatherIcon(weather.code, weather.day)}
                  location={content.meta.location}
                />
                <CloudTilt />
              </span>
            </div>
          </div>
          <p>
            {bioBefore}
            <a className="u" href="#exp">
              BankIQ
            </a>
            {bioAfter}
          </p>
          <div className="ct">
            {content.contact.map((item) => {
              const link = (
                <a
                  href={item.href}
                  {...(item.href.startsWith("http")
                    ? { target: "_blank", rel: "noopener" }
                    : {})}
                >
                  <TechIcon id={item.icon} />
                  <span className="lb">{item.label}</span>
                </a>
              );

              return item.href.startsWith("mailto:") ? (
                <span className="em" key={item.label}>
                  {link}
                  <CopyEmail email={item.href.slice("mailto:".length)} />
                </span>
              ) : (
                <Fragment key={item.label}>{link}</Fragment>
              );
            })}
          </div>
        </div>

        <section id="exp">
          <h2>Experience</h2>
          {content.experience.map((item) => (
            <div className="r" key={item.org}>
              <div className="lo">
                <img className="bq" src={item.logo} alt={item.org} />
              </div>
              <div className="t">
                <div className="th">
                  <b>{item.org}</b>
                  <em className="d">{item.period}</em>
                </div>
                <span>{item.role}</span>
                <div className="pts">
                  {item.summary.map((point) => (
                    <p key={point}>{rich(point)}</p>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </section>

        <section id="edu">
          <h2>Education</h2>
          {content.education.map((item) => (
            <div className="r" key={item.school}>
              <div className="lo">
                <img className="pl2" src={item.logo} alt={item.school} />
              </div>
              <div className="t">
                <div className="th">
                  <b>{item.school}</b>
                  <em className="d">{item.period}</em>
                </div>
                <span>{item.detail}</span>
              </div>
            </div>
          ))}
        </section>

        <section>
          <h2>Projects</h2>
          {content.projects.map((project) => (
            <div className="pj" key={project.id}>
              <div>
                <div className="ph">
                  <h3>{project.name}</h3>
                  <div className="pls">
                    {project.live ? (
                      <a className="pl" href={project.live} target="_blank" rel="noopener">
                        Live <span className="arw" aria-hidden="true">↗</span>
                      </a>
                    ) : null}
                    <a className="pl" href={project.code} target="_blank" rel="noopener">
                      <TechIcon id="github" />
                      <span className="lb">Code</span>
                    </a>
                  </div>
                </div>
                <div className="pts">
                  {project.summary.map((point) => (
                    <p key={point}>{rich(point)}</p>
                  ))}
                </div>
                <div className="lgs">{stack(project.stack)}</div>
              </div>
              <div className="gf">
                <img src={project.media} alt={`${project.name} demo`} loading="lazy" />
              </div>
            </div>
          ))}
        </section>

        <GithubSection commits={commits} />

        <section>
          <h2>Stack</h2>
          <div>
            {content.stack.map((group) => (
              <div className="k" key={group.label}>
                <span>{group.label}</span>
                <div className="lgs">{stack(group.items)}</div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer id="end">
        <div id="mw">
          <figure className="q">
            <div>
              <blockquote>{content.quote.text}</blockquote>
              <cite>{content.quote.author}</cite>
            </div>
          </figure>
        </div>
        <div className="ft">
          <span>{content.footer.left}</span>
          <div className="flinks">
            <GiftNote />
            <a className="lt" href="/llms.txt" target="_blank" rel="noopener">
              {content.footer.right}
            </a>
          </div>
        </div>
      </footer>

      <Motion />
    </>
  );
}
