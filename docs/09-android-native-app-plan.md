# 09. Native Android App Plan (Kotlin + Jetpack Compose)

Status: plan only. No Android code exists yet.
Written: 2026-12-05. Verify every version number, store policy and third-party limit named here before relying on it. They may have changed.

---

## 0. How to use this document

This file is written for an AI coding agent (Google AI Studio) that has imported this repo, `hiyabteklu/Muday-tutoring`, and will build a **separate native Android app** in a **new repo**.

Read in this order:

1. `HANDOFF.md` (status, team, rules)
2. This file
3. `supabase/README.md` and `supabase/migrations/*.sql` (the live database; these are the truth)
4. `docs/01-product-spec.md`, `02-user-flows.md`, `05-matching-algorithm.md`, `06-trust-safety-payments.md`, `07-roadmap.md`
5. `src/types/muday.ts`, `src/utils/ethiopianCalendar.ts` (translations), `src/utils/matchingAlgorithm.ts`, `src/data/seedData.ts` (prototype only)
6. `src/App.tsx` (prototype UI behavior; about 131 KB; read for flows, not as production logic)

`docs/04-database-schema.sql` is the original draft. `supabase/migrations/` replaced it. When they disagree, migrations win.

## 1. Goal and non-goals

**Goal.** A native Android app for the Muday tutoring marketplace in Ethiopia that uses the **same Supabase project and the same user accounts** as the website. A parent who signs up on the web can sign in on the phone with the same email and password, and the reverse.

**Primary users on Android:** parents/students and tutors. The owner expects most users on low-end Android phones with slow or expensive data.

**Non-goals for v1:**

- No admin console on Android. Admin stays on the web.
- No iOS app.
- No changes to the live database from the Android repo (see section 4).
- No claim that bookings, payments, messaging or verification work until they are built server side and tested.

## 2. Ground truth today

| Item | Fact |
|---|---|
| Product | Paid tutoring marketplace for Ethiopia: home visits and online 1:1 |
| Web app | React + Vite + TypeScript + Tailwind 4 + Bun, PWA, live at `https://www.muday-tutoring.live` |
| Web data | Almost all screens use **sample data** from `src/data/seedData.ts`. Only email sign-in is real. |
| Supabase project | `Muday_Tutoring`, ref `ninsmasttnfdeioshfoc`, region `eu-west-1`, URL `https://ninsmasttnfdeioshfoc.supabase.co` |
| Supabase org | `Brana and Muday`. A second project, `Brana_Post`, is unrelated: never touch it. |
| Auth live | Email + password through Supabase Auth (GoTrue). Phone OTP is **not** set up (no SMS provider). |
| Database | Schema, RLS, grants, private `tutor-documents` bucket, and seed rows for `levels` and `subject_categories` only |
| Server logic | **None yet.** No Edge Functions, no RPCs except `nearby_home_tutors` (locked down, not callable by clients) |
| Payments | Not built. Chapa, Telebirr and others are planned. |
| Owner | A student who works from an Android phone and is not a developer. |
| Cofounder | Holds the Supabase owner role and the domain registration. Some settings need a screen-shared call with her. |
| Hosting note | Vercel Hobby is non-commercial. Paid bookings need an eligible plan and an eligible adult account holder. |

The web repo agent (Claude) has a Supabase connector on the Muday project. Google AI Studio does not. Treat the database as a **remote system you can read about but cannot change**.

## 3. Prototype versus live backend: do not port blindly

The React prototype was built before the real schema. If you copy its types, you will build against a backend that does not exist. Known differences:

1. **Levels.** The prototype uses grouped levels (for example id 3 = "Grade 5-8"). The database `levels` table has: `kg`, `g1` to `g12`, `freshman`, `tvet`, `adult`, with `name_en` only. `name_am` is currently null. The app must show localized level names from its own string resources keyed by `levels.code`, and fall back to `name_en`.
2. **Subjects, regions, zones, woredas are empty** in the database. The app must handle an empty catalog without crashing and show a clear "catalog not loaded yet" state. The backend request list (section 24) asks for seed data.
3. **Tutor profiles are not publicly readable.** RLS on `tutor_profiles` lets only the tutor and admins select. A "safe public tutor listing" is a missing backend piece. The app cannot list tutors from the table directly.
4. **Bookings hide sensitive columns.** Clients may select only a column subset of `bookings`. `address_text`, `address_point`, `checkin_pin`, `checkin_point` and `room_url` are **not** selectable. The parent PIN, the tutor-visible address and the room link must come from server functions.
5. **Roles are server side.** `profiles.roles` cannot be updated by clients. Signing up as a tutor needs a server function that sets the role.
6. **No client writes for money, bookings, matches, wallets, payouts, conversations, notifications.** All of these are created or changed server side.
7. **Prototype computes check-in distance and PIN match in the client.** Never do that. Verification must run on the server.
8. **Prototype matching runs in the client.** Production matching runs on the server (Edge Function or SQL). Port the client version only for the offline demo repository.
9. **Prototype chat masking is client only.** The `messages` table accepts a client-supplied `body`. Real masking must be enforced server side (backend request).
10. **Ethiopian date conversion in `ethiopianCalendar.ts` is approximate** (30-day months counted from Sep 11, no leap handling). Do not copy it. Section 18 gives a correct algorithm and test vectors.
11. **Exchange rate is a hard-coded 125 ETB per USD** in the prototype. Do not ship a fixed rate. Show ETB only until a server-provided rate exists.
12. **Fake controls.** The header "OTP: +251 ..." control, the payout phone numbers, the pre-filled OTP code `8429` and all names in seed data are prototype props. Do not port them. Seed names and numbers must stay clearly fictional.
13. **Booking status.** The database enum also has `no_show_student` and `no_show_tutor`. The prototype type lacks them.
14. **One review per booking** (`reviews.booking_id` is unique) and only after a `completed` booking by the booking's student.
15. **Questions.** Clients cannot set `tip_amount` on insert. Tips need a payment flow server side.

