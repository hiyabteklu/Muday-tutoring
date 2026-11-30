# 05. Matching Algorithm (Tutor <-> Student)

## Goals
- Home visits: nearest qualified, available, trusted tutor, so travel is short and affordable.
- Online: best quality/fit across all of Ethiopia and diaspora timezones.
- Fair to new tutors; resistant to gaming.

## Pipeline
1. **Hard filters** (must pass, else excluded)
   - Tutor `status = approved`, not paused, not banned
   - Teaches requested subject + level
   - Supports the requested mode
   - Home: student point is within the tutor `max_travel_km` (PostGIS `ST_DWithin`) OR student woreda is in tutor `served_woreda_ids`
   - Has at least one availability window overlapping requested schedule (or no conflicting booking)
   - Price within budget (allow +15% soft overflow, flagged)
   - Gender / verified-only / tutor-type preferences if the user marked them required
   - Minor tutors: online only, or home with parent present (policy flag)
2. **Scoring** (0 to 100) over the candidates
3. **Ranking and diversification**
4. **Notification wave** to top tutors; first acceptance wins (or parent picks)

## Score formula
```
score = 100 * (
  0.30 * distance_score      // home mode; online uses 0.00 and redistributes to others
+ 0.20 * subject_fit_score   // exact subject+level, exam-prep specialty, years teaching it
+ 0.15 * rating_score        // Bayesian-average rating
+ 0.10 * availability_score  // % of requested slots covered
+ 0.08 * price_score         // closeness to budget midpoint
+ 0.07 * language_score      // shared teaching language
+ 0.05 * responsiveness      // response rate and speed
+ 0.03 * trust_score         // verified, subject-verified, topper, tier
+ 0.02 * freshness_boost     // new tutor boost
)
```
### Component details
- **distance_score** = `exp(-d / 4)` where d = km (so 0 km=1.0, 4 km=0.37, 8 km=0.14). In dense cities (Addis Ababa) use scale 3; in rural areas use scale 10. Use road/transport time later (OSRM) instead of straight line.
- **subject_fit_score**: exact subject+level match = 1.0; adjacent level = 0.6; has exam-prep tag for requested exam = +0.2 (cap 1)
- **rating_score** (Bayesian): `(v/(v+m))*R + (m/(v+m))*C` where R tutor avg, v review count, m=5 prior weight, C=global mean (about 4.3). Normalize (rating-1)/4.
- **availability_score** = covered requested minutes / requested minutes
- **price_score** = `1 - min(1, abs(price - budget_mid)/budget_mid)`; cheaper than budget is fine (score 1.0)
- **language_score** = 1.0 if tutor speaks all preferred languages, partial otherwise
- **responsiveness** = `0.6*response_rate + 0.4*(1 - min(avg_response_min,120)/120)`
- **trust_score**: ID verified 0.4 + subject verified 0.3 + 10+ completed sessions 0.2 + no reports 0.1
- **freshness_boost**: 1.0 for first 5 sessions decaying to 0 by 20 sessions (cold-start fairness)

## Penalties
- Recent cancellation by tutor: -5 per event in last 30 days
- Open dispute or flagged review pattern: -10 or hidden pending review
- Decline streak (declined 5 in a row): lowered notification priority

## Diversification
- Do not show all top 10 from one tutor type; ensure at least one lower-priced option and one top-rated option when available.

## Notification waves
- Wave 1 (t=0): top 5 tutors by score
- Wave 2 (t+10 min, if no acceptance): next 10
- Wave 3 (t+30 min): widen radius by 50% and relax soft filters
- Request expires after 24 h (configurable); parent is told when supply is thin and offered Online as alternative

## Rural and low-supply handling
- If zero home tutors within radius: automatically suggest **Online** tutors and show "X tutors can come if you pay transport"
- Allow tutors to opt in for **group home classes** (neighbors share a tutor)
- Ambassadors recruit tutors where supply gap map shows demand

## Online matching specifics
- Timezone overlap for diaspora
- Bandwidth rating: tutor self-test (can do video / audio-only fallback)
- Language of instruction match weight increased to 0.15

## Implementation notes
- SQL stage: PostGIS function (`nearby_home_tutors`) + joins to narrow to a few hundred candidates
- Scoring stage: in an Edge Function (TypeScript) or a Postgres function; store results in `request_matches` with `score_breakdown` JSON for explainability ("why this tutor")
- Precompute nightly: `rating_bayes`, `response_rate`, `tier`
- Privacy: show tutor distance as bands (under 1 km, 1-3 km, 3-5 km), never exact home pin
- A/B test weights; log acceptance rate and rating after first lesson as the success metric
- Unit tests with fixture tutors in Addis Ababa, Hawassa, Mekelle, Bahir Dar, Dire Dawa, Jimma
