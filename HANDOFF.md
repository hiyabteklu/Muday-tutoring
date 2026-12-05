# Muday Tutoring: Agent Handoff

**Read this first. Update it before your session ends (or after each major step).**

Last updated: 2026-12-05, night East Africa Time (UTC+3)

## The site is hidden on purpose

The owner wants the website to be a surprise (for "her"; presumably the cofounder), so visitors see only an "Under development" screen (`src/components/ComingSoon.tsx`, commit `4d30957`). Do not remove it without the owner's say-so.

- Preview: open the site with `?preview=CODE` once; the browser remembers it. `?preview=off` locks that browser again.
- The owner has the code. Only its SHA-256 hash is in the repo. To change it, replace `CODE_HASH`.
- This is a curtain, not security. The app code still ships to browsers; data is protected by RLS.
- `index.html` title and description were made neutral and `noindex` added. The PWA manifest in `vite.config.ts` still has the product name and description.
- To launch: render the app directly in `src/main.tsx` and restore the `index.html` meta tags (see git history).

## Check the Supabase connector first

The owner uses several accounts, and most of their agents are connected to a **different, main account** that is not Muday's. Before any Supabase action:

1. List organizations and projects.
2. Expect organization `Brana and Muday` and project `Muday_Tutoring` (ref `ninsmasttnfdeioshfoc`).
3. If you do not see them, **stop and ask the owner to connect the right account**. Do not create a project or change anything in another account.

## Status at a glance

| Item | Status |
|---|---|
| Frontend on Vercel | Live, behind the "Under development" screen; check that the latest deployment is READY |
| Custom domain and DNS | Done; site loaded on the owner's phone (2026-12-05) |
| Supabase database | Done: schema, RLS, private documents bucket, levels and categories |
| Vercel env vars | Done: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_APP_MODE=demo` (production and preview) |
| Email sign-up / sign-in | **Code deployed, not yet tested end to end** (0 users as of 2026-12-05) |
| File uploads | Bucket and policies exist; **no app code yet** |
| iOS-style UI skin | Pushed in `af5c50a` (`src/ios.css`, new `AccountBar` and `DemoModeBanner`); **not yet viewed on a device**; revert that commit if it breaks anything |
| Native Android app | **Plan written** in `docs/09-android-native-app-plan.md`; no code yet |
| Rest of the app | Still sample data |

## Next actions

### 1. Supabase Auth settings (dashboard; may need the cofounder)

In `Muday_Tutoring` > Authentication > URL Configuration:

- Site URL: `https://www.muday-tutoring.live`
- Redirect URLs: add `https://www.muday-tutoring.live/**`

These settings have not been inspected. Until set, confirmation links may point to the wrong address.

Supabase's built-in email sender is meant for testing: as documented at the agent's knowledge cutoff, it delivers only to members of the Supabase organization and has a low rate limit. Before real users sign up, set up custom SMTP (Authentication > Emails). Verify current limits.

### 2. Test sign-in

On the live site (with preview access) tap **Sign in** (bar under the Preview banner) > Create a new account, using an email that belongs to the Supabase organization. Confirm by email, sign in, reload, sign out. Then check that a row appeared in `public.profiles`.

### 3. Tutor document upload (offered to the owner, awaiting go-ahead)

A `tutor_documents` row needs an existing `tutor_profiles` row, so build a short tutor form, then upload to the private `tutor-documents` bucket under `<uid>/...` (max 5 MB; JPG, PNG, WebP, PDF). No extra API or service is needed. Test with a dummy file. Study materials (`resources` table) have no storage bucket or upload policy yet.

### 4. Later

Password reset (not built), profile screen, safe public tutor listing, bookings through server functions. The header still shows a fake OTP phone control from the prototype; the demo views in `src/App.tsx` (about 131 KB) are not tied to the signed-in user.

### 5. Check sample data

The demo shows a payout phone number. Confirm that sample names and numbers are fictional.

### 6. Native Android app

