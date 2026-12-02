# Ravnit

Personal portfolio for Ravnit — software and AI engineer. One page, three color modes, motion tied to scroll, and live GitHub, weather and Mumbai time.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # production build -> out/
npm run lint    # eslint
npx serve out   # preview the static export
```

## Deploy

Pushing to `main` builds a static export and publishes it to GitHub Pages at [ravnit.is-a.dev](https://ravnit.is-a.dev) through `.github/workflows/deploy.yml`. That workflow also runs hourly to rebuild the GitHub feed and weather, which are fetched at build time.

## Stack

- Next.js 16 (App Router), React 19, TypeScript
- Plain CSS with CSS variables
- `lenis` for smooth scroll
- `next/font` for local and Google fonts
- `@ui-sdk/react` + `@ui-sdk/core` installed for interface primitives

## Structure

```
src/app/        layout, page, global styles, fonts
src/components/ theme toggle, motion loop, clock, GitHub feed, dialog
src/data/       content, tech metadata, tokens, commit snapshot
src/lib/        GitHub and weather fetching with fallbacks
public/         icons, logos, images, media, llms.txt
```

## Data

GitHub commits and the Mumbai temperature are fetched at build time, with the GitHub feed refreshed by the hourly deploy. Both fall back to bundled values if the requests fail. The workflow passes `GITHUB_TOKEN` for the GitHub API; set it locally to raise limits.

## Content

Copy and project data live in `src/data/content.json`. Tech names and brand colors live in `src/data/tech.json`.
