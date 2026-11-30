import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  FileCheck,
  Filter,
  Globe,
  GraduationCap,
  HeartHandshake,
  Home,
  Lock,
  MapPin,
  MessageSquare,
  Moon,
  Plus,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Sun,
  TrendingUp,
  Upload,
  UserCheck,
  Users,
  Video,
  Wallet,
} from 'lucide-react';
import {
  BookingSession,
  ChatMessage,
  ChildProfile,
  GroupClassItem,
  HomeworkQuestion,
  LanguageCode,
  OpenTutorRequest,
  PaymentProvider,
  ReviewItem,
  SafetyReport,
  StudyResource,
  TeachingMode,
  TutorMatchResult,
  TutorProfile,
  TutorType,
  UserRole,
} from './types/muday';
import {
  HERO_IMAGE_PATH,
  INITIAL_BOOKINGS,
  INITIAL_CHILDREN,
  INITIAL_GROUP_CLASSES,
  INITIAL_MESSAGES,
  INITIAL_OPEN_REQUESTS,
  INITIAL_QUESTIONS,
  INITIAL_REPORTS,
  INITIAL_RESOURCES,
  INITIAL_REVIEWS,
  INITIAL_TUTORS,
  LEVELS,
  REGIONS,
  SUBJECT_CATEGORIES,
  SUBJECTS,
  WOREDAS,
  ZONES,
} from './data/seedData';
import {
  computeBayesianRating,
  runMatchingAlgorithm,
} from './utils/matchingAlgorithm';
import {
  formatCurrency,
  formatEthiopianDateTime,
  TRANSLATIONS,
} from './utils/ethiopianCalendar';
import {
  BookingCheckoutModal,
  EthiopiaWoredaMap,
  HomeCheckinModal,
  OnlineClassroomModal,
  ReviewModal,
  ScoreBreakdownModal,
} from './components/MudayModals';
import {
  OfflineIndicator,
  PWAInstallButton,
} from './components/PWAInstallButton';

type ActiveTab = 'find' | 'bookings' | 'messages' | 'extras' | 'workspace';

