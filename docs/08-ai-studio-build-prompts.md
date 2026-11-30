# 08. Build Prompts for Google AI Studio

Use these in order. After each step, test, then commit to GitHub. Paste the relevant docs (`docs/01` to `docs/07`) as context.

## Master context (paste first)
```
You are a senior full-stack engineer. Build "Muday Tutoring", a nationwide Ethiopian tutoring marketplace (PWA).
Stack: Next.js App Router + TypeScript + Tailwind + shadcn/ui, Supabase (Postgres + PostGIS, Auth, Storage, Realtime, Edge Functions), next-intl (am, en, ti, om), MapLibre for maps.
Mobile-first, low-bandwidth friendly, accessible. Follow docs in the repo: product spec, user flows, schema (docs/04-database-schema.sql), matching algorithm (docs/05).
Write clean, typed, tested code. Use RLS on all tables. Ask before making assumptions that change the schema.
```

## Step 1: Project setup
```
Create the monorepo structure, Next.js app with Tailwind + shadcn/ui, next-intl with am and en first, PWA manifest + service worker, Supabase client, env example file, ESLint/Prettier, and a basic responsive layout with bottom navigation (Home, Find Tutor, Bookings, Messages, Profile).
```

## Step 2: Database
```
Turn docs/04-database-schema.sql into Supabase migrations. Add seed data: levels (KG, Grade 1-12, Freshman, TVET, Adult), subject categories and subjects from docs/01, Ethiopian regions with a few zones/woredas for Addis Ababa. Add RLS policies: users see own data; tutors see matched requests without exact addresses; admins see all; ID documents admin-only.
```

## Step 3: Auth and profiles
```
Implement phone OTP login (Supabase phone auth or custom Edge Function for an Ethiopian SMS gateway), role selection (Parent/Student or Tutor), profile editing, children management, location picker (region > zone > woreda + map pin with GPS option).
```

## Step 4: Tutor onboarding and admin verification
```
Build the multi-step tutor application (type, subjects/levels, rates, mode online/home/both, travel radius, availability grid, document uploads to private bucket). Build the admin verification queue with approve/reject/needs-info and audit logging.
```

## Step 5: Find a tutor, requests, matching
```
Implement the Find a Tutor wizard, tutor search with filters, tutor profile page, and open requests. Implement match_tutors as a Supabase Edge Function per docs/05 (hard filters via PostGIS, weighted scoring, store score_breakdown, notification waves). Add unit tests with fixture tutors.
```

## Step 6: Bookings, chat, notifications
```
Implement booking lifecycle (request, accept/decline, reschedule, cancel rules), chat with Realtime and phone masking, notification fan-out (web push, SMS stub, Telegram bot stub), reminders via cron.
```

## Step 7: Payments
```
Integrate Chapa (initialize, webhook, verify). Implement escrow states (held, released, refunded), tutor wallet, weekly payout job (stub provider), receipts. Make webhooks idempotent.
```

## Step 8: Sessions, reviews, progress
```
Implement online room (LiveKit or Jitsi embed + whiteboard), home check-in with PIN and GPS distance check, check-out, progress notes, ratings and reviews (only after completed paid sessions), tutor replies, rating aggregation (Bayesian average).
```

## Step 9: Admin dashboard
```
Build admin area: users, tutors, bookings, payments, reports/disputes, settings (commission, cancellation windows), analytics (requests by region/subject, fill rate, supply gaps).
```

## Step 10: Polish and extras
```
Add Tigrinya and Afaan Oromo, Ethiopian calendar toggle, resource library, referral codes, group classes, empty/error/loading states, performance pass (images, caching), accessibility pass, Sentry + PostHog.
```

## Definition of done (MVP)
- A parent can sign up, add a child, request a home tutor, get ranked matches, book, pay, and review
- A tutor can apply, get approved, accept a request, complete a session, and get paid into wallet
- Admin can verify tutors and handle reports
- Works on a mid-range Android phone on 3G
- All core flows tested end-to-end
