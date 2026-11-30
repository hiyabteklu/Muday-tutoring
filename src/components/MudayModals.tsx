import React, { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Compass,
  FileText,
  MapPin,
  Mic,
  MicOff,
  MonitorUp,
  Navigation,
  PenTool,
  PhoneCall,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Star,
  Trash2,
  Video,
  VideoOff,
  X,
} from 'lucide-react';
import {
  BookingSession,
  PaymentProvider,
  TutorMatchResult,
  TutorProfile,
} from '../types/muday';
import { LEVELS, SUBJECTS, WOREDAS } from '../data/seedData';
import { calculateDistanceKm } from '../utils/matchingAlgorithm';
import { formatCurrency } from '../utils/ethiopianCalendar';

/* -------------------------------------------------------------------------- */
/* 1. INTERACTIVE ADDIS ABABA & ETHIOPIA GEOSPATIAL MAP (SVG + GPS PIN)       */
/* -------------------------------------------------------------------------- */
interface EthiopiaWoredaMapProps {
  selectedWoredaId: number;
  userLat: number;
  userLng: number;
  matches: TutorMatchResult[];
  onSelectLocation: (lat: number, lng: number, woredaId?: number) => void;
  onSelectTutor: (tutor: TutorProfile) => void;
  showDiasporaUsd: boolean;
}