The owner will import this repo into Google AI Studio, which can see only one repo at a time, and have it build the Android app in a **new repo** using `docs/09-android-native-app-plan.md`. The Android repo cannot change Supabase. It will hand back draft SQL and function specs in `BACKEND_REQUESTS.md` and `/backend-requests/`. When the owner brings them here, review them, apply them as new migrations through the Muday connector, run the security advisor, and update this file.

## Auth code

`src/lib/auth.ts` (Supabase Auth REST calls, no new dependency; session kept in localStorage) and `src/components/AccountBar.tsx`, mounted in `src/main.tsx`. Consider `@supabase/supabase-js` when adding data features. Type check was not run by the agent; check GitHub Actions.

## Team and access (as told by the owner)

- **Cofounder:** a friend of the owner, not a coder, a verified GitHub developer. She claimed the domain and gave the owner control through Cloudflare. Registration (Name.com) stays with her.
- **Separate Supabase account:** the owner had reached the two-project limit with `wisdom-tower-academy` and `ft-agritech-solutions`. The cofounder created a new account with the `Brana and Muday` organization and added the owner as **Developer**, because admin or owner projects counted toward that limit.
- **Connector:** the owner says they could not authorize the Claude connector as a developer, and that it works because she made them owner; a few secondary Google accounts were granted to it. Which account holds which role is not verified.
- **If something needs more than Developer** (some API, key or environment variable settings), the owner arranges a screen-shared video call so the cofounder can do it. Prepare exact steps first. Never ask for passwords or secret keys in chat.

## Domain and DNS

Cloudflare (`nancy.ns.cloudflare.com`, `neil.ns.cloudflare.com`): `@` and `www` are CNAME to `be0c5cfacbfd482c.vercel-dns-017.com`, DNS only. Old parking records removed. Apex redirects (308) to `www`.

## Supabase

Project `Muday_Tutoring`, ref `ninsmasttnfdeioshfoc`, `eu-west-1`. See `supabase/README.md` and `supabase/migrations/`. The owner authorized use on 2026-12-05. Do not touch `Brana_Post` in the same organization.

## Project facts

- Product: paid tutoring marketplace for Ethiopia
- Repo: `hiyabteklu/Muday-tutoring`, production branch `main`
- Stack: React, Vite, TypeScript, Tailwind CSS 4, Bun, PWA (not Next.js)
- Vercel: team `hiyab` (Hobby), project ID `prj_hOSEHzN2wWvwxiq96wFtx0ft5QPP`, team ID `team_dpJG1LZySzdDSGslLWYJIw3S`
- Build: `bun install --frozen-lockfile`, `bun run build`, output `dist`
- Long-term: dedicated native Android app (Kotlin, Jetpack Compose) sharing the same backend and users; plan in `docs/09-android-native-app-plan.md`

## History

- PR #1 merged (`65e4a46`): Vercel config, demo banner, docs, CI
- 2026-12-05: domains added; handoff created (`5d4f445`)
- 2026-12-05: Supabase migrations applied (`c451f67`)
- 2026-12-05: Cloudflare DNS updated; site live on the custom domain
- 2026-12-05: Vercel env vars added; email sign-in added (`e6efbf1`)
- 2026-12-05: iOS-style UI skin pushed (`af5c50a`)
- 2026-12-05: native Android app plan added (`docs/09-android-native-app-plan.md`)
- 2026-12-05: "Under development" screen with private preview link (`4d30957`)
- Old branch `implementation/vercel-website-readiness` exists; do not deploy from it

## Rules for agents

1. Verify the Supabase connector first. Add database changes as new migrations, commit them, rerun the security advisor. Ask before anything destructive or that costs money.
2. Make DNS changes only from values Vercel shows.
3. Work on `main` unless the owner agrees otherwise. No force-push. Explain significant changes first.
4. The owner works from an Android phone and is not a developer. One step at a time: menu, what to tap, exact value. Ask for screenshots when needed.
5. Do not call the marketplace functional: bookings, messaging, verification and payments are not built.
6. Vercel Hobby is non-commercial. Move to an eligible plan before taking paid bookings. Billing, contracts and payment onboarding need an eligible adult account holder.
7. Never put service-role keys or other secrets in browser code or this repo.
