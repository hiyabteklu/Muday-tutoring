-- Muday Tutoring: Postgres + PostGIS schema (Supabase)
-- Run as migrations in order. Enable RLS on every table (policies in a separate migration).

create extension if not exists postgis;
create extension if not exists pg_trgm;
create extension if not exists pgcrypto;

-- ENUMS
create type user_role as enum ('student','parent','tutor','admin','moderator','ambassador');
create type tutor_type as enum ('certified_teacher','university_student','topper_student','language_culture_expert','other_professional');
create type teaching_mode as enum ('online','home_visit');
create type verification_status as enum ('draft','pending','needs_info','approved','rejected','suspended');
create type request_status as enum ('open','matched','booked','expired','cancelled');
create type booking_status as enum ('requested','accepted','declined','paid','in_progress','completed','cancelled_by_student','cancelled_by_tutor','no_show_student','no_show_tutor','disputed','refunded');
create type payment_status as enum ('pending','held','released','refunded','failed');
create type gender_t as enum ('male','female','other','prefer_not');

-- GEOGRAPHY OF ETHIOPIA (region > zone > woreda/subcity)
create table regions (id serial primary key, name_en text not null, name_am text, name_ti text, name_om text);
create table zones (id serial primary key, region_id int references regions(id), name_en text not null, name_am text);
create table woredas (id serial primary key, zone_id int references zones(id), name_en text not null, name_am text, center geography(point,4326));

-- USERS
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text unique,
  email text,
  avatar_url text,
  gender gender_t,
  roles user_role[] not null default '{student}',
  preferred_language text default 'am', -- am, en, ti, om
  timezone text default 'Africa/Addis_Ababa',
  country_code text default 'ET',
  region_id int references regions(id),
  zone_id int references zones(id),
  woreda_id int references woredas(id),
  kebele text,
  home_location geography(point,4326),          -- exact pin, private
  home_location_public geography(point,4326),   -- fuzzed (about 500m) for display
  is_banned boolean default false,
  created_at timestamptz default now()
);
create index on profiles using gist (home_location);

create table children (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references profiles(id) on delete cascade,
  name text not null,
  birth_year int,
  grade_id int,
  school text,
  goals text,
  special_needs_note text
);

-- CATALOG
create table levels (id serial primary key, code text unique, name_en text, name_am text, sort int); -- kg, g1..g12, freshman, tvet, adult
create table subject_categories (id serial primary key, name_en text, name_am text, icon text); -- core, languages, test_prep, culture, diaspora, skills, special_needs
create table subjects (
  id serial primary key,
  category_id int references subject_categories(id),
  name_en text not null, name_am text, name_ti text, name_om text,
  slug text unique
);
create table subject_levels (subject_id int references subjects(id), level_id int references levels(id), primary key(subject_id, level_id));

-- TUTORS
create table tutor_profiles (
  user_id uuid primary key references profiles(id) on delete cascade,
  tutor_type tutor_type not null,
  headline text,
  bio text,
  intro_video_url text,
  education text,
  institution text,
  years_experience int default 0,
  languages text[] default '{}',               -- am, en, ti, om, ...
  modes teaching_mode[] not null,              -- {online}, {home_visit}, or both
  hourly_rate_online numeric(10,2),
  hourly_rate_home numeric(10,2),
  transport_fee numeric(10,2) default 0,
  max_travel_km numeric(5,1) default 5,
  served_woreda_ids int[] default '{}',
  accepts_trial boolean default true,
  status verification_status default 'draft',
  rejection_reason text,
  badge_subject_verified boolean default false,
  badge_topper boolean default false,
  tier text default 'new',                     -- new, bronze, silver, gold, top_rated
  rating_avg numeric(3,2) default 0,
  rating_count int default 0,
  rating_bayes numeric(3,2) default 0,
  response_rate numeric(4,3) default 0,
  avg_response_minutes int,
  completed_sessions int default 0,
  is_minor boolean default false,
  guardian_consent_url text,
  is_paused boolean default false,
  created_at timestamptz default now()
);

