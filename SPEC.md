# SPEC.md — JustGreenTz Website
### Product & Technical Specification

| | |
|---|---|
| **Project** | JustGreenTz (JGTZ) organization website |
| **Client** | JustGreenTz — youth- and women-led environmental organization, Tanzania |
| **Developer** | Bryan Kachocho |
| **Document version** | 1.0 (Draft for build) |
| **Date** | 13 December 2026 |
| **Audience** | Claude Code (implementation agent) and the developer |
| **Status** | Approved structure · content pending from client (see §23) |

> **How to use this document.** Claude Code reads `CLAUDE.md` first (working rules), then the section of
> this spec that matches the current phase (§21). Anything not written here is out of scope until the
> spec is updated.

---

## Table of contents

1. Project overview
2. Organization facts (source of truth)
3. Technology stack
4. Repository structure
5. Design system
6. Information architecture & routes
7. Global layout & navigation
8. Page specifications
9. Content model (Sanity CMS)
10. Database schema (Neon + Drizzle)
11. Forms & Server Actions
12. Email notifications
13. Instagram feed
14. Internationalisation (English / Kiswahili)
15. SEO & structured data
16. Accessibility
17. Performance
18. Security & privacy
19. Analytics & monitoring
20. Environment variables
21. Build phases & acceptance criteria
22. QA & launch checklist
23. Client content checklist
24. Open questions

---

## 1. Project overview

### 1.1 Purpose
Give JustGreenTz a professional, credible home on the web that:
1. Explains **who they are** and **why their work matters** (plastic pollution, waste, water, climate).
2. Shows **proof of impact** (numbers, places, before/after, stories).
3. Converts visitors into **volunteers**, **event / cleanup participants** and **partners**.
4. Signals credibility to partners and networks (Blue Community membership, registration details, team).
5. Lets the JGTZ team **publish news, events, photos and stats themselves** without a developer.

### 1.2 Out of scope
- ❌ **Online donations, payments, checkout, payment SDKs, bank or mobile-money details.**
- ❌ Public user accounts / member logins.
- ❌ E-commerce or merchandise.
- ❌ Sending newsletter campaigns (the site **collects** subscribers; the list is exportable).
- ❌ Native mobile app.

### 1.3 Audiences (in priority order)
| Audience | What they need | Primary action |
|---|---|---|
| Young people (students 16–30) | Feel invited, see peers in action, easy sign-up | Volunteer / Join a cleanup |
| Women & community groups | Relevance to their community, trust | Join an event / Contact |
| Schools & universities | Programs for students, how to book a visit | Contact (school visit) / Partner |
| Partners (NGOs, companies, government, networks) | Credibility, impact evidence, contact person | Partner inquiry |
| Media & researchers | Facts, photos, contacts | Contact (media) |

### 1.4 Success metrics (first 6 months after launch)
- Volunteer sign-ups per month (baseline set at launch)
- Event registrations per cleanup
- Partner inquiries per quarter
- Lighthouse mobile: Performance ≥ 90, Accessibility 100, Best Practices 100, SEO 100
- Client can publish a news post or event in **under 10 minutes** without help

---

## 2. Organization facts (source of truth)

Only the facts in **2.1** may be presented as confirmed. Everything in **2.2** is a placeholder (`TBC:`).

### 2.1 Confirmed
| Fact | Value |
|---|---|
| Name | **JustGreenTz** (short: **JGTZ**) |
| Type | Youth- and women-led environmental organization |
| Country | Tanzania |
| Founded | May 2025 |
| Mission (basis for copy) | Promote environmental protection, climate action and sustainable community development through inclusive, community-driven solutions that empower young people and women |
| Focus areas | Plastic pollution; waste management; impact of plastics and waste on water bodies and ecosystems; linking climate action with water conservation |
| Activities to date | Awareness and community engagement in schools, universities, markets, hospitals and public spaces |
| Planned activities | Youth engagement, environmental awareness initiatives, community cleanups, climate advocacy, knowledge sharing, education on the human right to safe water and sanitation |
| Network | Designated a **Blue Community** (Blue Community network) in **June 2026** |
| Blue Community profile | https://blue-community.net/justgreentz/ |
| Founder & Executive Director | **Maria Mukami** |
| Instagram | https://www.instagram.com/justgreentz/ (`@justgreentz`) |

### 2.2 Unknown — placeholders until the client supplies them
Logo & brand colours · photos & video · impact numbers · vision statement · values · founder quote &
photo · team members · email · phone · WhatsApp number · office/location · registration number ·
other social accounts · partners other than Blue Community · domain name · program names (the
names in §8.3 are **working titles**) · privacy & safeguarding policy text.

---

## 3. Technology stack

Use the **latest stable** version of each package at project start and pin it in `package.json`.

| Layer | Choice | Notes |
|---|---|---|
| Framework | **Next.js** (App Router) + **TypeScript** (strict) | React Server Components by default |
| Package manager / runtime | **pnpm**, Node.js LTS | |
| Styling | **Tailwind CSS v4** (CSS-first `@theme` tokens) | Tokens in `src/app/globals.css` |
| UI primitives | **shadcn/ui** (Radix-based, copied into `components/ui`) | Only components we use |
| Utilities | `class-variance-authority`, `clsx`, `tailwind-merge` | `cn()` helper |
| Icons | `lucide-react` | Stroke 1.75 |
| i18n | **next-intl** | Locales `en` (default), `sw` |
| CMS | **Sanity** (Studio embedded at `/studio`) + `next-sanity` + `@sanity/image-url` | Localized fields |
| Database | **Neon Postgres** + **Drizzle ORM** + `drizzle-kit` | Form submissions only |
| Forms | `react-hook-form` + `zod` + `@hookform/resolvers` | Server Actions |
| Email | **Resend** + **React Email** | Bilingual templates |
| Anti-spam | **Cloudflare Turnstile** | All public forms |
| Map | `leaflet` + `react-leaflet` with OpenStreetMap tiles | No API key; client-only |
| Calendar files | `ics` | Event "Add to calendar" |
| Hosting | **Vercel** (Preview + Production, Cron) | Region close to Neon DB |
| Analytics | Vercel Web Analytics + Speed Insights | Cookieless → no cookie banner |
| Testing | Vitest, Testing Library, Playwright, `@axe-core/playwright` | |
| Quality | ESLint, Prettier, `lint-staged` + Husky (pre-commit) | |

**Not allowed:** payment libraries, jQuery, CSS-in-JS runtimes, animation libraries (use CSS +
`IntersectionObserver`), Google Maps (needs billing), carousels that auto-advance.

---

## 4. Repository structure

