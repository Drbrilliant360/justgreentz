# JustGreenTz website

Official website for **JustGreenTz (JGTZ)**, a youth- and women-led environmental organization
in Tanzania. Bilingual (English / Kiswahili), mobile-first, content-managed.

- Working rules: [`CLAUDE.md`](./CLAUDE.md)
- Product & technical specification: `SPEC.md` (single source of truth)
- **There is no payment or donation feature on this site.**

## Setup

1. Install Node.js 22+ and pnpm 10 (`corepack enable`).
2. `pnpm install`
3. `cp .env.example .env.local` — nothing is required for local development: without a Sanity
   project, dev and preview builds render the seed content in `src/sanity/seed-data.ts`.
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

## Status

| Phase (SPEC §21)              | State                                                       |
| ----------------------------- | ----------------------------------------------------------- |
| 0 — Foundation                | Done, except the Vercel project (needs the owner's account) |
| 1 — Design system & app shell | Done                                                        |
| 2–8                           | Not started                                                 |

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

## Placeholders

The logo, hero photo and all contact details are placeholders until JustGreenTz supplies them
(SPEC §23). Organization facts live in `src/lib/constants/site.ts`; unknown values are `null`
and hidden in the UI. Placeholder text starts with `TBC:`.