export const EthiopiaWoredaMap: React.FC<EthiopiaWoredaMapProps> = ({
  selectedWoredaId,
  userLat,
  userLng,
  matches,
  onSelectLocation,
  onSelectTutor,
  showDiasporaUsd,
}) => {
  // Normalized projection box centered around Addis Ababa (lat 8.98..9.05, lng 38.74..38.83)
  const latToY = (lat: number) => {
    const minLat = 8.985;
    const maxLat = 9.045;
    const clamped = Math.max(minLat, Math.min(maxLat, lat));
    return 240 - ((clamped - minLat) / (maxLat - minLat)) * 200;
  };

  const lngToX = (lng: number) => {
    const minLng = 38.75;
    const maxLng = 38.825;
    const clamped = Math.max(minLng, Math.min(maxLng, lng));
    return 40 + ((clamped - minLng) / (maxLng - minLng)) * 440;
  };

  const userX = lngToX(userLng);
  const userY = latToY(userLat);

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * 520;
    const relY = ((e.clientY - rect.top) / rect.height) * 260;

    const minLng = 38.75;
    const maxLng = 38.825;
    const minLat = 8.985;
    const maxLat = 9.045;

    const clickedLng = Number(
      (minLng + (Math.max(40, Math.min(480, relX)) - 40) / 440 * (maxLng - minLng)).toFixed(4)
    );
    const clickedLat = Number(
      (minLat + (240 - Math.max(40, Math.min(240, relY))) / 200 * (maxLat - minLat)).toFixed(4)
    );
    onSelectLocation(clickedLat, clickedLng);
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
            PostGIS Home-Visit Radius & Woreda Coverage Map
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Click anywhere on the map to move your home pin · Exact tutor addresses remain fuzzed (~500m) until booking acceptance
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (navigator.geolocation) {
              navigator.geolocation.getCurrentPosition(
                (pos) => {
                  onSelectLocation(
                    Number(pos.coords.latitude.toFixed(4)),
                    Number(pos.coords.longitude.toFixed(4))
                  );
                },
                () => {
                  // Fallback to Bole Atlas coordinates if geolocation permission declined in iframe
                  onSelectLocation(8.9985, 38.7875, 1001);
                }
              );
            } else {
              onSelectLocation(8.9985, 38.7875, 1001);
            }
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Compass className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
          <span>Use Current GPS Pin</span>
        </button>
      </div>

      <div className="relative bg-slate-100 dark:bg-slate-950">
        <svg
          viewBox="0 0 520 260"
          onClick={handleSvgClick}
          className="w-full h-64 cursor-crosshair select-none"
          role="img"
          aria-label="Interactive Addis Ababa Sub-City and Woreda Tutor Radius Map"
        >
          {/* Subtle Topographic Grid */}
          <defs>
            <pattern id="muday-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.6"
                className="text-slate-300/70 dark:text-slate-800"
              />
            </pattern>
          </defs>
          <rect width="520" height="260" fill="url(#muday-grid)" />

          {/* Ring Road & Bole Road Schematic Vector Arteries */}
          <path
            d="M 30 220 Q 190 155 310 130 T 495 75"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            className="text-slate-200 dark:text-slate-800/90"
          />
          <path
            d="M 140 25 L 185 140 L 245 245"
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            className="text-slate-200 dark:text-slate-800/90"
          />

          {/* Addis Ababa Woreda Labels */}
          {WOREDAS.filter((w) => w.id < 2000).map((w) => {
            const wx = lngToX(w.lng);
            const wy = latToY(w.lat);
            const isSelected = w.id === selectedWoredaId;
            return (
              <g key={w.id}>
                <text
                  x={wx}
                  y={wy - 14}
                  textAnchor="middle"
                  className={`text-[10px] font-medium ${
                    isSelected
                      ? 'fill-emerald-800 dark:fill-emerald-300 font-semibold'
                      : 'fill-slate-500 dark:fill-slate-400'
                  }`}
                >
                  {w.name_en.split(' (')[0]}
                </text>
              </g>
            );
          })}

          {/* User Home Visit 5km Radius Circle */}
          <circle
            cx={userX}
            cy={userY}
            r="72"
            className="fill-emerald-500/10 stroke-emerald-600/50 dark:stroke-emerald-400/50"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />

          {/* Matched Tutor Fuzzed Zone Circles */}
          {matches.slice(0, 6).map(({ tutor, breakdown }) => {
            const tx = lngToX(tutor.lng);
            const ty = latToY(tutor.lat);
            return (
              <g
                key={tutor.user_id}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectTutor(tutor);
                }}
                className="cursor-pointer group"
              >
                <circle
                  cx={tx}
                  cy={ty}
                  r="14"
                  className="fill-amber-500/20 stroke-amber-600 dark:stroke-amber-400 transition-transform group-hover:scale-110"
                  strokeWidth="1.5"
                />
                <circle
                  cx={tx}
                  cy={ty}
                  r="5"
                  className="fill-amber-600 dark:fill-amber-400"
                />
                <rect
                  x={tx - 46}
                  y={ty + 16}
                  width="92"
                  height="18"
                  rx="4"
                  className="fill-slate-900/90 dark:fill-slate-800"
                />
                <text
                  x={tx}
                  y={ty + 28}
                  textAnchor="middle"
                  className="text-[9px] fill-white font-mono"
                >
                  {tutor.full_name.split(' ')[1] || tutor.full_name.split(' ')[0]} · {breakdown.total_score}pt
                </text>
              </g>
            );
          })}

          {/* Family Home Location Pin */}
          <g transform={`translate(${userX}, ${userY})`}>
            <circle r="9" className="fill-emerald-700 dark:fill-emerald-500 stroke-white stroke-2" />
            <circle r="3" className="fill-white" />
            <rect
              x="-44"
              y="-28"
              width="88"
              height="16"
              rx="4"
              className="fill-emerald-800"
            />
            <text
              x="0"
              y="-17"
              textAnchor="middle"
              className="text-[9px] fill-white font-semibold"
            >
              Family Home Pin
            </text>
          </g>
        </svg>

        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-white/90 dark:bg-slate-900/90 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-700 inline-block" />
              <span>Your Home Pin ({userLat.toFixed(3)}°N, {userLng.toFixed(3)}°E)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
              <span>Fuzzed Tutor Zone (~500m privacy ring)</span>
            </span>
          </div>
          <span className="font-mono text-[11px]">
            {matches.length} qualified tutors matched
          </span>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. SCORE BREAKDOWN MODAL ("WHY THIS TUTOR?" 9-FACTOR EXPLAINABILITY)       */