```
justgreentz-web/
├─ CLAUDE.md
├─ SPEC.md
├─ .env.example
├─ next.config.ts
├─ drizzle.config.ts
├─ sanity.config.ts
├─ sanity.cli.ts
├─ vercel.json                      # Cron schedule (Instagram token refresh)
├─ messages/
│  ├─ en.json
│  └─ sw.json
├─ public/
│  ├─ brand/                        # logo.svg, logo-mark.svg, favicon set (TBC from client)
│  └─ images/placeholders/
├─ scripts/
│  ├─ seed.ts                       # Seed Sanity (dev dataset) with confirmed facts + TBC placeholders
│  └─ content-audit.ts              # Lists every TBC string and null stat
├─ drizzle/                         # Generated SQL migrations (never edit applied ones)
├─ tests/
│  ├─ unit/
│  └─ e2e/
└─ src/
   ├─ proxy.ts                      # next-intl locale routing (named middleware.ts on Next.js ≤ 15)
   ├─ app/
   │  ├─ globals.css                # Tailwind v4 @theme tokens
   │  ├─ sitemap.ts
   │  ├─ robots.ts
   │  ├─ [locale]/
   │  │  ├─ layout.tsx              # <html lang>, fonts, header, footer, WhatsApp button
   │  │  ├─ page.tsx                # Home
   │  │  ├─ opengraph-image.tsx     # Branded default OG image
   │  │  ├─ about/page.tsx
   │  │  ├─ our-work/page.tsx
   │  │  ├─ our-work/[slug]/page.tsx
   │  │  ├─ impact/page.tsx
   │  │  ├─ get-involved/page.tsx
   │  │  ├─ get-involved/volunteer/page.tsx
   │  │  ├─ get-involved/partner/page.tsx
   │  │  ├─ events/page.tsx
   │  │  ├─ events/[slug]/page.tsx
   │  │  ├─ news/page.tsx
   │  │  ├─ news/[slug]/page.tsx
   │  │  ├─ contact/page.tsx
   │  │  ├─ privacy/page.tsx
   │  │  ├─ safeguarding/page.tsx
   │  │  ├─ newsletter/confirm/page.tsx
   │  │  ├─ newsletter/unsubscribe/page.tsx
   │  │  ├─ not-found.tsx
   │  │  └─ error.tsx
   │  ├─ studio/[[...tool]]/page.tsx  # Sanity Studio (noindex)
   │  ├─ admin/                     # Phase 7 only (optional)
   │  └─ api/
   │     ├─ revalidate/route.ts     # Sanity webhook → revalidateTag
   │     ├─ events/[slug]/ics/route.ts
   │     └─ cron/instagram-refresh/route.ts
   ├─ components/
   │  ├─ ui/                        # button, input, textarea, select, checkbox, radio, sheet, accordion, badge
   │  ├─ layout/                    # site-header, mobile-nav, site-footer, language-switcher, whatsapp-button, container, section
   │  ├─ sections/                  # hero, mission-strip, programs-grid, impact-counters, blue-community-band, …
   │  ├─ cards/                     # program-card, story-card, event-card, team-card, partner-logo
   │  ├─ forms/                     # volunteer-form, event-registration-form, partner-form, contact-form, newsletter-form, form-field, form-status
   │  └─ media/                     # placeholder-image, leaf-frame, before-after-slider, activity-map, instagram-grid, wave-divider
   ├─ features/
   │  ├─ volunteers/actions.ts
   │  ├─ events/actions.ts
   │  ├─ partners/actions.ts
   │  ├─ contact/actions.ts
   │  └─ newsletter/actions.ts
   ├─ emails/                       # React Email templates (en/sw)
   ├─ i18n/
   │  ├─ routing.ts
   │  ├─ request.ts
   │  └─ navigation.ts
   ├─ lib/
   │  ├─ db/                        # schema.ts, client.ts, queries/*
   │  ├─ sanity/                    # client.ts, fetch.ts (tagged), queries.ts, image.ts, types.ts (generated)
   │  ├─ validation/                # zod schemas per form + shared (phone, email, consent)
   │  ├─ email/send.ts
   │  ├─ security/                  # turnstile.ts, rate-limit.ts, honeypot.ts, hash.ts
   │  ├─ instagram/                 # fetch-media.ts, refresh-token.ts
   │  ├─ seo/                       # metadata.ts, json-ld.ts
   │  ├─ constants/                 # regions.ts, site.ts, navigation.ts
   │  └─ utils.ts                   # cn(), date/number formatters (Africa/Dar_es_Salaam)
   └─ sanity/
      ├─ schemas/{documents,objects}/
      ├─ schemas/index.ts
      └─ structure.ts               # Studio desk structure (singletons on top)
```

---

## 5. Design system

### 5.1 Brand idea
**"Green meets Blue."** Green = land, climate and community action. Blue = water, rivers, ocean and
the Blue Community commitment. The look is **young, hopeful and action-first** — real people doing
real work, not sad litter photos. If JGTZ supplies an existing logo/colour set, it overrides 5.2 and
the tokens are re-mapped (component code must not change).

### 5.2 Colour tokens
Define in `globals.css` under Tailwind v4 `@theme` as `--color-*`.

| Token | Hex | Use |
|---|---|---|
| `forest-950` | `#0B2B20` | Footer background, deepest surfaces |
| `forest-900` | `#0F3D2E` | Headings, dark sections |
| `leaf-700` | `#2E7D3A` | **Primary** buttons, links |
| `leaf-500` | `#3FA34D` | Decorative, icons, large graphics only |
| `leaf-100` | `#E4F2E2` | Green tint backgrounds |
| `lime-300` | `#C8E26B` | Accent on dark backgrounds, highlights |
| `water-800` | `#0B4F75` | Blue text on blue tints |
| `water-700` | `#176A9C` | **Secondary** buttons, Blue Community UI |
| `water-100` | `#E3F1F9` | Blue tint backgrounds |
| `sand-50` | `#FAF6EE` | Page background |
| `sand-200` | `#EFE6D3` | Alternate section / card background |
| `ink-900` | `#14201B` | Body text |
| `ink-600` | `#4A5A53` | Muted text |
| `mist-300` | `#A9C2B6` | Muted text on dark |
| `sun-400` | `#F2A93B` | Date/event badges (ink text only) |
| `danger-700` | `#B42318` | Errors |

**Approved text/background pairs (WCAG contrast, verified):**

| Foreground | Background | Ratio | Allowed for |
|---|---|---|---|
| white | `leaf-700` | 5.11 | Button text, all sizes |
| `leaf-700` | `sand-50` | 4.74 | Links, body text |
| white | `water-700` | 5.87 | Button text, all sizes |
| `ink-900` | `sand-50` | 15.56 | Body text |
| `ink-600` | `sand-50` | 6.77 | Muted text |
| `lime-300` | `forest-900` | 8.42 | Accent text on dark |
| `sand-50` | `forest-900` | 11.28 | Text on dark |
| `mist-300` | `forest-900` | 6.41 | Muted text on dark |
| `ink-900` | `sun-400` | 8.40 | Badges |
| `water-800` | `water-100` | 7.62 | Blue callouts |
| `danger-700` | `sand-50` | 6.10 | Error messages |

`leaf-500` must **never** carry white text (fails AA). Any new pair needs a contrast check ≥ 4.5:1
(≥ 3:1 only for text ≥ 24 px regular / 18.66 px bold).

### 5.3 Typography
Load with `next/font/google` (self-hosted, `display: swap`, subsets `latin`, `latin-ext`).

- **Display / headings:** **Bricolage Grotesque** — 600, 700, 800
- **Body / UI:** **Manrope** — 400, 500, 600, 700

| Style | Size (fluid) | Line height | Weight | Tracking |
|---|---|---|---|---|
| `display` | `clamp(2.75rem, 1.6rem + 5vw, 5rem)` | 1.02 | 800 | -0.02em |
| `h1` | `clamp(2.25rem, 1.5rem + 3.2vw, 3.5rem)` | 1.08 | 700 | -0.015em |
| `h2` | `clamp(1.75rem, 1.3rem + 2vw, 2.5rem)` | 1.15 | 700 | -0.01em |
| `h3` | `1.375rem` | 1.3 | 700 | 0 |
| `h4` | `1.125rem` | 1.4 | 700 | 0 |
| `body-lg` | `1.125rem` | 1.65 | 400 | 0 |
| `body` | `1rem` | 1.65 | 400 | 0 |
| `small` | `0.875rem` | 1.5 | 500 | 0 |
| `eyebrow` | `0.8125rem` | 1.2 | 700 | 0.12em, uppercase |

Body text max width: **68ch**.

### 5.4 Layout, spacing, shape
- **Spacing:** 4 px base scale (Tailwind default).
- **Section padding:** `py-16` mobile · `md:py-24` · `lg:py-32`.
- **Container:** content `max-w-[1200px]`; full-bleed media up to `1440px`; gutters `px-5` mobile, `md:px-8`.
- **Grid:** 4 columns mobile, 8 tablet, 12 desktop; gaps `gap-6 md:gap-8`.
- **Radius:** `sm 8px` · `md 14px` · `lg 24px` · `pill 9999px`.
- **Signature shape — "leaf corner":** `border-radius: 24px 4px 24px 4px` on program cards and
  featured images (`LeafFrame` component). Use sparingly (max 2 patterns per viewport).
