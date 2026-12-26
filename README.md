# Notchs Web

Frontend of the Notchs web application, built with Next.js (App Router), React, TypeScript and Tailwind CSS.

## Requirements

- Node.js 20.9 or newer
- npm

## Getting started

```bash
npm install
cp .env.example .env
npm run dev
```

The app runs at [http://localhost:3000](http://localhost:3000).

## Scripts

| Command                | Description                       |
| ---------------------- | --------------------------------- |
| `npm run dev`          | Start the development server      |
| `npm run build`        | Create a production build         |
| `npm run start`        | Serve the production build        |
| `npm run lint`         | Lint the codebase                 |
| `npm run lint:fix`     | Lint and apply automatic fixes    |
| `npm run typecheck`    | Type-check without emitting files |
| `npm run format`       | Format the codebase with Prettier |
| `npm run format:check` | Verify formatting                 |
| `npm run cf:preview`   | Build for Cloudflare and run it locally |

## Project structure

```
src/
├── app/        Routing only: layouts, pages and route-level files
├── config/     App-wide configuration (site metadata, routes, environment)
├── modules/    Feature modules, one folder per module
│   └── <name>/
│       ├── components/
│       └── index.ts    Public API of the module
└── shared/     Code reused across modules
    ├── components/
    └── lib/
```

Rules that keep the structure modular:

- Route files in `app/` stay thin and render what modules export.
- A module is imported only through its `index.ts` (`@/modules/<name>`), never through its internal files.
- `shared/` and `config/` never import from `modules/`.
- Anything needed by more than one module moves to `shared/` instead of being duplicated.

These boundaries are enforced by ESLint.

## Branching

- `main` — default branch
- `development` — integration branch, created from `main`
- `feature/<module>-module` — feature work, created from `development`
- `fix/<name>` — fixes, created from `development`

## Test links and the team login

Only the live site (Netlify production) is public. Every other Netlify build, meaning deploy previews and branch deploys, asks for the team login on every page and tells search engines not to index anything.

- The choice is made at build time in `next.config.ts` (`SITE_ACCESS`), so the live site can't be locked by mistake at runtime, and a test link can't be opened by mistake.
- Set `TEAM_USERNAME` and `TEAM_PASSWORD` in Netlify for the **Deploy Previews** and **Branch deploys** contexts only. Until they are set, test links stay locked.
- Locally the site is public. Run with `SITE_ACCESS=team` plus the two variables to try the login.
- `src/proxy.ts` runs `guardTeamAccess` first. Keep it first when adding more proxy logic.

## Cloudflare

The site is moving from Netlify to Cloudflare Workers, built with [OpenNext](https://opennext.js.org/cloudflare). Until the domain moves, both hosts work: `netlify.toml` stays as it is.

- **Who is public:** a Cloudflare build is the live site only when built from `main`. Every other branch, or a build that doesn't say its branch, is a team build (`siteAccess()` in `next.config.ts`).
- **Builds:** Cloudflare Workers Builds, connected to this repository. Worker name `notchs-web` (must match `wrangler.jsonc`). Build command `npm run cf:build`; deploy command (for `main`) `npm run cf:deploy`; preview command (other branches) `npm run cf:upload`. The last two refuse to run anywhere else, so nobody deploys from their own machine.
- **Build variables** (Settings → Build → Variables and secrets): `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`. They are built into the site, so a change needs a new build. If `NEXT_PUBLIC_API_URL` is missing, the site is built against `http://localhost:8000`: every API call then fails with Cloudflare error 1003 and the homepage errors.
- **Secrets** (Settings → Variables and Secrets, type Secret): `TEAM_USERNAME`, `TEAM_PASSWORD`, `API_PROXY_SECRET` (the API's `PROXY_SECRET`). Never in code or `wrangler.jsonc`.
- **Domains:** listed under `routes` in `wrangler.jsonc`, not added in the dashboard. The next deploy from `main` makes Cloudflare match that list: it replaces an address's existing DNS record (e.g. the one pointing at Netlify) without asking, and drops addresses missing from the list. So merge a new address only when it is agreed to move it. To move one back to Netlify, remove it from the list, deploy, then add its CNAME to `notchs-web.netlify.app` again.
- **Storage:** R2 bucket `notchs-web-cache` (for `"use cache"`); the background-refresh Durable Object is created on deploy. `next/image` uses Cloudflare Images.
- **No page may expire on a timer.** On Cloudflare, Next.js hangs when it rebuilds a whole page whose `cacheLife` ran out (its scheduling needs Node's `setTimeout()`), and the page then fails with error 1101. Read timed `"use cache"` data in a section that waits for `await connection()` inside `<Suspense>`, as the homepage map does (`CityPulse`). In the build output every page must be `○` with no Revalidate/Expire, or `◐`.
- **Try it locally:** `npm run cf:preview` builds the site and runs it in Cloudflare's runtime on <http://localhost:8787>. OpenNext doesn't fully support Windows, so a problem seen only there may be local; check it on a preview link.
