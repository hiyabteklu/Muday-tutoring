# 03. Architecture and Tech Stack

## Principles
- Mobile-first PWA first (fastest to ship, works on any Android). Native app (Flutter or React Native) later reusing the same backend.
- Boring, managed tech so a small team can run it.
- Everything location-aware uses PostGIS.

## Recommended stack
| Layer | Choice | Why |
|---|---|---|
| Frontend | Next.js (App Router) + TypeScript + Tailwind + shadcn/ui, PWA (next-pwa) | Fast, SEO for tutor pages, installable |
| i18n | next-intl (am, en, ti, om) | Multi-language |
| Backend / DB | Supabase (Postgres + PostGIS, Auth, Storage, Realtime, Edge Functions) | Auth, DB, files, realtime in one |
| Auth | Phone OTP (Ethiopian SMS gateway e.g. Afro Message / Geez SMS via Edge Function), Telegram Login, Google | Phone is primary in Ethiopia |
| Maps | MapLibre GL + OpenStreetMap tiles (free) , Nominatim/Photon geocoding; Google Maps optional | Avoid heavy costs |
| Payments | Chapa and Arifpay (cards, Telebirr, CBE Birr, bank), direct Telebirr API where possible | Local rails |
| Video | LiveKit or Jitsi (self-host or cloud) + tldraw whiteboard | Online 1:1 rooms |
| Notifications | Web Push (OneSignal/FCM), SMS, Telegram Bot API | Reach users on any channel |
| Search | Postgres full-text + pg_trgm + PostGIS; Typesense later | Enough for MVP |
| Jobs | Supabase cron + Edge Functions (payout runs, reminders) | Simple |
| Monitoring | Sentry, PostHog | Errors and product analytics |
| Hosting | Vercel (web) + Supabase (region closest: eu / af if available) | Low ops |
| CI/CD | GitHub Actions: lint, typecheck, tests, preview deploys | |

## Modules (monorepo folders)
```
/apps/web            Next.js app (student, tutor, admin areas)
/apps/bot            Telegram bot (notifications, quick actions)
/packages/ui         Shared components
/packages/config     Types, constants, i18n files
/supabase/migrations SQL migrations (from docs/04-database-schema.sql)
/supabase/functions  Edge functions: otp, matching, payments-webhook, payouts, reminders
/docs                These docs
```

## Key backend services (Edge Functions / RPC)
- `match_tutors(request_id)`: returns ranked tutors (see matching doc)
- `create_booking`, `accept_booking`, `cancel_booking`, `complete_session`
- `payments-webhook`: Chapa/Arifpay/Telebirr callbacks, idempotent
- `release_escrow`, `run_weekly_payouts`
- `send_notification` (fan-out to push, SMS, Telegram)
- `verify_checkin` (GPS distance to booked address + PIN)

## Security
- Row Level Security on every table; role claims in JWT (student, tutor, admin)
- Exact addresses and phone numbers only visible to counterpart after booking acceptance
- Private storage buckets for ID documents (admin only), signed URLs
- Rate limiting on OTP and search endpoints
- Audit log for admin actions
- Input validation (zod), file type and size limits, virus scan on uploads
- Encrypt sensitive columns (pgsodium) for ID numbers
- Data retention and delete-my-account flow

## Performance for low bandwidth
- Image resizing (WebP, max 800px), lazy load
- Paginated lists, cached with SWR/React Query
- Service worker caches shell and schedule
- Text-first UI, avoid heavy animations

## Scalability notes
- Start with one Postgres; add read replica and caching if needed
- Geospatial index (GiST) on tutor locations
- Precompute tutor ranking features nightly (rating Bayesian average, response rate)
