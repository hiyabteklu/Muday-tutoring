# 06. Trust, Safety, Payments

## Verification levels
1. Phone verified (OTP)
2. ID verified (Fayda/National ID/Kebele ID + selfie match by admin)
3. Credentials verified (certificate, transcript, exam result)
4. Subject verified (short quiz or demo lesson reviewed)
5. Background reference (two references or school letter, required for home visits at launch)

Home-visit tutors need levels 1-3 minimum and reference check.

## Child safety
- Minors (students) are always booked by a parent/guardian account
- Tutor under 18: online only unless parent present; guardian consent uploaded
- Home visit rules: parent or adult must be at home; check-in PIN + GPS; session timer; emergency button (calls admin and a saved contact)
- Online: sessions in-app only, optional recording with consent for dispute resolution; no off-platform contact exchange (phone masking)
- Code of conduct signed by tutors; zero-tolerance policy; immediate suspension for serious reports
- Report button on every profile and session

## Anti-circumvention
- Phone numbers masked until session accepted; in-app chat scanned for phone/Telegram handles with warning
- Incentives to stay: escrow protection, packages, progress tracking, ratings

## Payments
- Currency ETB; diaspora can pay in USD/EUR via card gateway, displayed with ETB equivalent
- Flow: pay on booking -> funds `held` -> session completed -> parent confirm or auto-confirm in 24h -> `released` to tutor wallet minus commission
- Providers: Telebirr, CBE Birr, Chapa, Arifpay, bank transfer; cash option disabled by default (can enable for trusted tutors, commission billed later)
- Weekly payouts (Friday) to Telebirr/bank with minimum threshold (e.g. 200 ETB)
- Refund rules in `02-user-flows.md`
- Webhooks must be idempotent; store raw payloads
- Commission default 15% (lower for topper students 10% to encourage supply, configurable)
- Receipts as PDF/SMS; tax records exportable (VAT/withholding handling per Ethiopian regulation; get accountant advice)

## Legal and compliance checklist
- Register business, trade license, TIN
- Terms of Service, Privacy Policy, Tutor Agreement, Child Safety Policy (Amharic + English)
- Personal Data Protection Proclamation compliance: consent, purpose limitation, deletion, breach notice
- Payment provider onboarding (Chapa/Telebirr merchant approval)
- Content rules for user-uploaded resources (copyright)

## Fraud controls
- Duplicate account detection (phone, device, ID number hash)
- Review authenticity: only completed paid sessions; review velocity checks
- Chargeback/dispute log; payout holds on disputes
- Admin audit trail