create table tutor_subjects (
  tutor_id uuid references tutor_profiles(user_id) on delete cascade,
  subject_id int references subjects(id),
  level_id int references levels(id),
  primary key (tutor_id, subject_id, level_id)
);

create table tutor_availability (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid references tutor_profiles(user_id) on delete cascade,
  weekday smallint check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null,
  mode teaching_mode
);

create table tutor_documents (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid references tutor_profiles(user_id) on delete cascade,
  doc_type text, -- national_id, kebele_id, selfie, certificate, transcript, exam_result, license
  storage_path text not null, -- private bucket
  reviewed_by uuid references profiles(id),
  review_status text default 'pending',
  created_at timestamptz default now()
);

-- TUTORING REQUESTS (open requests that trigger matching)
create table tutor_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid references profiles(id),
  child_id uuid references children(id),
  subject_ids int[] not null,
  level_id int references levels(id),
  mode_pref text check (mode_pref in ('home_visit','online','either')),
  location geography(point,4326),
  woreda_id int references woredas(id),
  budget_min numeric(10,2), budget_max numeric(10,2),
  preferred_gender gender_t,
  preferred_languages text[],
  tutor_type_pref tutor_type[],
  verified_only boolean default true,
  schedule jsonb,                  -- [{weekday, start, end}] or {date, start, end}
  package_sessions int default 1,
  note text,
  status request_status default 'open',
  expires_at timestamptz,
  created_at timestamptz default now()
);
create index on tutor_requests using gist (location);

create table request_matches (
  id uuid primary key default gen_random_uuid(),
  request_id uuid references tutor_requests(id) on delete cascade,
  tutor_id uuid references tutor_profiles(user_id),
  score numeric(6,3),
  distance_km numeric(6,2),
  score_breakdown jsonb,
  notified_at timestamptz,
  tutor_response text, -- pending, accepted, declined, ignored
  unique(request_id, tutor_id)
);

-- BOOKINGS AND SESSIONS
create table bookings (
  id uuid primary key default gen_random_uuid(),
  request_id uuid references tutor_requests(id),
  student_user_id uuid references profiles(id),
  child_id uuid references children(id),
  tutor_id uuid references tutor_profiles(user_id),
  subject_id int references subjects(id),
  level_id int references levels(id),
  mode teaching_mode not null,
  is_trial boolean default false,
  package_id uuid,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  address_text text,
  address_point geography(point,4326),
  checkin_pin text,
  price numeric(10,2) not null,
  transport_fee numeric(10,2) default 0,
  commission_rate numeric(4,3) default 0.15,
  currency text default 'ETB',
  status booking_status default 'requested',
  room_url text,
  checkin_at timestamptz, checkin_point geography(point,4326),
  checkout_at timestamptz,
  progress_note text,
  cancelled_reason text,
  created_at timestamptz default now()
);
create index on bookings (tutor_id, starts_at);
create index on bookings (student_user_id, starts_at);

create table packages (
  id uuid primary key default gen_random_uuid(),
  student_user_id uuid references profiles(id),
  tutor_id uuid references tutor_profiles(user_id),
  total_sessions int, used_sessions int default 0,
  total_price numeric(10,2), discount_pct numeric(4,2) default 0,
  expires_at timestamptz
);

-- PAYMENTS
create table payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references bookings(id),
  payer_id uuid references profiles(id),
  provider text, -- telebirr, chapa, arifpay, cbe_birr, bank, card
  provider_ref text unique,
  amount numeric(10,2), currency text default 'ETB',
  status payment_status default 'pending',
  held_at timestamptz, released_at timestamptz,
  raw_webhook jsonb,
  created_at timestamptz default now()
);
create table tutor_wallets (tutor_id uuid primary key references tutor_profiles(user_id), balance numeric(12,2) default 0, payout_method text, payout_account text);
create table payouts (id uuid primary key default gen_random_uuid(), tutor_id uuid references tutor_profiles(user_id), amount numeric(12,2), provider text, provider_ref text, status text default 'pending', created_at timestamptz default now());
create table sponsorships (id uuid primary key default gen_random_uuid(), donor_id uuid references profiles(id), beneficiary_id uuid references profiles(id), amount numeric(10,2), balance numeric(10,2), note text, created_at timestamptz default now());