- **Shadow:** `shadow-card: 0 1px 2px rgb(15 61 46 / .06), 0 8px 24px rgb(15 61 46 / .08)`. No hard shadows.
- **Dividers:** `WaveDivider` SVG between green and blue sections (water motif).
- **Texture:** optional thin leaf-vein / topographic line pattern on dark sections at ≤ 6% opacity (SVG, inline, < 3 KB).

### 5.5 Motion
- Durations: 150 ms (hover), 250 ms (UI), 400 ms (reveal). Easing: `cubic-bezier(.2,.8,.2,1)`.
- Scroll reveal: fade + 16 px rise, once, via `IntersectionObserver`.
- Number counters animate once when visible.
- **All motion disabled** under `prefers-reduced-motion: reduce`. No parallax on mobile. No auto-advancing carousels.

### 5.6 Imagery & iconography
- **Photography:** real JGTZ activities, people in action, natural light, results visible (clean
  beach, sorted waste, students engaged). Faces only with consent (`consentConfirmed` in CMS).
- **Low-quality photos:** apply the `duotone` treatment (forest-900 → lime-300) to unify.
- **Formats:** AVIF/WebP via `next/image`; hero ≤ 200 KB at 1920 w; card images ≤ 80 KB.
- **Icons:** `lucide-react`, 24 px, stroke 1.75, colour inherits.

### 5.7 Component inventory
| Group | Components |
|---|---|
| Primitives | `Button` (variants: `primary` leaf-700, `secondary` water-700, `outline`, `ghost`, `onDark` lime-300/forest-900; sizes `sm` `md` `lg`), `Badge`, `Input`, `Textarea`, `Select`, `CheckboxGroup`, `RadioGroup`, `PhoneInput` (TZ), `Accordion`, `Sheet` |
| Layout | `Container`, `Section` (tone: `sand` `sand-alt` `forest` `water`), `SectionHeading` (eyebrow, title, lede, align), `Breadcrumbs`, `Pagination` |
| Navigation | `SiteHeader`, `MobileNav`, `LanguageSwitcher`, `SiteFooter`, `WhatsAppButton`, `AnnouncementBar` |
| Cards | `ProgramCard`, `StoryCard`, `EventCard`, `TeamCard`, `PartnerLogo`, `StatCounter` |
| Media | `PlaceholderImage`, `LeafFrame`, `BeforeAfterSlider`, `ActivityMap`, `InstagramGrid`, `WaveDivider`, `Gallery` (lightbox, keyboard accessible) |
| Forms | `FormField`, `FormStatus` (success/error panel), `ConsentCheckbox`, `TurnstileField`, `Honeypot` |
| Utility | `ShareButtons` (WhatsApp, Facebook, X, copy link), `CalendarButtons` (.ics + Google Calendar), `RichText` (Portable Text renderer) |

Build an internal **`/[locale]/design-system`** page (noindex, dev/preview only) showing every component and state.

---

## 6. Information architecture & routes

### 6.1 Main navigation
| Order | EN label | SW label (draft — native review) | Route |
|---|---|---|---|
| 1 | Home | Mwanzo | `/` |
| 2 | About | Kuhusu Sisi | `/about` |
| 3 | Our Work | Kazi Zetu | `/our-work` |
| 4 | Impact | Matokeo | `/impact` |
| 5 | Get Involved | Shiriki Nasi | `/get-involved` |
| 6 | News & Events ▾ | Habari na Matukio ▾ | `/news`, `/events` |
| 7 | Contact | Wasiliana Nasi | `/contact` |
| CTA | **Join a Cleanup** | **Shiriki Usafi** | next upcoming cleanup event, else `/events` |

### 6.2 Route table
Locale prefix: `as-needed` → English at `/about`, Kiswahili at `/sw/about`.

| Route | Page | Rendering | Data |
|---|---|---|---|
| `/` | Home | Static + tag revalidation | `homePage`, `program`, `impactStat`, `event`, `post`, `partner`, Instagram |
| `/about` | About | Static + revalidation | `aboutPage`, `teamMember`, `siteSettings`, `faq` |
| `/our-work` | Programs index | Static + revalidation | `program` |
| `/our-work/[slug]` | Program detail | SSG (`generateStaticParams`) | `program`, related `event`, `post` |
| `/impact` | Impact | Static + revalidation | `impactStat`, `activityLocation`, `beforeAfter`, `report`, `aboutPage.milestones` |
| `/get-involved` | Hub | Static | `siteSettings` |
| `/get-involved/volunteer` | Volunteer form | Static shell + Server Action | — |
| `/get-involved/partner` | Partner form | Static shell + Server Action | — |
| `/events` | Events list | Static + revalidation | `event` |
| `/events/[slug]` | Event detail + registration | SSG + revalidation; seats count dynamic | `event`, DB counts |
| `/news` | News list (paginated, 9/page, category filter) | Static + revalidation | `post` |
| `/news/[slug]` | Article | SSG | `post` |
| `/contact` | Contact | Static + Server Action | `siteSettings` |
| `/privacy`, `/safeguarding` | Legal | Static | `legalPage` |
| `/newsletter/confirm`, `/newsletter/unsubscribe` | Token pages | Dynamic | DB |
| `/studio` | Sanity Studio | Client | — (noindex) |
| `/api/revalidate` | Sanity webhook | Route handler | — |
| `/api/events/[slug]/ics` | Calendar file | Route handler | `event` |
| `/api/cron/instagram-refresh` | Token refresh | Route handler (Cron, secret) | — |

---

## 7. Global layout & navigation

### 7.1 Announcement bar (optional)
Thin bar above the header, controlled by `siteSettings.announcementBar` (enabled, text, link). Dismissible (remembered in `sessionStorage`, wrapped in try/catch).

### 7.2 Header (`SiteHeader`)
- Sticky. Over the home hero it starts **transparent with light text**; after 24 px scroll it becomes `sand-50` with `shadow-card` and dark text (transition 250 ms).
- **Desktop (≥ 1024 px):** logo left · nav centre · right side: `LanguageSwitcher` (`EN | SW`) + `Button primary` "Join a Cleanup".
- "News & Events" opens an accessible dropdown (Radix Navigation Menu): News, Events.
- Active route gets an underline in `leaf-700` (2 px, offset 6 px) and `aria-current="page"`.
- **Mobile (< 1024 px):** logo · small CTA · hamburger (44×44 px target) → `MobileNav` full-height `Sheet` with nav links (large, 20 px), language switch, social icons, contact line. Focus trapped, `Esc` closes, body scroll locked.
- Skip link "Skip to main content" as the first focusable element.

### 7.3 Footer (`SiteFooter`)
Background `forest-950`, text `sand-50` / `mist-300`.
- **Column 1:** logo, one-line mission, Blue Community badge linking to the profile URL.
- **Column 2 — Explore:** About, Our Work, Impact, News, Events.
- **Column 3 — Get involved:** Volunteer, Join a Cleanup, Partner with us, Contact.
- **Column 4 — Contact:** email, phone, WhatsApp, location (all from `siteSettings`; hide any that are empty), social icons.
- **Newsletter** row: `NewsletterForm` (email only).
- **Bottom bar:** © {current year} JustGreenTz · Registration No. {TBC} · Privacy · Safeguarding · optional developer credit (confirm, §24).

### 7.4 Floating WhatsApp button
Bottom-right, 56 px circle, `leaf-700`, opens `https://wa.me/{siteSettings.whatsappNumber}?text={prefilled, localized}`. Hidden if no number is set. Does not cover form submit buttons on mobile (offset when a sticky form bar is present). `aria-label` localized.

---

## 8. Page specifications

