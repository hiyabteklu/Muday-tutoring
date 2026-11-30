export type LanguageCode = 'en' | 'am' | 'ti' | 'om';

export type UserRole = 'parent' | 'tutor' | 'admin';

export type TutorType =
  | 'certified_teacher'
  | 'university_student'
  | 'topper_student'
  | 'language_culture_expert';

export type TeachingMode = 'online' | 'home_visit';

export type VerificationStatus =
  | 'draft'
  | 'pending'
  | 'needs_info'
  | 'approved'
  | 'rejected'
  | 'suspended';

export type BookingStatus =
  | 'requested'
  | 'accepted'
  | 'declined'
  | 'paid'
  | 'in_progress'
  | 'completed'
  | 'cancelled_by_student'
  | 'cancelled_by_tutor'
  | 'disputed'
  | 'refunded';

export type PaymentStatus = 'pending' | 'held' | 'released' | 'refunded' | 'failed';

export type PaymentProvider = 'telebirr' | 'chapa' | 'cbe_birr' | 'arifpay' | 'card_diaspora';

export interface Region {
  id: number;
  name_en: string;
  name_am: string;
  name_ti: string;
  name_om: string;
}

export interface Zone {
  id: number;
  region_id: number;
  name_en: string;
  name_am: string;
}

export interface Woreda {
  id: number;
  zone_id: number;
  name_en: string;
  name_am: string;
  lat: number;
  lng: number;
}

export interface Level {
  id: number;
  code: string;
  name_en: string;
  name_am: string;
  sort: number;
}

export interface SubjectCategory {
  id: number;
  code: string;
  name_en: string;
  name_am: string;
}

export interface Subject {
  id: number;
  category_id: number;
  name_en: string;
  name_am: string;
  name_ti: string;
  name_om: string;
  slug: string;
  exam_prep_tag?: string;
}

export interface ChildProfile {
  id: string;
  parent_id: string;
  name: string;
  birth_year: number;
  level_id: number;
  school: string;
  goals: string;
  special_needs_note?: string;
}

export interface AvailabilitySlot {
  weekday: number; // 0 = Sun .. 6 = Sat
  start_time: string; // "15:00"
  end_time: string; // "17:00"
  mode: TeachingMode;
}

export interface TutorDocument {
  id: string;
  doc_type: 'national_id' | 'kebele_id' | 'selfie' | 'certificate' | 'transcript' | 'exam_result';
  file_name: string;
  review_status: 'pending' | 'approved' | 'rejected';
  uploaded_at: string;
}

export interface TutorProfile {
  user_id: string;
  full_name: string;
  full_name_am: string;
  phone_masked: string;
  phone_full: string;
  avatar_url: string;
  gender: 'male' | 'female';
  region_id: number;
  zone_id: number;
  woreda_id: number;
  kebele: string;
  lat: number;
  lng: number;
  tutor_type: TutorType;
  headline: string;
  headline_am: string;
  bio: string;
  education: string;
  institution: string;
  years_experience: number;
  languages: LanguageCode[];
  modes: TeachingMode[];
  hourly_rate_online: number;
  hourly_rate_home: number;
  transport_fee: number;
  max_travel_km: number;
  served_woreda_ids: number[];
  accepts_trial: boolean;
  status: VerificationStatus;
  rejection_reason?: string;
  badge_id_verified: boolean;
  badge_subject_verified: boolean;
  badge_topper: boolean;
  tier: 'new' | 'bronze' | 'silver' | 'gold' | 'top_rated';
  rating_avg: number;
  rating_count: number;
  rating_bayes: number;
  response_rate: number;
  avg_response_minutes: number;
  completed_sessions: number;
  is_minor: boolean;
  subject_ids: number[];
  level_ids: number[];
  availability: AvailabilitySlot[];
  documents: TutorDocument[];
  wallet_balance_etb: number;
  payout_method: 'Telebirr' | 'CBE Birr' | 'Bank of Abyssinia' | 'Awash Bank';
  payout_account: string;
  recent_cancellations: number;
  has_open_dispute: boolean;
}