## 4. Working with one repo at a time

AI Studio sees one repo at once. Plan:

1. The owner imports **this** repo into AI Studio and asks it to create the Android app.
2. The agent creates a **new repo** (owner will provide the name; suggested `Muday-android`) and commits the Android project there.
3. **Step 0 in the new repo:** copy these files into `/reference/` so the new repo is self-contained afterwards:
   - `HANDOFF.md`, `docs/*` (all), `supabase/README.md`, `supabase/migrations/*.sql`
   - `src/types/muday.ts`, `src/utils/ethiopianCalendar.ts`, `src/utils/matchingAlgorithm.ts`, `src/data/seedData.ts`
   - this file as `/reference/09-android-native-app-plan.md`
4. **The Android repo never changes the database.** When the app needs a table, column, policy, RPC, Edge Function or bucket, the agent writes it into:
   - `/backend-requests/NNN-short-name.sql` (draft SQL, one concern per file), and
   - `/BACKEND_REQUESTS.md` (index: what, why, which screen needs it, status)
5. The owner brings those files back to Claude in this web repo. Claude has the Muday Supabase connector, reviews the SQL, applies it as a proper migration in `supabase/migrations/`, runs the security advisor, and updates `HANDOFF.md`. The owner then tells AI Studio the request is done.
6. Keep a file `/ANDROID_HANDOFF.md` in the new repo, structured like `HANDOFF.md` (status table, next actions, history). Update it after each major step.

## 5. Product scope on Android

Roles come from `profiles.roles` (`student`, `parent`, `tutor`, `admin`, `moderator`, `ambassador`). The app shows a role switcher only when the account holds more than one of `parent`/`student` and `tutor`. Admin and moderator accounts see a message pointing to the web console.

Screens (map to the web tabs: Find, Bookings, Messages, Extras, Workspace):

**Parent / student**

- Language picker, onboarding, sign up / sign in, password reset
- Profile and children (add, edit, delete)
- Home location setup (region, zone, woreda, optional map pin)
- Find a Tutor wizard, results list, tutor detail, "Why this tutor" breakdown
- Open request and direct booking
- Checkout (trial 20 min, single, package of 4, 8, 12), payment, escrow status
- Bookings list and detail: status timeline, arrival PIN, progress notes, cancel, dispute, review
- Messages (per booking)
- Learning extras: resource library, homework Q&A board, group classes, sponsorship wallet view
- Notifications inbox, settings, privacy, delete account

**Tutor**

- Application wizard (type, profile, subjects and levels, languages, mode, rates, home setup, availability)
- Document upload (private bucket) and verification status
- Incoming requests inbox (accept, decline, propose another time)
- Bookings: check-in (GPS + PIN), check-out with progress note, online room
- Wallet, earnings, payout history (read only)
- Q&A answering (approved tutors only), group classes

## 6. Tech stack and architecture

| Concern | Choice | Notes |
|---|---|---|
| Language | Kotlin (latest stable) | |
| UI | Jetpack Compose + Material 3 | Custom pill and spring look (section 19) |
| Min SDK | 24 (Android 7.0) | Low-end phones. Target SDK: latest stable required by Google Play at release time |
| Architecture | MVVM + unidirectional data flow, repository pattern, single-activity | |
| DI | Hilt (or Koin if build time hurts) | |
| Navigation | Navigation Compose, type-safe routes | |
| Async | Coroutines + Flow | |
| Backend client | supabase-kt (auth, postgrest, storage, realtime, functions) | Verify it is maintained and compatible with the current Supabase API. If not, use Ktor/OkHttp against the REST endpoints, as the web does in `src/lib/auth.ts` |
| Serialization | kotlinx.serialization | |
| Local DB | Room | Offline cache and outbox |
| Preferences | DataStore | Session tokens go to encrypted storage (Keystore backed), not plain DataStore |
| Background | WorkManager | Outbox sync, reminders refresh |
| Images | Coil | Memory and disk cache, WebP |
| Camera / picker | CameraX + Photo Picker | Documents and avatar |
| Location | Play Services FusedLocationProvider, with a fallback to platform LocationManager | |
| Maps | MapLibre Native Android + a tile provider | OSM public tile servers forbid heavy use. Use a hosted or self-hosted tile source for production |
| Push | Firebase Cloud Messaging | Needs a Firebase project owned by the owner or cofounder |
| Video | LiveKit Android SDK (or Jitsi) | Tokens from an Edge Function |
| Payments | Server creates a checkout URL; app opens a Custom Tab | No payment secrets in the app |
| Crash / analytics | Sentry (crashes), PostHog or none at first | Respect consent; no personal data in events |
| Lint / format | ktlint + detekt | |

Suggested modules (single Gradle module is acceptable at first; keep packages clean so it can split):

```
app/                       Application, MainActivity, nav graph, DI wiring
core/designsystem/         Theme, shapes, motion, shared components
core/model/                Domain models, enums matching DB enums
core/network/              Supabase client, error mapping
core/database/             Room entities, DAOs, outbox
core/common/               Ethiopian calendar, time, currency, result types
feature/auth/
feature/profile/
feature/find/              Wizard, results, tutor detail, breakdown
feature/booking/           Checkout, bookings list/detail, check-in, reviews
feature/chat/
feature/extras/            Resources, Q&A, group classes, sponsorship
feature/tutorportal/       Application, documents, requests, wallet
feature/notifications/
data/                      Repository implementations, demo (fake) repositories
```

Every repository has two implementations behind one interface: `Supabase*Repository` and `Demo*Repository`. A build flag `DEMO_MODE` (from `BuildConfig`) picks the demo one. Demo data is ported from `src/data/seedData.ts` with the fictional-data rule from section 3.