> Every section lists: **purpose · content source · layout · behaviour · empty state.**
> Copy marked *draft* must be confirmed by the client; Swahili drafts need native review.

### 8.1 Home (`/`)

**S1 — Hero** (`sections/hero.tsx`)
- Purpose: instant understanding + first action.
- Source: `homePage.hero` (eyebrow, title, lede, image, mobileImage, optional video, primaryCta, secondaryCta).
- Layout: full-viewport (min `90svh`) image with `forest-950` gradient overlay (bottom-left, 70% → 0%). Text bottom-left on desktop, bottom on mobile. Small Blue Community badge chip under the buttons.
- Draft copy:
  - Eyebrow: *"Youth- & women-led · Tanzania"*
  - Title: *"Keeping Tanzania green — and its waters clean."*
  - Lede: *"JustGreenTz brings young people and women together to fight plastic pollution, protect our water and lead climate action in our communities."*
  - Primary CTA: **Join a Cleanup** → next cleanup · Secondary CTA: **See our work** → `/our-work`
  - SW title draft: *"Tuilinde Tanzania iwe kijani — na maji yetu yawe safi."*
- Behaviour: image `priority`; optional video only on desktop **and** not `Save-Data` **and** not reduced motion, poster image first, muted, loop, no controls hidden from keyboard.
- Empty state: `PlaceholderImage` with label "Hero photo — cleanup in action".

**S2 — Mission strip**
- Source: `homePage.missionStatement` + `homePage.pillars` (3).
- Layout: `sand-50`; one large sentence (h2 style) left, three pillars right (icon, title, 1–2 lines). Mobile: stacked.
- Default pillars (draft): **Clean Land** (cleanups & waste) · **Clean Water** (protecting water bodies, water as a human right) · **Climate Action** (education & advocacy).

**S3 — Our programs** (`ProgramsGrid`)
- Source: `program` where `featured == true`, ordered.
- Layout: `SectionHeading` (eyebrow "What we do") + grid of `ProgramCard` (LeafFrame image, icon, title, summary, "Learn more →"). 1 col mobile · 2 tablet · 3 desktop (5 cards → 3 + 2 centred).
- Empty: hide section.

**S4 — Impact counters** (`ImpactCounters`)
- Source: `impactStat` where `featured == true` (max 4).
- Layout: `forest-900` band, 2×2 mobile, 4 across desktop. Number in `display` style `lime-300`, label in `sand-50`, small "as of {date}" in `mist-300`. Link "See our impact →".
- Behaviour: count-up once on view; final value rendered in HTML for no-JS/SEO.
- Empty: stats with `value: null` are hidden; if none remain, hide the section. **Never show 0.**

**S5 — Blue Community band** (`BlueCommunityBand`)
- Source: `homePage.blueCommunityBand` + `siteSettings.blueCommunity`.
- Layout: `WaveDivider` into a `water-700` section; badge/logo left, text right; button `onDark` "Read about our commitment" → profile URL (external, `rel="noopener"`).
- Draft text: *"Since June 2026, JustGreenTz is a proud Blue Community — committed to protecting water as a human right and a public good, and to clean, accessible water and sanitation for everyone."*

**S6 — Founder's voice** (`FounderQuote`)
- Source: `homePage.founderQuote` (quote + `teamMember` ref → Maria Mukami).
- Layout: `sand-200`; LeafFrame portrait left, large quote (h2 style, Bricolage) right, name + role.
- Empty: if quote is `TBC:`, hide the section in production; show placeholder in dev/preview.

**S7 — Next event** (`NextEventCard`)
- Source: next `event` with `startDateTime > now` and `registrationOpen == true` (prefer `type == cleanup`).
- Layout: wide card: date badge (`sun-400`), title, place, time, "seats left" (if capacity set), countdown (days/hours, `aria-live="off"`), buttons **Register** + **Add to calendar**.
- Empty: *"No cleanup scheduled right now."* + "Get notified" → newsletter form / WhatsApp.

**S8 — Latest stories** (`LatestStories`)
- Source: 3 latest `post`.
- Layout: 3 `StoryCard`s (image, category badge, title, excerpt, date). Mobile: horizontal scroll-snap row with visible next-card peek. Link "All news →".
- Empty: hide.

**S9 — Instagram** (`InstagramGrid`)
- Source: Instagram API (§13) → fallback `galleryItem`.
- Layout: 6 images (3×2 desktop, 2×3 mobile), square crops, hover shows caption snippet; button "Follow @justgreentz".
- Empty: hide.

**S10 — Networks & partners** (`PartnersStrip`)
- Source: `partner` ordered (Blue Community first, type `Network`).
- Layout: greyscale logos (colour on hover/focus), wrapping row. Max height 48 px.
- Empty: show Blue Community only.

**S11 — Get involved** (`GetInvolvedCards`)
- Three large cards: **Volunteer** (→ `/get-involved/volunteer`) · **Join a Cleanup** (→ next event / `/events`) · **Partner with us** (→ `/get-involved/partner`). Each: icon, title, one line, arrow.
- Layout: `leaf-100` background; 1 col mobile, 3 desktop.

**S12 — Footer** (§7.3)

### 8.2 About (`/about`)
1. **Page hero** (compact, 50svh): title "About JustGreenTz", lede, image.
2. **Our story** — rich text (founded May 2025; why they started). Timeline of milestones (`aboutPage.milestones`): May 2025 Founded · June 2026 Blue Community · others TBC.
3. **Mission · Vision · Values** — three columns; vision/values `TBC:` until supplied.
4. **Founder's message** — Maria Mukami, Founder & Executive Director: portrait + message (TBC).
5. **Our team** — `TeamCard` grid grouped by `group` (Leadership, Team, Advisors). Photo, name, role, optional LinkedIn. Empty: hide group.
6. **Blue Community** — short section + link.
7. **Organization details** — registration number, location, founded (hide empty fields).
8. **FAQ** — `Accordion` from `faq` (category `about`).
9. CTA band → Get involved.

### 8.3 Our Work (`/our-work`, `/our-work/[slug]`)
**Index:** intro + all `program` cards + "Where we work" mini-list (schools, universities, markets, hospitals, public spaces).

**Working program titles (confirm with client):**
| Slug | EN title (working) | Focus |
|---|---|---|
| `plastic-free-communities` | Plastic-Free Communities | Cleanups, waste management, sorting & recycling awareness |
| `water-justice` | Water Justice | Blue Community, protecting water bodies, right to safe water & sanitation |
| `climate-education` | Climate Education | Schools & universities, climate literacy, youth clubs |
| `community-outreach` | Community Outreach | Markets, hospitals, public spaces |
| `youth-women-leadership` | Youth & Women Leadership | Training and leading change |

**Detail page sections:** hero (title, summary, image) → *The problem* → *What we do* (activities list with icons) → *Where* (mini map or list) → *SDG alignment* (badges for selected SDGs, e.g. 6 Clean Water — confirm the list with client) → *Stats* (program-linked `impactStat`) → *Upcoming events* (filtered) → *Stories* (filtered) → CTA Volunteer. Breadcrumbs. Prev/next program links.

### 8.4 Impact (`/impact`)
1. Hero: "Our impact" + lede.
2. **Counters** — all `impactStat` (with `asOfDate` and optional source note).
3. **Activity map** — `ActivityMap` (Leaflet, OSM tiles, attribution visible). Pins from `activityLocation`, clustered by region; popup: name, date, program, link. Loaded client-only (`dynamic(..., { ssr: false })`) and **only when scrolled into view**. Accessible alternative: list of locations below the map.
4. **Before & after** — `BeforeAfterSlider` (keyboard: native `<input type="range">`, labelled).
5. **Milestones timeline** (shared with About).
6. **Reports & documents** — downloadable PDFs from `report` (title, year, size).
7. CTA band.

