# JustGreenTz website

Official website for **JustGreenTz (JGTZ)**, a youth- and women-led environmental organization
in Tanzania. Bilingual (English / Kiswahili), mobile-first, content-managed.

- Working rules: [`CLAUDE.md`](./CLAUDE.md)
- Product & technical specification: [`SPEC.md`](./SPEC.md) (single source of truth)
- **There is no payment or donation feature on this site.**

## Repository layout

The layout follows `SPEC.md` §4.

| Path                                                 | What lives there                                                                                                                                                                       |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/`                                           | Routes only: pages under `[locale]/`, API routes, the Sanity Studio, icons, sitemap and robots                                                                                         |
| `src/features/<name>/actions.ts`                     | Server Actions for each form: `contact`, `events`, `newsletter`, `partners`, `volunteers`                                                                                              |
| `src/components/`                                    | `ui` (primitives), `layout` (header, footer, shell), `sections` (page sections, including event lists), `cards`, `forms`, `media`, `utility`, `analytics`                              |
| `src/lib/`                                           | `sanity` (queries, fetch), `db`, `validation` (Zod), `forms` (shared submit pipeline), `security` (headers, rate limit, Turnstile), `email`, `events`, `instagram`, `seo`, `constants` |
| `src/sanity/`                                        | Studio schemas, desk structure and the seed content                                                                                                                                    |
| `src/emails/`                                        | Email templates                                                                                                                                                                        |
| `src/i18n/`, `messages/`                             | Locale routing and the English / Kiswahili strings                                                                                                                                     |
| `public/brand/`, `public/images/`, `public/reports/` | Logo files, photos, portraits, partner logos and the annual report PDF                                                                                                                 |
| `scripts/`                                           | `seed`, `content-audit`, `migrate`, `sw-review`                                                                                                                                        |
| `drizzle/`                                           | Generated SQL migrations (never edit an applied one)                                                                                                                                   |
| `tests/unit/`, `tests/e2e/`                          | Vitest and Playwright tests                                                                                                                                                            |
| `docs/`                                              | Editor guide and operations notes                                                                                                                                                      |

## Setup

1. Install Node.js 22+ and pnpm 10 (`corepack enable`).
2. `pnpm install`
3. `cp .env.example .env.local` — nothing is required for local development: without a Sanity
   project, every build (production included) renders the seed content in
   `src/sanity/seed-data.ts`. Production still hides anything marked `TBC:`.
4. `pnpm dev` and open http://localhost:3000 (Kiswahili: http://localhost:3000/sw).
5. Component reference: http://localhost:3000/design-system (dev and preview only).
6. Before committing: `pnpm lint && pnpm typecheck && pnpm test && pnpm build`.
7. End-to-end and accessibility tests: `pnpm exec playwright install chromium` once, then `pnpm test:e2e`.

## Commands

| Command                                        | What it does                                                                   |
| ---------------------------------------------- | ------------------------------------------------------------------------------ |
| `pnpm dev` / `pnpm build` / `pnpm start`       | Next.js dev server / production build / run the build                          |
| `pnpm lint` · `pnpm typecheck` · `pnpm format` | ESLint · `tsc --noEmit` · Prettier                                             |
| `pnpm test` · `pnpm test:e2e`                  | Vitest unit tests · Playwright + axe                                           |
| `pnpm sw:review`                               | Regenerates `messages/sw.review.md` (Kiswahili strings awaiting native review) |
| `pnpm db:generate` · `pnpm db:migrate`         | Create a migration from `src/lib/db/schema.ts` · apply migrations              |
| `pnpm db:studio`                               | Drizzle Studio, to browse submissions                                          |
| `pnpm seed` · `pnpm content:audit`             | Seed Sanity (never `production`) · list remaining placeholders                 |

## Status

| Phase (SPEC §21)               | State                                                       |
| ------------------------------ | ----------------------------------------------------------- |
| 0 — Foundation                 | Done, except the Vercel project (needs the owner's account) |
| 1 — Design system & app shell  | Done                                                        |
| 2 — CMS & content model        | Built; not yet run against a real Sanity project            |
| 3 — Core pages                 | Done (placeholder content)                                  |
| 4 — Forms, database & email    | Built; real Neon, Resend and Turnstile not yet connected    |
| 5 — Events & registration      | Built; calendar file not yet imported into a real calendar  |
| 6 — Instagram & integrations   | Built; never run with a real Instagram token or on Vercel   |
| 7 — Admin dashboard (optional) | Dropped (owner decision)                                    |
| 8 — Hardening & launch         | Headers, share image and handover docs done; launch pending |
| 9 — Interaction feedback       | Done (added after the spec; see the commit message)         |
| 10 — Motion                    | Done (CSS only, no animation library)                       |

## Connecting Sanity (one-time)

1. Create a project at sanity.io/manage with two datasets: `production` and `development`.
2. Put the project ID in `.env.local` as `NEXT_PUBLIC_SANITY_PROJECT_ID`, and set
   `NEXT_PUBLIC_SANITY_DATASET=development` for local work.
3. In the project's API settings, add `http://localhost:3000` and the site URL as CORS origins
   (with credentials) so the Studio at `/studio` can sign in.
