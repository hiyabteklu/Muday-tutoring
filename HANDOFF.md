# Muday Tutoring: Agent Handoff

**Read this first. Update it before your session ends (or after each major step).**

Last updated: 2026-12-05, about 10:35 East Africa Time (UTC+3)

## Status at a glance

| Item | Status |
|---|---|
| Frontend on Vercel | Production deployment READY at last check, `muday-tutoring.vercel.app` returned HTTP 200 |
| Domains added in Vercel | Done: apex and `www` added and marked verified |
| DNS pointing to Vercel | **NOT done** at last check: both hostnames `misconfigured: true` |
| HTTPS on the custom domain | Not tested |
| Supabase database | Done: schema, RLS, private documents bucket, levels and categories |
| Frontend connected to Supabase | **Not done** |
| Real marketplace features | Not built |

## Next actions

### 1. Fix Cloudflare DNS (owner, with guidance)

Vercel saw addresses `104.21.34.212` and `172.67.165.147` for both hostnames. These look like Cloudflare proxy addresses. The origin behind them has not been inspected; an earlier review found parking A records to `91.195.240.94`.

Vercel's rank 1 recommendations on 2026-12-05 (confirm on its Domains screen):

| Type | Name | Value | Proxy |
|---|---|---|---|
| A | `@` | `216.198.79.1` (Vercel also lists `64.29.17.1`) | DNS only |
| CNAME | `www` | `be0c5cfacbfd482c.vercel-dns-017.com` | DNS only |

Replace only conflicting `@` and `www` website records. Keep MX, TXT and unrelated records. No nameserver or DNSSEC changes. The apex redirects (308) to `www`. Then test both HTTPS URLs.

### 2. Connect the frontend: authentication first

Choose a sign-in method (phone OTP needs an SMS provider; email is simpler to start), add the Supabase client, read `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`, add them in Vercel, and keep `VITE_APP_MODE=demo` until flows pass tests. Then profiles, tutor registration, a safe public tutor listing, and bookings through server functions. `src/App.tsx` is about 131 KB; plan how to split it.

## Supabase

Project `Muday_Tutoring`, ref `ninsmasttnfdeioshfoc`, `eu-west-1`. Details, access model, test results and gaps: `supabase/README.md`. Migrations: `supabase/migrations/`.

The owner authorized Supabase use on 2026-12-05 to set up Muday according to this repo. Work only on `Muday_Tutoring`. Do not touch `Brana_Post`.

## Project facts

- Product: paid tutoring marketplace for Ethiopia
- Repo: `hiyabteklu/Muday-tutoring`, production branch `main`
- Stack: React, Vite, TypeScript, Tailwind CSS 4, Bun, PWA (not Next.js, although `docs/03-architecture.md` proposes it)
- Vercel: team `hiyab` (Hobby), project `muday-tutoring`, ID `prj_hOSEHzN2wWvwxiq96wFtx0ft5QPP`, team ID `team_dpJG1LZySzdDSGslLWYJIw3S`; deployment protection `all_except_custom_domains`
- DNS: Cloudflare (`nancy.ns.cloudflare.com`, `neil.ns.cloudflare.com`)
- Domain registration (Name.com) is held by a friend of the owner
- Build: `bun install --frozen-lockfile`, `bun run build`, output `dist`
- Long-term: dedicated Android app sharing the same backend and users

## History

- PR #1 merged (`65e4a46`): Vercel config, demo banner, docs, CI
- `6a26bb0`: first production deployment (`dpl_grwPmjzEnbcvcxY8EUtQmy5KBVdy`)
- 2026-12-05: domains added in Vercel; handoff created (`5d4f445`)
- 2026-12-05: Supabase migrations applied and committed (`c451f67`)
- Old branch `implementation/vercel-website-readiness` exists; do not deploy from it

## What is not real yet

The site is a prototype with seeded data and a Preview mode banner. The database exists, but the site does not use it. No working sign-in, tutor verification, bookings, messaging, payments, webhooks or payouts.

## Rules for agents

1. Use Supabase only for `Muday_Tutoring`. Add changes as new migrations, commit them, and rerun the security advisor. Ask before anything destructive or that costs money.
2. Make DNS changes only from values Vercel shows.
3. Work on `main` unless the owner agrees otherwise. No force-push. Explain significant changes first.
4. The owner works from an Android phone and is not a developer. One step at a time: menu, what to tap, exact value, what not to touch. Ask for screenshots when needed.
5. Do not call the marketplace functional just because the frontend or database exists.
6. Vercel Hobby is non-commercial. Move to an eligible plan before taking paid bookings. Billing, contracts and payment onboarding need an eligible adult account holder.
7. Never put service-role keys or other secrets in browser code or this repo.

## How to update this file

Change "Last updated", the status table and "Next actions", and add a History line. Separate what you verified from what you were told.

## More documents

`README.md` (its Supabase section may be outdated), `docs/DEPLOYMENT.md`, `supabase/README.md`, `docs/01` to `docs/08`. `docs/04-database-schema.sql` is the old draft; do not apply it.