/* -------------------------------------------------------------------------- */
interface ScoreBreakdownModalProps {
  match: TutorMatchResult | null;
  onClose: () => void;
  onBookNow: (tutor: TutorProfile, isTrial: boolean) => void;
}

export const ScoreBreakdownModal: React.FC<ScoreBreakdownModalProps> = ({
  match,
  onClose,
  onBookNow,
}) => {
  if (!match) return null;
  const { tutor, breakdown } = match;

  const components = [
    { label: 'Distance Score (exp(-d/3.5))', weight: '30%', score: breakdown.distance_score, detail: `${breakdown.distance_band} (${breakdown.distance_km} km)` },
    { label: 'Subject & Grade Fit', weight: '20%', score: breakdown.subject_fit_score, detail: `${tutor.years_experience} yrs exp · Exam prep verified` },
    { label: 'Bayesian Rating ((v/(v+5))R + (5/(v+5))C)', weight: '15%', score: breakdown.rating_score, detail: `${tutor.rating_avg.toFixed(2)} avg (${tutor.rating_count} reviews → ${tutor.rating_bayes} Bayes)` },
    { label: 'Weekly Availability Overlap', weight: '10%', score: breakdown.availability_score, detail: `${tutor.availability.length} weekly slots covered` },
    { label: 'Budget Closeness Score', weight: '8%', score: breakdown.price_score, detail: `${tutor.hourly_rate_home} ETB/hr home · ${tutor.hourly_rate_online} ETB/hr online` },
    { label: 'Shared Teaching Language', weight: '7%', score: breakdown.language_score, detail: tutor.languages.map((l) => l.toUpperCase()).join(', ') },
    { label: 'Responsiveness & Speed', weight: '5%', score: breakdown.responsiveness_score, detail: `${Math.round(tutor.response_rate * 100)}% rate · ~${tutor.avg_response_minutes} min reply` },
    { label: 'Trust & Verification Tier', weight: '3%', score: breakdown.trust_score, detail: `Fayda ID + Subject Verified · ${tutor.completed_sessions} sessions` },
    { label: 'Cold-Start Freshness Boost', weight: '2%', score: breakdown.freshness_boost, detail: tutor.completed_sessions <= 5 ? 'New tutor fairness boost active' : 'Established tutor' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl my-8">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Muday Matching Algorithm · Wave {breakdown.wave} Candidate
            </p>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mt-0.5">
              {tutor.full_name} ({tutor.full_name_am})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {tutor.institution} · {tutor.education}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                {breakdown.total_score}
              </span>
              <span className="text-xs text-slate-400 font-mono">/100</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          {components.map((c) => (
            <div key={c.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  {c.label} <span className="text-slate-400 font-mono">({c.weight})</span>
                </span>
                <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                  {c.detail} · <strong className="text-slate-900 dark:text-white">{c.score}%</strong>
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 dark:bg-emerald-500 rounded-full"
                  style={{ width: `${Math.min(100, c.score)}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onBookNow(tutor, true);
            }}
            className="px-4 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Book 20-Min Trial (100 ETB)
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onBookNow(tutor, false);
            }}
            className="px-5 py-2 text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg transition-colors"
          >
            Proceed to Escrow Booking
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. BOOKING & CHAPA / TELEBIRR ESCROW CHECKOUT MODAL                        */
/* -------------------------------------------------------------------------- */
interface BookingCheckoutModalProps {
  tutor: TutorProfile | null;
  isTrialInitial: boolean;
  childName: string;
  defaultSubjectId: number;
  defaultLevelId: number;
  defaultWoredaId: number;
  showDiasporaUsd: boolean;
  onClose: () => void;
  onConfirmBooking: (bookingData: {
    tutor: TutorProfile;
    subject_id: number;
    level_id: number;
    mode: 'home_visit' | 'online';
    is_trial: boolean;
    package_sessions: 1 | 4 | 8 | 12;
    provider: PaymentProvider;
    address_text: string;
    starts_at: string;
    total_etb: number;
    transport_etb: number;
  }) => void;
}

export const BookingCheckoutModal: React.FC<BookingCheckoutModalProps> = ({
  tutor,
  isTrialInitial,
  childName,
  defaultSubjectId,
  defaultLevelId,
  defaultWoredaId,
  showDiasporaUsd,
  onClose,
  onConfirmBooking,
}) => {
  if (!tutor) return null;

  const [mode, setMode] = useState<'home_visit' | 'online'>(
    tutor.modes.includes('home_visit') ? 'home_visit' : 'online'
  );
  const [isTrial, setIsTrial] = useState(isTrialInitial);
  const [packageSessions, setPackageSessions] = useState<1 | 4 | 8 | 12>(
    isTrialInitial ? 1 : 4
  );
  const [subjectId, setSubjectId] = useState<number>(
    tutor.subject_ids.includes(defaultSubjectId)
      ? defaultSubjectId
      : tutor.subject_ids[0] || 101
  );
  const [provider, setProvider] = useState<PaymentProvider>(
    showDiasporaUsd ? 'card_diaspora' : 'telebirr'
  );
  const [addressText, setAddressText] = useState(
    'Bole Woreda 03, near Atlas Traffic Light, House #218'
  );
  const [selectedDate, setSelectedDate] = useState('2026-12-02T15:30:00+03:00');

  const hourlyRate =
    mode === 'home_visit' ? tutor.hourly_rate_home : tutor.hourly_rate_online;
  const sessionDurationHours = isTrial ? 0.5 : 1.5; // 20-30m trial or 90m standard session
  const discountPct =
    packageSessions === 12 ? 0.12 : packageSessions === 8 ? 0.08 : packageSessions === 4 ? 0.05 : 0;

  const baseLessonEtb = isTrial
    ? 100
    : Math.round(hourlyRate * sessionDurationHours * packageSessions * (1 - discountPct));
  const transportEtb =
    mode === 'home_visit' ? tutor.transport_fee * (isTrial ? 1 : packageSessions) : 0;
  const totalEtb = baseLessonEtb + transportEtb;

  const woredaObj = WOREDAS.find((w) => w.id === defaultWoredaId) || WOREDAS[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl my-8">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Escrow-Protected Booking · Student: {childName}
            </p>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mt-0.5">
              Book {tutor.full_name} ({tutor.full_name_am})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {/* Lesson Mode & Trial Switch */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Lesson Mode
              </label>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                {tutor.modes.includes('home_visit') && (
                  <button
                    type="button"
                    onClick={() => setMode('home_visit')}
                    className={`py-1.5 px-2.5 text-xs font-medium rounded-lg transition-colors ${
                      mode === 'home_visit'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Home Visit
                  </button>
                )}
                {tutor.modes.includes('online') && (
                  <button
                    type="button"
                    onClick={() => setMode('online')}
                    className={`py-1.5 px-2.5 text-xs font-medium rounded-lg transition-colors ${
                      mode === 'online'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Online 1:1
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Package or Trial
              </label>
              <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setIsTrial(true);
                    setPackageSessions(1);
                  }}
                  className={`py-1.5 text-xs font-medium rounded-lg transition-colors ${
                    isTrial
                      ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Trial
                </button>
                {([1, 4, 8] as const).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => {
                      setIsTrial(false);
                      setPackageSessions(cnt);
                    }}
                    className={`py-1.5 text-xs font-medium rounded-lg transition-colors ${
                      !isTrial && packageSessions === cnt
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {cnt}x
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Subject & Schedule Slot */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Subject
              </label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                {tutor.subject_ids.map((sid) => {
                  const s = SUBJECTS.find((item) => item.id === sid);
                  return (
                    <option key={sid} value={sid}>
                      {s?.name_en} ({s?.name_am})
                    </option>
                  );
                })}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                First Session Slot
              </label>
              <select
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="2026-12-02T15:30:00+03:00">Wed, Dec 2 · 3:30 PM (9:30 ከሰዓት)</option>
                <option value="2026-12-05T10:00:00+03:00">Sat, Dec 5 · 10:00 AM (4:00 ጠዋት)</option>
                <option value="2026-12-06T14:00:00+03:00">Sun, Dec 6 · 2:00 PM (8:00 ከሰዓት)</option>
              </select>
            </div>
          </div>

          {/* Home Address (if Home Visit) */}
          {mode === 'home_visit' && (
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Home Visit Landmark Address ({woredaObj.name_en}) — Revealed only after tutor acceptance
              </label>
              <input
                type="text"
                value={addressText}
                onChange={(e) => setAddressText(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
          )}

          {/* Ethiopian Payment Gateway Selector */}
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Escrow Payment Gateway (Funds held until session confirmed completed)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'telebirr', label: 'Telebirr', sub: 'Ethio Telecom' },
                  { id: 'chapa', label: 'Chapa Checkout', sub: 'All Local Banks' },
                  { id: 'cbe_birr', label: 'CBE Birr', sub: 'Commercial Bank' },
                  { id: 'card_diaspora', label: 'Diaspora Card', sub: 'USD / EUR Visa' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setProvider(p.id)}
                  className={`p-2.5 rounded-xl border text-left transition-colors ${
                    provider === p.id
                      ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/50 text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="text-xs font-semibold">{p.label}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">{p.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Escrow Price Summary */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>
                {isTrial
                  ? '20-Minute Trial Lesson'
                  : `${packageSessions}x Sessions (${sessionDurationHours}h each @ ${hourlyRate} ETB/hr)`}
              </span>
              <span className="font-mono tabular-nums">{formatCurrency(baseLessonEtb, showDiasporaUsd)}</span>
            </div>
            {mode === 'home_visit' && (
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Home Visit Transport Add-on ({tutor.transport_fee} ETB/visit)</span>
                <span className="font-mono tabular-nums">{formatCurrency(transportEtb, showDiasporaUsd)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Muday Platform Escrow Protection & 4-Digit Arrival PIN</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-medium">Included</span>
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between text-sm font-semibold text-slate-900 dark:text-white">
              <span>Total Held in Escrow</span>
              <span className="font-mono tabular-nums">{formatCurrency(totalEtb, showDiasporaUsd)}</span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirmBooking({
                tutor,
                subject_id: subjectId,
                level_id: defaultLevelId,
                mode,
                is_trial: isTrial,
                package_sessions: packageSessions,
                provider,
                address_text: mode === 'home_visit' ? addressText : 'Muday Online 1:1 Room',
                starts_at: selectedDate,
                total_etb: totalEtb,
                transport_etb: transportEtb,
              });
            }}
            className="px-5 py-2.5 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl transition-colors"
          >
            Pay & Hold in Escrow ({formatCurrency(totalEtb, showDiasporaUsd)})
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. ONLINE 1:1 LIVEKIT ROOM + INTERACTIVE WHITEBOARD MODAL                  */
/* -------------------------------------------------------------------------- */
interface OnlineClassroomModalProps {
  booking: BookingSession | null;
  onClose: () => void;
  onCompleteOnlineSession: (bookingId: string, progressNote: string) => void;
}

export const OnlineClassroomModal: React.FC<OnlineClassroomModalProps> = ({
  booking,
  onClose,
  onCompleteOnlineSession,
}) => {
  if (!booking) return null;

  const [micOn, setMicOn] = useState(true);
  const [videoOn, setVideoOn] = useState(true);
  const [lowBandwidthAudioOnly, setLowBandwidthAudioOnly] = useState(false);
  const [activeProblemIndex, setActiveProblemIndex] = useState(0);
  const [whiteboardLines, setWhiteboardLines] = useState<string[]>([
    'Step 1: Identify given vectors u = (3, -2) and v = (4, 6)',
    'Step 2: Dot product u · v = (3)(4) + (-2)(6) = 12 - 12 = 0',
    'Step 3: Since u · v = 0, vectors u and v are orthogonal (90°).',
  ]);
  const [newStepInput, setNewStepInput] = useState('');
  const [progressSummary, setProgressSummary] = useState(
    'Completed EUEE vector geometry & calculus derivatives drill. Student solved 8/9 practice problems accurately.'
  );

  const problems = [
    {
      title: 'EUEE Grade 12 Vector Orthogonality & Projection',
      prompt: 'If vector u = (3, -2) and v = (4, 6), prove orthogonality and find proj_v(w) for w = (2, 3).',
    },
    {
      title: 'Grade 8 Ministry Linear Inequality System',
      prompt: 'Solve 3x - 7 ≤ 11 and represent the solution set on the rational number line.',
    },
    {
      title: 'Freshman Logic Categorical Syllogism',
      prompt: 'Test the validity of: All engineers are analytical. Some artists are engineers. ∴ Some artists are analytical.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-5xl rounded-2xl bg-slate-900 border border-slate-800 text-slate-100 overflow-hidden shadow-2xl my-4">
        {/* Top Classroom Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-slate-950 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium">
              <span>Muday LiveKit 1:1 Room</span>
              <span>·</span>
              <span>Booking #{booking.id}</span>
              <span>·</span>
              <span>Escrow Held ({booking.price_etb} ETB)</span>
            </div>
            <h3 className="text-base font-semibold text-white">
              {booking.tutor_name} ↔ {booking.child_name}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setLowBandwidthAudioOnly(!lowBandwidthAudioOnly);
                if (!lowBandwidthAudioOnly) setVideoOn(false);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                lowBandwidthAudioOnly
                  ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                  : 'border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {lowBandwidthAudioOnly ? '3G Audio-Only Active' : 'Switch to 3G Low-Data Mode'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Split: Interactive Whiteboard (Left 8 cols) + Video & Session Complete (Right 4 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Interactive Shared Whiteboard */}
          <div className="lg:col-span-8 p-5 border-b lg:border-b-0 lg:border-r border-slate-800 flex flex-col justify-between bg-slate-900">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <PenTool className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    tldraw Collaborative Exam Whiteboard
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {problems.map((p, idx) => (
                    <button
                      key={p.title}
                      type="button"
                      onClick={() => setActiveProblemIndex(idx)}
                      className={`px-2.5 py-1 text-xs rounded-md transition-colors ${
                        activeProblemIndex === idx
                          ? 'bg-emerald-700 text-white font-medium'
                          : 'bg-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      Problem #{idx + 1}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setWhiteboardLines([])}
                    className="p-1.5 text-slate-400 hover:text-rose-400 rounded-md"
                    title="Clear board"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Active Problem Prompt */}
              <div className="mt-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <div className="text-xs font-semibold text-amber-400">
                  {problems[activeProblemIndex].title}
                </div>
                <p className="text-sm text-slate-200 mt-1">
                  {problems[activeProblemIndex].prompt}
                </p>
              </div>

              {/* Whiteboard Canvas Area */}
              <div className="mt-3 min-h-[210px] p-4 rounded-xl bg-slate-950/70 border border-slate-800 font-mono text-xs space-y-2.5">
                {whiteboardLines.length === 0 ? (
                  <p className="text-slate-500">
                    Whiteboard cleared. Type an equation or solution step below to broadcast to student...
                  </p>
                ) : (
                  whiteboardLines.map((line, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2.5 text-emerald-300 bg-emerald-950/30 border border-emerald-900/50 px-3 py-2 rounded-lg"
                    >
                      <span className="text-slate-500 select-none">{i + 1}.</span>
                      <span>{line}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Add Solution Step Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newStepInput.trim()) return;
                setWhiteboardLines([...whiteboardLines, newStepInput.trim()]);
                setNewStepInput('');
              }}
              className="mt-4 flex gap-2"
            >
              <input
                type="text"
                value={newStepInput}
                onChange={(e) => setNewStepInput(e.target.value)}
                placeholder="Write formula, Amharic explanation, or step on shared board..."
                className="flex-1 rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-xs text-white placeholder:text-slate-500"
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl transition-colors whitespace-nowrap"
              >
                Add to Board
              </button>
            </form>
          </div>

          {/* Right Column: Video Feeds & Session Completion */}
          <div className="lg:col-span-4 p-5 flex flex-col justify-between space-y-4 bg-slate-950/50">
            <div className="space-y-3">
              {/* Tutor Video Tile */}
              <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-900 aspect-video flex items-center justify-center">
                {videoOn && !lowBandwidthAudioOnly ? (
                  <img
                    src={booking.tutor_avatar}
                    alt={booking.tutor_name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center p-4">
                    <div className="w-12 h-12 rounded-full bg-emerald-800 text-white flex items-center justify-center mx-auto text-sm font-bold">
                      {booking.tutor_name.charAt(0)}
                    </div>
                    <p className="text-xs text-slate-400 mt-2">
                      {lowBandwidthAudioOnly ? '3G Audio-Only Stream Active (18 kbps)' : 'Camera Paused'}
                    </p>
                  </div>
                )}
                <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-slate-950/80 text-[11px] text-white">
                  {booking.tutor_name} (Tutor)
                </div>
              </div>

              {/* Controls Bar */}
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setMicOn(!micOn)}
                  className={`p-2.5 rounded-xl border transition-colors ${
                    micOn
                      ? 'bg-slate-800 border-slate-700 text-white'
                      : 'bg-rose-950 border-rose-800 text-rose-300'
                  }`}
                  title="Toggle Microphone"
                >
                  {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setVideoOn(!videoOn)}
                  className={`p-2.5 rounded-xl border transition-colors ${
                    videoOn
                      ? 'bg-slate-800 border-slate-700 text-white'
                      : 'bg-rose-950 border-rose-800 text-rose-300'
                  }`}
                  title="Toggle Camera"
                >
                  {videoOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                </button>
              </div>

              {/* Session Progress Note */}
              <div className="pt-2">
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Tutor Session Progress Note (Sent to Parent Timeline)
                </label>
                <textarea
                  rows={3}
                  value={progressSummary}
                  onChange={(e) => setProgressSummary(e.target.value)}
                  className="w-full rounded-xl bg-slate-900 border border-slate-800 p-2.5 text-xs text-slate-200"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onCompleteOnlineSession(booking.id, progressSummary);
                onClose();
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
            >
              Complete Lesson & Release Escrow
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. HOME VISIT GPS + 4-DIGIT PIN CHECK-IN & CHECK-OUT MODAL                 */
/* -------------------------------------------------------------------------- */
interface HomeCheckinModalProps {
  booking: BookingSession | null;
  onClose: () => void;
  onVerifyCheckin: (bookingId: string, distanceMeters: number) => void;
  onCompleteCheckout: (bookingId: string, progressNote: string) => void;
}

export const HomeCheckinModal: React.FC<HomeCheckinModalProps> = ({
  booking,
  onClose,
  onVerifyCheckin,
  onCompleteCheckout,
}) => {
  if (!booking) return null;

  const [pinInput, setPinInput] = useState(booking.checkin_pin);
  const [pinError, setPinError] = useState('');
  const [simulatedGpsMeters, setSimulatedGpsMeters] = useState(18);
  const [progressNote, setProgressNote] = useState(
    'Covered Grade 8 Ministry Mathematics unit on linear equations and circle geometry theorems. Homework assigned: page 42 #1-15.'
  );

  const isCheckedIn = Boolean(booking.checkin_at);

  const handleCheckinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() !== booking.checkin_pin) {
      setPinError(`Invalid PIN. Ask parent at home for 4-digit PIN (${booking.checkin_pin}).`);
      return;
    }
    setPinError('');
    onVerifyCheckin(booking.id, simulatedGpsMeters);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Muday Child Safety & Home Visit Verification
            </p>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mt-0.5">
              {isCheckedIn ? 'Home Lesson In Progress — Check-Out' : 'Home Arrival GPS + PIN Check-In'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 space-y-1">
            <div className="font-semibold text-slate-900 dark:text-white">
              {booking.child_name} · {booking.woreda_name}
            </div>
            <div className="text-slate-600 dark:text-slate-400">
              Booked Address: {booking.address_text}
            </div>
            <div className="text-emerald-700 dark:text-emerald-400 font-mono">
              GPS Distance to Booked Home Pin: {simulatedGpsMeters} meters (Verified &lt; 100m threshold)
            </div>
          </div>

          {!isCheckedIn ? (
            <form onSubmit={handleCheckinSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Enter 4-Digit Parent Arrival PIN (Parent displays <span className="font-mono font-bold">{booking.checkin_pin}</span> on their app)
                </label>
                <input
                  type="text"
                  maxLength={4}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-base font-mono tracking-widest text-slate-900 dark:text-white"
                />
                {pinError && <p className="text-rose-600 text-xs mt-1">{pinError}</p>}
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl transition-colors"
                >
                  Verify GPS + PIN & Start Timer
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200">
                Checked in at {new Date(booking.checkin_at!).toLocaleTimeString()} ({booking.checkin_distance_m || 18}m from home pin). Parent adult presence confirmed.
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Session Progress Report (Added to Parent Dashboard Timeline)
                </label>
                <textarea
                  rows={3}
                  value={progressNote}
                  onChange={(e) => setProgressNote(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onCompleteCheckout(booking.id, progressNote);
                    onClose();
                  }}
                  className="px-5 py-2.5 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl transition-colors"
                >
                  Check Out & Release Escrow ({booking.price_etb} ETB)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. VERIFIED-SESSION RATING & REVIEW MODAL                                  */
/* -------------------------------------------------------------------------- */
interface ReviewModalProps {
  booking: BookingSession | null;
  onClose: () => void;
  onSubmitReview: (data: {
    booking_id: string;
    tutor_id: string;
    rating: number;
    tags: string[];
    comment: string;
  }) => void;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({
  booking,
  onClose,
  onSubmitReview,
}) => {
  if (!booking) return null;

  const [rating, setRating] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>([
    'Punctual',
    'Clear explanations',
    'Well prepared',
  ]);
  const [comment, setComment] = useState(
    'Very patient and structured lesson! Our child understood the key exam concepts clearly.'
  );

  const availableTags = [
    'Punctual',
    'Patient',
    'Clear explanations',
    'Well prepared',
    'Exam specialist',
    'Great with kids',
  ];

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Verified Completed Session #{booking.id}
            </p>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white mt-0.5">
              Rate & Review {booking.tutor_name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {/* 1-5 Star Selector */}
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Overall Rating (Updates Bayesian Ranking Score)
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300 dark:text-slate-700'
                    }`}
                  />
                </button>
              ))}
              <span className="text-sm font-semibold font-mono ml-2">{rating}.0 / 5.0</span>
            </div>
          </div>

          {/* Feedback Tags */}
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Session Strengths
            </label>
            <div className="flex flex-wrap gap-1.5">
              {availableTags.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`px-2.5 py-1 text-xs rounded-lg border transition-colors ${
                      active
                        ? 'bg-emerald-700 border-emerald-700 text-white font-medium'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Written Comment */}
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Public Review for Other Ethiopian Families
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            Skip
          </button>
          <button
            type="button"
            onClick={() => {
              onSubmitReview({
                booking_id: booking.id,
                tutor_id: booking.tutor_id,
                rating,
                tags: selectedTags,
                comment,
              });
              onClose();
            }}
            className="px-5 py-2 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl transition-colors"
          >
            Publish Verified Review
          </button>
        </div>
      </div>
    </div>
  );
};
