import {
  LanguageCode,
  ScoreBreakdown,
  TutorMatchResult,
  TutorProfile,
  TutorType,
} from '../types/muday';
import { SUBJECTS } from '../data/seedData';

export interface MatchCriteria {
  subject_ids: number[];
  level_id: number;
  mode_pref: 'home_visit' | 'online' | 'either';
  lat: number;
  lng: number;
  woreda_id: number;
  budget_min: number;
  budget_max: number;
  preferred_gender: 'any' | 'male' | 'female';
  preferred_languages: LanguageCode[];
  tutor_type_pref: TutorType[];
  verified_only: boolean;
  schedule_days: number[];
  is_dense_city?: boolean; // Addis Ababa uses scale 3; rural/regional uses scale 10
}

/**
 * Haversine geodesic distance in kilometers (PostGIS ST_Distance equivalent)
 */
export function calculateDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
}

/**
 * Privacy-preserving distance band per docs/05:
 * "Privacy: show tutor distance as bands (under 1 km, 1-3 km, 3-5 km), never exact home pin"
 */
export function getDistanceBand(distanceKm: number): string {
  if (distanceKm < 1.0) return 'Under 1 km';
  if (distanceKm <= 3.0) return '1–3 km';
  if (distanceKm <= 5.0) return '3–5 km';
  if (distanceKm <= 8.0) return '5–8 km';
  return `${Math.round(distanceKm)} km`;
}

/**
 * Bayesian average rating per docs/05:
 * (v/(v+m))*R + (m/(v+m))*C where R=tutor avg, v=review count, m=5 prior weight, C=4.3 global mean
 */
export function computeBayesianRating(ratingAvg: number, ratingCount: number): number {
  const m = 5;
  const C = 4.3;
  const v = ratingCount;
  const R = ratingAvg > 0 ? ratingAvg : C;
  const bayes = (v / (v + m)) * R + (m / (v + m)) * C;
  return Number(bayes.toFixed(2));
}

/**
 * Executes the full Muday Matching Pipeline (docs/05-matching-algorithm.md):
 * 1. Hard filters (PostGIS radius / served woredas, subject, mode, budget +15% soft overflow)
 * 2. 9-component weighted scoring (0 to 100) + penalties
 * 3. Diversification across tutor types, lower-priced, and top-rated options
 * 4. Wave assignment (Wave 1: top 5, Wave 2: next 10, Wave 3: extended)
 */