## 7. Backend contract: what the app may do today

Base URL `https://ninsmasttnfdeioshfoc.supabase.co`. The app uses only the **publishable** key. The service-role key never appears in the app or the repo.

RLS is on for every public table and clients have only the grants below. Source: `supabase/migrations/20261205073112_rls_policies_and_grants.sql`.

| Table / object | Client can | Notes |
|---|---|---|
| `regions`, `zones`, `woredas`, `levels`, `subject_categories`, `subjects`, `subject_levels` | select (anon and signed in) | Currently only `levels` and `subject_categories` have rows |
| `profiles` | select own row; update `full_name, avatar_url, gender, preferred_language, timezone, country_code, region_id, zone_id, woreda_id, kebele, home_location, home_location_public` | Cannot change `phone`, `email`, `roles`, `is_banned`. Row is created by trigger `handle_new_user` using `raw_user_meta_data.full_name`, so **sign-up must send `data.full_name`** |
| `children` | select, insert, update, delete own | `grade_id` is an int; use `levels.id` |
| `tutor_profiles` | select own; insert own (profile fields only); update own (profile fields only) | `status`, badges, ratings, `tier`, `is_minor` are not client writable. Others cannot read it |
| `tutor_subjects`, `tutor_availability` | full CRUD on own rows | |
| `tutor_documents` | select own; insert `tutor_id, doc_type, storage_path` where path starts with `<uid>/` | Review fields are admin side |
| Storage bucket `tutor-documents` | upload and read own folder `<uid>/...` | Private. Max 5 MB. `image/jpeg, image/png, image/webp, application/pdf` |
| `tutor_requests` | select own; insert (listed columns, `requester_id` = self, `child_id` must be own child); update `note, budget_min, budget_max, schedule, expires_at, status` only while `open`, status may only become `open` or `cancelled` | New rows default to `open` |
| `request_matches` | select where involved | Written by server |
| `bookings` | select a column subset (no address, PIN, check-in point, room URL) where student or tutor | Writes are server side |
| `packages`, `payments` (column subset), `tutor_wallets`, `payouts`, `sponsorships`, `referrals` | select own | Writes are server side |
| `reviews` | public select where `is_public and not is_flagged`; insert after the booking is `completed` | One per booking |
| `family_ratings` | tutor can insert after completed booking | Private |
| `conversations` | select as participant | Created server side |
| `messages` | select as participant; insert as self in own conversation; recipient may set `read_at` | Needs server side masking (request) |
| `notifications` | select own; update `read_at` | Created server side |
| `reports` | select own; insert own (`reporter_id = self`) | |
| `resources` | public select | `downloads` counter is server side |
| `questions` | select (signed in); insert `asker_id, subject_id, level_id, body, image_url` as self | No tip column |
| `answers` | select (signed in); insert only as an **approved** tutor | |
| `group_classes` | select a column subset (no `room_url`) | No enrollment table exists yet |
| `audit_log`, `app_settings` | admin read only | Not for the app |

Enums (mirror exactly in Kotlin, with an `UNKNOWN` fallback so new server values do not crash old app versions):

- `user_role`: student, parent, tutor, admin, moderator, ambassador
- `tutor_type`: certified_teacher, university_student, topper_student, language_culture_expert, other_professional
- `teaching_mode`: online, home_visit
- `verification_status`: draft, pending, needs_info, approved, rejected, suspended
- `request_status`: open, matched, booked, expired, cancelled
- `booking_status`: requested, accepted, declined, paid, in_progress, completed, cancelled_by_student, cancelled_by_tutor, no_show_student, no_show_tutor, disputed, refunded
- `payment_status`: pending, held, released, refunded, failed
- `gender_t`: male, female, other, prefer_not

Geography columns (`geography(point,4326)`) are returned by PostgREST as GeoJSON or EWKB depending on settings. For writes, send WKT text such as `SRID=4326;POINT(lng lat)` (longitude first). The agent must test this against the real API once the owner provides the key, and record the working format in `ANDROID_HANDOFF.md`.

## 8. Authentication plan

**v1 (works today):** email + password.

- Sign up: `POST /auth/v1/signup` with `email`, `password`, `data: { full_name }`. If no session is returned, show "Check your email for a confirmation link, then sign in." Same wording as the web.
- Sign in: `grant_type=password`. Refresh: `grant_type=refresh_token`. Sign out: `logout?scope=local`.
- Password rule matches the web form: 8 or more characters.
- Store access and refresh tokens in Keystore-backed encrypted storage. Exclude them from Android Auto Backup (`android:allowBackup="false"` or explicit exclusion rules).
- Refresh the token one minute before expiry, as `loadSession()` does on the web. Clear the session only on a 4xx refresh failure, not on network errors.

**Email confirmation and password reset links.** Today the web sends `redirect_to` = site origin, and the web reads tokens from the URL hash. For Android:

- v1: a custom scheme deep link, for example `live.muday.tutoring://auth-callback`. It must be added to Supabase Authentication > URL Configuration > Redirect URLs. That needs the owner or cofounder (a screen-shared call). Add it to `BACKEND_REQUESTS.md` as a manual step.
- v2: verified App Links on `https://www.muday-tutoring.live/auth/callback`, which needs `/.well-known/assetlinks.json` served by the web repo (`public/.well-known/`) with the app's signing certificate SHA-256.
- Until the redirect is allowed, the app must say plainly: "Open the confirmation link, then come back and sign in".
- The Supabase built-in email sender is for testing. As of the agent's knowledge, it only delivers to organization members and has a low rate limit. Real users need custom SMTP. Verify current limits.

**Phone OTP (primary method in the product spec).** Not available until an SMS provider (Afro Message or Geez SMS, via a Supabase Send SMS hook) is configured. Build the UI behind a feature flag, default off.

**Later:** Telegram login, Google sign-in (optional).

