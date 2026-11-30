# 02. User Flows

## 1. Parent books a home tutor (open request)
1. Open app, choose language
2. Sign up: phone + OTP, enter name, role = Parent
3. Add child: name, grade (e.g. Grade 8), school (optional)
4. Set home location: choose region/zone/woreda, drop map pin (or use GPS)
5. Tap **Find a Tutor**: subject Math + English, mode Home visit, Sat/Sun 3-5 PM, budget 150-250 ETB/hr
6. Submit request. System runs matching and shows top 10 tutors immediately, and also notifies up to 20 best matches
7. Parent compares tutor cards: photo, badge, rating, distance, price, subjects, languages
8. Parent can: Book trial, Message, or Accept the first tutor who accepts
9. Payment via Telebirr (held in escrow)
10. Day of lesson: reminder, tutor arrives, parent shows 4-digit PIN; tutor enters PIN = check-in
11. Lesson ends: tutor checks out, writes progress note
12. Parent confirms or auto-confirm after 24h, payment released
13. Parent rates and reviews

## 2. Student books an online tutor
1. Choose **Online 1:1** in Find a Tutor
2. Filter by subject, language, price, availability, rating
3. Pick tutor, choose a time slot from tutor calendar (shown in local time)
4. Pay, receive confirmation + room link
5. Join in-app room at time (video, audio, whiteboard, chat, file share)
6. Review after session

## 3. Diaspora parent flow
1. Sign up with email/phone, country abroad, set timezone
2. Choose category **Culture and Diaspora**: Amharic reading for kids, Ethiopian history, Ge'ez script
3. Filter tutors by timezone overlap and teaching in English + Amharic
4. Pay in USD/EUR via card gateway, price shown in both USD and ETB
5. Optional: sponsor lessons for a relative or student in Ethiopia (wallet gift)

## 4. Tutor application (teacher)
1. Sign up, choose **I want to teach**
2. Choose type: Teacher / University student / Topper student / Language or culture expert
3. Fill profile: bio, education, experience years, subjects and grades, languages
4. Upload ID, selfie, credentials
5. Choose mode: Online only / Home only / Both
6. If Home: set home pin, travel radius (e.g. 5 km), served woredas, transport fee
7. Set rates and weekly availability
8. Submit. Status: Pending review (target under 48h)
9. Admin approves, tutor gets badge and starts receiving requests
10. Optional: pass a short subject quiz to earn a **Subject Verified** badge

## 5. Topper student flow (extra rules)
- Eligibility: top results on Grade 8/10/12 national exam or university GPA above threshold, with proof
- Under 18: online only by default, guardian consent required, can only teach younger grades, sessions logged; home visits only with parent present
- Over 18: same as other tutors
- Badge: **Topper**

## 6. Tutor receives and handles a request
1. Push/SMS/Telegram: new matching request with distance and price
2. Open request, view family summary (no exact address until accepted)
3. Accept, decline, or propose another time
4. After acceptance, address revealed, chat unlocked
5. Complete lesson, checkout, progress note, get paid weekly

## 7. Reviews and trust
- Only after completed paid sessions
- Rating affects ranking; new tutors get a fair boost (see algorithm)
- Low rating alerts: below 3.5 avg after 5 reviews triggers admin review

## 8. Cancellation and disputes
- More than 24h before: free cancel, full refund
- Under 24h: 50% fee to tutor
- Tutor no-show: full refund + penalty point
- Student no-show at home: tutor gets full fee after waiting 15 min and logging GPS arrival
- Dispute button: freezes payout, admin reviews chat/GPS/session logs

## 9. Admin flows
- Verification queue with side-by-side ID and selfie, approve/reject/ask more
- Reports queue with severity
- Payout approvals and reconciliation with Telebirr/Chapa
- Dashboards by region