### 8.5 Get Involved (`/get-involved`)
Hub with three paths (cards as S11) plus:
- **Volunteer roles** list (from `siteSettings.volunteerRoles`, e.g. cleanup crew, school ambassador, content & social media, logistics — TBC).
- **School & university visits** — short explainer + button to Contact with subject preselected (`?subject=school-visit`).
- FAQ (`faq` category `get-involved`).

**Volunteer** (`/get-involved/volunteer`) — intro, what to expect (3 steps: Sign up → We contact you on WhatsApp → Join your first activity), `VolunteerForm` (§11.2).
**Partner** (`/get-involved/partner`) — why partner, partnership types (event collaboration, in-kind support such as materials/venue/transport, technical expertise, research & data, media, school programmes), `PartnerForm` (§11.4). **No money / donation wording.**

### 8.6 Events (`/events`, `/events/[slug]`)
**List:** tabs **Upcoming** / **Past**; filter by type (Cleanup, Workshop, School visit, Campaign, Webinar) and region. `EventCard`: date badge, type, title, place, seats left / "Full — join waitlist". Upcoming sorted ascending, past descending, 12 per page.

**Detail:**
- Header: title, type badge, date/time (always shown in **EAT, Africa/Dar_es_Salaam**), place, cover image.
- Body: description, **meeting point**, **what to bring** (list), map pin (static OSM link + "Open in Google Maps" link using lat/lng), organiser contact.
- Sidebar (desktop) / sticky bottom bar (mobile): seats left, **Register** button scrolling to `EventRegistrationForm` (§11.3), `CalendarButtons`, `ShareButtons` (WhatsApp first).
- After the event: registration hidden; show **Recap** rich text + gallery.
- JSON-LD `Event` (§15).

### 8.7 News (`/news`, `/news/[slug]`)
**List:** featured latest post large on top, then grid of `StoryCard` (9/page), category chips (News, Story, Campaign, Press), pagination with real links (crawlable).
**Article:** title, category, date, author (team member), reading time, cover image, Portable Text body (headings, lists, quotes, images with captions, embeds: YouTube/Instagram link cards), share buttons, related posts (same program/category, 3). JSON-LD `Article`.

### 8.8 Contact (`/contact`)
Two columns: **ContactForm** (§11.5) left; right: email, phone, WhatsApp button, location + small map, office hours, socials (hide empty). Subject preselect via `?subject=`. Media note: "Journalists: choose *Media* as subject."

### 8.9 Legal
`/privacy` — Privacy Notice aligned with Tanzania's **Personal Data Protection Act, 2022** (what is collected through each form, why, retention, rights, contact). Draft structure provided by Claude Code, **final text must be approved by the client.**
`/safeguarding` — Child & adult safeguarding statement (JGTZ works with schools and minors). Client text, TBC.

### 8.10 System pages
- `not-found.tsx` — friendly message, search-free links (Home, Events, Contact), illustration (simple SVG).
- `error.tsx` — retry button, contact link.
- `loading.tsx` — skeletons matching card layouts (no spinners on full pages).

---

## 9. Content model (Sanity CMS)

### 9.1 Conventions
- Localized objects: `localeString { en, sw }`, `localeText { en, sw }`, `localeRichText { en, sw }`. `en` required; `sw` optional — **fallback to `en`** when empty.
- `imageWithAlt { image (hotspot), alt: localeString (required), credit, consentConfirmed: boolean }`. Validation: warn if `consentConfirmed` is false.
- `seo { title: localeString, description: localeText (≤ 160 chars), ogImage }` on every page-like document.
- Every `slug` from `title.en`, unique, lowercase, max 96 chars.
- Studio desk: **Settings** (singletons) on top, then Programs, Events, News, Impact, Team, Partners, FAQ, Gallery, Reports, Legal.

### 9.2 Singletons
**`siteSettings`** — `orgName`, `shortName`, `tagline`, `mission`, `vision`, `values[] {title, text}`, `foundedDate`, `registrationNumber`, `email`, `phone`, `whatsappNumber` (E.164, no `+` for wa.me), `whatsappPrefillText`, `volunteerWhatsappGroupUrl`, `address`, `location (geopoint)`, `officeHours`, `socials { instagram, facebook, x, tiktok, linkedin, youtube }`, `blueCommunity { designatedDate, profileUrl, badge }`, `volunteerRoles[]`, `announcementBar { enabled, text, link }`, `defaultSeo`, `logo`, `logoOnDark`.

**`homePage`** — `hero`, `missionStatement`, `pillars[3] { icon (lucide name), title, text }`, `featuredProgramsHeading`, `blueCommunityBand { title, text, image }`, `founderQuote { quote, person → teamMember }`, `getInvolved[3] { title, text }`, `seo`.

**`aboutPage`** — `hero`, `story (localeRichText)`, `milestones[] { date, title, text }`, `founderMessage (localeRichText)`, `seo`.

### 9.3 Documents
| Type | Key fields |
|---|---|
| `program` | title, slug, summary, icon, heroImage, problem, approach, activities[] {title, text, icon}, places[], sdgs[] (1–17), featured, order, seo |
| `impactStat` | label, value (number, nullable), unit, prefix/suffix (e.g. `+`), description, asOfDate, sourceNote, program →, featured, order |
| `activityLocation` | name, region (enum, §14.4), point (geopoint), date, program →, event →, description |
| `beforeAfter` | title, location, before (imageWithAlt), after (imageWithAlt), date |
| `event` | title, slug, type (cleanup, workshop, school-visit, campaign, webinar), program →, summary, description, startDateTime, endDateTime, locationName, address, region, point, meetingPoint, whatToBring[], capacity (nullable = unlimited), registrationOpen, registrationDeadline, coverImage, recap, gallery[], featured, seo |
| `post` | title, slug, excerpt, coverImage, body, category (news, story, campaign, press), author → teamMember, publishedAt, programs →[], seo |
| `teamMember` | name, role, bio, photo, group (leadership, team, advisors), linkedin, order, showOnSite |
| `partner` | name, logo, url, type (network, partner, supporter, media), description, order |
| `faq` | question, answer, category (about, get-involved, events), order |
| `galleryItem` | image, caption, date, program → (Instagram fallback + albums) |
| `report` | title, year, file (PDF), description |
| `legalPage` | title, slug (privacy, safeguarding), body, lastUpdated |

### 9.4 Fetching & revalidation
- `sanityFetch({ query, params, tags })` wrapper in `lib/sanity/fetch.ts`; tags = document `_type`s used.
- Sanity webhook (on create/update/delete) → `POST /api/revalidate` with `SANITY_REVALIDATE_SECRET` → verify signature → `revalidateTag(_type)`.
- Draft preview: Next.js Draft Mode + Sanity Presentation tool (Phase 2 stretch goal).
- Types generated with `sanity typegen` → `lib/sanity/types.ts`.

### 9.5 Seed & audit
- `pnpm seed` (dev dataset only; refuses to run against `production`): creates singletons with confirmed facts (§2.1), 5 programs (working titles), 4 impact stats with `value: null`, Blue Community partner, Maria Mukami team member (photo placeholder), 1 sample event and 2 sample posts clearly labelled `TBC:`.
- `pnpm content:audit`: prints a table of document → field → `TBC:` / `null` for the client checklist.

---

## 10. Database schema (Neon + Drizzle)

The database stores **form submissions only** (content lives in Sanity). All tables have `id uuid pk default gen_random_uuid()`, `created_at timestamptz default now()`, `updated_at timestamptz`.

