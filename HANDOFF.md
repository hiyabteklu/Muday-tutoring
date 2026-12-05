# Muday Tutoring: Agent Handoff

**Read this first. Update it before your session ends (or after each major step).**

Last updated: 2026-12-05, about 10:50 East Africa Time (UTC+3)

## Check the Supabase connector first

The owner uses several accounts, and most of their agents are connected to a **different, main account** that is not Muday's. Before any Supabase action:

1. List organizations and projects.
2. Expect organization `Brana and Muday` and project `Muday_Tutoring` (ref `ninsmasttnfdeioshfoc`).
3. If you do not see them, **stop and ask the owner to connect the right account**. Do not create a project or change anything in another account.

## Status at a glance

| Item | Status |
|---|---|
| Frontend on Vercel | Live |
| Custom domain and DNS | Done: Vercel reported `misconfigured: false` for apex and `www` |
| Site on the custom domain | Loads on the owner's phone (screenshot, 2026-12-05), showing the Preview mode banner |
| Supabase database | Done: schema, RLS, private documents bucket, levels and categories |
| Frontend connected to Supabase | **Not done** |
| Real marketplace features | Not built |

## Next actions

### 1. Connect the frontend: authentication first

Email sign-in was suggested (phone OTP needs an SMS provider); the owner has not decided. Add the Supabase client, read `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`, add them in Vercel, and keep `VITE_APP_MODE=demo` until flows pass tests. Then profiles, tutor registration, a safe public tutor listing, and bookings through server functions. `src/App.tsx` is about 131 KB; plan how to split it.

### 2. Check sample data

The demo shows a payout phone number. Confirm that sample names and numbers are fictional.

## Team and access (as told by the owner)

- **Cofounder:** a friend of the owner. She is not a coder and is a verified GitHub developer. She claimed the domain and gave the owner control through Cloudflare. Registration (Name.com) stays with her.
- **Why Muday has a separate Supabase account:** the owner had reached the two-project limit with `wisdom-tower-academy` and `ft-agritech-solutions`. The cofounder created a new Supabase account with the `Brana and Muday` organization and added the owner as a **Developer**, because projects where the owner was admin or owner counted toward that limit.
- **Connector:** the owner says they could not authorize the Claude connector as a developer, and that it works because she made them owner; a few of the owner's secondary Google accounts were granted to it. Which account holds which role has not been verified.
- **If something needs more than the Developer role** (for example some API, key or environment variable settings), the owner will set up a video call with screen sharing so the cofounder can do it. Prepare exact steps beforehand. Never ask for passwords or secret keys in chat.

## Domain and DNS

Cloudflare (`nancy.ns.cloudflare.com`, `neil.ns.cloudflare.com`) has two records, both CNAME to `be0c5cfacbfd482c.vercel-dns-017.com`, DNS only: `@` and `www`. The old parking A records (`91.195.240.94`, including the `*` wildcard) were removed. Keep DNS only. The apex redirects (308) to `www`.

## Supabase

Project `Muday_Tutoring`, ref `ninsmasttnfdeioshfoc`, `eu-west-1`. Details, access model, test results and gaps: `supabase/README.md`. Migrations: `supabase/migrations/`.

The owner authorized Supabase use on 2026-12-05 to set up Muday according to this repo. Work only on `Muday_Tutoring`. Do not touch `Brana_Post`, which is in the same organization.

## Project facts

- Product: paid tutoring marketplace for Ethiopia
- Repo: `hiyabteklu/Muday-tutoring`, production branch `main`
- Stack: React, Vite, TypeScript, Tailwind CSS 4, Bun, PWA (not Next.js, although `docs/03-architecture.md` proposes it)
- Vercel: team `hiyab` (Hobby), project `muday-tutoring`, ID `prj_hOSEHzN2wWvwxiq96wFtx0ft5QPP`, team ID `team_dpJG1LZySzdDSGslLWYJIw3S`; deployment protection `all_except_custom_domains`
- Build: `bun install --frozen-lockfile`, `bun run build`, output `dist`
- Long-term: dedicated Android app sharing the same backend and users

## History

- PR #1 merged (`65e4a46`): Vercel config, demo banner, docs, CI
- `6a26bb0`: first production deployment (`dpl_grwPmjzEnbcvcxY8EUtQmy5KBVdy`)
- 2026-12-05: domains added in Vercel; handoff created (`5d4f445`)
- 2026-12-05: Supabase migrations applied and committed (`c451f67`)
- 2026-12-05: Cloudflare DNS updated; site confirmed loading on the custom domain
- 2026-12-05: team access and connector notes recorded
- Old branch `implementation/vercel-website-readiness` exists; do not deploy from it

## What is not real yet

The site is a prototype with seeded data and a Preview mode banner. The database exists, but the site does not use it. No working sign-in, tutor verification, bookings, messaging, payments, webhooks or payouts.

## Rules for agents

1. Verify the Supabase connector first (above). Add changes as new migrations, commit them, and rerun the security advisor. Ask before anything destructive or that costs money.
2. Make DNS changes only from values Vercel shows.
3. Work on `main` unless the owner agrees otherwise. No force-push. Explain significant changes first.
4. The owner works from an Android phone and is not a developer. One step at a time: menu, what to tap, exact value, what not to touch. Ask for screenshots when needed.
5. Do not call the marketplace functional just because the frontend or database exists.
6. Vercel Hobby is non-commercial. Move to an eligible plan before taking paid bookings. Billing, contracts and payment onboarding need an eligible adult account holder.
7. Never put service-role keys or other secrets in browser code or this repo.

## How to update this file

Change "Last updated", the status table and "Next actions", and add a History line. Separate what you verified from what you were told.

## More documents

`README.md`, `docs/DEPLOYMENT.md`, `supabase/README.md`, `docs/01` to `docs/08`. `docs/04-database-schema.sql` is the old draft; do not apply it.
