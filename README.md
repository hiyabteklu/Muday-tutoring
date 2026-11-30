# Muday Tutoring (ሙዳይ ትምህርት)

A nationwide Ethiopian tutoring marketplace. Parents and students find, book, and review tutors for **in-home (home-to-home)** or **online 1:1** lessons, from KG to Grade 12, freshman university courses, languages, culture, and diaspora learning.

> Status: planning complete, ready for build. Start coding with `docs/08-ai-studio-build-prompts.md`.

## Who it serves
- **Students / Parents**: request or book a tutor, pay, track progress, rate.
- **Tutors**: qualified teachers, university students, and top-performing students (toppers) who apply, get verified, and teach online or at homes near them.
- **Admins**: verify tutors, resolve disputes, manage payouts and content.

## Core ideas
1. Two lesson modes: **Home visit** (location-matched) and **Online 1:1** (works anywhere in Ethiopia and abroad).
2. Tutors choose: online only, home visits only, or both, within their own travel radius.
3. A **matching algorithm** ranks tutors by distance, subject/grade fit, availability, rating, language, price and trust.
4. **Ratings and feedback** after every session; verified-tutor badges.
5. Built for Ethiopia: Amharic / English / Tigrinya / Afaan Oromo UI, Telebirr and Chapa payments, SMS OTP, low-bandwidth, installable PWA, Ethiopian calendar.

## Docs index
| File | Contents |
|---|---|
| `docs/01-product-spec.md` | Vision, users, subjects catalog, features |
| `docs/02-user-flows.md` | Step-by-step flows for every role |
| `docs/03-architecture.md` | Tech stack, modules, security, hosting |
| `docs/04-database-schema.sql` | Full Postgres + PostGIS schema |
| `docs/05-matching-algorithm.md` | Location + fit matching and ranking |
| `docs/06-trust-safety-payments.md` | Verification, safety, payments, payouts |
| `docs/07-roadmap.md` | Phases, MVP scope, launch plan, metrics |
| `docs/08-ai-studio-build-prompts.md` | Ready-to-paste prompts for Google AI Studio |
