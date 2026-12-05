# Muday Tutoring: Agent Handoff

**Read this first. Update it before your session ends (or after each major step).**

Last updated: 2026-12-05, about 10:30 East Africa Time (UTC+3)

## Status at a glance

| Item | Status |
|---|---|
| Frontend on Vercel | Done: production deployment READY, `muday-tutoring.vercel.app` returned HTTP 200 |
| Domains added in Vercel | Done: apex and `www` added and marked verified |
| DNS pointing to Vercel | **NOT done**: Vercel reports both hostnames `misconfigured: true` |
| HTTPS on the custom domain | Not tested |
| Backend (Supabase) | Not connected (intentionally) |
| Real marketplace features | Not built |

## Next action: fix Cloudflare DNS

Vercel's domain config currently sees addresses `104.21.34.212` and `172.67.165.147` for both hostnames. These look like Cloudflare proxy addresses, so the records are probably proxied (orange cloud). The origin behind them has not been inspected. An earlier review found imported parking A records pointing to `91.195.240.94`.

Values Vercel recommended (rank 1) on 2026-12-05. Confirm on Vercel's Domains screen before editing.

| Type | Name | Value | Proxy |
|---|---|---|---|
| A | `@` | `216.198.79.1` (Vercel also lists `64.29.17.1`) | DNS only |
| CNAME | `www` | `be0c5cfacbfd482c.vercel-dns-017.com` | DNS only |

Steps: Cloudflare > muday-tutoring.live > DNS > Records. Replace only conflicting `@` and `www` website records (A, AAAA, CNAME). Keep MX, TXT, email and unrelated records. Do not change nameservers or add DNSSEC records. Then refresh in Vercel and test `https://muday-tutoring.live` and `https://www.muday-tutoring.live`.

The apex redirects (308) to `www`.

## Project facts

- Product: paid tutoring marketplace for Ethiopia (tutors offer services, students pay)
- Repo: `hiyabteklu/Muday-tutoring`, production branch `main`
- Stack: React, Vite, TypeScript, Tailwind CSS 4, Bun, PWA. It is **not** Next.js
- Vercel: team `hiyab` (Hobby), project `muday-tutoring`, ID `prj_hOSEHzN2wWvwxiq96wFtx0ft5QPP`, team ID `team_dpJG1LZySzdDSGslLWYJIw3S`
- Vercel project reports Node `26.x`; deployment protection covers all URLs except custom domains (`all_except_custom_domains`)
- DNS: Cloudflare (`nancy.ns.cloudflare.com`, `neil.ns.cloudflare.com`)
- Domain registration (Name.com) is held by a friend of the owner; Cloudflare control is not ownership
- Build config is in `vercel.json`: `bun install --frozen-lockfile`, `bun run build`, output `dist`. No environment variables set up as part of this work
- Long-term: a dedicated Android app (not only a PWA) sharing one backend and user system with the website

## History

- PR #1 merged (`65e4a46`): Vercel config, demo-mode banner, `.env.example` fix, deployment and Supabase docs, CI workflow, README
- `03ef914`, `6a26bb0`: docs updated to use `main`
- First production deployment built from `6a26bb0`: `dpl_grwPmjzEnbcvcxY8EUtQmy5KBVdy`, READY
- 2026-12-05: domains added in Vercel; state checked through GitHub and Vercel; this handoff added
- Old branch `implementation/vercel-website-readiness` still exists. Do not deploy from it

## What is not real yet

The site is a prototype with seeded tutors, bookings and messages, and shows a Preview mode banner. Missing: authentication, persistent profiles, tutor registration and verification, bookings, messaging, payments and verified webhooks, commissions and payouts, authorization and security policies. Some UI actions only simulate success.

`docs/04-database-schema.sql` is a draft without a complete RLS policy set. Do not apply it.

## Rules for agents

1. **Do not connect to or use Supabase** (no connector, no projects, no migrations) until the owner explicitly says so. Drafts and placeholders are fine.
2. Make DNS changes only from values Vercel shows.
3. Work on `main` unless the owner agrees otherwise. No force-push. Check existing code and explain significant changes first.
4. The owner works from an Android phone and is not a developer. Give one step at a time: which menu, what to tap, exact value, what not to touch. Ask for a screenshot when needed. Do as much repository work yourself as possible.
5. Do not call the marketplace functional just because the frontend is deployed.
6. Vercel Hobby is for non-commercial use. Move to a commercial-eligible plan before taking paid bookings. Billing, contracts and payment-provider onboarding need an eligible adult account holder.
7. Never put service-role keys, payment or webhook secrets, SMS or bot tokens in browser code or in this repo.

## Future architecture notes

- Roles: student, tutor, parent, admin. One user may hold several roles
- Possible tables: profiles, roles, subjects, tutor_listings, availability, bookings, payments, commissions, payouts, conversations, messages, reviews, notifications
- RLS on all exposed tables; parent access explicitly authorized; admin protected
- Verify payments server-side through provider webhooks, never from a browser redirect
- Secure session storage in the Android app
- Inspect the code and propose a plan before any move to Next.js or Expo (`src/App.tsx` is about 131 KB)

## How to update this file

After your work: change "Last updated", the status table and "Next action", and add a line to History. Separate what you verified from what you were told.

## More documents

`README.md`, `docs/DEPLOYMENT.md`, `supabase/README.md`, `docs/01` to `docs/08`