**Account deletion.** Required in-app and as a web link by Google Play for apps that create accounts, and by the data protection principles in the spec. Needs a server function (section 24). Until it exists, the Delete account screen shows how to request deletion.

## 9. Data layer, offline and sync

- **Source of truth:** Supabase. Room is a cache plus an outbox.
- **Cached for offline:** catalog (levels, categories, subjects, regions, zones, woredas), own profile, children, own bookings, recent messages, notifications, downloaded resources.
- **Outbox (WorkManager):** chat messages, review submissions, check-out notes, progress notes, Q&A questions. Each item has a client-generated UUID so retries are idempotent. Show a pending clock icon, then a sent mark.
- **Never queued offline:** payments, check-in (needs live GPS + server), accepting or declining a request after it may have expired. Show a clear offline state instead.
- **Pagination:** Paging 3 for lists, page size 20.
- **Errors:** map HTTP and PostgREST errors to a small sealed class (`Offline`, `Unauthorized`, `Forbidden`, `NotFound`, `Conflict`, `Validation`, `Server`, `Unknown`). Messages shown to users come from string resources in the four languages, not raw server text.
- **Time:** store and send UTC (`timestamptz`). Display in the user's `profiles.timezone` (default `Africa/Addis_Ababa`).

## 10. Feature specs by screen

### 10.1 Find a Tutor wizard (Parent / student)

Steps match the web flow (`docs/01-product-spec.md` section B):

1. Pick child (or add one)
2. Pick level (from `levels`) and subject(s) (from `subjects`, filterable by category)
3. Mode: Home visit, Online 1:1, Either
4. Home visit: woreda picker (region > zone > woreda lists first; map pin optional). Hide for Online.
5. Budget: max hourly budget slider (web range 150 to 500 ETB in steps of 10; web default 400 max, 150 min)
6. Preferences: gender (any, female only, male only), educator type, languages, verified only (default on)
7. Submit as **open request** (insert into `tutor_requests`, then server matching) or browse results and **book directly**

A single scrolling screen with collapsible sections is acceptable on small phones. Keep the web's numbering in the labels.

### 10.2 Results and tutor card

Card shows: photo, name, tutor type label, distance **band** (never exact), verified badges, rating and review count, hourly rate for the chosen mode, transport fee for home mode, languages, short headline. Actions: "Why this tutor?", "Book 20m trial" (only if `accepts_trial`), "Book with escrow".

"Why this tutor?" opens a bottom sheet from `request_matches.score_breakdown` (JSON). Show the nine factors and their weights from section 11. If breakdown is missing, hide the sheet entry.

Empty state when no home tutors are in range: offer **Widen radius by 50%** (wave 3 behavior, with transport add-on) and **Show Online 1:1 tutors**. This is specified in `docs/05-matching-algorithm.md`.

### 10.3 Booking checkout

- Choose subject, level, mode, trial or package (1, 4, 8, 12 sessions), start time
- Home: address text and a note. The parent sees the 4-digit arrival PIN after payment (from a server function, never from a table select)
- Payment provider list: Telebirr, Chapa, CBE Birr, Arifpay (show only providers the server reports as enabled). Diaspora card payment later.
- Show total in ETB. Show a USD equivalent only if the server supplies a rate.
- Result states: payment pending, held in escrow, failed. Poll the booking or use Realtime. Never mark paid from the client.

### 10.4 Bookings list and detail

- Tabs: Upcoming, Past
- Detail: status timeline built from `booking_status`, tutor info, time (Ethiopian calendar and time toggles), escrow state from `payments.status`, progress note, actions by state:
  - Parent: Open chat, Cancel (rules in section 12), Dispute, Leave review (after `completed`)
  - Tutor: Accept or decline (`requested`), Check in, Check out
  - Online: Join room

### 10.5 Home visit check-in and check-out

Follows `docs/02-user-flows.md` flow 1 steps 10 to 12.

- Parent screen shows the PIN large, with `FLAG_SECURE` on, and a session timer once started.
- Tutor taps **Check in**: request location permission (foreground only), get a fresh high-accuracy fix, send `{booking_id, pin, lat, lng, accuracy_m}` to the server function `verify_checkin`. Server compares distance to the booked address (rule: within 100 m) and checks the PIN. The app shows the server's answer only.
- If the PIN or GPS fails, show a retry and a "Contact support" action. Do not reveal how close the tutor was.
- Check-out: tutor writes a progress note (queued offline is allowed for the note, not for the checkout call itself).
- **Emergency button** on the in-session screen: opens the dialer with the admin support number and offers the saved contact. Use `ACTION_DIAL`, never auto-call. The support number is an owner decision (section 26).
- Student no-show rule: tutor waits 15 minutes with GPS arrival logged (server side).

### 10.6 Messages

- One conversation per booking. List shows tutor or parent name, child name, last message, unread count.
- Realtime subscription on `messages` for open conversations (Supabase Realtime, requires the table in the realtime publication; request it).
- Compose box warns when text matches phone or handle patterns (client hint only):
  `(\+251\s?\d{2,9}|0[79]\d{8}|@[a-zA-Z0-9_]{4,})`
  Banner text: contact details are protected by Muday escrow. The real masking happens on the server.
- Until the booking is accepted, the other party's phone is masked everywhere.
- Attachments: images only in v1, compressed, private bucket (request).

### 10.7 Learning extras

- **Resources:** list from `resources` (public). Filters: level, subject, kind (National Exam, Worksheet, Summary Notes, Fidel Practice). Download for offline into app storage, with size shown first. No auto-download on mobile data.
- **Homework Q&A:** read questions and answers. Ask with subject, level, text, optional photo. Tips are disabled until a payment flow exists. Tutors who are approved can answer.
- **Group classes:** read list (2 to 8 students per class). Reserving a seat needs an enrollment table and payment (request). Show "coming soon" until then.
- **Sponsorship:** read own sponsorship balance. Donating needs the payment flow.

