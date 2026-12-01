# Ravnit

Personal portfolio for Ravnit — software and AI engineer. One page, three color modes, motion tied to scroll, and live GitHub, weather and Mumbai time.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # production build
npm run lint    # eslint
npm start       # serve the build
```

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

GitHub commits and the Mumbai temperature are fetched server-side and cached. Both fall back to bundled values if the requests fail. Set `GITHUB_TOKEN` to raise GitHub API limits.

## Content

Copy and project data live in `src/data/content.json`. Tech names and brand colors live in `src/data/tech.json`.
