# Website deployment — Vercel + Cloudflare

This repository currently builds a Vite + React website. Vercel serves the generated `dist/` folder; Cloudflare remains the authoritative DNS provider. No Supabase account or connector is needed for this deployment setup.

## 1. Import the GitHub repository into Vercel

1. Sign in to Vercel and choose **Add New → Project**.
2. Import `hiyabteklu/Muday-tutoring`.
3. Select branch `implementation/vercel-website-readiness` for the first preview. After review, merge it into `main` and set `main` as Production Branch.
4. The repository's `vercel.json` configures:
   - Framework: Vite
   - Install: `bun install --frozen-lockfile`
   - Build: `bun run build`
   - Output: `dist`
5. Deploy. A successful deployment gives you a temporary `*.vercel.app` URL.

## 2. Add the domain in Vercel

In the Vercel project, open **Settings → Domains** and add:
- `muday-tutoring.live`
- `www.muday-tutoring.live`

Choose one as the primary domain and redirect the other to it. Vercel will display the DNS records it expects. Use those exact values; do not rely on copied examples because Vercel can change its recommended records.

## 3. Configure Cloudflare DNS

The domain's nameservers were delegated to Cloudflare previously. Keep those nameservers unchanged.

1. Open Cloudflare → select `muday-tutoring.live` → **DNS → Records**.
2. Compare the existing records with the exact records shown in Vercel → Project → Settings → Domains.
3. Replace only conflicting website records for the root (`@`) and `www` hostnames with Vercel's displayed values.
4. Remove the old parking destination only if it is the conflicting root or www record and Vercel confirms the replacement.
5. Set the Vercel website records to **DNS only** (grey cloud) during initial verification. Do not proxy them until the Vercel domain is verified and the deployment is stable.
6. Do not delete MX, TXT, email-verification, or unrelated records. If Cloudflare shows DNSSEC disabled, leave it alone for this setup; do not add DS records manually.
7. Return to Vercel and wait for both domains to show as verified. Enable HTTPS using Vercel's domain settings.

Important: Cloudflare DNS control does not transfer ownership of the domain registration. The registrant remains responsible for renewal and registrar-level changes.

## 4. Environment variables

The current site is a demo frontend. It does not yet have working Supabase authentication, persisted bookings, chat, or real payment processing.

Do not add Supabase values just to make the demo deploy. When the backend is implemented and tested, add the following in Vercel → Project → Settings → Environment Variables:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_APP_MODE=demo` until the live backend has passed security and end-to-end tests

Vite variables prefixed with `VITE_` are embedded into browser assets. Only the Supabase publishable/anon key may be used there, and only with correct Row Level Security policies. Never add a service-role key, payment secret, webhook secret, SMS token, or bot token to a `VITE_` variable or any browser bundle.

## 5. Supabase preparation

Supabase is intentionally not connected and no project/database has been inspected or changed. The existing SQL in `docs/04-database-schema.sql` is a design draft, not a production-ready migration. It explicitly lacks the complete RLS policy set.

Before connecting a real project:
1. Review and split the schema into ordered migrations.
2. Add and test RLS policies for every exposed table, including parent/child access, tutor documents, conversations, payments, payouts and admin-only data.
3. Add server-side functions for privileged operations and verified payment webhooks.
4. Test authorization with separate student, parent, tutor and admin accounts.
5. Only then create the Supabase project and add its URL and publishable key to Vercel.

## 6. Commercial hosting note

Vercel's Hobby plan is intended for personal, non-commercial use. Because Muday is a paid tutoring business, confirm the current Vercel plan terms and use a commercial-eligible plan before taking paid bookings or operating commercially. A preview deployment is not proof that the production marketplace is ready.