### 10.8 Tutor portal

- **Application wizard** (resumable, saved as `draft`): tutor type, headline, bio, education, institution, years of experience, languages, modes (online, home_visit), rates (online, home), transport fee, max travel km, served woredas, accepts trial, subjects and levels (`tutor_subjects`), availability grid (`tutor_availability`, weekday 0 = Sunday to 6 = Saturday, times `HH:mm`), optional 60-second intro video (later).
- **Under-18 topper rule:** if the applicant states they are under 18, the wizard forces Online-only and asks for guardian consent upload. The server enforces it too (`is_minor`, `guardian_consent_url`).
- **Documents:** Fayda/National ID or Kebele ID, selfie, certificates, transcripts, exam results. Capture with CameraX or pick a file, compress to JPEG or WebP (long edge about 1600 px, quality about 80) so each file is under 5 MB, upload to `tutor-documents/<uid>/<random>.<ext>`, then insert a `tutor_documents` row. Show per-document review status.
- **Submit for review:** needs a server function (request) that checks the minimum documents and sets status to `pending`. Show the status banner: draft, pending (target under 48 hours), needs_info, approved, rejected with reason, suspended.
- **Requests inbox:** push or in-app, shows distance band and price, no exact address until accepted. Accept, decline, propose another time.
- **Wallet:** balance, payout method, payout history from `tutor_wallets` and `payouts` (read only). Weekly Friday payouts, minimum threshold 200 ETB. Withdrawal is server side.

### 10.9 Reviews

- 1 to 5 stars, tags (punctual, patient, clear explanations, well prepared), comment. Public or private to admin as the spec describes.
- Only after `completed`. Show the tutor's reply if present.
- Tutor can rate the family privately (`family_ratings`).

### 10.10 Notifications and settings

- Inbox from `notifications`, mark read, deep link by `type` and `data`
- Settings: language (en, am, ti, om), Ethiopian calendar toggle, Ethiopian time toggle, theme (system, light, dark), data saver, notification channels
- Privacy: consent screen on first run, export or delete my data request, links to Terms, Privacy Policy, Child Safety Policy (Amharic and English)

## 11. Matching: what the app shows and what runs where

Server runs matching and stores results in `request_matches` (`score`, `distance_km`, `score_breakdown`). The app only displays them. Reference formula (from `docs/05-matching-algorithm.md`):

```
score = 100 * (
  0.30 distance + 0.20 subject_fit + 0.15 rating (Bayesian) + 0.10 availability
+ 0.08 price + 0.07 language + 0.05 responsiveness + 0.03 trust + 0.02 freshness )
```

Online mode sets distance weight to 0 and redistributes (language weight rises to 0.15 for online). Penalties: tutor cancellation in the last 30 days (-5 each), open dispute (-10).

Distance bands shown to users: under 1 km, 1 to 3 km, 3 to 5 km, and so on. Never show or store another user's exact home pin on the device.

Waves (server side): wave 1 top 5 at t=0, wave 2 next 10 at +10 min, wave 3 at +30 min with radius +50%. Request expires after 24 hours. The app shows a request status screen: searching, tutors notified, accepted, expired, with a one-tap switch to Online when supply is thin.

The demo repository may port `runMatchingAlgorithm` from `src/utils/matchingAlgorithm.ts` so the UI works without a backend. Mark demo results with a visible "Sample data" label.

## 12. Booking rules to display (server enforces)

From `docs/02-user-flows.md` and `docs/06-trust-safety-payments.md`:

- Cancel more than 24 h before: free, full refund
- Cancel under 24 h: 50% fee to tutor
- Tutor no-show: full refund plus a penalty point for the tutor
- Student no-show at home: tutor gets the full fee after waiting 15 minutes with GPS arrival logged
- Dispute button freezes payout and sends chat, GPS and session logs to admin review
- Release flow: pay on booking, funds `held`, session completed, parent confirms or auto-confirms after 24 h, funds `released` to the tutor wallet minus commission (default 15%, topper students 10%, configurable)

The app must not compute refunds or commissions for real money. It may show estimates labeled as estimates.

## 13. Payments

- The app never talks to a payment provider with secrets.
- Flow: app calls Edge Function `create_payment` with `booking_id` and `provider`. The function returns a hosted checkout URL. The app opens it in a Custom Tab. The provider calls a server webhook (idempotent, raw payload stored). The webhook sets `payments.status = held`. The app learns through Realtime or polling and then shows the booking as paid.
- Providers named in the spec: Telebirr, CBE Birr, Chapa, Arifpay, bank transfer. Start with Chapa (Telebirr and CBE Birr run inside it), add direct Telebirr later. Cash is off by default.
- Diaspora: card payments in USD or EUR, shown with the ETB equivalent. Later.
- Receipts: show a receipt screen from the payment row. PDF or SMS receipts are server side.
- Business onboarding with providers, a trade license, TIN and an eligible adult account holder are required before live payments. This is outside the app. Do not enable the Pay button in a release build until the owner confirms.

## 14. Notifications

- FCM for push. A `device_tokens` table (request) stores `user_id`, `token`, `platform`, `locale`, `updated_at`, with RLS so a user manages only their own rows.
- Notification channels: Requests, Bookings, Messages, Reminders, System.
- Types to handle (deep link targets): `new_request`, `request_accepted`, `booking_paid`, `booking_reminder`, `checkin_started`, `session_completed`, `review_received`, `payout_sent`, `message`, `verification_update`.
- Request the Android 13+ notification permission after the user has done something that makes it useful (not on first launch).
- SMS and Telegram bot notifications are server side. The app does not send them.

## 15. Online room

