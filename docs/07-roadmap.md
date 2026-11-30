# 07. Roadmap, MVP and Launch

## MVP scope (Phase 1, ~8-10 weeks)
Must have:
- Phone OTP auth, roles, profiles, Amharic + English UI
- Catalog: grades 1-12, freshman, languages, culture/diaspora categories
- Tutor application + admin verification
- Find a Tutor (search + filters) and open request
- Matching v1 (hard filters + weighted score, PostGIS radius)
- Booking (online and home), accept/decline, chat
- Payment via Chapa (Telebirr/CBE inside) with escrow logic
- Session completion, ratings and reviews
- Notifications: SMS + push + Telegram
- Admin panel: verification, users, reports, bookings

## Phase 2 (weeks 11-18)
- Built-in video room + whiteboard
- Packages and trial lessons, reschedule flows
- Home check-in PIN + GPS verification
- Tigrinya + Afaan Oromo UI, Ethiopian calendar
- Progress notes and parent dashboard
- Resource library
- Referral and promo codes
- Weekly payouts automated

## Phase 3 (months 5-8)
- Group classes and webinars
- Homework Q&A board
- Sponsorship/donor wallet
- Diaspora features (timezones, card payments)
- Tutor tiers and gamification
- Native mobile apps (Flutter/React Native) and offline mode
- Ambassadors program and supply/demand heatmap

## Phase 4 (later)
- AI assistant: homework hints, lesson summaries, exam practice generator in Amharic (with guardrails)
- AI-assisted matching tuning, fraud detection
- School/NGO partnerships, B2B dashboards
- Subscription for families (unlimited Q&A + discounted sessions)
- Expansion to other East African markets

## Launch plan
1. Pilot in Addis Ababa (Bole, Yeka, Kirkos, Arada) with 100 vetted tutors and 300 families
2. University partnerships (Addis Ababa Univ, Haramaya, Bahir Dar, Hawassa, Mekelle, Jimma, Gondar) to recruit toppers and freshman tutors
3. Add Hawassa, Bahir Dar, Adama, Dire Dawa, Mekelle, Jimma
4. Marketing: Telegram channels, TikTok/Facebook, school and church/mosque communities, Ethiopian diaspora groups, referral program, exam-season campaigns (Grade 12 entrance exam prep)
5. Seasonality: peaks before national exams and school terms; run crash-course bundles

## KPIs
- Tutor supply per woreda, request fill rate (target 70%+ within 24h)
- Time to first acceptance, trial-to-paid conversion
- Repeat booking rate (target 60%), average rating (4.5+)
- GMV, take rate, churn, NPS
- Report rate per 1,000 sessions

## Risks and mitigations
| Risk | Mitigation |
|---|---|
| Safety incident | Strict verification, PIN/GPS, parent present, quick suspension |
| Off-platform deals | Escrow, masking, packages, value-add (progress, reviews) |
| Low connectivity | PWA, low data, SMS fallback, audio-only mode |
| Payment integration delays | Start with Chapa; add Telebirr direct later |
| Supply gaps in rural areas | Online, group home classes, ambassadors |
| Cold start | Seed supply with university toppers, free trial promos |
