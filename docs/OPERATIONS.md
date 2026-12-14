# Operations — JustGreenTz website

For the developer or whoever maintains the site. Setup steps for each service are in the
README; this page is the map of what exists and what needs looking after.

## Accounts

| Service              | Used for                         | Owner             |
| -------------------- | -------------------------------- | ----------------- |
| Domain registrar     | The domain name                  | TBC (SPEC §24 Q1) |
| Vercel               | Hosting, cron, analytics         | TBC               |
| Sanity               | Content studio and content       | TBC               |
| Neon                 | Database (sign-ups, rate limits) | TBC               |
| Resend               | Sending email                    | TBC               |
| Cloudflare Turnstile | Anti-spam check on forms         | TBC               |
| Meta developer app   | Instagram feed token             | TBC               |
| GitHub               | Source code and CI               | Drbrilliant360    |

Fill in the owners once decided. Use shared organisation accounts, not personal ones, and keep
two people with access to each.

## Environment variables

The full list with comments is `.env.example`. Set them in Vercel → Project → Settings →
Environment Variables. Never commit `.env*` files or paste secrets in chat or tickets.

- **Forms (database, email, anti-spam):** the seven variables from `DATABASE_URL` to
  `RATE_LIMIT_SALT` are all-or-nothing in production. With none set the site deploys with the
  forms off (visitors are told they are unavailable, and the build log says `Forms are OFF`).
  With only some set, the production build stops and names the missing ones.
- **Site URL:** until `NEXT_PUBLIC_SITE_URL` is set, production uses the Vercel project
  domain. Set it as soon as the real domain is connected.

| Variable                                          | Rotate when                           |
| ------------------------------------------------- | ------------------------------------- |
| `DATABASE_URL`                                    | A team member with access leaves      |
| `RESEND_API_KEY`                                  | Same, or on suspected leak            |
| `TURNSTILE_SECRET_KEY`                            | On suspected leak                     |
| `SANITY_API_READ_TOKEN`, `SANITY_API_WRITE_TOKEN` | A team member with access leaves      |
| `SANITY_REVALIDATE_SECRET`, `CRON_SECRET`         | On suspected leak                     |
| `RATE_LIMIT_SALT`                                 | Any time (only resets rate limits)    |
| `INSTAGRAM_TOKEN_KEY`                             | See "Instagram" below before rotating |

## Launch steps (need the real accounts)

1. Create the Vercel project from the GitHub repo and set production variables.
2. Add the domain in Vercel; SSL is issued automatically.
3. Run `pnpm db:migrate` against the production database.
4. Verify the sending domain in Resend (SPF + DKIM) and send a test from each form.
5. Enable Web Analytics and Speed Insights in Vercel.
6. Verify the domain in Google Search Console and submit `/sitemap.xml`.
7. Check the headers at securityheaders.com and the share preview in WhatsApp.
8. Work through the QA checklist (SPEC §22).

## Scheduled jobs

| Job                           | Schedule (UTC) | What it does               |
| ----------------------------- | -------------- | -------------------------- |
| `/api/cron/instagram-refresh` | Mondays 03:17  | Renews the Instagram token |

Configured in `vercel.json`. Check Vercel → Cron Jobs if the Instagram grid disappears.

## Instagram

The token is stored encrypted in the `instagram_tokens` table. If the feed stops (token expired
because the cron did not run for 60 days, or the account password changed): generate a new
long-lived token, set `INSTAGRAM_INITIAL_ACCESS_TOKEN`, delete the row in `instagram_tokens`,
and redeploy. Changing `INSTAGRAM_TOKEN_KEY` makes the stored token unreadable — do the same
steps afterwards. While the feed is down the site shows the CMS gallery.

## Backups

- **Database:** Neon keeps point-in-time history (length depends on the plan — check it). Take a
  manual export before any schema change: `pg_dump "$DATABASE_URL" > backup.sql`.
- **Content:** `npx sanity dataset export production` downloads everything including images.
  Do this monthly and before large edits.
- **Code:** GitHub.

## Personal data

- Sign-ups contain names, phone numbers and emails, including guardians' details for under-18s.
  Only the team inbox and the database hold them; they are never shown on the site or logged.
- IP addresses are stored only as salted hashes for rate limiting and deleted after 24 hours.
- Retention periods are **not decided yet** (SPEC §24 Q8; proposal: event registrations deleted
  12 months after the event). Nothing is deleted automatically today.
- Deletion requests arrive through the contact form; delete the person's rows by email address.

## Security headers

Set in `src/lib/security/headers.ts`. If a new outside service is added (a video embed, a new
image host), add its address to the Content-Security-Policy there or the browser will block it.
`Strict-Transport-Security` does not include subdomains; add `includeSubDomains` only once every
subdomain is served over HTTPS.

## Renewals and upkeep

| What                                                      | When                                                 |
| --------------------------------------------------------- | ---------------------------------------------------- |
| Domain name                                               | Yearly — put the date here: TBC                      |
| Dependency updates                                        | Monthly (`pnpm outdated`, then the full check chain) |
| Check Vercel/Neon/Resend/Sanity usage against plan limits | Monthly                                              |
| Remove editors who left                                   | When it happens                                      |

## Checks before every deploy

`pnpm lint` → `pnpm typecheck` → `pnpm test` → `pnpm build` → `pnpm test:e2e`. CI runs the same
on every push.

## Known gaps at handover

- Instagram endpoints were never run against the real API.
- Kiswahili text is a draft awaiting native review (`messages/sw.review.md`).
- Home ships about 210 KB of JavaScript (gzipped) against a 130 KB target; about 147 KB of that
  is the framework itself.