- LiveKit (or Jitsi). The app asks Edge Function `create_room_token` for a short-lived token for a booking the user belongs to and that is within its time window.
- Features v1: video, audio, mic and camera toggles, chat, audio-only fallback for weak networks, a clear network indicator.
- Whiteboard: the web plan uses tldraw. On Android, v1 can load the hosted whiteboard page in a WebView, or skip it and ship video, audio and chat first.
- Fallback: a Google Meet, Zoom or Telegram link supplied by the tutor.
- Recording only with consent from both sides (spec). Not in v1.

## 16. Maps and location

- v1 location: lists first (region > zone > woreda from the database). Map pin is optional for online, needed for home visits.
- Use MapLibre with a production tile provider. Store woreda centers locally for the offline picker.
- Request location permission only at the moment of need, foreground only, with a short explanation screen in the user's language. No background location.
- Do not log or upload location outside the actions above (home pin set, request, check-in).
- Home pin stored in `profiles.home_location` (private). `home_location_public` is the coarse version safe to expose; the server decides how it is derived.

## 17. Security and privacy checklist

- Only the publishable key in the app. Provide it through `local.properties` or CI secrets and read it via `BuildConfig`. It is not committed. The owner can copy it from the Supabase dashboard (API keys) or from the Vercel variable `VITE_SUPABASE_PUBLISHABLE_KEY`.
- No service-role key, no payment secrets, no SMS provider keys, no keystore, no `google-services.json` with private data beyond what Firebase requires (check what is safe to commit; default to not committing it).
- Tokens in Keystore-backed encrypted storage. No tokens in logs. Strip query strings from logged URLs.
- Release builds: R8 on, `android:usesCleartextTraffic="false"`, network security config, `FLAG_SECURE` on PIN and document screens.
- Never trust client checks for PIN, GPS distance, payment state, role, or approval. The UI reflects server answers.
- Sensitive columns the app must never request or display for other users: exact home location, full phone number, ID numbers, document paths.
- Child safety: students who are minors are always booked through a parent or guardian account. The app is aimed at adults (parents and tutors). Declare the Play target audience accordingly and verify the current policy.
- Compliance principles from the spec (Ethiopian Personal Data Protection Proclamation No. 1321/2024): consent, minimal data, deletion on request. Include a consent screen and a working delete-account path.

## 18. Localization, Ethiopian calendar and time

**Languages:** English (`en`), Amharic (`am`), Tigrinya (`ti`), Afaan Oromo (`om`). Use Android resource folders `values/`, `values-am/`, `values-ti/`, `values-om/` and per-app language (`locales_config.xml` plus `AppCompatDelegate.setApplicationLocales`). Start from the web dictionary in `src/utils/ethiopianCalendar.ts` (`TRANSLATIONS`) and extend. Flag every machine-translated string for review by a native speaker before release. DB columns with localized names: `regions` and `subjects` have `name_en, name_am, name_ti, name_om`; `zones` and `woredas` have `name_en, name_am`; `levels` have `name_en` (and `name_am`, currently null). Fall back to English when a value is null.

**Fonts:** Latin text can use Plus Jakarta Sans (body) and Bricolage Grotesque (headings) as the web does, loaded as downloadable fonts with a system fallback. Ge'ez script uses Noto Sans Ethiopic or the system fallback. Test rendering on a low-end phone before bundling any font (size cost).

**Ethiopian calendar (correct algorithm).** Do not copy the web's approximation. Use Julian Day Numbers:

```kotlin
private const val ETHIOPIC_OFFSET = 1_723_856L  // Amete Mihret

fun jdnOf(date: java.time.LocalDate): Long = date.toEpochDay() + 2_440_588L

fun toEthiopic(date: java.time.LocalDate): Triple<Int, Int, Int> { // year, month 1..13, day
    val jdn = jdnOf(date)
    val r = ((jdn - ETHIOPIC_OFFSET) % 1461).toInt()
    val n = (r % 365) + 365 * (r / 1460)
    val year = (4 * ((jdn - ETHIOPIC_OFFSET) / 1461)).toInt() + r / 365 - r / 1460
    return Triple(year, n / 30 + 1, n % 30 + 1)
}

fun ethiopicToJdn(year: Int, month: Int, day: Int): Long =
    ETHIOPIC_OFFSET + 365 + 365L * (year - 1) + year / 4 + 30L * month + day - 31
```

Months: Meskerem, Tikimt, Hidar, Tahsas, Tir, Yekatit, Megabit, Miazia, Ginbot, Sene, Hamle, Nehase, Pagume (5 days, 6 in a leap year; a year is a leap year when `year % 4 == 3`). Show Amharic month names in Amharic UI.

**Unit test vectors (write these tests first):**

| Gregorian | Ethiopian |
|---|---|
| 2026-12-05 | Hidar 26, 2019 (month 3, day 26) |
| 2024-09-11 | Meskerem 1, 2017 |
| 2024-09-10 | Pagume 5, 2016 |
| 2023-09-11 | Pagume 6, 2015 (leap year end) |

Also test round trip `ethiopicToJdn(toEthiopic(d))` for every day from 2000-01-01 to 2060-12-31.

**Ethiopian time (optional toggle).** Ethiopian hour = `(h24 + 6) % 12`, shown as 12 when the result is 0. Example: 07:00 clock = 1:00 Ethiopian, 12:00 clock = 6:00 Ethiopian. Day periods as the web uses them: ጠዋት (Morning) 06:00 to 11:59, ከሰዓት (Afternoon) 12:00 to 17:59, ምሽት (Evening) 18:00 to 23:59, ሌሊት (Night) 00:00 to 05:59 (clock hours). Ask a native speaker to confirm the wording before release.

**Currency:** ETB with thousands separators. No USD display until the server supplies a rate.

## 19. Design system: the web's iOS-style skin, translated to Compose

The web UI was restyled on 2026-12-05 (commit `af5c50a`, `src/ios.css`). Match the feel with native Compose tools, not by copying CSS.