```ts
// src/lib/db/schema.ts (shape — implement with Drizzle pgTable/pgEnum)

volunteers {
  full_name text not null
  phone text not null                // E.164 +255XXXXXXXXX
  email text null
  age_range enum('under_18','18_24','25_34','35_plus') not null
  guardian_name text null            // required when under_18
  guardian_phone text null           // required when under_18
  region text not null               // §14.4 list
  institution text null
  interests text[] not null
  availability text[] not null       // weekdays | weekends | school_holidays | remote
  skills text null
  how_heard text null
  whatsapp_opt_in boolean not null default false
  privacy_consent_at timestamptz not null
  locale enum('en','sw') not null
  status enum('new','contacted','active','inactive') not null default 'new'
  unique(phone)
}

event_registrations {
  event_id text not null             // Sanity _id
  event_slug text not null
  full_name text not null
  phone text not null
  email text null
  group_size int not null default 1  // 1–20
  organization text null
  age_range enum(...) not null
  guardian_consent boolean not null default false
  whatsapp_opt_in boolean not null default false
  privacy_consent_at timestamptz not null
  locale enum('en','sw') not null
  status enum('registered','waitlisted','cancelled','attended') not null default 'registered'
  unique(event_id, phone)
}

partnership_inquiries {
  organization_name text not null
  contact_name text not null
  role text null
  email text not null
  phone text null
  org_type enum('ngo','company','school_university','government','media','other') not null
  interests text[] not null
  message text not null
  privacy_consent_at timestamptz not null
  locale enum('en','sw') not null
  status enum('new','in_discussion','closed') not null default 'new'
}

contact_messages {
  name text not null
  email text not null
  phone text null
  subject enum('general','volunteering','school_visit','partnership','media','other') not null
  message text not null
  privacy_consent_at timestamptz not null
  locale enum('en','sw') not null
  status enum('new','replied','closed') not null default 'new'
}

newsletter_subscribers {
  email text not null unique
  locale enum('en','sw') not null
  status enum('pending','confirmed','unsubscribed') not null default 'pending'
  confirm_token_hash text null
  unsubscribe_token_hash text not null
  confirmed_at timestamptz null
}

rate_limits {
  key text primary key               // sha256(salt + ip + action)
  window_start timestamptz not null
  count int not null
}

instagram_tokens {
  id int primary key default 1       // single row
  access_token text not null         // encrypted at rest (AES-GCM with INSTAGRAM_TOKEN_KEY)
  expires_at timestamptz not null
}
```

Indexes: `event_registrations(event_id, status)`, `volunteers(created_at)`, `contact_messages(status)`.

---

## 11. Forms & Server Actions

### 11.1 Shared behaviour (all forms)
- **Pattern:** `react-hook-form` + `zodResolver` on the client; Server Action re-parses with the same Zod schema.
- **Return type:** `{ ok: true } | { ok: false; fieldErrors?: Record<string, string[]>; formError?: string }`. Use `useActionState`; disable submit while pending.
- **Spam protection, in order:** honeypot field (`website`, visually hidden, `tabindex=-1`, `autocomplete=off`) → Turnstile token verified server-side → rate limit **5 submissions / 10 min per IP per action** (hashed IP, §10 `rate_limits`).
- **Phone:** accept `07XXXXXXXX`, `06XXXXXXXX`, `+2557…`, `2557…`; validate `/^(?:\+?255|0)([67]\d{8})$/`; store as `+255XXXXXXXXX`.
- **Consent:** required `ConsentCheckbox` linking to `/privacy`; store timestamp, not a boolean.
- **Under 18:** if `age_range = under_18`, guardian fields (volunteer) / guardian consent checkbox (events) become required.
- **Feedback:** inline `FormStatus` success panel replaces the form (with next steps); errors shown per field (`aria-describedby`) and summarised at the top with focus moved there.
- **Emails:** user confirmation (if email given) + internal notification to `EMAIL_NOTIFY_TO` (§12). Email failure must **not** fail the submission (log and continue).
- **Accessibility:** every input has a visible `<label>`; required marked with text "(required)", not colour only.

### 11.2 Volunteer form
Fields: full name* · phone* · email · age range* · guardian name & phone (if under 18) · region* · school/university/workplace · interests* (programs + "Events & cleanups", "Social media & content", "Research & data", "Logistics") · availability* · skills (≤ 500) · how did you hear about us (Instagram, friend, school/university, event, Blue Community, other) · WhatsApp updates opt-in · privacy consent*.
Duplicate phone → friendly message: "You're already on our volunteer list — we'll be in touch."
Success panel: thank-you, what happens next, optional "Join our volunteer WhatsApp group" button (`volunteerWhatsappGroupUrl`, only if set).

### 11.3 Event registration form
Fields: full name* · phone* · email · number of people (1–20)* · organization/school · age range* · guardian consent (if under 18)* · WhatsApp reminders opt-in · privacy consent*.
Rules (inside a DB transaction):
- Registration closed, deadline passed, or event started → reject with message.
- Same `phone` + `event_id` already registered → "You're already registered."
- `capacity` set and `seats_taken + group_size > capacity` → status `waitlisted`, tell the user clearly.
Success panel: event summary, **Add to calendar** (.ics from `/api/events/[slug]/ics` + Google Calendar link), **Share on WhatsApp**.

### 11.4 Partner inquiry form
Fields: organization name* · contact name* · role · email* · phone · organization type* · interests* (event collaboration, in-kind support — materials/venue/transport, technical expertise, research & data, media & communications, school/university programme) · message* (20–2000) · privacy consent*.

### 11.5 Contact form
Fields: name* · email* · phone · subject* (preselect via `?subject=`) · message* (10–2000) · privacy consent*.

### 11.6 Newsletter (double opt-in)
Email* → row `pending` → confirmation email with token link `/newsletter/confirm?token=` (token stored hashed, valid 72 h) → `confirmed`. Every email includes `/newsletter/unsubscribe?token=`. Already confirmed → neutral success message (no account enumeration). Export: CSV via admin (Phase 7) or Drizzle Studio.

---

## 12. Email notifications

- Provider: **Resend** (domain verified with SPF + DKIM before launch). From: `JustGreenTz <hello@{domain}>` (TBC).
- Templates in `src/emails/` with React Email; **bilingual** — language = submission `locale`.
- Brand: sand background, forest header with logo, leaf-700 buttons, plain-text alternative always included.

| Template | Trigger | To |
|---|---|---|
| `volunteer-welcome` | Volunteer submitted (email given) | Volunteer |
| `volunteer-notify` | Volunteer submitted | JGTZ inbox |
| `event-confirmation` (+ .ics attachment) | Registered | Participant |
| `event-waitlist` | Waitlisted | Participant |
| `event-notify` | Any registration | JGTZ inbox |
| `partner-received` / `partner-notify` | Partner inquiry | Partner / JGTZ inbox |
| `contact-received` / `contact-notify` | Contact message | Sender / JGTZ inbox |
| `newsletter-confirm` | Newsletter sign-up | Subscriber |

Internal notifications include all submitted fields and (if Phase 7 exists) a link to the admin record. Never include IP hashes.

---

## 13. Instagram feed

- API: **Instagram API with Instagram Login** (requires `@justgreentz` to be a Business or Creator account). Claude Code must **verify current endpoints and permissions in Meta's docs** before implementing.
- Fetch latest 6 posts (`id, caption, media_type, media_url, thumbnail_url, permalink, timestamp`) server-side in `lib/instagram/fetch-media.ts`, cached with `revalidate: 3600`.
- Long-lived token stored encrypted in `instagram_tokens`; `vercel.json` Cron (weekly) calls `/api/cron/instagram-refresh` (protected by `CRON_SECRET`) to refresh before the 60-day expiry.
- Videos/reels: show `thumbnail_url` with a play icon, link to `permalink`.
- `next.config.ts` `images.remotePatterns`: Instagram/Facebook CDN hosts.
- **Fallback:** if the token is missing or the API fails, render `galleryItem` documents. Never break the page.

---

## 14. Internationalisation (English / Kiswahili)

### 14.1 Setup
- `next-intl` with locales `['en', 'sw']`, default `en`, `localePrefix: 'as-needed'`.
- Detect locale from `Accept-Language` on first visit only; afterwards respect the user's choice (cookie set by next-intl).
- `<html lang="en">` / `<html lang="sw">`.