export interface ScoreBreakdown {
  total_score: number;
  distance_km: number;
  distance_band: string;
  distance_score: number;
  subject_fit_score: number;
  rating_score: number;
  availability_score: number;
  price_score: number;
  language_score: number;
  responsiveness_score: number;
  trust_score: number;
  freshness_boost: number;
  penalty_points: number;
  budget_overflow_flag: boolean;
  wave: 1 | 2 | 3;
}

export interface TutorMatchResult {
  tutor: TutorProfile;
  breakdown: ScoreBreakdown;
}

export interface OpenTutorRequest {
  id: string;
  requester_name: string;
  child_id: string;
  child_name: string;
  subject_ids: number[];
  level_id: number;
  mode_pref: 'home_visit' | 'online' | 'either';
  woreda_id: number;
  lat: number;
  lng: number;
  budget_min: number;
  budget_max: number;
  preferred_gender: 'any' | 'male' | 'female';
  preferred_languages: LanguageCode[];
  tutor_type_pref: TutorType[];
  verified_only: boolean;
  schedule_days: number[];
  schedule_window: string;
  package_sessions: 1 | 4 | 8 | 12;
  note: string;
  status: 'open' | 'matched' | 'booked';
  created_at: string;
  matches?: TutorMatchResult[];
}

export interface BookingSession {
  id: string;
  request_id?: string;
  student_name: string;
  child_name: string;
  tutor_id: string;
  tutor_name: string;
  tutor_avatar: string;
  subject_id: number;
  level_id: number;
  mode: TeachingMode;
  is_trial: boolean;
  package_sessions: number;
  starts_at: string;
  ends_at: string;
  woreda_name: string;
  address_text: string;
  address_lat: number;
  address_lng: number;
  checkin_pin: string;
  price_etb: number;
  transport_fee_etb: number;
  commission_rate: number;
  currency: 'ETB' | 'USD';
  status: BookingStatus;
  payment_status: PaymentStatus;
  payment_provider: PaymentProvider;
  payment_ref: string;
  room_url?: string;
  checkin_at?: string;
  checkin_distance_m?: number;
  checkout_at?: string;
  progress_note?: string;
  reviewed?: boolean;
}

export interface ReviewItem {
  id: string;
  booking_id: string;
  reviewer_name: string;
  tutor_id: string;
  rating: number;
  tags: string[];
  comment: string;
  tutor_reply?: string;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  booking_id: string;
  sender_role: 'parent' | 'tutor' | 'system';
  sender_name: string;
  body: string;
  masked_warning?: boolean;
  created_at: string;
}

export interface StudyResource {
  id: string;
  title: string;
  title_am: string;
  subject_id: number;
  level_id: number;
  kind: 'National Exam' | 'Worksheet' | 'Summary Notes' | 'Fidel Practice';
  uploader_name: string;
  downloads: number;
  file_size: string;
  preview_content: string[];
}

export interface HomeworkQuestion {
  id: string;
  asker_name: string;
  grade_label: string;
  subject_id: number;
  body: string;
  tip_etb: number;
  status: 'open' | 'answered';
  created_at: string;
  answers: {
    id: string;
    tutor_id: string;
    tutor_name: string;
    body: string;
    is_accepted: boolean;
    created_at: string;
  }[];
}

export interface GroupClassItem {
  id: string;
  tutor_id: string;
  tutor_name: string;
  subject_id: number;
  level_id: number;
  title: string;
  starts_at: string;
  duration_min: number;
  capacity: number;
  enrolled: number;
  price_per_student_etb: number;
  mode: TeachingMode;
}

export interface SafetyReport {
  id: string;
  reporter_name: string;
  target_name: string;
  booking_id: string;
  reason: string;
  details: string;
  severity: 1 | 2 | 3;
  status: 'open' | 'resolved' | 'frozen_escrow';
  created_at: string;
}