- **Colors:** primary emerald `#047857` (light) and `#34d399` (dark). Light background `#f3f5f7`, dark `#070b12`. Warning amber. Hairline borders at about 12% opacity. Respect system dark mode with a manual override.
- **Shapes:** buttons, chips, inputs and segmented controls are full pills (`RoundedCornerShape(50)`). Cards 28 dp radius. Bottom sheets 28 dp top corners with a grabber.
- **Motion:** spring animations everywhere (`spring(dampingRatio = Spring.DampingRatioMediumBouncy, stiffness = Spring.StiffnessMediumLow)`), a press squeeze on buttons (scale to about 0.95 on press), list items rising in with a small stagger, screen transitions with `AnimatedContent` or `NavHost` enter and exit transitions (fade plus 16 dp rise), hero image slow zoom.
- **Bottom navigation:** a floating pill dock with five items (Find, Bookings, Chat, Exams and Q&A, Portal) and a **sliding indicator** pill that animates between items.
- **Modals:** `ModalBottomSheet` on phones. The same content as the web modals.
- **Toasts:** capsule snackbars from the top, with a spring entrance.
- **Controls:** iOS-like switch, slider with a large white thumb, segmented control with a sliding thumb (role switch, language, lesson mode).
- **Glass:** translucent surfaces with blur only on Android 12 and above (`Modifier.blur`, `RenderEffect`). On lower versions use a plain translucent color. Do not use heavy blur on low-end devices.
- **Haptics:** light haptic on toggles and primary actions.
- **Reduce motion:** if the system animation scale is 0, skip springs and use instant transitions.
- **Accessibility:** touch targets at least 48 dp, content descriptions on icon buttons, support large font sizes, sufficient contrast in both themes, TalkBack labels in the active language.
- Text-first and light. Avoid heavy animation on the lowest device tier (spec: low-bandwidth, low-end devices).

## 20. Performance and low-end devices

- Targets: cold start under 2.5 s on a 2 GB RAM device, APK/AAB download size under about 25 MB, smooth scrolling (no jank in lists of 50 cards).
- R8 and resource shrinking, App Bundle with ABI and density splits, Baseline Profile, no unused icon libraries.
- Images: request resized images, WebP, max 800 px for cards. Compress uploads before sending. Lazy load below the fold.
- Network: timeouts and retries with backoff, request coalescing, ETag or `If-None-Match` for catalog, respect Data Saver mode.
- Test on an Android Go style emulator profile and at least one real low-end phone.
- Slow 3G testing with network throttling for each phase's acceptance.

## 21. Testing and CI

- **Unit:** Ethiopian calendar vectors, time formatting, enum parsing with unknown values, error mapping, outbox logic, masking hint regex, currency formatting.
- **UI:** Compose tests for the wizard, checkout, check-in screens.
- **Contract tests:** run against the real project once the owner provides the key and a test account. Record results in `ANDROID_HANDOFF.md`. Never use a real family's data.
- **RLS expectations to assert (negative tests):** a user cannot read another user's profile, cannot set `roles`, cannot insert a booking, cannot read another user's tutor profile, cannot read `address_text` from `bookings`.
- **CI (GitHub Actions):** `./gradlew ktlintCheck detekt lint testDebugUnitTest assembleDebug` on every push and pull request. Upload the debug APK as an artifact so the owner can install it from a phone.
- Release signing keys never go in the repo. Use Play App Signing; the owner or cofounder holds the upload key.

## 22. Release and Google Play

- Application ID suggestion: `live.muday.tutoring`. **Owner must approve before the first upload; it cannot change later.**
- Google Play developer account needs an eligible adult account holder. Fee and verification rules: verify current requirements. New personal accounts may have to run a closed test with a minimum number of testers for a minimum number of days before production access; verify the current numbers.
- Required items to prepare: privacy policy URL (Amharic and English), data safety form, content rating, target audience (adults), account deletion URL and in-app path, app access instructions with a demo account for reviewers, store listing in four languages.
- Distribution before Play: debug or release APK via GitHub Releases or direct link for pilot testers.
- Staged rollout: internal testing, closed testing, production at 5% then 20% then 100%.
- Pilot launch scope follows `docs/07-roadmap.md`: Addis Ababa first (Bole, Yeka, Kirkos, Arada).
- Do not market the app as a working marketplace until bookings, verification and payments are built and tested.

## 23. Phased delivery and acceptance criteria

Each phase ends with a debug APK the owner can install, a short test script, and an update to `ANDROID_HANDOFF.md`.

**Phase 0: Foundation.** New repo, `/reference` copy, Gradle project, Hilt, navigation, design system (pills, springs, dock, sheet, toast, switch, slider, segmented), four language scaffolds, DEMO_MODE flag, CI.
Accept: app opens in demo mode on a low-end emulator, switches between 4 languages and light/dark, dock indicator animates, CI is green.

**Phase 1: Accounts and catalog.** Email sign-up and sign-in against the real project, session refresh, sign out, profile read and edit, children CRUD, catalog reads, Ethiopian calendar with tests.
Accept: a new account created on the web signs in on the phone; a `profiles` row exists; children can be added and survive restart; calendar tests pass; empty subjects and woredas show a proper empty state.

**Phase 2: Find a tutor.** Needs backend requests 1 to 3 (catalog seed, public tutor listing, request and match).
Accept: wizard submits a `tutor_requests` row; results list renders server matches with distance bands; "Why this tutor?" shows the breakdown; empty-supply fallbacks work.

**Phase 3: Booking, payment, chat.** Needs requests for booking functions, payments and conversations.
Accept: a test booking moves requested > accepted > paid (held) > completed using server functions; the app never writes status; chat works with realtime and offline outbox.

