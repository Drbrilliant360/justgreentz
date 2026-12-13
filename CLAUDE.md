# CLAUDE.md — JustGreenTz Website

> Operating instructions for Claude Code. Read this file at the start of every session.
> The full product and technical specification lives in **`SPEC.md`**. It is the single source of truth.

---

## 1. Project in one paragraph

You are building the official website for **JustGreenTz (JGTZ)**, a youth- and women-led environmental
organization in Tanzania (founded May 2025, designated a **Blue Community** in June 2026). The site must
tell their story, show their impact, and convert visitors into **volunteers, event participants and
partners**. It is bilingual (**English / Kiswahili**), mobile-first, fast on mobile data, and
content-managed so the JGTZ team can publish without a developer.

**There is no online payment or donation feature on this website.** Support is offered through
volunteering, joining events and partnership inquiries only.

Developer / owner: **Bryan Kachocho**. Client: **JustGreenTz**.

---

## 2. How to work on this project

1. **Before any task, read the relevant section of `SPEC.md`.** Do not work from memory of earlier sessions.
2. **Work phase by phase** (SPEC.md §21). Do not start a phase until the previous phase's acceptance
   criteria pass. At the start of a phase, post a short plan (files to create/change, risks), then build.
3. **Finish every task with verification**, in this order:
   `pnpm lint` → `pnpm typecheck` → `pnpm test` → `pnpm build`.
   Do not report a task as done while any of these fail.
4. **Summarize at the end of each phase:** what was built, what was verified, what is still placeholder,
   and any decision that needs Bryan's input.
5. **Commit at logical checkpoints** using Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`,
   `refactor:`, `test:`). One phase = one branch (`phase/1-design-system`, …) unless told otherwise.
6. **When the spec is silent or ambiguous, stop and ask.** Do not invent scope.

---

## 3. Golden rules (non-negotiable)

- **Never invent organization facts.** No made-up statistics, quotes, partner names, team members,
  phone numbers, addresses, registration numbers or testimonials. Everything not listed in SPEC.md §2 is
  a **placeholder** and must be marked as such (see §5 below).
- **Never put real people's photos from the web** into the project. Use the placeholder image component
  until JGTZ supplies photos.
- **All user-facing text goes through `next-intl`** (`messages/en.json`, `messages/sw.json`) or the CMS.
  No hard-coded UI strings in components.
- **Design tokens only.** Use the Tailwind theme tokens defined in SPEC.md §5. No raw hex values, no
  arbitrary pixel values in components unless the spec gives them.
- **Server Components by default.** Add `"use client"` only for interactivity (menus, counters, forms,
  map, language switch).
- **Accessibility is a requirement, not polish:** WCAG 2.2 AA, keyboard navigable, visible focus,
  semantic HTML, alt text, `prefers-reduced-motion` respected.
- **Mobile first.** Every component must be checked at 360 px wide before desktop.
- **Secrets only in environment variables.** Never commit `.env*` files (except `.env.example`).
  Never log API keys, webhook secrets, phone numbers or emails.
- **No new dependencies** beyond the approved stack (SPEC.md §3) without stating why and asking first.
- **No payments.** Do not add donation buttons, checkout flows, payment SDKs, bank/mobile-money
  details or "Donate" wording anywhere. The primary call to action is **Volunteer / Join a Cleanup**.

---

## 4. Commands

```bash
pnpm dev              # Next.js dev server (http://localhost:3000)
pnpm build            # Production build
pnpm start            # Run production build locally
pnpm lint             # ESLint
pnpm typecheck        # tsc --noEmit
pnpm test             # Vitest unit tests
pnpm test:e2e         # Playwright end-to-end tests
pnpm format           # Prettier write
pnpm db:generate      # Drizzle: generate SQL migration from schema
pnpm db:migrate       # Drizzle: apply migrations to DATABASE_URL
pnpm db:studio        # Drizzle Studio (local DB browser)
pnpm sanity:typegen   # Generate TypeScript types from Sanity schemas + GROQ queries
pnpm seed             # Seed Sanity with placeholder content (dev dataset only)
pnpm content:audit    # List every CMS field still marked TBC / placeholder
```

If a script does not exist yet, create it in `package.json` as part of the phase that needs it.

---

## 5. Placeholders convention

- **Text placeholders** start with `TBC:`. Example: `"TBC: Number of cleanups held"`.
- **Image placeholders** use `<PlaceholderImage label="Founder portrait" ratio="4/5" />`
  (renders a tokenized sand-coloured block with the label; never a stock photo).
- **Numbers** that are unknown are `null` in the CMS. Components must **hide** a stat whose value is
  `null`. Never render `0` as a fallback.
- `pnpm content:audit` must list every remaining `TBC:` string and `null` stat so the client checklist
  (SPEC.md §23) stays accurate.

---

## 6. Code conventions

- **TypeScript strict** (`"strict": true`, `noUncheckedIndexedAccess: true`). No `any`.
- **File names:** `kebab-case.tsx` for files, `PascalCase` for components, `camelCase` for functions.
- **Structure:** follow the folder layout in SPEC.md §4 exactly.
- **Validation:** every form and every external input is parsed with a **Zod** schema in
  `src/lib/validation/`. Server Actions re-validate on the server; client validation is only UX.
- **Data access:** CMS queries live in `src/lib/sanity/queries.ts`; DB access lives in `src/lib/db/`.
  Components never call `fetch` to third-party APIs directly.
- **Styling:** Tailwind utility classes + `cn()` helper. Shared variants with `class-variance-authority`.
- **Images:** always `next/image` with explicit `sizes`; hero images `priority`, everything else lazy.
- **Icons:** `lucide-react` only.
- **Comments:** explain *why*, not *what*. No commented-out code in commits.

---

## 7. Definition of Done (every task)

- [ ] Matches the relevant SPEC.md section, including mobile and empty states
- [ ] All strings translated in `en.json` **and** `sw.json` (Swahili marked for native review if drafted)
- [ ] Keyboard and screen-reader check done for new interactive UI
- [ ] No console errors or hydration warnings
- [ ] Lint, typecheck, tests and build pass
- [ ] Placeholders follow §5 and appear in `pnpm content:audit`

---

## 8. Do not touch without asking

- `SPEC.md` and this file (propose changes instead)
- Existing database migrations (create a new migration; never edit an applied one)
- Production environment variables on Vercel