### 14.2 Rules
- UI strings: `messages/en.json`, `messages/sw.json`, namespaced by component/page (`Header.*`, `Home.Hero.*`, `Forms.Volunteer.*`, `Validation.*`).
- CMS content: localized fields with fallback to `en` (§9.1).
- Zod error messages are keys translated via `next-intl` (no English strings in schemas).
- Dates/numbers: `Intl` with `timeZone: 'Africa/Dar_es_Salaam'`; format `13 Dec 2026, 09:00 EAT` / `13 Des 2026, saa 3 asubuhi` (Swahili time convention: implement standard 24 h/12 h format first; Swahili-hour display is a stretch item for client to confirm).
- `LanguageSwitcher` keeps the user on the same page (same slug) when switching.
- Every Swahili string drafted by Claude Code is listed in `messages/sw.review.md` for native review before launch.

### 14.3 hreflang
Every page outputs `alternates.languages { en, sw, 'x-default': en }`.

### 14.4 Region list (`lib/constants/regions.ts`)
Mainland: Arusha, Dar es Salaam, Dodoma, Geita, Iringa, Kagera, Katavi, Kigoma, Kilimanjaro, Lindi, Manyara, Mara, Mbeya, Morogoro, Mtwara, Mwanza, Njombe, Pwani, Rukwa, Ruvuma, Shinyanga, Simiyu, Singida, Songwe, Tabora, Tanga.
Zanzibar: Kaskazini Pemba, Kusini Pemba, Kaskazini Unguja, Kusini Unguja, Mjini Magharibi.
Plus: "Outside Tanzania".

---

## 15. SEO & structured data

- `generateMetadata` on every route: localized title (`{Page} · JustGreenTz`), description, canonical, alternates, Open Graph, Twitter card.
- Default OG image via `opengraph-image.tsx` (forest background, logo, page title in Bricolage); posts/events use their cover image.
- `sitemap.ts`: all static routes × both locales + programs, events, posts (with `lastModified`).
- `robots.ts`: allow all; disallow `/studio`, `/admin`, `/api`, `/newsletter/*`, `/design-system`.
- **JSON-LD** (`lib/seo/json-ld.ts`):
  - Site-wide: `NGO` (name, url, logo, foundingDate `2025-05`, founder `Maria Mukami`, `sameAs` socials + Blue Community profile, address/contact when known).
  - `/events/[slug]`: `Event` (name, startDate, endDate, `eventAttendanceMode` Offline, location `Place` + address, organizer, `isAccessibleForFree: true`).
  - `/news/[slug]`: `Article`.
  - All nested pages: `BreadcrumbList`.
- Semantic headings: one `h1` per page, no skipped levels.
- Launch: verify domain in Google Search Console, submit sitemap.

---

## 16. Accessibility (WCAG 2.2 AA)

- Colour pairs from §5.2 only; focus ring `2px solid leaf-700` + `2px offset` (on dark: `lime-300`), never removed.
- Touch targets ≥ 44×44 px; spacing between targets ≥ 8 px.
- Keyboard: all menus, dialogs, accordions, slider, gallery lightbox, map list fully operable; `Esc` closes overlays; focus returns to trigger.
- Images: meaningful `alt` (from CMS, required), decorative images `alt=""`.
- Forms: labels, `aria-invalid`, `aria-describedby`, error summary with focus.
- Motion: respects `prefers-reduced-motion`; no flashing content.
- Language: `lang` attribute correct; Swahili content inside English pages wrapped with `lang="sw"`.
- Automated: `@axe-core/playwright` on every route in CI → **0 violations**.
- Manual: VoiceOver (iOS) and TalkBack (Android) pass on Home, Volunteer, Event detail.

---

## 17. Performance

Target users are mostly on **mobile data and mid-range Android phones**.

| Metric (mobile, field/lab) | Budget |
|---|---|
| LCP | ≤ 2.5 s (Slow 4G lab) |
| INP | ≤ 200 ms |
| CLS | ≤ 0.1 |
| JS shipped on Home (gzipped) | ≤ 130 KB first load |
| Hero image | ≤ 200 KB (AVIF/WebP), responsive `sizes` |
| Fonts | 2 families, ≤ 4 weight files preloaded |

Rules: Server Components by default · client components small and leaf-level · map and lightbox
loaded lazily · no third-party scripts except Turnstile (forms only) and Vercel Analytics · respect
`Save-Data` (skip video, lower image quality) · `next/image` everywhere with width/height to prevent CLS.

---

## 18. Security & privacy

- **Headers** (`next.config.ts`): `Content-Security-Policy` (self + Sanity CDN, Instagram/Facebook CDN, OSM tiles, Turnstile, Vercel analytics), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera, microphone, geolocation off), `frame-ancestors 'none'` (except `/studio` as needed).
- **Secrets:** only server-side env vars; `NEXT_PUBLIC_*` only for non-secret IDs.
- **Webhook/cron routes:** verify Sanity signature / `CRON_SECRET` (constant-time compare).
- **IP addresses** are never stored raw (salted SHA-256, rate-limit only, purged after 24 h).
- **Studio:** Sanity auth; client team members invited with Editor role; developer as Administrator.
- **Data protection:** follow Tanzania's Personal Data Protection Act, 2022 principles — collect minimum data, purpose stated at each form, consent timestamped, retention policy (proposal: event registrations deleted 12 months after the event; volunteers kept while active; confirm with client), right to request deletion via contact form.
- **Minors:** under-18 data requires guardian details/consent; never display volunteer or participant names publicly.
- **Photos of people:** only publish images with `consentConfirmed = true` (Studio warning otherwise).

---

## 19. Analytics & monitoring

- Vercel Web Analytics (cookieless) + Speed Insights (Core Web Vitals).
- Custom events (no personal data): `cta_join_cleanup_click`, `volunteer_submit_success`, `event_register_success`, `partner_submit_success`, `contact_submit_success`, `newsletter_subscribe`, `whatsapp_click`, `language_switch`.
- Server errors logged with `console.error` + request id (Vercel logs). Error-tracking service (e.g. Sentry) is optional — ask before adding.
- Uptime: Vercel status + optional external ping on `/` (client decision).

---

## 20. Environment variables

`.env.example` (no values committed):

```bash
# Site
NEXT_PUBLIC_SITE_URL=                 # e.g. https://justgreentz.org (TBC)

# Sanity
NEXT_PUBLIC_SANITY_PROJECT_ID=
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=       # date string, pinned
SANITY_API_READ_TOKEN=                # draft preview only
SANITY_API_WRITE_TOKEN=               # seed script, dev only
SANITY_REVALIDATE_SECRET=

# Database (Neon)
DATABASE_URL=

# Email (Resend)
RESEND_API_KEY=
EMAIL_FROM=                           # JustGreenTz <hello@domain>
EMAIL_NOTIFY_TO=                      # JGTZ team inbox (TBC)

# Anti-spam
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
RATE_LIMIT_SALT=

# Instagram
INSTAGRAM_INITIAL_ACCESS_TOKEN=       # used once to seed instagram_tokens
INSTAGRAM_TOKEN_KEY=                  # 32-byte key for AES-GCM encryption
CRON_SECRET=

# Admin (Phase 7, optional)
AUTH_SECRET=
ADMIN_EMAILS=                         # comma-separated allowlist
```

The app must **fail fast at build/boot** with a clear message if a required variable is missing (validate with Zod in `lib/env.ts`). Optional integrations (Instagram, Turnstile in dev) degrade gracefully.

---

## 21. Build phases & acceptance criteria

Work strictly in order. Each phase ends with lint, typecheck, tests, build green and a summary to Bryan.

### Phase 0 — Foundation
**Deliver:** Next.js + TS strict + pnpm project; ESLint, Prettier, Husky + lint-staged; Vitest + Playwright configured; `lib/env.ts`; `.env.example`; folder skeleton (§4); GitHub Actions CI (install → lint → typecheck → test → build); Vercel project with preview deployments.
**Accept when:** CI green on an empty home page; preview URL loads; README explains setup in ≤ 10 steps.