4. Create an Editor token, set it as `SANITY_API_WRITE_TOKEN`, then run `pnpm seed`.
5. Add a webhook: URL `https://<site>/api/revalidate`, trigger on create, update and delete,
   projection `{_type}`, and a secret equal to `SANITY_REVALIDATE_SECRET`.
6. Invite JustGreenTz editors with the Editor role.

## Connecting forms (one-time)

1. **Database:** create a Neon project, put its pooled connection string in `DATABASE_URL`,
   then run `pnpm db:migrate`. Never edit an applied migration in `drizzle/`; change the schema
   and run `pnpm db:generate` for a new one.
2. **Email:** verify the sending domain in Resend (SPF + DKIM), then set `RESEND_API_KEY`,
   `EMAIL_FROM` and `EMAIL_NOTIFY_TO`. Without them submissions are still saved and emails are
   skipped.
3. **Anti-spam:** create a Cloudflare Turnstile widget and set `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
   and `TURNSTILE_SECRET_KEY`; set `RATE_LIMIT_SALT` to a long random string.

All of these are required in production: the build stops with a clear message if one is missing.
The form browser tests need a Postgres database in `DATABASE_URL` and are skipped without one.

## Connecting Instagram and analytics (one-time)

The Home gallery shows the six latest posts from the JustGreenTz Instagram account. Until this
is set up (or whenever Instagram is unreachable) it shows the CMS gallery instead.

1. The Instagram account must be a professional (Business or Creator) account. In a Meta
   developer app, generate a **long-lived access token** for it (Instagram API with Instagram
   Login).
2. Set `INSTAGRAM_INITIAL_ACCESS_TOKEN` to that token, `INSTAGRAM_TOKEN_KEY` to
   `openssl rand -hex 32` and `CRON_SECRET` to another long random string. The token is copied
   once into the database, encrypted; after that the environment copy is no longer read.
3. `vercel.json` schedules `/api/cron/instagram-refresh` every Monday. It renews the token
   (they expire after about 60 days) and only answers requests that carry `CRON_SECRET`.

> The Instagram endpoints in `src/lib/instagram/api.ts` were written without access to Meta's
> documentation and have not been called with a real token. Check them against Meta's current
> docs before launch (SPEC §13).

Vercel Web Analytics and Speed Insights load only on Vercel; enable both in the Vercel project.
The custom events (SPEC §19) are listed in `src/lib/analytics/events.ts` and carry no personal
data.

## Placeholders

The logo, hero photo and all contact details are placeholders until JustGreenTz supplies them
(SPEC §23). Organization facts live in `src/lib/constants/site.ts`; unknown values are `null`
and hidden in the UI. Placeholder text starts with `TBC:`.
