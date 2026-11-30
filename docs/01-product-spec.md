# 01. Product Spec

## Vision
Make quality tutoring reachable for every Ethiopian family, in any town or city, at home or online, with trusted and rated tutors.

## Users
| Role | Who | Main goal |
|---|---|---|
| Student | KG to Grade 12, freshman, adult language learner, diaspora child | Learn a subject |
| Parent / Guardian | Books and pays for a child (can manage multiple children) | Safe, affordable, reliable tutor |
| Tutor | Teacher, university student, topper student, language/culture expert | Earn income, build reputation |
| Admin / Moderator | Muday staff | Verify, support, resolve disputes |
| Ambassador (later) | Local agent in a town/woreda | Onboard tutors and families offline |

## Catalog (what can be taught)
### Levels
- KG / Early childhood
- Primary Grades 1-4, 5-8 (Grade 6 and Grade 8 national exam prep)
- Secondary Grades 9-10 (Grade 10 exam prep), 11-12 (EUEE / university entrance prep, Natural and Social stream)
- Freshman (university first-year common courses: Math, Physics, Chemistry, Biology, Logic, Communicative English, Civics, Entrepreneurship, Intro to Computing, Anthropology, Economics)
- TVET and college support (accounting, IT, health sciences basics)
- Adults (spoken English, Amharic for foreigners)

### Subjects by area
- Core: Mathematics, English, Amharic, Afaan Oromo, Tigrinya, Physics, Chemistry, Biology, General Science, Environmental Science, Social Studies, Civics and Ethical Education, History, Geography, Economics, Business, ICT
- Languages: Amharic, English, Tigrinya, Afaan Oromo, Somali, Afar, Arabic, Ge'ez, French, Chinese, German, Italian (for study/migration)
- Test prep: IELTS, TOEFL, Duolingo English, Grade 6/8/10/12 national exams, EUEE, GAT/entrance exams, scholarship exams
- Culture and heritage: Ethiopian history, Ge'ez script and Ethiopian alphabet (Fidel), traditional music (kirar, masenqo, washint), traditional dance, cooking, coffee ceremony, church and mosque heritage studies, Ethiopian calendar and holidays
- Diaspora: Amharic/Tigrinya/Oromo for children born abroad, Ethiopian identity and history, reading Fidel, bilingual homework help (timezone-friendly slots)
- Skills: coding, web design, graphic design, Microsoft Office, typing, public speaking, chess, music (piano, guitar, kirar), art, Quran recitation and Islamic studies, Sunday-school / religious studies
- Special needs: learning difficulties, autism-friendly tutors, sign language
- Homework help and study skills, exam stress, reading clubs

## Features

### A. Accounts and profiles
- Sign up with phone number + SMS OTP (primary), Telegram login, Google (optional)
- Roles: Student/Parent, Tutor, Both
- Parent can add multiple children (name, grade, school, learning goals)
- Language of app: Amharic, English, Tigrinya, Afaan Oromo (more later)
- Location: region, zone, woreda/subcity, kebele, and map pin (pin optional but needed for home visits)

### B. Finding and requesting tutors (the "clean" request section)
A single, simple **Find a Tutor** screen:
1. Pick child/student
2. Pick level, subject(s)
3. Pick mode: **Home visit** or **Online 1:1** or **Either**
4. Pick schedule: one-time, weekly pattern, or exam crash course
5. Budget range (ETB per hour) and preferences (gender, language, teacher vs student tutor, verified only)
6. Submit as:
   - **Open request**: matching algorithm notifies best-fit tutors who can accept
   - **Direct booking**: choose a specific tutor from search results

### C. Tutor application and onboarding
- Apply as: Certified teacher, University student/graduate, Topper student (high school, Grade 11-12 or recent graduate with strong results), Language/culture specialist
- Upload: Fayda/National ID or Kebele ID, selfie, certificates/transcripts/exam results, teaching license (if any)
- Choose subjects and grades, languages, hourly rate per mode
- Mode: Online only / Home visits only / Both
- Home visit setup: home pin, max travel radius (km), areas served (woredas), transport add-on fee
- Weekly availability grid (Ethiopian and local time)
- Intro video (optional, 60 sec) and bio in any language
- Admin review: pending, approved, rejected with reason, needs more info
- Topper students: minors (under 18) can only teach online or accompanied rules apply (see safety doc)

### D. Booking and sessions
- Trial lesson (discounted or free first 20 minutes, configurable)
- Single session or package (4, 8, 12 sessions)
- Tutor accepts/declines; counter-offer time
- Session states: requested, accepted, paid/held, in progress, completed, cancelled, no-show, disputed
- Online lessons: built-in room (WebRTC via Jitsi/LiveKit) + whiteboard; fallback to Google Meet / Zoom / Telegram link
- Home lessons: check-in and check-out with GPS + PIN code shown by parent (proves the visit happened)
- Reschedule and cancellation rules (24h free cancel; late cancel fee)
- Reminders by SMS, push, Telegram bot

### E. Ratings and feedback
- After completed session: 1-5 stars + tags (punctual, patient, clear explanations, well prepared) + written comment (private to admin or public)
- Tutor can also rate the student/family (private, for safety)
- Verified-session reviews only (cannot review without a paid completed session)
- Tutor response to reviews
- Progress reports: tutor writes a short note per session; parent sees timeline
- Report/flag system

### F. Matching
See `05-matching-algorithm.md`.

### G. Payments and payouts
- Telebirr, CBE Birr, Chapa, Arifpay, bank transfer, cash-to-tutor (optional, off by default)
- Platform holds payment (escrow) until session confirmed completed
- Commission (default 15%), configurable per category
- Tutor payouts weekly to Telebirr/bank; earnings dashboard
- Parent in diaspora can pay by card/PayPal-equivalent via Chapa/Stripe-like gateway and fund a family member's child

### H. Communication
- In-app chat between parent and tutor after booking (phone numbers hidden until confirmed; masked)
- Telegram bot for notifications and quick replies
- Push notifications and SMS

### I. Learning extras
- Resource library (past national exams, notes, worksheets) uploaded by tutors/admin
- Homework help Q&A board (post a question, tutors answer, tip-based)
- Group classes (2-8 students, cheaper per head) and live webinars
- Study groups by school/woreda
- Free community tutoring hours (social impact: tutors donate hours, NGOs sponsor students)
- Scholarship / sponsorship wallet: donors fund lessons for students in need
- Gamification: streaks, badges, leaderboard for students; tutor tiers (Bronze, Silver, Gold, Top Rated)
- Referral program (invite a family, both get credit)

### J. Admin
- Tutor verification queue
- User management, bans, reports queue
- Disputes and refunds
- Pricing and commission settings, promo codes
- Analytics: demand by region/subject, supply gaps, conversion, retention
- Content moderation

## Non-functional requirements
- Mobile-first, installable PWA, works on low-end Android and slow 3G
- Offline-tolerant (cached schedule, queue actions)
- Data usage small (images compressed, lazy loading)
- Multi-language with Ethiopian calendar and Ethiopian time (optional display toggle)
- Privacy: comply with Ethiopian Personal Data Protection Proclamation (No. 1321/2024) principles: consent, minimal data, deletion on request
- Accessibility: large text, screen-reader labels