### Phase 1 — Design system & app shell
**Deliver:** tokens (§5) in `globals.css`; fonts; all primitives & layout components (§5.7); `SiteHeader`, `MobileNav`, `SiteFooter`, `LanguageSwitcher`, `WhatsAppButton`; next-intl routing (§14); `/design-system` page; skip link; `not-found`, `error`, `loading`.
**Accept when:** every component renders in all variants/states on `/design-system`; header/menu fully keyboard operable; axe 0 violations on `/design-system`; works at 360, 768, 1024, 1440 px; switching EN ↔ SW keeps the current page.

### Phase 2 — CMS & content model
**Deliver:** Sanity project config; all schemas (§9); desk structure; Studio at `/studio`; `sanityFetch` with tags; `/api/revalidate`; typegen; `pnpm seed` and `pnpm content:audit`.
**Accept when:** editors can create/edit every document type with EN + SW fields; publishing a change updates the live preview site within 60 s; seed populates the dev dataset; audit lists all TBC fields.

### Phase 3 — Core pages
**Deliver:** Home (S1–S12), About, Our Work index + detail, Impact (map, slider, reports), Get Involved hub, News list + article, Contact page (form UI only), Privacy & Safeguarding pages, metadata on all pages.
**Accept when:** all pages match §8 including empty states; no hard-coded content; Lighthouse mobile ≥ 90/100/100/100 on Home with seed data; JSON-LD validates (Rich Results Test) for NGO and Article.

### Phase 4 — Forms, database & email
**Deliver:** Drizzle schema + migrations (§10); Server Actions for Volunteer, Partner, Contact, Newsletter (§11); Turnstile, honeypot, rate limiting; React Email templates (§12); newsletter confirm/unsubscribe pages.
**Accept when:** each form saves correctly, rejects invalid input with localized messages, blocks the 6th submission in 10 min, sends user + internal emails (verified in Resend logs); unit tests cover Zod schemas, phone normalisation, rate limiter, token hashing; Playwright tests submit each form in EN and SW.

### Phase 5 — Events & registration
**Deliver:** Events list (tabs, filters, pagination); Event detail; `EventRegistrationForm` with capacity/waitlist/duplicate logic in a transaction; `.ics` route; Google Calendar link; WhatsApp share; `NextEventCard` on Home; Event JSON-LD; past-event recap & gallery.
**Accept when:** registering past capacity puts users on the waitlist; duplicate phone is blocked; seats-left updates after registration; `.ics` imports correctly into Google Calendar and iOS Calendar with EAT times; Event JSON-LD validates.

### Phase 6 — Instagram & finishing integrations
**Deliver:** Instagram fetch + encrypted token store + weekly refresh cron + fallback gallery; share buttons; announcement bar; custom analytics events (§19).
**Accept when:** Home shows 6 latest posts with a valid token and falls back to the CMS gallery with no token, without errors; cron route rejects requests without `CRON_SECRET`.

### Phase 7 — Admin dashboard (**optional — confirm with Bryan before starting**)
**Deliver:** `/admin` (noindex) with Auth.js email magic link (Resend) restricted to `ADMIN_EMAILS`; tables for volunteers, event registrations (per event, printable check-in list), partner inquiries, contact messages, subscribers; status updates; CSV export.
**Accept when:** only allowlisted emails can sign in; CSV exports open correctly in Excel/Google Sheets; check-in list prints on A4.

### Phase 8 — Hardening & launch
**Deliver:** security headers & CSP (§18); performance pass (§17); accessibility audit (§16); `sw.review.md` complete; 301 redirects if needed; production env vars; domain + SSL; Resend domain verification; Search Console; handover docs: `docs/EDITOR-GUIDE.md` (how to post news/events/stats, with screenshots) and `docs/OPERATIONS.md` (accounts, env vars, backups, renewals).
**Accept when:** QA checklist (§22) fully ticked; client signs off content; production deployed.

---

## 22. QA & launch checklist

- [ ] All pages tested at 360, 390, 768, 1024, 1440 px
- [ ] Browsers: Chrome Android, Samsung Internet, Safari iOS, Chrome/Edge/Firefox desktop; basic readability in Opera Mini
- [ ] Lighthouse mobile: Performance ≥ 90, Accessibility 100, Best Practices 100, SEO 100 (Home, About, Event detail, Article)
- [ ] axe: 0 violations on every route; manual screen-reader pass done
- [ ] Every form: success, validation errors, rate limit, Turnstile failure, email delivery (inbox, not spam)
- [ ] Event capacity, waitlist and duplicate logic verified; `.ics` tested
- [ ] EN ↔ SW on every page; Swahili reviewed by a native speaker
- [ ] No `TBC:` text visible in production (`pnpm content:audit` clean or client-approved)
- [ ] OG previews checked in WhatsApp, Facebook, X, LinkedIn
- [ ] Sitemap, robots, canonicals, hreflang, JSON-LD validated
- [ ] 404 and error pages styled
- [ ] Analytics receiving events
- [ ] Security headers verified (securityheaders.com grade A)
- [ ] Studio access granted to client editors; editor guide delivered
- [ ] **No payment, donation or bank/mobile-money wording anywhere on the site**

---

## 23. Client content checklist (to request from JustGreenTz)

**Brand**
- [ ] Logo (SVG preferred; also white version for dark backgrounds)
- [ ] Existing brand colours / fonts, if any
- [ ] Preferred domain name (e.g. `justgreentz.org` or `justgreentz.or.tz`)

**Organization**
- [ ] Short "About us" story (how and why JGTZ started)
- [ ] Vision statement and 3–5 core values
- [ ] Registration number and registering body
- [ ] Office location / area, email, phone, WhatsApp number, office hours
- [ ] Other social media accounts (Facebook, X, TikTok, LinkedIn, YouTube)

**People**
- [ ] Founder message + portrait (Maria Mukami) and a short quote for the homepage
- [ ] Team members: name, role, photo, optional LinkedIn — with consent to publish

**Work & impact**
- [ ] Confirm program names and short descriptions (§8.3)
- [ ] Impact numbers with "as of" date (cleanups held, kg of waste collected, people reached, schools/universities visited, volunteers, etc.)
- [ ] Places where activities happened (for the map)
- [ ] Before/after photo pairs
- [ ] Reports or documents to publish (PDF)

**Media**
- [ ] 20–40 high-quality photos (activities, team, events), with consent for identifiable people
- [ ] Any videos (short clips for hero, optional)
- [ ] Partner/network logos and permission to display them

**Engagement**
- [ ] Upcoming events (date, time, place, meeting point, what to bring, capacity)
- [ ] Volunteer roles and the volunteer WhatsApp group link (optional)
- [ ] Email inbox that should receive form notifications
- [ ] 2–3 news stories to launch with

**Policies**
- [ ] Privacy notice approval
- [ ] Safeguarding statement
- [ ] Data retention preference

---

## 24. Open questions (resolve before or during the relevant phase)

| # | Question | Needed by |
|---|---|---|
| 1 | Domain name and who owns the hosting accounts (Vercel, Sanity, Neon, Resend) — client or developer? | Phase 0 |
| 2 | Does JGTZ have a logo/brand guide that replaces §5.2? | Phase 1 |
| 3 | Default language: English or Kiswahili? | Phase 1 |
| 4 | Who reviews Swahili copy? | Phase 3 |
| 5 | Final program names and SDG list | Phase 3 |
| 6 | Is `@justgreentz` a Business/Creator Instagram account (needed for the feed)? | Phase 6 |
| 7 | Is the admin dashboard (Phase 7) needed, or are email notifications + CSV enough? | Phase 6 |
| 8 | Data retention periods | Phase 4 |
| 9 | Developer credit in the footer — yes/no? | Phase 8 |
