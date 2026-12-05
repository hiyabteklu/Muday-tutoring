# Muday Tutoring: Agent Handoff

**Read this first. Update it before your session ends (or after each major step).**

Last updated: 2026-12-05, night East Africa Time (UTC+3)

## Current focus

The owner **postponed login, the AI tutor and notifications**. Now testing that the app talks to Supabase and that file upload and serving work, without a call with the cofounder.

- Test page: open the site with `?lab=files` after unlocking the preview (`src/components/FileLab.tsx`, commit `3d15c32`). The owner types the preview code, taps Connect, uploads, opens and deletes files.
- Bucket `test-files` (migration `20261205185854`): private, 5 MB, JPG/PNG/WebP/PDF, access only with the preview code in `x-client-info`.
- Policies passed a rolled-back SQL test; **the live test from the owner's phone is still pending**. Security advisor: no findings.
- Temporary: remove the page, policies and bucket before launch.

## The site is hidden on purpose

The owner wants the website to be a surprise (for "her"; presumably the cofounder), so visitors see only an "Under development" screen (`src/components/ComingSoon.tsx`, commit `4d30957`). Do not remove it without the owner's say-so.

- Preview: open the site with `?preview=CODE` once; the browser remembers it. `?preview=off` locks it again.
- The owner has the code. Only its SHA-256 hash is in the repo (in `ComingSoon.tsx` and the test bucket policies).
- This is a curtain, not security.
- `index.html` title and description are neutral with `noindex`. The PWA manifest in `vite.config.ts` still has the product name.
- To launch: render the app directly in `src/main.tsx` and restore the `index.html` meta tags.

## Check the Supabase connector first

Most of the owner's agents are connected to a **different, main account**. Before any Supabase action, list organizations and projects. Expect `Brana and Muday` and `Muday_Tutoring` (ref `ninsmasttnfdeioshfoc`). If not, stop and ask. Never touch `Brana_Post`.

## Status

| Item | Status |
|---|---|
| Vercel, domain, DNS | Live behind the curtain |
| Database | Schema, RLS, `tutor-documents` bucket, levels and categories |
| Vercel env vars | `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_APP_MODE=demo` |
| File upload and serving | Test page only (see Current focus) |
| Email sign-in | Code deployed, untested, postponed |
| iOS-style UI skin (`af5c50a`) | Not yet confirmed on a device |
| Native Android app | Plan only: `docs/09-android-native-app-plan.md` |
| Rest of the app | Sample data |

## Postponed: setup call with the cofounder

Discussed 2026-12-05, not done as far as known:

- Optionally give a secondary Google account the Administrator role (Developers cannot change Auth or SMTP settings; check free-project limits).
- Auth > URL Configuration: Site URL `https://www.muday-tutoring.live`, redirect `https://www.muday-tutoring.live/**`.
- Custom SMTP (Resend: `smtp.resend.com`, port 465, user `resend`, sender `no-reply@muday-tutoring.live`; add the domain DNS in Cloudflare first). The built-in sender only reaches organization members.
- Edge Function secret `GROQ_API_KEY` for the AI feature (no AI code yet).
- Optional Google sign-in; redirect URI `https://ninsmasttnfdeioshfoc.supabase.co/auth/v1/callback` (no button in the app yet).
- Accounts with age or billing terms need an eligible holder. Secrets are never sent in chat or committed.

## Later

Real tutor document upload (needs login and a `tutor_profiles` row), study-material storage for `resources`, password reset, profile screen, safe public tutor listing, bookings through server functions, replace the fake OTP control and demo views in `src/App.tsx`, confirm sample names and phone numbers are fictional.

## Android app

The owner will have Google AI Studio build it in a **new repo** from `docs/09-android-native-app-plan.md`. It cannot change Supabase; it hands back draft SQL in `BACKEND_REQUESTS.md` and `/backend-requests/` for review and migration here.

## Team (as told by the owner)

- Cofounder: a friend, not a coder, a verified GitHub developer. Claimed the domain; registration (Name.com) stays with her.
- She created the separate Supabase account and org because the owner hit the two-project limit, and added the owner as Developer. The connector reportedly works through an owner role granted to secondary Google accounts (not verified).
- Settings beyond Developer are done on a screen-shared video call. Prepare exact steps.

## Project facts

- Paid tutoring marketplace for Ethiopia; repo `hiyabteklu/Muday-tutoring`, branch `main`
- React, Vite, TypeScript, Tailwind CSS 4, Bun, PWA
- Vercel team `hiyab` (Hobby), project `prj_hOSEHzN2wWvwxiq96wFtx0ft5QPP`, team ID `team_dpJG1LZySzdDSGslLWYJIw3S`
- Cloudflare DNS: `@` and `www` CNAME `be0c5cfacbfd482c.vercel-dns-017.com`, DNS only
- Old branch `implementation/vercel-website-readiness`: do not deploy

## History

- 2026-12-05: Vercel setup (PR #1), migrations (`c451f67`), DNS, email sign-in (`e6efbf1`), UI skin (`af5c50a`), Android plan, curtain (`4d30957`), file test page (`3d15c32`)

## Rules for agents

1. Add database changes as new migrations, commit them, rerun the security advisor. Ask before anything destructive or that costs money.
2. Make DNS changes only from values Vercel or the provider shows.
3. Work on `main` unless agreed otherwise. No force-push.
4. The owner works from an Android phone and is not a developer. One step at a time.
5. Do not call the marketplace functional: bookings, messaging, verification and payments are not built.
6. Vercel Hobby is non-commercial. Move to an eligible plan before taking paid bookings; billing and payment onboarding need an eligible adult account holder.
7. Never put service-role keys or other secrets in browser code or this repo.