export function App() {
  // Global Preferences & Role
  const [lang, setLang] = useState<LanguageCode>('en');
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [activeRole, setActiveRole] = useState<UserRole>('parent');
  const [activeTab, setActiveTab] = useState<ActiveTab>('find');
  const [useEthiopianCalendar, setUseEthiopianCalendar] = useState<boolean>(true);
  const [useEthiopianTime, setUseEthiopianTime] = useState<boolean>(true);
  const [showDiasporaUsd, setShowDiasporaUsd] = useState<boolean>(false);

  // Core Stateful Entities
  const [tutors, setTutors] = useState<TutorProfile[]>(INITIAL_TUTORS);
  const [childrenList, setChildrenList] = useState<ChildProfile[]>(INITIAL_CHILDREN);
  const [bookings, setBookings] = useState<BookingSession[]>(INITIAL_BOOKINGS);
  const [openRequests, setOpenRequests] = useState<OpenTutorRequest[]>(INITIAL_OPEN_REQUESTS);
  const [reviews, setReviews] = useState<ReviewItem[]>(INITIAL_REVIEWS);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [resources, setResources] = useState<StudyResource[]>(INITIAL_RESOURCES);
  const [questions, setQuestions] = useState<HomeworkQuestion[]>(INITIAL_QUESTIONS);
  const [groupClasses, setGroupClasses] = useState<GroupClassItem[]>(INITIAL_GROUP_CLASSES);
  const [reports, setReports] = useState<SafetyReport[]>(INITIAL_REPORTS);

  // Phone OTP Auth Banner / Drawer State
  const [loggedInUserPhone, setLoggedInUserPhone] = useState<string>('+251 911 234 567');
  const [showOtpModal, setShowOtpModal] = useState<boolean>(false);
  const [otpPhoneInput, setOtpPhoneInput] = useState<string>('+251 911 234 567');
  const [otpCodeInput, setOtpCodeInput] = useState<string>('8429');

  // Find a Tutor Filter & Wizard State
  const [selectedChildId, setSelectedChildId] = useState<string>(INITIAL_CHILDREN[0].id);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number>(0); // 0 = All
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<number[]>([101]); // Math default
  const [selectedLevelId, setSelectedLevelId] = useState<number>(3); // Grade 5-8 default
  const [modePref, setModePref] = useState<'home_visit' | 'online' | 'either'>('home_visit');
  const [selectedRegionId, setSelectedRegionId] = useState<number>(1);
  const [selectedWoredaId, setSelectedWoredaId] = useState<number>(1001); // Bole Atlas
  const [userLat, setUserLat] = useState<number>(8.9978);
  const [userLng, setUserLng] = useState<number>(38.7867);
  const [budgetMin, setBudgetMin] = useState<number>(150);
  const [budgetMax, setBudgetMax] = useState<number>(400);
  const [preferredGender, setPreferredGender] = useState<'any' | 'male' | 'female'>('any');
  const [preferredLanguages, setPreferredLanguages] = useState<LanguageCode[]>(['am', 'en']);
  const [selectedTutorTypes, setSelectedTutorTypes] = useState<TutorType[]>([]);
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(true);
  const [relaxWave3, setRelaxWave3] = useState<boolean>(false);
  const [requestNote, setRequestNote] = useState<string>(
    'Looking for structured Grade 8 Ministry exam prep with past paper practice.'
  );

  // Modals State
  const [inspectedMatch, setInspectedMatch] = useState<TutorMatchResult | null>(null);
  const [checkoutTutor, setCheckoutTutor] = useState<TutorProfile | null>(null);
  const [checkoutIsTrial, setCheckoutIsTrial] = useState<boolean>(false);
  const [activeClassroomBooking, setActiveClassroomBooking] = useState<BookingSession | null>(null);
  const [activeCheckinBooking, setActiveCheckinBooking] = useState<BookingSession | null>(null);
  const [activeReviewBooking, setActiveReviewBooking] = useState<BookingSession | null>(null);
  const [previewResource, setPreviewResource] = useState<StudyResource | null>(null);

  // Add Child Form State
  const [showAddChildForm, setShowAddChildForm] = useState<boolean>(false);
  const [newChildName, setNewChildName] = useState<string>('');
  const [newChildLevelId, setNewChildLevelId] = useState<number>(3);
  const [newChildSchool, setNewChildSchool] = useState<string>('');
  const [newChildGoals, setNewChildGoals] = useState<string>('');

  // Chat State
  const [activeChatBookingId, setActiveChatBookingId] = useState<string>('bk-101');
  const [chatInput, setChatInput] = useState<string>('');

  // Homework Q&A State
  const [newQuestionText, setNewQuestionText] = useState<string>('');
  const [newQuestionSubjectId, setNewQuestionSubjectId] = useState<number>(101);
  const [newQuestionTip, setNewQuestionTip] = useState<number>(40);
  const [answerDrafts, setAnswerDrafts] = useState<Record<string, string>>({});

  // Sponsorship / Donor Wallet State
  const [scholarshipPoolEtb, setScholarshipPoolEtb] = useState<number>(18450);
  const [donationAmountEtb, setDonationAmountEtb] = useState<number>(500);

  // Tutor Application Form State (in Workspace tab when role = tutor)
  const [appFullName, setAppFullName] = useState<string>('Yared Solomon (ያሬድ ሰለሞን)');
  const [appTutorType, setAppTutorType] = useState<TutorType>('topper_student');
  const [appInstitution, setAppInstitution] = useState<string>('Addis Ababa University (AAiT)');
  const [appEducation, setAppEducation] = useState<string>('B.Sc. Computer Engineering (CGPA 3.92)');
  const [appRateHome, setAppRateHome] = useState<number>(250);
  const [appRateOnline, setAppRateOnline] = useState<number>(200);
  const [appRadiusKm, setAppRadiusKm] = useState<number>(6);
  const [appIsMinor, setAppIsMinor] = useState<boolean>(false);
  const [appSubmittedToast, setAppSubmittedToast] = useState<string>('');

  // Admin Platform Settings State
  const [standardCommissionPct, setStandardCommissionPct] = useState<number>(15);
  const [topperCommissionPct, setTopperCommissionPct] = useState<number>(10);
  const [auditLogs, setAuditLogs] = useState<string[]>([
    '2026-11-30 08:40 · Admin verified Fayda ID & AAU transcript for Selamawit Tesfaye (Topper badge granted)',
    '2026-11-29 17:15 · Weekly Telebirr payout batch executed: 42,800 ETB disbursed across 14 tutors',
  ]);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string>('');
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 4500);
  };

  // Sync Dark Mode class on <html>
  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    if (next) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const t = TRANSLATIONS[lang];

  // Run Matching Algorithm over current criteria
  const matchedTutors = useMemo(() => {
    return runMatchingAlgorithm(
      tutors,
      {
        subject_ids: selectedSubjectIds.length > 0 ? selectedSubjectIds : [101],
        level_id: selectedLevelId,
        mode_pref: modePref,
        lat: userLat,
        lng: userLng,
        woreda_id: selectedWoredaId,
        budget_min: budgetMin,
        budget_max: budgetMax,
        preferred_gender: preferredGender,
        preferred_languages: preferredLanguages,
        tutor_type_pref: selectedTutorTypes,
        verified_only: verifiedOnly,
        schedule_days: [6, 0],
        is_dense_city: selectedRegionId === 1,
      },
      relaxWave3
    );
  }, [
    tutors,
    selectedSubjectIds,
    selectedLevelId,
    modePref,
    userLat,
    userLng,
    selectedWoredaId,
    budgetMin,
    budgetMax,
    preferredGender,
    preferredLanguages,
    selectedTutorTypes,
    verifiedOnly,
    selectedRegionId,
    relaxWave3,
  ]);

  // Handle Child Selection
  const handleSelectChild = (child: ChildProfile) => {
    setSelectedChildId(child.id);
    setSelectedLevelId(child.level_id);
  };

  // Handle Location Woreda Change
  const handleSelectWoreda = (woredaId: number) => {
    setSelectedWoredaId(woredaId);
    const found = WOREDAS.find((w) => w.id === woredaId);
    if (found) {
      setUserLat(found.lat);
      setUserLng(found.lng);
      const z = ZONES.find((zone) => zone.id === found.zone_id);
      if (z) setSelectedRegionId(z.region_id);
    }
  };

  // Handle Post Open Request
  const handlePostOpenRequest = () => {
    const child = childrenList.find((c) => c.id === selectedChildId) || childrenList[0];
    const newReq: OpenTutorRequest = {
      id: `req-${Math.floor(600 + Math.random() * 399)}`,
      requester_name: 'Tigist Alemu',
      child_id: child.id,
      child_name: child.name,
      subject_ids: selectedSubjectIds,
      level_id: selectedLevelId,
      mode_pref: modePref,
      woreda_id: selectedWoredaId,
      lat: userLat,
      lng: userLng,
      budget_min: budgetMin,
      budget_max: budgetMax,
      preferred_gender: preferredGender,
      preferred_languages: preferredLanguages,
      tutor_type_pref: selectedTutorTypes,
      verified_only: verifiedOnly,
      schedule_days: [6, 0],
      schedule_window: 'Sat/Sun 3:00 PM – 5:00 PM (9:00 – 11:00 ከሰዓት)',
      package_sessions: 4,
      note: requestNote,
      status: 'matched',
      created_at: new Date().toISOString(),
      matches: matchedTutors.slice(0, 10),
    };
    setOpenRequests([newReq, ...openRequests]);
    triggerToast(
      `Open Request #${newReq.id} broadcasted! Wave 1 notified top ${Math.min(5, matchedTutors.length)} matched tutors via SMS & Telegram.`
    );
  };

  // Handle Confirm Escrow Booking
  const handleConfirmBooking = (data: {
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
  }) => {
    const child = childrenList.find((c) => c.id === selectedChildId) || childrenList[0];
    const woreda = WOREDAS.find((w) => w.id === selectedWoredaId) || WOREDAS[0];
    const pin = Math.floor(1000 + Math.random() * 9000).toString();
    const newBookingId = `bk-${Math.floor(104 + bookings.length)}`;

    const newBooking: BookingSession = {
      id: newBookingId,
      student_name: 'Tigist Alemu (Parent)',
      child_name: child.name,
      tutor_id: data.tutor.user_id,
      tutor_name: data.tutor.full_name,
      tutor_avatar: data.tutor.avatar_url,
      subject_id: data.subject_id,
      level_id: data.level_id,
      mode: data.mode,
      is_trial: data.is_trial,
      package_sessions: data.package_sessions,
      starts_at: data.starts_at,
      ends_at: '2026-12-02T17:00:00+03:00',
      woreda_name: data.mode === 'home_visit' ? woreda.name_en : 'Online 1:1 Room',
      address_text: data.address_text,
      address_lat: userLat,
      address_lng: userLng,
      checkin_pin: pin,
      price_etb: data.total_etb,
      transport_fee_etb: data.transport_etb,
      commission_rate: data.tutor.badge_topper ? topperCommissionPct / 100 : standardCommissionPct / 100,
      currency: showDiasporaUsd ? 'USD' : 'ETB',
      status: 'paid',
      payment_status: 'held',
      payment_provider: data.provider,
      payment_ref: `${data.provider.toUpperCase()}-ET-${Math.floor(100000 + Math.random() * 899999)}`,
      room_url: data.mode === 'online' ? `https://muday.et/room/${newBookingId}` : undefined,
    };

    setBookings([newBooking, ...bookings]);
    setCheckoutTutor(null);
    setActiveTab('bookings');
    triggerToast(
      `Booking #${newBookingId} confirmed! ${data.total_etb} ETB held in ${data.provider.toUpperCase()} escrow. Home check-in PIN: ${pin}`
    );
  };

  // Handle Home Check-in Verification
  const handleVerifyCheckin = (bookingId: string, distanceMeters: number) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'in_progress',
              checkin_at: new Date().toISOString(),
              checkin_distance_m: distanceMeters,
            }
          : b
      )
    );
    setActiveCheckinBooking((prev) =>
      prev && prev.id === bookingId
        ? {
            ...prev,
            status: 'in_progress',
            checkin_at: new Date().toISOString(),
            checkin_distance_m: distanceMeters,
          }
        : prev
    );
    triggerToast(`GPS (${distanceMeters}m) + 4-digit PIN verified! Lesson timer started.`);
  };

  // Handle Session Completion & Escrow Release
  const handleCompleteSession = (bookingId: string, progressNote: string) => {
    const targetBooking = bookings.find((b) => b.id === bookingId);
    if (!targetBooking) return;

    const netPayout = Math.round(
      targetBooking.price_etb * (1 - targetBooking.commission_rate)
    );

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'completed',
              payment_status: 'released',
              checkout_at: new Date().toISOString(),
              progress_note: progressNote,
            }
          : b
      )
    );

    setTutors((prev) =>
      prev.map((tut) =>
        tut.user_id === targetBooking.tutor_id
          ? {
              ...tut,
              completed_sessions: tut.completed_sessions + 1,
              wallet_balance_etb: tut.wallet_balance_etb + netPayout,
            }
          : tut
      )
    );

    triggerToast(
      `Lesson #${bookingId} completed! Escrow released: ${netPayout} ETB credited to ${targetBooking.tutor_name}'s wallet.`
    );
  };

  // Handle Verified Review Submission
  const handleSubmitReview = (data: {
    booking_id: string;
    tutor_id: string;
    rating: number;
    tags: string[];
    comment: string;
  }) => {
    const newRev: ReviewItem = {
      id: `rev-${reviews.length + 10}`,
      booking_id: data.booking_id,
      reviewer_name: 'Tigist Alemu (Verified Parent)',
      tutor_id: data.tutor_id,
      rating: data.rating,
      tags: data.tags,
      comment: data.comment,
      created_at: 'Just now',
    };
    setReviews([newRev, ...reviews]);

    setBookings((prev) =>
      prev.map((b) => (b.id === data.booking_id ? { ...b, reviewed: true } : b))
    );

    // Recompute tutor Bayesian rating
    setTutors((prev) =>
      prev.map((tut) => {
        if (tut.user_id !== data.tutor_id) return tut;
        const newCount = tut.rating_count + 1;
        const newAvg = Number(
          ((tut.rating_avg * tut.rating_count + data.rating) / newCount).toFixed(2)
        );
        const newBayes = computeBayesianRating(newAvg, newCount);
        return {
          ...tut,
          rating_avg: newAvg,
          rating_count: newCount,
          rating_bayes: newBayes,
        };
      })
    );

    triggerToast('Verified review published! Tutor Bayesian rating score updated.');
  };

  // Handle Anti-Circumvention Chat Send
  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    // Scan for Ethiopian phone numbers (+251, 09..., 07...) or @telegram handles
    const phoneRegex = /(\+251\s?\d{2,9}|0[79]\d{8}|@[a-zA-Z0-9_]{4,})/g;
    const hasBlockedContact = phoneRegex.test(chatInput);
    const sanitizedBody = chatInput.replace(
      phoneRegex,
      '[MASKED CONTACT — Protected by Muday Escrow]'
    );

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      booking_id: activeChatBookingId,
      sender_role: activeRole === 'tutor' ? 'tutor' : 'parent',
      sender_name:
        activeRole === 'tutor' ? 'Selamawit Tesfaye (Tutor)' : 'Tigist Alemu (Parent)',
      body: sanitizedBody,
      masked_warning: hasBlockedContact,
      created_at: new Date().toISOString(),
    };

    setMessages([...messages, newMsg]);
    setChatInput('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-20 md:pb-10">
      {/* 1. STRICT 3-ZONE TOP BAR CONTRACT */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-8 px-4 sm:px-8 py-3.5 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('find');
          }}
          className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 font-display"
        >
          {t.brandName}
        </a>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
          <button
            type="button"
            onClick={() => setActiveTab('find')}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 ${
              activeTab === 'find'
                ? 'text-emerald-700 dark:text-emerald-400 underline underline-offset-8 decoration-2'
                : ''
            }`}
          >
            {t.navFindTutor}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('bookings')}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 ${
              activeTab === 'bookings'
                ? 'text-emerald-700 dark:text-emerald-400 underline underline-offset-8 decoration-2'
                : ''
            }`}
          >
            {t.navSessions} ({bookings.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('messages')}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 ${
              activeTab === 'messages'
                ? 'text-emerald-700 dark:text-emerald-400 underline underline-offset-8 decoration-2'
                : ''
            }`}
          >
            {t.navMessages}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('extras')}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 ${
              activeTab === 'extras'
                ? 'text-emerald-700 dark:text-emerald-400 underline underline-offset-8 decoration-2'
                : ''
            }`}
          >
            {t.navExtras}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('workspace')}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 ${
              activeTab === 'workspace'
                ? 'text-emerald-700 dark:text-emerald-400 underline underline-offset-8 decoration-2'
                : ''
            }`}
          >
            {t.navAdmin}
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveTab('find');
              handlePostOpenRequest();
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            {t.ctaPostRequest}
          </button>
        </div>
      </header>

      {/* WORKSPACE UTILITY & LOCALIZATION TOOLBAR (Below Header per §2 Top Bar Contract) */}
      <div className="bg-slate-100/80 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-8 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Role Switcher */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Active View:
            </span>
            <div className="inline-flex items-center gap-1 p-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl">
              {(
                [
                  { id: 'parent', label: t.roleParent },
                  { id: 'tutor', label: t.roleTutor },
                  { id: 'admin', label: t.roleAdmin },
                ] as const
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setActiveRole(r.id);
                    if (r.id === 'tutor' || r.id === 'admin') {
                      setActiveTab('workspace');
                    } else {
                      setActiveTab('find');
                    }
                  }}
                  className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    activeRole === r.id
                      ? 'bg-emerald-700 text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Language, Ethiopian Calendar, Diaspora Currency, OTP Login & PWA Install */}
          <div className="flex flex-wrap items-center gap-2">
            {/* 4 Ethiopian Languages Selector */}
            <div className="inline-flex items-center gap-0.5 p-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl">
              {(
                [
                  { code: 'en', label: 'EN' },
                  { code: 'am', label: 'አማ' },
                  { code: 'ti', label: 'ትግ' },
                  { code: 'om', label: 'OM' },
                ] as const
              ).map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLang(item.code)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                    lang === item.code
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Ethiopian Calendar & Time Toggle */}
            <button
              type="button"
              onClick={() => {
                setUseEthiopianCalendar(!useEthiopianCalendar);
                setUseEthiopianTime(!useEthiopianTime);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 ${
                useEthiopianCalendar
                  ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              {useEthiopianCalendar ? t.ethiopianCalendar : t.gregorianCalendar}
            </button>

            {/* Diaspora USD / ETB Toggle */}
            <button
              type="button"
              onClick={() => setShowDiasporaUsd(!showDiasporaUsd)}
              className={`px-3 py-1.5 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 ${
                showDiasporaUsd
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              {showDiasporaUsd ? 'USD / ETB Dual' : 'ETB (ብር)'}
            </button>

            {/* SMS OTP Account Verification Trigger */}
            <button
              type="button"
              onClick={() => setShowOtpModal(true)}
              className="px-3 py-1.5 text-xs font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300 hover:border-emerald-500 transition-colors whitespace-nowrap shrink-0"
            >
              OTP: {loggedInUserPhone}
            </button>

            {/* PWA Install Prompt Button */}
            <PWAInstallButton />

            {/* Light / Dark Mode Switch */}
            <button
              type="button"
              onClick={toggleDarkMode}
              className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 transition-colors"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* TOAST BANNER */}
      {toastMessage && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-8 pt-4">
          <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-emerald-900 text-white text-xs font-medium shadow-md">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{toastMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setToastMessage('')}
              className="text-emerald-200 hover:text-white text-xs underline"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* MAIN CONTENT VIEWPORT (1440px Baseline Container) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 space-y-8">
        {/* ===================================================================== */}
        {/* TAB 1: FIND A TUTOR, HERO, POSTGIS MAP & RANKED MATCHING ENGINE        */}
        {/* ===================================================================== */}
        {activeTab === 'find' && (
          <>
            {/* Editorial 2-Column Hero Split */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                    <span>{t.brandSubtitle}</span>
                    <span aria-hidden="true">·</span>
                    <span>{t.escrowProtected}</span>
                    <span aria-hidden="true">·</span>
                    <span>{t.pinVerified}</span>
                  </div>

                  <h1
                    className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight"
                    style={{ textWrap: 'balance' }}
                  >
                    {t.heroTitle}
                  </h1>

                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                    {t.heroSubtitle}
                  </p>
                </div>

                {/* Child Profiles Strip (Manage Multiple Children per docs/01) */}
                <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      1. Select Student / Child Profile:
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowAddChildForm(!showAddChildForm)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Child Profile</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {childrenList.map((child) => {
                      const isSelected = child.id === selectedChildId;
                      const levelObj = LEVELS.find((l) => l.id === child.level_id);
                      return (
                        <button
                          key={child.id}
                          type="button"
                          onClick={() => handleSelectChild(child)}
                          className={`p-3.5 rounded-xl border text-left transition-colors ${
                            isSelected
                              ? 'border-emerald-600 bg-emerald-50/60 dark:bg-emerald-950/40'
                              : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-900 dark:text-white">
                              {child.name}
                            </span>
                            <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                              {isSelected ? 'Selected' : 'Switch'}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                            {levelObj?.name_en} · {child.school}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {showAddChildForm && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!newChildName.trim()) return;
                        const created: ChildProfile = {
                          id: `child-${Date.now()}`,
                          parent_id: 'parent-1',
                          name: newChildName.trim(),
                          birth_year: 2013,
                          level_id: newChildLevelId,
                          school: newChildSchool.trim() || 'Addis Ababa Academy',
                          goals: newChildGoals.trim() || 'Improve national exam grades',
                        };
                        setChildrenList([...childrenList, created]);
                        setSelectedChildId(created.id);
                        setSelectedLevelId(created.level_id);
                        setNewChildName('');
                        setShowAddChildForm(false);
                        triggerToast(`Added child profile for ${created.name}`);
                      }}
                      className="mt-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-3 gap-3"
                    >
                      <input
                        type="text"
                        required
                        placeholder="Child full name (e.g.Bruck)"
                        value={newChildName}
                        onChange={(e) => setNewChildName(e.target.value)}
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs"
                      />
                      <select
                        value={newChildLevelId}
                        onChange={(e) => setNewChildLevelId(Number(e.target.value))}
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs"
                      >
                        {LEVELS.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.name_en}
                          </option>
                        ))}
                      </select>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="School name"
                          value={newChildSchool}
                          onChange={(e) => setNewChildSchool(e.target.value)}
                          className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs"
                        />
                        <button
                          type="submit"
                          className="px-3 py-1.5 text-xs font-semibold bg-emerald-700 text-white rounded-lg"
                        >
                          Save
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>

              {/* Hero Right Photographic Card */}
              <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 min-h-[280px]">
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Ethiopian home tutoring session in Addis Ababa"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent p-6 flex flex-col justify-end">
                  <p className="text-xs font-medium text-amber-300">
                    Fayda National ID & Subject Verified Educators
                  </p>
                  <p className="text-base font-semibold text-white mt-1">
                    “Memhir Abebe raised our son’s Grade 12 EUEE Physics score from 64% to 91% in 8 weeks.”
                  </p>
                  <div className="flex items-center gap-2 text-xs text-slate-300 mt-2">
                    <span>Ato Yohannes Mekuria</span>
                    <span>·</span>
                    <span>Parent in Bole Sub-City, Addis Ababa</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Full-Width 4-Column Quantitative Proof Strip */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Vetted Ethiopian Tutors
                </div>
                <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                  100% Fayda ID Checked
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Addis Ababa, Hawassa, Bahir Dar, Mekelle, Adama & Jimma
                </div>
              </div>
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Home Visit Child Safety
                </div>
                <div className="text-xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-1">
                  GPS + 4-Digit PIN
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Parent arrival code & &lt;100m GPS check-in required
                </div>
              </div>
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Escrow Payment Protection
                </div>
                <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                  Telebirr & Chapa
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Funds held in escrow until lesson confirmed completed
                </div>
              </div>
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Request Fill & Match Time
                </div>
                <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                  &lt; 12 Minutes Median
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  9-factor PostGIS + Bayesian rating ranking engine
                </div>
              </div>
            </section>

            {/* CLEAN "FIND A TUTOR" WIZARD & MATCHING WORKSPACE */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left 5 Columns: The Clean Find a Tutor Request Builder (docs/01 §B) */}
              <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
                <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    Find & Match a Tutor (ውጤታማ አስጠኚ መፈለጊያ)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Configure subject, mode, woreda location, and budget to rank live candidates
                  </p>
                </div>

                {/* Step 2: Grade Level & Subject Category */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      2. Grade Level / Academic Stage
                    </label>
                    <select
                      value={selectedLevelId}
                      onChange={(e) => setSelectedLevelId(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    >
                      {LEVELS.map((lvl) => (
                        <option key={lvl.id} value={lvl.id}>
                          {lvl.name_en} ({lvl.name_am})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Category Filter
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedCategoryId(0)}
                        className={`px-2.5 py-1 text-xs rounded-lg border transition-colors ${
                          selectedCategoryId === 0
                            ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 font-medium'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        All Subjects
                      </button>
                      {SUBJECT_CATEGORIES.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setSelectedCategoryId(cat.id)}
                          className={`px-2.5 py-1 text-xs rounded-lg border transition-colors ${
                            selectedCategoryId === cat.id
                              ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 font-medium'
                              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {cat.name_en.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Select Subject(s)
                    </label>
                    <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1">
                      {SUBJECTS.filter(
                        (s) => selectedCategoryId === 0 || s.category_id === selectedCategoryId
                      ).map((subj) => {
                        const isSelected = selectedSubjectIds.includes(subj.id);
                        return (
                          <button
                            key={subj.id}
                            type="button"
                            onClick={() => {
                              setSelectedSubjectIds((prev) =>
                                prev.includes(subj.id)
                                  ? prev.length > 1
                                    ? prev.filter((id) => id !== subj.id)
                                    : prev
                                  : [...prev, subj.id]
                              );
                            }}
                            className={`px-2.5 py-1.5 text-xs rounded-lg border transition-colors text-left ${
                              isSelected
                                ? 'bg-emerald-700 border-emerald-700 text-white font-medium'
                                : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                            }`}
                          >
                            {lang === 'am' ? subj.name_am : subj.name_en}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Step 3: Teaching Mode */}
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    3. Lesson Mode
                  </label>
                  <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                    {(
                      [
                        { id: 'home_visit', label: t.modeHomeVisit },
                        { id: 'online', label: t.modeOnline },
                        { id: 'either', label: t.modeEither },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setModePref(m.id)}
                        className={`py-2 px-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                          modePref === m.id
                            ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Step 4: Woreda / Sub-City Location */}
                {modePref !== 'online' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      4. Home Visit Sub-City / Woreda (PostGIS ST_DWithin Radius)
                    </label>
                    <select
                      value={selectedWoredaId}
                      onChange={(e) => handleSelectWoreda(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    >
                      {WOREDAS.map((w) => (
                        <option key={w.id} value={w.id}>
                          {w.name_en} — {w.name_am}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Step 5: Budget Range & Tutor Preferences */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      5. Max Hourly Budget
                    </span>
                    <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                      Up to {formatCurrency(budgetMax, showDiasporaUsd)} / hr
                    </span>
                  </div>
                  <input
                    type="range"
                    min={150}
                    max={500}
                    step={10}
                    value={budgetMax}
                    onChange={(e) => setBudgetMax(Number(e.target.value))}
                    className="w-full accent-emerald-700"
                  />

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                        Gender Preference
                      </label>
                      <select
                        value={preferredGender}
                        onChange={(e) =>
                          setPreferredGender(e.target.value as 'any' | 'male' | 'female')
                        }
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs"
                      >
                        <option value="any">Any Gender</option>
                        <option value="female">Female Tutor Only</option>
                        <option value="male">Male Tutor Only</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                        Educator Category
                      </label>
                      <select
                        value={selectedTutorTypes[0] || 'all'}
                        onChange={(e) =>
                          setSelectedTutorTypes(
                            e.target.value === 'all' ? [] : [e.target.value as TutorType]
                          )
                        }
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs"
                      >
                        <option value="all">All Verified Types</option>
                        <option value="certified_teacher">Certified Teacher</option>
                        <option value="topper_student">Topper Student (EUEE/AAU)</option>
                        <option value="university_student">University Student</option>
                        <option value="language_culture_expert">Heritage & Language</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Step 6: Submit Open Request (Triggers Wave 1 notifications) */}
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                  <input
                    type="text"
                    value={requestNote}
                    onChange={(e) => setRequestNote(e.target.value)}
                    placeholder="Specific learning goal or exam note for matched tutors..."
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handlePostOpenRequest}
                    className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors"
                  >
                    Broadcast Open Request to Top Matches (Wave 1 SMS/Telegram)
                  </button>
                </div>
              </div>

              {/* Right 7 Columns: PostGIS Map + Ranked Tutor Cards with Score Breakdown */}
              <div className="lg:col-span-7 space-y-5">
                {/* Interactive Geospatial Map */}
                <EthiopiaWoredaMap
                  selectedWoredaId={selectedWoredaId}
                  userLat={userLat}
                  userLng={userLng}
                  matches={matchedTutors}
                  onSelectLocation={(lat, lng, wId) => {
                    setUserLat(lat);
                    setUserLng(lng);
                    if (wId) setSelectedWoredaId(wId);
                  }}
                  onSelectTutor={(tut) => {
                    const found = matchedTutors.find((m) => m.tutor.user_id === tut.user_id);
                    if (found) setInspectedMatch(found);
                  }}
                  showDiasporaUsd={showDiasporaUsd}
                />

                {/* Ranked Matches Header */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                      Ranked Tutor Matches ({matchedTutors.length} Approved Candidates)
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Ranked by 30% distance, 20% subject fit, 15% Bayesian rating, 10% availability, 8% price, 7% language, 5% speed, 3% trust, 2% cold-start boost
                    </p>
                  </div>
                  {matchedTutors.length < 3 && (
                    <button
                      type="button"
                      onClick={() => setRelaxWave3(!relaxWave3)}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg border border-amber-400 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200"
                    >
                      {relaxWave3 ? 'Wave 3 (+50% Radius Active)' : 'Trigger Wave 3 (+50% Radius)'}
                    </button>
                  )}
                </div>

                {/* Rural / Low-Supply Fallback Handling per docs/05 */}
                {matchedTutors.length === 0 ? (
                  <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 text-center space-y-3">
                    <h4 className="text-base font-semibold text-slate-900 dark:text-white">
                      No Home-Visit Tutors Within Immediate Travel Radius
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                      Per Muday low-supply matching rules, you can widen the search radius by 50% (Wave 3 with transport add-on) or switch to Online 1:1 tutors available nationwide.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setRelaxWave3(true)}
                        className="px-4 py-2 text-xs font-medium bg-amber-600 text-white rounded-xl"
                      >
                        Widen Radius +50% (Wave 3)
                      </button>
                      <button
                        type="button"
                        onClick={() => setModePref('online')}
                        className="px-4 py-2 text-xs font-medium bg-emerald-700 text-white rounded-xl"
                      >
                        Show Online 1:1 Tutors
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {matchedTutors.map((match) => {
                      const { tutor, breakdown } = match;
                      const displayRate =
                        modePref === 'online'
                          ? tutor.hourly_rate_online
                          : tutor.hourly_rate_home;

                      return (
                        <article
                          key={tutor.user_id}
                          className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 transition-colors hover:border-slate-300 dark:hover:border-slate-700"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                            {/* Avatar & Headline */}
                            <div className="flex items-start gap-4">
                              <img
                                src={tutor.avatar_url}
                                alt={tutor.full_name}
                                referrerPolicy="no-referrer"
                                className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                              />
                              <div className="space-y-1">
                                {/* Zero-Pill Metadata Kicker */}
                                <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                                    {tutor.tutor_type === 'certified_teacher'
                                      ? 'Certified Teacher'
                                      : tutor.tutor_type === 'topper_student'
                                      ? 'Topper Student'
                                      : tutor.tutor_type === 'language_culture_expert'
                                      ? 'Heritage & Language Specialist'
                                      : 'University Tutor'}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span>{breakdown.distance_band}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>Fayda ID Verified</span>
                                  {tutor.badge_subject_verified && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span>Subject Verified</span>
                                    </>
                                  )}
                                  {breakdown.freshness_boost > 0 && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="text-amber-600 dark:text-amber-400">
                                        New Tutor Boost
                                      </span>
                                    </>
                                  )}
                                </div>

                                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                                  {tutor.full_name}{' '}
                                  <span className="font-normal text-slate-500 dark:text-slate-400 text-sm">
                                    ({tutor.full_name_am})
                                  </span>
                                </h4>

                                <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                  {lang === 'am' ? tutor.headline_am : tutor.headline}
                                </p>

                                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                                  {tutor.bio}
                                </p>
                              </div>
                            </div>

                            {/* Score & Hourly Rate Box */}
                            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100 dark:border-slate-800">
                              <div className="text-left sm:text-right">
                                <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                                  {formatCurrency(displayRate, showDiasporaUsd)}
                                  <span className="text-xs font-normal text-slate-500">/hr</span>
                                </div>
                                {modePref !== 'online' && (
                                  <div className="text-[11px] text-slate-500 font-mono">
                                    +{tutor.transport_fee} ETB transport
                                  </div>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => setInspectedMatch(match)}
                                className="text-right group"
                              >
                                <div className="text-xs font-mono text-emerald-700 dark:text-emerald-400 font-semibold group-hover:underline">
                                  {breakdown.total_score}/100 {t.matchScoreLabel}
                                </div>
                                <div className="text-[11px] text-slate-500 font-mono">
                                  ★ {tutor.rating_avg.toFixed(2)} ({tutor.rating_count} reviews · {tutor.completed_sessions} lessons)
                                </div>
                              </button>
                            </div>
                          </div>

                          {/* Footer Metadata & Action Buttons */}
                          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <span>{tutor.institution}</span>
                              <span aria-hidden="true">·</span>
                              <span>
                                Languages: {tutor.languages.map((l) => l.toUpperCase()).join(', ')}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>Phone: {tutor.phone_masked}</span>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setInspectedMatch(match)}
                                className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
                              >
                                {t.viewBreakdownBtn}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setCheckoutTutor(tutor);
                                  setCheckoutIsTrial(true);
                                }}
                                className="px-3 py-1.5 text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
                              >
                                {t.bookTrialBtn}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setCheckoutTutor(tutor);
                                  setCheckoutIsTrial(false);
                                }}
                                className="px-4 py-1.5 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg transition-colors whitespace-nowrap"
                              >
                                {t.bookSessionBtn}
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        {/* ===================================================================== */}
        {/* TAB 2: BOOKINGS, ESCROW LIFECYCLE, GPS+PIN CHECK-IN & ONLINE ROOM      */}
        {/* ===================================================================== */}
        {activeTab === 'bookings' && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Bookings, Escrow Protection & Active Classrooms
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Home visits require the 4-digit parent arrival PIN & GPS verification · Online 1:1 sessions open the built-in LiveKit room & tldraw whiteboard
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('find')}
                className="px-4 py-2 text-xs font-semibold bg-emerald-700 text-white rounded-xl"
              >
                + Book Another Session
              </button>
            </div>

            <div className="space-y-4">
              {bookings.map((bk) => {
                const subj = SUBJECTS.find((s) => s.id === bk.subject_id);
                const lvl = LEVELS.find((l) => l.id === bk.level_id);

                return (
                  <div
                    key={bk.id}
                    className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-start gap-3.5">
                        <img
                          src={bk.tutor_avatar}
                          alt={bk.tutor_name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-mono font-semibold text-slate-900 dark:text-white">
                              #{bk.id}
                            </span>
                            <span>·</span>
                            <span>
                              {bk.mode === 'home_visit' ? 'Home Visit Lesson' : 'Online 1:1 Room'}
                            </span>
                            <span>·</span>
                            <span>
                              {formatEthiopianDateTime(
                                bk.starts_at,
                                useEthiopianCalendar,
                                useEthiopianTime
                              )}
                            </span>
                          </div>
                          <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                            {subj?.name_en} ({subj?.name_am}) — {bk.tutor_name}
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Student: {bk.child_name} · {lvl?.name_en} · Location: {bk.address_text}
                          </p>
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                        <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                          {formatCurrency(bk.price_etb, showDiasporaUsd)}
                        </div>
                        <div className="text-xs text-slate-500 font-mono">
                          Escrow: <strong className="uppercase text-emerald-700 dark:text-emerald-400">{bk.payment_status}</strong> ({bk.payment_provider.toUpperCase()})
                        </div>
                        {bk.mode === 'home_visit' && (
                          <div className="text-xs font-mono text-amber-700 dark:text-amber-400">
                            Home Arrival PIN: <strong>{bk.checkin_pin}</strong>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Progress Note (if completed) */}
                    {bk.progress_note && (
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          Tutor Session Progress Report:
                        </div>
                        <p className="text-slate-600 dark:text-slate-300">{bk.progress_note}</p>
                      </div>
                    )}

                    {/* Action Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                        Ref: {bk.payment_ref} · Status: {bk.status.toUpperCase()}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveChatBookingId(bk.id);
                            setActiveTab('messages');
                          }}
                          className="px-3 py-1.5 text-xs font-medium border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
                        >
                          Open Masked Chat
                        </button>

                        {bk.mode === 'online' && bk.status !== 'completed' && (
                          <button
                            type="button"
                            onClick={() => setActiveClassroomBooking(bk)}
                            className="px-4 py-1.5 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg"
                          >
                            Launch Online 1:1 Room & Whiteboard
                          </button>
                        )}

                        {bk.mode === 'home_visit' && bk.status !== 'completed' && (
                          <button
                            type="button"
                            onClick={() => setActiveCheckinBooking(bk)}
                            className="px-4 py-1.5 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg"
                          >
                            {bk.checkin_at
                              ? 'Complete Home Visit & Check-Out'
                              : `Verify Home GPS + PIN (${bk.checkin_pin})`}
                          </button>
                        )}

                        {bk.status === 'completed' && !bk.reviewed && (
                          <button
                            type="button"
                            onClick={() => setActiveReviewBooking(bk)}
                            className="px-4 py-1.5 text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white rounded-lg"
                          >
                            Leave Verified Review
                          </button>
                        )}

                        {bk.status === 'completed' && bk.reviewed && (
                          <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                            ✓ Verified Review Published
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Verified Session Reviews Feed */}
            <div className="pt-4">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-3">
                Recent Verified-Session Reviews (Cannot Review Without Paid Completed Session)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {reviews.map((rev) => {
                  const tut = tutors.find((t) => t.user_id === rev.tutor_id);
                  return (
                    <div
                      key={rev.id}
                      className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {tut?.full_name}
                        </span>
                        <span className="font-mono text-amber-600 dark:text-amber-400">
                          {'★'.repeat(rev.rating)} ({rev.rating}.0)
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        “{rev.comment}”
                      </p>
                      <div className="text-[11px] text-slate-500">
                        {rev.tags.join(' · ')} — <strong>{rev.reviewer_name}</strong>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ===================================================================== */}
        {/* TAB 3: IN-APP MASKED CHAT & ANTI-CIRCUMVENTION SHIELD                  */}
        {/* ===================================================================== */}
        {activeTab === 'messages' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Conversations Sidebar */}
            <div className="lg:col-span-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Booking Conversations
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Phone numbers & Telegram handles are automatically masked before booking confirmation to protect escrow safety.
              </p>
              <div className="space-y-2 pt-2">
                {bookings.map((bk) => (
                  <button
                    key={bk.id}
                    type="button"
                    onClick={() => setActiveChatBookingId(bk.id)}
                    className={`w-full p-3 rounded-xl border text-left transition-colors ${
                      activeChatBookingId === bk.id
                        ? 'border-emerald-600 bg-emerald-50/60 dark:bg-emerald-950/40'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {bk.tutor_name}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500">#{bk.id}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {bk.child_name} · {bk.woreda_name}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Active Chat Window */}
            <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between min-h-[460px]">
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Masked Escrow Chat · Booking #{activeChatBookingId}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Try typing a phone number (e.g. 0911223344 or +251911...) or @handle to test Muday’s Anti-Circumvention Regex Scanner
                  </p>
                </div>
                <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400">
                  Telegram Bot Synced
                </span>
              </div>

              <div className="p-4 space-y-3 flex-1 overflow-y-auto max-h-[340px]">
                {messages
                  .filter((m) => m.booking_id === activeChatBookingId)
                  .map((msg) => (
                    <div
                      key={msg.id}
                      className={`p-3.5 rounded-xl text-xs max-w-xl ${
                        msg.sender_role === 'system'
                          ? 'bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 mx-auto'
                          : msg.sender_role === 'parent'
                          ? 'bg-emerald-700 text-white ml-auto'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      <div className="font-semibold mb-1 flex items-center justify-between gap-3">
                        <span>{msg.sender_name}</span>
                        {msg.masked_warning && (
                          <span className="text-[10px] font-mono text-amber-300">
                            Anti-Circumvention Mask Applied
                          </span>
                        )}
                      </div>
                      <p className="leading-relaxed">{msg.body}</p>
                    </div>
                  ))}
              </div>

              <form
                onSubmit={handleSendChatMessage}
                className="p-4 border-t border-slate-200 dark:border-slate-800 flex gap-2"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Write message in Amharic or English (phone numbers & @handles auto-masked)..."
                  className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl transition-colors"
                >
                  Send Message
                </button>
              </form>
            </div>
          </section>
        )}

        {/* ===================================================================== */}
        {/* TAB 4: LEARNING EXTRAS (EXAMS LIBRARY, HOMEWORK Q&A, GROUP CLASSES)    */}
        {/* ===================================================================== */}
        {activeTab === 'extras' && (
          <section className="space-y-8">
            {/* 1. National Exams & Fidel Resource Library */}
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Ethiopian National Exam Past Papers, Freshman Notes & Fidel Workbooks
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Free low-bandwidth study materials uploaded by Muday verified teachers and university toppers
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {resources.map((res) => (
                  <div
                    key={res.id}
                    className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                        <span>{res.kind}</span>
                        <span>·</span>
                        <span>{res.file_size}</span>
                        <span>·</span>
                        <span className="font-mono">{res.downloads.toLocaleString()} downloads</span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {res.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {res.title_am} · Uploaded by {res.uploader_name}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => setPreviewResource(res)}
                        className="text-xs font-medium text-slate-700 dark:text-slate-300 hover:underline"
                      >
                        Preview Questions
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setResources((prev) =>
                            prev.map((item) =>
                              item.id === res.id
                                ? { ...item, downloads: item.downloads + 1 }
                                : item
                            )
                          );
                          setPreviewResource(res);
                          triggerToast(`Opened ${res.title} for offline caching`);
                        }}
                        className="px-3.5 py-1.5 text-xs font-semibold bg-emerald-700 text-white rounded-lg"
                      >
                        Open & Cache PDF
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {previewResource && (
                <div className="rounded-2xl bg-emerald-950 text-emerald-100 p-5 border border-emerald-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-white">
                      Preview: {previewResource.title}
                    </h4>
                    <button
                      type="button"
                      onClick={() => setPreviewResource(null)}
                      className="text-xs text-emerald-300 underline"
                    >
                      Close Preview
                    </button>
                  </div>
                  <ul className="space-y-1 text-xs font-mono text-emerald-200">
                    {previewResource.preview_content.map((line, idx) => (
                      <li key={idx}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* 2. Homework Help Q&A Board (Tip-Based) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Ask Homework Q&A Board (Tip-Based)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Post a Grade 8/12 or Freshman question with an optional Telebirr micro-tip for fast verified tutor solutions.
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newQuestionText.trim()) return;
                    const created: HomeworkQuestion = {
                      id: `q-${Date.now()}`,
                      asker_name: 'Nahom Tadesse (Student)',
                      grade_label: 'Grade 8 / EUEE Prep',
                      subject_id: newQuestionSubjectId,
                      body: newQuestionText.trim(),
                      tip_etb: newQuestionTip,
                      status: 'open',
                      created_at: 'Just now',
                      answers: [],
                    };
                    setQuestions([created, ...questions]);
                    setNewQuestionText('');
                    triggerToast(`Homework question posted with ${newQuestionTip} ETB Telebirr tip!`);
                  }}
                  className="space-y-3"
                >
                  <div>
                    <label className="block text-xs font-medium mb-1">Subject</label>
                    <select
                      value={newQuestionSubjectId}
                      onChange={(e) => setNewQuestionSubjectId(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
                    >
                      {SUBJECTS.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name_en} ({s.name_am})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Your Question</label>
                    <textarea
                      rows={3}
                      required
                      value={newQuestionText}
                      onChange={(e) => setNewQuestionText(e.target.value)}
                      placeholder="Type your Math, Physics, Freshman Logic, or Amharic grammar question..."
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 text-xs"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-600 dark:text-slate-400">
                      Telebirr Answer Tip (ETB):
                    </span>
                    <input
                      type="number"
                      min={10}
                      max={300}
                      value={newQuestionTip}
                      onChange={(e) => setNewQuestionTip(Number(e.target.value))}
                      className="w-24 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 text-xs font-mono"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 px-4 rounded-xl bg-emerald-700 text-white text-xs font-semibold"
                  >
                    Post Question ({newQuestionTip} ETB Tip)
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 space-y-4">
                {questions.map((q) => {
                  const subj = SUBJECTS.find((s) => s.id === q.subject_id);
                  return (
                    <div
                      key={q.id}
                      className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>
                          <strong>{q.asker_name}</strong> · {subj?.name_en} · {q.created_at}
                        </span>
                        <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                          +{q.tip_etb} ETB Tip
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-900 dark:text-white font-medium">
                        {q.body}
                      </p>

                      {q.answers.map((ans) => (
                        <div
                          key={ans.id}
                          className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 text-xs space-y-1"
                        >
                          <div className="font-semibold text-emerald-700 dark:text-emerald-400">
                            ✓ {ans.tutor_name} · {ans.created_at}
                          </div>
                          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                            {ans.body}
                          </p>
                        </div>
                      ))}

                      {/* Tutor Answer Input */}
                      <div className="flex gap-2 pt-1">
                        <input
                          type="text"
                          value={answerDrafts[q.id] || ''}
                          onChange={(e) =>
                            setAnswerDrafts({ ...answerDrafts, [q.id]: e.target.value })
                          }
                          placeholder="Write a step-by-step tutor solution to claim the tip..."
                          className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const draft = answerDrafts[q.id];
                            if (!draft?.trim()) return;
                            setQuestions((prev) =>
                              prev.map((item) =>
                                item.id === q.id
                                  ? {
                                      ...item,
                                      status: 'answered',
                                      answers: [
                                        ...item.answers,
                                        {
                                          id: `ans-${Date.now()}`,
                                          tutor_id: 'tutor-2',
                                          tutor_name: 'Selamawit Tesfaye (Verified Topper)',
                                          body: draft.trim(),
                                          is_accepted: true,
                                          created_at: 'Just now',
                                        },
                                      ],
                                    }
                                  : item
                              )
                            );
                            setAnswerDrafts({ ...answerDrafts, [q.id]: '' });
                            triggerToast(`Answer posted! +${q.tip_etb} ETB tip credited.`);
                          }}
                          className="px-3 py-1.5 text-xs font-medium bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl"
                        >
                          Submit Answer
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3. Shared Neighborhood Group Classes & Diaspora Scholarship Wallet */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="lg:col-span-7 space-y-3">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Group Crash Courses & Shared Neighborhood Home Classes (2–8 Students)
                </h3>
                <div className="space-y-3">
                  {groupClasses.map((gc) => (
                    <div
                      key={gc.id}
                      className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                          {gc.mode === 'home_visit' ? 'Shared Neighborhood Home Class' : 'Online Crash Course'} · {gc.duration_min} mins · {gc.enrolled}/{gc.capacity} seats filled
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                          {gc.title}
                        </h4>
                        <div className="text-xs text-slate-500">
                          Instructor: {gc.tutor_name} ·{' '}
                          {formatEthiopianDateTime(
                            gc.starts_at,
                            useEthiopianCalendar,
                            useEthiopianTime
                          )}
                        </div>
                      </div>
                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                        <div className="text-sm font-bold font-mono">
                          {formatCurrency(gc.price_per_student_etb, showDiasporaUsd)}/student
                        </div>
                        <button
                          type="button"
                          disabled={gc.enrolled >= gc.capacity}
                          onClick={() => {
                            setGroupClasses((prev) =>
                              prev.map((item) =>
                                item.id === gc.id
                                  ? { ...item, enrolled: item.enrolled + 1 }
                                  : item
                              )
                            );
                            triggerToast(`Reserved seat in "${gc.title}"!`);
                          }}
                          className="px-3.5 py-1.5 text-xs font-semibold bg-emerald-700 disabled:bg-slate-400 text-white rounded-lg"
                        >
                          {gc.enrolled >= gc.capacity ? 'Class Full' : 'Reserve Seat'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Diaspora & NGO Scholarship Sponsorship Wallet (docs/01 §I) */}
              <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Scholarship & Diaspora Sponsorship Pool
                  </h3>
                  <HeartHandshake className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Donors in Ethiopia and the diaspora fund tutoring hours for high-potential public school students preparing for Grade 8 & Grade 12 national exams.
                </p>
                <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                  <div className="text-xs text-emerald-800 dark:text-emerald-300">
                    Active Community Scholarship Balance
                  </div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-emerald-900 dark:text-white mt-1">
                    {formatCurrency(scholarshipPoolEtb, showDiasporaUsd)}
                  </div>
                  <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5">
                    Equals {Math.floor(scholarshipPoolEtb / 220)} sponsored 1:1 tutoring hours
                  </div>
                </div>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={100}
                    step={100}
                    value={donationAmountEtb}
                    onChange={(e) => setDonationAmountEtb(Number(e.target.value))}
                    className="w-28 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setScholarshipPoolEtb(scholarshipPoolEtb + donationAmountEtb);
                      triggerToast(
                        `Thank you! Donated ${formatCurrency(donationAmountEtb, showDiasporaUsd)} to the Muday Student Scholarship Wallet.`
                      );
                    }}
                    className="flex-1 py-2 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
                  >
                    Sponsor Student Hours
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ===================================================================== */}
        {/* TAB 5: TUTOR PORTAL, ONBOARDING & ADMIN VERIFICATION CONSOLE           */}
        {/* ===================================================================== */}
        {activeTab === 'workspace' && (
          <section className="space-y-8">
            {/* Tutor Portal & Application Section */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left 6 Cols: Tutor Earnings Wallet & Incoming Matching Requests */}
              <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      Tutor Earnings Wallet & Weekly Telebirr Payouts
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Active Profile: Selamawit Tesfaye (Topper Badge · 10% reduced commission)
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                      {formatCurrency(tutors[1].wallet_balance_etb, showDiasporaUsd)}
                    </div>
                    <div className="text-[11px] text-slate-500">Available for Friday Payout</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-xs">
                  <div>
                    <div className="font-semibold">Payout Account: Telebirr ({tutors[1].payout_account})</div>
                    <div className="text-slate-500">Minimum threshold: 200 ETB · Instant disbursement</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (tutors[1].wallet_balance_etb <= 0) {
                        triggerToast('Wallet balance already disbursed.');
                        return;
                      }
                      const amt = tutors[1].wallet_balance_etb;
                      setTutors((prev) =>
                        prev.map((tut, idx) =>
                          idx === 1 ? { ...tut, wallet_balance_etb: 0 } : tut
                        )
                      );
                      triggerToast(
                        `Disbursed ${amt.toLocaleString()} ETB to Telebirr account ${tutors[1].payout_account}!`
                      );
                    }}
                    className="px-3.5 py-2 text-xs font-semibold bg-emerald-700 text-white rounded-xl"
                  >
                    Withdraw to Telebirr Now
                  </button>
                </div>

                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Incoming Wave 1 Open Requests Near Your Woreda ({openRequests.length})
                  </h3>
                  {openRequests.map((req) => {
                    const w = WOREDAS.find((item) => item.id === req.woreda_id);
                    return (
                      <div
                        key={req.id}
                        className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {req.child_name} · {w?.name_en}
                          </span>
                          <span className="font-mono text-emerald-700 dark:text-emerald-400">
                            {req.budget_min}–{req.budget_max} ETB/hr
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-400">{req.note}</p>
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[11px] text-slate-500">{req.schedule_window}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenRequests((prev) =>
                                prev.map((r) =>
                                  r.id === req.id ? { ...r, status: 'booked' } : r
                                )
                              );
                              triggerToast(
                                `Accepted Request #${req.id}! Exact family address & masked chat unlocked.`
                              );
                            }}
                            className="px-3 py-1 text-xs font-semibold bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-lg"
                          >
                            {req.status === 'booked' ? 'Accepted ✓' : 'Accept Request'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right 6 Cols: Tutor Application & Fayda ID Onboarding Wizard */}
              <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
                <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Apply as a Muday Tutor (የአስጠኚዎች ምዝገባ)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Submit credentials for Admin Verification Queue · Under-18 Topper students are automatically restricted to Online-Only mode per Child Safety Policy
                  </p>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const newTut: TutorProfile = {
                      user_id: `tutor-${Date.now()}`,
                      full_name: appFullName,
                      full_name_am: appFullName,
                      phone_masked: '+251 912 ••• •40',
                      phone_full: '+251 912 554 040',
                      avatar_url: '/src/assets/images/tutor_biniam_portrait_1796057888575.jpg',
                      gender: 'male',
                      region_id: 1,
                      zone_id: 101,
                      woreda_id: 1001,
                      kebele: 'Kebele 04',
                      lat: 9.0021,
                      lng: 38.7911,
                      tutor_type: appTutorType,
                      headline: `${appEducation} · ${appInstitution}`,
                      headline_am: `${appEducation} · ${appInstitution}`,
                      bio: 'Applied via Muday Tutor Onboarding portal with Fayda ID and academic transcripts.',
                      education: appEducation,
                      institution: appInstitution,
                      years_experience: 2,
                      languages: ['am', 'en'],
                      modes: appIsMinor ? ['online'] : ['home_visit', 'online'],
                      hourly_rate_online: appRateOnline,
                      hourly_rate_home: appIsMinor ? 0 : appRateHome,
                      transport_fee: 40,
                      max_travel_km: appRadiusKm,
                      served_woreda_ids: [1001, 1002, 1003],
                      accepts_trial: true,
                      status: 'pending',
                      badge_id_verified: true,
                      badge_subject_verified: false,
                      badge_topper: appTutorType === 'topper_student',
                      tier: 'new',
                      rating_avg: 0,
                      rating_count: 0,
                      rating_bayes: 4.3,
                      response_rate: 1.0,
                      avg_response_minutes: 10,
                      completed_sessions: 0,
                      is_minor: appIsMinor,
                      subject_ids: [101, 102, 201],
                      level_ids: [3, 4, 5],
                      availability: [
                        { weekday: 6, start_time: '09:00', end_time: '16:00', mode: 'online' },
                      ],
                      documents: [
                        {
                          id: `doc-${Date.now()}`,
                          doc_type: 'national_id',
                          file_name: 'fayda_digital_id_upload.pdf',
                          review_status: 'pending',
                          uploaded_at: '2026-11-30',
                        },
                      ],
                      wallet_balance_etb: 0,
                      payout_method: 'Telebirr',
                      payout_account: '+251912554040',
                      recent_cancellations: 0,
                      has_open_dispute: false,
                    };
                    setTutors([...tutors, newTut]);
                    setAppSubmittedToast(
                      `Application for ${appFullName} submitted to Admin Verification Queue below!`
                    );
                    triggerToast(`Tutor application added to Admin Verification Queue!`);
                  }}
                  className="space-y-3 text-xs"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-medium mb-1">Full Name (English & Amharic)</label>
                      <input
                        type="text"
                        required
                        value={appFullName}
                        onChange={(e) => setAppFullName(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Educator Category</label>
                      <select
                        value={appTutorType}
                        onChange={(e) => setAppTutorType(e.target.value as TutorType)}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2"
                      >
                        <option value="topper_student">Topper Student (EUEE / High GPA)</option>
                        <option value="certified_teacher">Certified School Teacher</option>
                        <option value="university_student">University Student / Graduate</option>
                        <option value="language_culture_expert">Language & Heritage Expert</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-medium mb-1">University / School Institution</label>
                      <input
                        type="text"
                        value={appInstitution}
                        onChange={(e) => setAppInstitution(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Degree / EUEE Score Credentials</label>
                      <input
                        type="text"
                        value={appEducation}
                        onChange={(e) => setAppEducation(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block font-medium mb-1">Home Rate (ETB/hr)</label>
                      <input
                        type="number"
                        disabled={appIsMinor}
                        value={appRateHome}
                        onChange={(e) => setAppRateHome(Number(e.target.value))}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Online Rate (ETB/hr)</label>
                      <input
                        type="number"
                        value={appRateOnline}
                        onChange={(e) => setAppRateOnline(Number(e.target.value))}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Max Travel (km)</label>
                      <input
                        type="number"
                        disabled={appIsMinor}
                        value={appRadiusKm}
                        onChange={(e) => setAppRadiusKm(Number(e.target.value))}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 font-mono"
                      />
                    </div>
                  </div>

                  {/* Under-18 Minor Topper Safety Rule Checkbox (docs/02 §5 & docs/06) */}
                  <label className="flex items-center gap-2 p-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={appIsMinor}
                      onChange={(e) => setAppIsMinor(e.target.checked)}
                    />
                    <span className="text-amber-900 dark:text-amber-200">
                      Applicant is under 18 (High School Topper): Enforces Online-Only teaching & Guardian Consent upload
                    </span>
                  </label>

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold transition-colors"
                  >
                    Upload Fayda ID + Transcript & Submit for Admin Review
                  </button>
                  {appSubmittedToast && (
                    <p className="text-emerald-700 dark:text-emerald-400 font-medium">
                      ✓ {appSubmittedToast}
                    </p>
                  )}
                </form>
              </div>
            </div>

            {/* ADMIN VERIFICATION QUEUE, DISPUTES & REGIONAL SUPPLY/DEMAND ANALYTICS */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    Muday Admin Console: Tutor Verification Queue, Escrow Disputes & Supply Gaps
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Side-by-side Fayda National ID + live selfie review · Approve tutors to immediately include them in PostGIS matching
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs font-mono">
                  <span>Standard Commission: {standardCommissionPct}%</span>
                  <span>Topper Commission: {topperCommissionPct}%</span>
                </div>
              </div>

              {/* Verification Queue Table */}
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
                  1. Tutor Verification Queue ({tutors.filter((t) => t.status !== 'approved').length} Pending Review)
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                        <th className="py-2.5 pr-4">Applicant</th>
                        <th className="py-2.5 px-4">Category & Institution</th>
                        <th className="py-2.5 px-4">Uploaded Credentials</th>
                        <th className="py-2.5 px-4 text-right">Rates (ETB)</th>
                        <th className="py-2.5 pl-4 text-right">Status & Admin Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {tutors.map((tut) => (
                        <tr key={tut.user_id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                          <td className="py-3 pr-4 font-medium text-slate-900 dark:text-white">
                            {tut.full_name}
                            <div className="text-[11px] text-slate-500 font-normal">
                              {tut.phone_full}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div>{tut.institution}</div>
                            <div className="text-[11px] text-slate-500">{tut.education}</div>
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                            {tut.documents.map((d) => d.file_name).join(', ')}
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums">
                            {tut.hourly_rate_home} home / {tut.hourly_rate_online} online
                          </td>
                          <td className="py-3 pl-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <span
                                className={`font-mono uppercase text-[11px] mr-2 ${
                                  tut.status === 'approved'
                                    ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                                    : tut.status === 'pending'
                                    ? 'text-amber-600 font-semibold'
                                    : 'text-rose-600'
                                }`}
                              >
                                {tut.status}
                              </span>
                              {tut.status !== 'approved' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setTutors((prev) =>
                                      prev.map((item) =>
                                        item.user_id === tut.user_id
                                          ? {
                                              ...item,
                                              status: 'approved',
                                              badge_id_verified: true,
                                              badge_subject_verified: true,
                                            }
                                          : item
                                      )
                                    );
                                    setAuditLogs([
                                      `${new Date().toLocaleTimeString()} · Admin approved ${tut.full_name} (Fayda ID & credentials verified)`,
                                      ...auditLogs,
                                    ]);
                                    triggerToast(
                                      `Approved ${tut.full_name}! Now live in Find a Tutor matching results.`
                                    );
                                  }}
                                  className="px-2.5 py-1 text-xs font-semibold bg-emerald-700 text-white rounded-lg"
                                >
                                  Approve
                                </button>
                              )}
                              {tut.status === 'pending' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setTutors((prev) =>
                                      prev.map((item) =>
                                        item.user_id === tut.user_id
                                          ? { ...item, status: 'needs_info' }
                                          : item
                                      )
                                    );
                                    setAuditLogs([
                                      `${new Date().toLocaleTimeString()} · Admin requested clearer Kebele/Fayda ID scan from ${tut.full_name}`,
                                      ...auditLogs,
                                    ]);
                                    triggerToast(`Requested additional ID info from ${tut.full_name}`);
                                  }}
                                  className="px-2.5 py-1 text-xs border border-slate-300 dark:border-slate-700 rounded-lg"
                                >
                                  Needs Info
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Reports, Frozen Escrow Disputes & Regional Supply Heatmap */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="lg:col-span-6 space-y-3">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    2. Safety Reports & Frozen Escrow Disputes
                  </h3>
                  {reports.map((rep) => (
                    <div
                      key={rep.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {rep.target_name}
                        </span>
                        <span className="font-mono uppercase text-[11px] text-amber-600">
                          {rep.status}
                        </span>
                      </div>
                      <div className="font-medium text-slate-700 dark:text-slate-300">
                        {rep.reason}
                      </div>
                      <p className="text-slate-500">{rep.details}</p>
                      {rep.status === 'frozen_escrow' && (
                        <div className="flex gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setReports((prev) =>
                                prev.map((r) =>
                                  r.id === rep.id ? { ...r, status: 'resolved' } : r
                                )
                              );
                              setAuditLogs([
                                `${new Date().toLocaleTimeString()} · Admin resolved dispute #${rep.id}: 50% partial refund issued to parent via Telebirr`,
                                ...auditLogs,
                              ]);
                              triggerToast('Dispute resolved & escrow split disbursed.');
                            }}
                            className="px-3 py-1 text-xs font-semibold bg-emerald-700 text-white rounded-lg"
                          >
                            Issue 50% Refund & Resolve
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="lg:col-span-6 space-y-3">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    3. Regional Supply & Demand Analytics + Admin Audit Log
                  </h3>
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span>Addis Ababa (Bole, Yeka, Kirkos, Arada)</span>
                      <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                        88% Fill Rate (24h)
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Hawassa, Bahir Dar & Adama</span>
                      <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                        74% Fill Rate (24h)
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Mekelle, Dire Dawa & Jimma</span>
                      <span className="font-mono font-semibold text-amber-600">
                        62% Fill Rate · Recruiting University Toppers
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5 text-[11px] font-mono text-slate-500">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      Immutable Admin Audit Trail:
                    </div>
                    {auditLogs.slice(0, 4).map((log, i) => (
                      <div key={i}>• {log}</div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* MOBILE BOTTOM NAVIGATION BAR (Pattern 1 from 10_mobile_touch_apps.md) */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 items-center h-16 px-2"
      >
        {(
          [
            { id: 'find', label: 'Find Tutor', icon: Search },
            { id: 'bookings', label: 'Bookings', icon: Calendar },
            { id: 'messages', label: 'Chat', icon: MessageSquare },
            { id: 'extras', label: 'Exams/Q&A', icon: BookOpen },
            { id: 'workspace', label: 'Portal', icon: ShieldCheck },
          ] as const
        ).map((item) => {
          const IconComponent = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center rounded-xl transition-colors ${
                active
                  ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <IconComponent className="w-5 h-5" />
              <span className="text-[10px] tracking-tight mt-0.5 whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* QUIET FOOTER (Compliant with Ethiopian Personal Data Protection Proclamation No. 1321/2024) */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 sm:px-8 py-6 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div>
            <strong>Muday Tutoring (ሙዳይ ትምህርት)</strong> · Nationwide Home & Online 1:1 Marketplace
          </div>
          <div>
            Compliant with Ethiopian Personal Data Protection Proclamation No. 1321/2024 · Telebirr & Chapa Escrow
          </div>
        </div>
      </footer>

      {/* PHONE SMS OTP AUTHENTICATION MODAL (AfroMessage / GeezSMS Gateway) */}
      {showOtpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Ethiopian SMS OTP Login (AfroMessage / GeezSMS)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Verify your Ethio Telecom (+251 9...) or Safaricom Ethiopia (+251 7...) phone number.
            </p>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Phone Number</label>
                <input
                  type="text"
                  value={otpPhoneInput}
                  onChange={(e) => setOtpPhoneInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">4-Digit SMS OTP Code</label>
                <input
                  type="text"
                  maxLength={4}
                  value={otpCodeInput}
                  onChange={(e) => setOtpCodeInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 font-mono tracking-widest"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowOtpModal(false)}
                className="px-3 py-1.5 text-xs text-slate-500"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoggedInUserPhone(otpPhoneInput);
                  setShowOtpModal(false);
                  triggerToast(`Verified phone ${otpPhoneInput} via SMS OTP!`);
                }}
                className="px-4 py-1.5 text-xs font-semibold bg-emerald-700 text-white rounded-xl"
              >
                Verify OTP
              </button>
            </div>
          </div>
        </div>
      )}

      {/* INTERACTIVE MODALS */}
      <ScoreBreakdownModal
        match={inspectedMatch}
        onClose={() => setInspectedMatch(null)}
        onBookNow={(tutor, isTrial) => {
          setCheckoutTutor(tutor);
          setCheckoutIsTrial(isTrial);
        }}
      />

      <BookingCheckoutModal
        tutor={checkoutTutor}
        isTrialInitial={checkoutIsTrial}
        childName={
          childrenList.find((c) => c.id === selectedChildId)?.name ||
          childrenList[0].name
        }
        defaultSubjectId={selectedSubjectIds[0] || 101}
        defaultLevelId={selectedLevelId}
        defaultWoredaId={selectedWoredaId}
        showDiasporaUsd={showDiasporaUsd}
        onClose={() => setCheckoutTutor(null)}
        onConfirmBooking={handleConfirmBooking}
      />

      <OnlineClassroomModal
        booking={activeClassroomBooking}
        onClose={() => setActiveClassroomBooking(null)}
        onCompleteOnlineSession={handleCompleteSession}
      />

      <HomeCheckinModal
        booking={activeCheckinBooking}
        onClose={() => setActiveCheckinBooking(null)}
        onVerifyCheckin={handleVerifyCheckin}
        onCompleteCheckout={handleCompleteSession}
      />

      <ReviewModal
        booking={activeReviewBooking}
        onClose={() => setActiveReviewBooking(null)}
        onSubmitReview={handleSubmitReview}
      />

      <OfflineIndicator />
    </div>
  );
}
export default App;