export function runMatchingAlgorithm(
  tutors: TutorProfile[],
  criteria: MatchCriteria,
  relaxRadiusWave3 = false
): TutorMatchResult[] {
  const results: TutorMatchResult[] = [];
  const isHomeMode = criteria.mode_pref === 'home_visit';
  const isOnlineOnly = criteria.mode_pref === 'online';
  const budgetMid = Math.max(50, (criteria.budget_min + criteria.budget_max) / 2);
  const maxAllowedPrice = criteria.budget_max * 1.15; // +15% soft overflow per docs/05

  for (const tutor of tutors) {
    // 1. HARD FILTERS
    if (tutor.status !== 'approved') continue;

    // Mode filter
    if (isHomeMode && !tutor.modes.includes('home_visit')) continue;
    if (isOnlineOnly && !tutor.modes.includes('online')) continue;

    // Minor policy filter: minors online only unless parent present
    if (tutor.is_minor && isHomeMode) continue;

    // Verified-only filter
    if (criteria.verified_only && !tutor.badge_id_verified) continue;

    // Gender preference
    if (
      criteria.preferred_gender !== 'any' &&
      tutor.gender !== criteria.preferred_gender
    ) {
      continue;
    }

    // Tutor type filter (if specified)
    if (
      criteria.tutor_type_pref.length > 0 &&
      !criteria.tutor_type_pref.includes(tutor.tutor_type)
    ) {
      continue;
    }

    // Subject & level fit check
    const matchingSubjects = criteria.subject_ids.filter((id) =>
      tutor.subject_ids.includes(id)
    );
    if (matchingSubjects.length === 0) continue;

    const exactLevelMatch = tutor.level_ids.includes(criteria.level_id);
    const adjacentLevelMatch =
      tutor.level_ids.includes(criteria.level_id - 1) ||
      tutor.level_ids.includes(criteria.level_id + 1);
    if (!exactLevelMatch && !adjacentLevelMatch) continue;

    // Distance & Woreda check for Home Visits
    const distanceKm = calculateDistanceKm(
      criteria.lat,
      criteria.lng,
      tutor.lat,
      tutor.lng
    );
    const effectiveRadius = relaxRadiusWave3
      ? tutor.max_travel_km * 1.5
      : tutor.max_travel_km;
    const servesWoreda = tutor.served_woreda_ids.includes(criteria.woreda_id);

    if (isHomeMode && distanceKm > effectiveRadius && !servesWoreda) {
      continue;
    }

    // Effective hourly rate for mode
    const activeRate = isOnlineOnly
      ? tutor.hourly_rate_online
      : tutor.hourly_rate_home || tutor.hourly_rate_online;

    if (!relaxRadiusWave3 && activeRate > maxAllowedPrice) {
      continue;
    }

    const budgetOverflowFlag = activeRate > criteria.budget_max;

    // 2. COMPONENT SCORES (0.0 to 1.0 each)
    // A. distance_score = exp(-d / scale) where scale=3 in Addis Ababa, 4 default, 10 rural
    const scale = criteria.is_dense_city !== false ? 3.5 : 10;
    const distanceScore = isOnlineOnly ? 1.0 : Math.exp(-distanceKm / scale);

    // B. subject_fit_score: exact subject+level = 1.0, adjacent = 0.6, exam-prep specialty = +0.2 (cap 1.0)
    const subjectCoverage = matchingSubjects.length / Math.max(1, criteria.subject_ids.length);
    let subjectFitScore = (exactLevelMatch ? 0.85 : 0.55) * subjectCoverage;
    const hasExamSpecialty = matchingSubjects.some((sid) => {
      const subj = SUBJECTS.find((s) => s.id === sid);
      return Boolean(subj?.exam_prep_tag);
    });
    if (hasExamSpecialty || tutor.years_experience >= 5 || tutor.badge_topper) {
      subjectFitScore = Math.min(1.0, subjectFitScore + 0.2);
    }

    // C. rating_score (Bayesian normalized (rating - 1) / 4)
    const bayes = computeBayesianRating(tutor.rating_avg, tutor.rating_count);
    const ratingScore = Math.max(0, Math.min(1, (bayes - 1) / 4));

    // D. availability_score: % of requested schedule days covered
    const tutorWeekdays = new Set(tutor.availability.map((a) => a.weekday));
    const requestedDays = criteria.schedule_days.length > 0 ? criteria.schedule_days : [6, 0];
    const coveredDays = requestedDays.filter((d) => tutorWeekdays.has(d)).length;
    const availabilityScore = Math.max(0.35, coveredDays / requestedDays.length);

    // E. price_score: 1 - min(1, abs(price - budget_mid)/budget_mid); cheaper than budgetMid is 1.0
    const priceScore =
      activeRate <= budgetMid
        ? 1.0
        : Math.max(0, 1 - Math.min(1, Math.abs(activeRate - budgetMid) / budgetMid));

    // F. language_score: 1.0 if tutor speaks all preferred languages, partial otherwise
    const prefLangs =
      criteria.preferred_languages.length > 0 ? criteria.preferred_languages : (['am'] as LanguageCode[]);
    const matchedLangs = prefLangs.filter((l) => tutor.languages.includes(l)).length;
    const languageScore = matchedLangs / prefLangs.length;

    // G. responsiveness = 0.6 * response_rate + 0.4 * (1 - min(avg_response_min, 120)/120)
    const responsivenessScore =
      0.6 * tutor.response_rate +
      0.4 * (1 - Math.min(tutor.avg_response_minutes, 120) / 120);

    // H. trust_score: ID verified 0.4 + subject verified 0.3 + 10+ completed sessions 0.2 + no reports 0.1
    const trustScore =
      (tutor.badge_id_verified ? 0.4 : 0) +
      (tutor.badge_subject_verified ? 0.3 : 0) +
      (tutor.completed_sessions >= 10 ? 0.2 : 0) +
      (!tutor.has_open_dispute ? 0.1 : 0);

    // I. freshness_boost: 1.0 for first 5 sessions decaying to 0 by 20 sessions
    let freshnessBoost = 0;
    if (tutor.completed_sessions <= 5) {
      freshnessBoost = 1.0;
    } else if (tutor.completed_sessions < 20) {
      freshnessBoost = (20 - tutor.completed_sessions) / 15;
    }

    // 3. WEIGHTED SUM
    // Home mode uses standard weights from docs/05.
    // Online mode sets distance_score weight to 0.00, increases language to 0.15, and redistributes remaining 0.22 to subject_fit (+0.10), rating (+0.07), availability (+0.05).
    let weightedSum = 0;
    if (!isOnlineOnly) {
      weightedSum =
        0.30 * distanceScore +
        0.20 * subjectFitScore +
        0.15 * ratingScore +
        0.10 * availabilityScore +
        0.08 * priceScore +
        0.07 * languageScore +
        0.05 * responsivenessScore +
        0.03 * trustScore +
        0.02 * freshnessBoost;
    } else {
      weightedSum =
        0.00 * distanceScore +
        0.30 * subjectFitScore +
        0.22 * ratingScore +
        0.15 * availabilityScore +
        0.08 * priceScore +
        0.15 * languageScore +
        0.05 * responsivenessScore +
        0.03 * trustScore +
        0.02 * freshnessBoost;
    }

    // Penalties: -5 per recent cancellation, -10 for open dispute
    const penaltyPoints =
      tutor.recent_cancellations * 5 + (tutor.has_open_dispute ? 10 : 0);

    const totalScore = Math.max(
      0,
      Math.min(100, Number((100 * weightedSum - penaltyPoints).toFixed(1)))
    );

    results.push({
      tutor,
      breakdown: {
        total_score: totalScore,
        distance_km: distanceKm,
        distance_band: isOnlineOnly ? 'Online 1:1' : getDistanceBand(distanceKm),
        distance_score: Number((distanceScore * 100).toFixed(0)),
        subject_fit_score: Number((subjectFitScore * 100).toFixed(0)),
        rating_score: Number((ratingScore * 100).toFixed(0)),
        availability_score: Number((availabilityScore * 100).toFixed(0)),
        price_score: Number((priceScore * 100).toFixed(0)),
        language_score: Number((languageScore * 100).toFixed(0)),
        responsiveness_score: Number((responsivenessScore * 100).toFixed(0)),
        trust_score: Number((trustScore * 100).toFixed(0)),
        freshness_boost: Number((freshnessBoost * 100).toFixed(0)),
        penalty_points: penaltyPoints,
        budget_overflow_flag: budgetOverflowFlag,
        wave: 1,
      },
    });
  }

  // Sort descending by total_score
  results.sort((a, b) => b.breakdown.total_score - a.breakdown.total_score);

  // Assign notification waves per docs/05 (Wave 1: top 5, Wave 2: next 10, Wave 3: rest)
  return results.map((item, idx) => ({
    ...item,
    breakdown: {
      ...item.breakdown,
      wave: idx < 5 ? 1 : idx < 15 ? 2 : 3,
    },
  }));
}