**Phase 4: Tutor portal.** Needs the tutor application function.
Accept: a test tutor completes the wizard, uploads documents to the private bucket under their own folder, sees pending status, and can accept a request after admin approval (done on the web).

**Phase 5: Safety and sessions.** Home check-in (PIN + GPS via server), online room, reviews, notifications.
Accept: PIN is visible only to the parent, check-in succeeds or fails by server answer, push opens the right screen, review only after completion.

**Phase 6: Extras, offline, polish, release.** Resources with offline download, Q&A, group classes (if enrollment exists), sponsorship view, performance pass, accessibility pass, Play materials.
Accept: performance targets in section 20 met on a low-end device; store checklist in section 22 complete.

## 24. Initial backend request list (for `BACKEND_REQUESTS.md`)

The agent drafts SQL or function specs for each, in `/backend-requests/`. Claude applies them from the web repo. Numbering is a suggestion.

1. **Seed catalog:** regions, zones, woredas (with centers), subjects (with `slug`), `subject_levels`. Fill `levels.name_am` and `subject_categories.name_am`. Seed list from `docs/01-product-spec.md` and `src/data/seedData.ts`.
2. **Safe public tutor listing:** a view or RPC returning only safe fields for approved, unpaused tutors (name, avatar, headline, bio, type, languages, modes, rates, rating fields, badges, subject and level ids, distance band). No exact home point, no phone, no documents. Consider an RPC `search_tutors(subject, level, mode, woreda or point, budget, filters)`.
3. **Request and matching:** RPC or Edge Function `create_tutor_request` and `match_tutors(request_id)` writing `request_matches`; wave scheduling with Supabase cron.
4. **Tutor application:** `submit_tutor_application` (validates profile and documents, sets role `tutor`, sets status `pending`, enforces under-18 online-only and guardian consent).
5. **Booking functions:** `create_booking`, `accept_booking`, `decline_booking`, `cancel_booking`, `complete_session`, plus `get_booking_secrets(booking_id)` returning the PIN to the parent and the address to the tutor only after acceptance.
6. **Check-in:** `verify_checkin(booking_id, pin, lat, lng, accuracy)` with a 100 m rule and audit entry.
7. **Payments:** `create_payment` (returns checkout URL), idempotent `payments-webhook`, `release_escrow`, `run_weekly_payouts`. Needs provider onboarding by an eligible adult.
8. **Conversations and masking:** create a conversation when a booking is accepted; a trigger or function that masks phone numbers and handles in `messages.body`; add `messages`, `bookings`, `notifications`, `payments` to the realtime publication (RLS still applies).
9. **Device tokens and push:** `device_tokens` table with RLS; `send_notification` fan-out.
10. **Online room:** `create_room_token(booking_id)` for LiveKit or Jitsi.
11. **Account deletion:** `delete_my_account` function with data retention rules.
12. **Storage buckets:** `avatars` (public read, owner write), `resources` (public read, staff write), `chat-attachments` (private, participants), policies for each.
13. **Phone OTP:** SMS provider hook (Afro Message or Geez SMS) and rate limits.
14. **Group class enrollment:** `group_enrollments` table plus function with payment.
15. **Public settings:** an RPC for non-secret settings (enabled payment providers, exchange rate, support phone number, minimum app version).
16. **Auth redirect:** add the app's deep link to Redirect URLs (manual dashboard step, may need the cofounder on a call).

## 25. Rules for the AI Studio agent

1. Read `HANDOFF.md` and this file first. Keep `/ANDROID_HANDOFF.md` current in the new repo.
2. Do not create, change or delete anything in Supabase. You have no connector. Use backend requests.
3. Never ask for, store or print passwords, service-role keys, payment secrets or signing keystores. Never commit them.
4. Do not touch the `Brana_Post` project or any other account's resources.
5. The owner works from an Android phone and is not a developer. Give one step at a time: where to tap, what to type, exact values. Ask for screenshots when needed.
6. Do not call the marketplace functional. Bookings, messaging, verification and payments are not built.
7. Use demo mode and label sample data on screen.
8. Work on `main` of the new repo unless the owner agrees otherwise. No force-push. Explain significant changes first.
9. Verify versions, API shapes and store policies against current documentation before using them. Say when you could not verify.
10. Writing style in user-facing text: plain, direct, no hype. No em dashes in prose.

## 26. Open decisions for the owner

- Application ID (`live.muday.tutoring` suggested)
- Name of the new repo (`Muday-android` suggested)
- Who holds the Google Play developer account (needs an eligible adult account holder)
- Who holds the Firebase project (for push)
- Support phone number for the emergency button and the support screen
- SMS provider choice for phone OTP
- Map tile provider for production
- Whether Android v1 includes group classes and sponsorship, or leaves them for later
- Pilot city and tester list for the first closed test
- Whether Telegram login is wanted in v1

## 27. Source files to read in this repo

| File | What to take from it |
|---|---|
| `supabase/migrations/20261205073042_initial_schema.sql` | Tables, enums, indexes, `nearby_home_tutors` |
| `supabase/migrations/20261205073112_rls_policies_and_grants.sql` | Exactly what clients can read and write |
| `supabase/migrations/20261205073122_seed_levels_and_categories.sql` | Seeded levels and categories |
| `docs/01` to `docs/07` | Product, flows, architecture, matching, safety, roadmap |
| `src/types/muday.ts` | Prototype shapes (reference only, see section 3) |
| `src/utils/ethiopianCalendar.ts` | `TRANSLATIONS` for four languages (do not copy the date math) |
| `src/utils/matchingAlgorithm.ts` | Scoring reference for the demo repository |
| `src/data/seedData.ts` | Demo content (keep fictional) |
| `src/lib/auth.ts` | The exact Supabase Auth REST calls the web uses |
| `src/App.tsx` and `src/components/MudayModals.tsx` | Prototype behavior and copy |
| `src/ios.css` | The visual language to echo in Compose |