-- REVIEWS
create table reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid unique references bookings(id),
  reviewer_id uuid references profiles(id),
  tutor_id uuid references tutor_profiles(user_id),
  rating smallint check (rating between 1 and 5) not null,
  tags text[] default '{}', -- punctual, patient, clear, prepared, friendly
  comment text,
  is_public boolean default true,
  tutor_reply text,
  is_flagged boolean default false,
  created_at timestamptz default now()
);
create table family_ratings (booking_id uuid primary key references bookings(id), tutor_id uuid, rating smallint, note text); -- private to admin/tutors

-- COMMUNICATION
create table conversations (id uuid primary key default gen_random_uuid(), booking_id uuid references bookings(id), user_a uuid, user_b uuid, created_at timestamptz default now());
create table messages (id uuid primary key default gen_random_uuid(), conversation_id uuid references conversations(id) on delete cascade, sender_id uuid, body text, attachment_url text, created_at timestamptz default now(), read_at timestamptz);
create table notifications (id uuid primary key default gen_random_uuid(), user_id uuid references profiles(id), type text, title text, body text, data jsonb, channel text[], read_at timestamptz, created_at timestamptz default now());

-- SAFETY AND ADMIN
create table reports (id uuid primary key default gen_random_uuid(), reporter_id uuid, target_user_id uuid, booking_id uuid, reason text, details text, severity smallint default 1, status text default 'open', resolved_by uuid, created_at timestamptz default now());
create table audit_log (id bigserial primary key, actor_id uuid, action text, entity text, entity_id text, meta jsonb, created_at timestamptz default now());
create table app_settings (key text primary key, value jsonb); -- commission, cancellation windows, trial rules

-- LEARNING EXTRAS
create table resources (id uuid primary key default gen_random_uuid(), uploader_id uuid, title text, subject_id int, level_id int, file_url text, kind text, is_free boolean default true, downloads int default 0, created_at timestamptz default now());
create table questions (id uuid primary key default gen_random_uuid(), asker_id uuid, subject_id int, level_id int, body text, image_url text, tip_amount numeric(8,2) default 0, status text default 'open', created_at timestamptz default now());
create table answers (id uuid primary key default gen_random_uuid(), question_id uuid references questions(id) on delete cascade, tutor_id uuid, body text, is_accepted boolean default false, created_at timestamptz default now());
create table group_classes (id uuid primary key default gen_random_uuid(), tutor_id uuid references tutor_profiles(user_id), subject_id int, level_id int, title text, starts_at timestamptz, duration_min int, capacity int, price_per_student numeric(10,2), room_url text);
create table referrals (id uuid primary key default gen_random_uuid(), referrer_id uuid, referred_id uuid, credit_amount numeric(8,2), created_at timestamptz default now());

-- Tutor search index
create index tutor_subjects_idx on tutor_subjects (subject_id, level_id);
create index tutor_status_idx on tutor_profiles (status) where status = 'approved' and is_paused = false;

-- Example RPC: nearby approved home tutors for a point and radius (km)
create or replace function nearby_home_tutors(p_point geography, p_subject int, p_level int)
returns table(tutor_id uuid, distance_km numeric) language sql stable as $$
  select tp.user_id, round((st_distance(p.home_location, p_point)/1000)::numeric, 2)
  from tutor_profiles tp
  join profiles p on p.id = tp.user_id
  join tutor_subjects ts on ts.tutor_id = tp.user_id and ts.subject_id = p_subject and ts.level_id = p_level
  where tp.status = 'approved' and tp.is_paused = false
    and 'home_visit' = any(tp.modes)
    and st_dwithin(p.home_location, p_point, tp.max_travel_km * 1000)
  order by 2;
$$;
