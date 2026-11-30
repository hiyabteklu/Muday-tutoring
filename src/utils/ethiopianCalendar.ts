import { LanguageCode } from '../types/muday';

export interface TranslationDict {
  brandName: string;
  brandSubtitle: string;
  navFindTutor: string;
  navSessions: string;
  navMessages: string;
  navExtras: string;
  navAdmin: string;
  ctaPostRequest: string;
  roleParent: string;
  roleTutor: string;
  roleAdmin: string;
  ethiopianCalendar: string;
  gregorianCalendar: string;
  diasporaUsdToggle: string;
  heroTitle: string;
  heroSubtitle: string;
  modeHomeVisit: string;
  modeOnline: string;
  modeEither: string;
  escrowProtected: string;
  pinVerified: string;
  matchScoreLabel: string;
  bookTrialBtn: string;
  bookSessionBtn: string;
  viewBreakdownBtn: string;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDict> = {
  en: {
    brandName: 'Muday Tutoring',
    brandSubtitle: 'ሙዳይ ትምህርት · Nationwide Ethiopian Tutoring Marketplace',
    navFindTutor: 'Find Tutor',
    navSessions: 'Bookings & Rooms',
    navMessages: 'Messages',
    navExtras: 'Exams & Q&A',
    navAdmin: 'Workspace & Admin',
    ctaPostRequest: 'Request Tutor',
    roleParent: 'Parent / Student',
    roleTutor: 'Tutor Portal',
    roleAdmin: 'Admin Staff',
    ethiopianCalendar: 'Ethiopian Calendar (ዓ.ም)',
    gregorianCalendar: 'Gregorian',
    diasporaUsdToggle: 'Diaspora USD',
    heroTitle: 'Trusted home and online 1:1 tutors across every Ethiopian city and diaspora timezone.',
    heroSubtitle: 'Connect with Fayda ID-verified certified teachers, university toppers, and heritage specialists from KG to Grade 12, EUEE, and Freshman courses.',
    modeHomeVisit: 'Home Visit',
    modeOnline: 'Online 1:1',
    modeEither: 'Either Mode',
    escrowProtected: 'Chapa & Telebirr Escrow',
    pinVerified: '4-Digit Home Arrival PIN',
    matchScoreLabel: 'Algorithm Match',
    bookTrialBtn: 'Book 20m Trial',
    bookSessionBtn: 'Book with Escrow',
    viewBreakdownBtn: 'Why This Tutor?',
  },
  am: {
    brandName: 'ሙዳይ ትምህርት',
    brandSubtitle: 'Muday Tutoring · የኢትዮጵያ የቤት ለቤት እና የኦንላይን አስጠኚዎች መድረክ',
    navFindTutor: 'አስጠኚ ይፈልጉ',
    navSessions: 'ክፍለ ጊዜያት',
    navMessages: 'መልዕክቶች',
    navExtras: 'ፈተናዎች እና ጥያቄ',
    navAdmin: 'አስተዳደር',
    ctaPostRequest: 'አስጠኚ ይጠይቁ',
    roleParent: 'ወላጅ / ተማሪ',
    roleTutor: 'የአስጠኚ ገጽ',
    roleAdmin: 'አድሚን',
    ethiopianCalendar: 'የኢትዮጵያ ዘመን አቆጣጠር (ዓ.ም)',
    gregorianCalendar: 'እ.ኤ.አ',
    diasporaUsdToggle: 'ዲያስፖራ (USD)',
    heroTitle: 'ለልጅዎ ብቁ እና የተረጋገጡ የቤት ለቤት ወይም የኦንላይን አስጠኚዎችን በቀላሉ ያግኙ።',
    heroSubtitle: 'ከኬጂ እስከ 12ኛ ክፍል፣ የዩኒቨርሲቲ ፍሬሽማን እና የቋንቋ ትምህርቶች በፋይዳ መታወቂያ የተረጋገጡ መምህራን እና ሰቃይ ተማሪዎች።',
    modeHomeVisit: 'ቤት ለቤት (Home Visit)',
    modeOnline: 'ኦንላይን 1:1',
    modeEither: 'ሁለቱም ይቻላል',
    escrowProtected: 'በቴሌብር እና ቻፓ የተጠበቀ ክፍያ',
    pinVerified: 'ባለ 4 አሃዝ የቤት ማረጋገጫ ሚስጥር ቁጥር',
    matchScoreLabel: 'የተጣጣመ ነጥብ',
    bookTrialBtn: 'የሙከራ ክፍለ ጊዜ',
    bookSessionBtn: 'አሁኑኑ ይያዙ',
    viewBreakdownBtn: 'የምርጫ ዝርዝር',
  },
  ti: {
    brandName: 'ሙዳይ ትምህርቲ',
    brandSubtitle: 'Muday Tutoring · ሃገራዊ መድረኽ መጽናዕትን መምህራንን',
    navFindTutor: 'መምህር ድለዩ',
    navSessions: 'ቆጸራታት',
    navMessages: 'መልእኽትታት',
    navExtras: 'ፈተናታት',
    navAdmin: 'ምምሕዳር',
    ctaPostRequest: 'መምህር ሕተቱ',
    roleParent: 'ወላዲ / ተምሃራይ',
    roleTutor: 'ናይ መምህር ገጽ',
    roleAdmin: 'ኣድሚን',
    ethiopianCalendar: 'ዓውደ ኣዋርሕ ኢትዮጵያ',
    gregorianCalendar: 'ፈረንጂ',
    diasporaUsdToggle: 'ዲያስፖራ USD',
    heroTitle: 'ኣብ ገዛኹም ወይ ብኦንላይን ዝምህሩ ብቑዓት መምህራን ብቐሊሉ ርኸቡ።',
    heroSubtitle: 'ካብ ኬጂ ክሳብ 12 ክፍሊ፣ ዩኒቨርሲቲ ፍሬሽማንን ቋንቋታትን ብመንነት ዝተረጋገጹ መምህራን።',
    modeHomeVisit: 'ኣብ ገዛ (Home Visit)',
    modeOnline: 'ኦንላይን 1:1',
    modeEither: 'ክልቲኡ',
    escrowProtected: 'ውሑስ ክፍሊት ቴሌብር/ቻፓ',
    pinVerified: 'ናይ ገዛ መረጋገጺ PIN',
    matchScoreLabel: 'ናይ ምትእስሳር ነጥቢ',
    bookTrialBtn: 'ናይ ፈተነ ትምህርቲ',
    bookSessionBtn: 'ሕጂ ቆጸራ ሓዙ',
    viewBreakdownBtn: 'ዝርዝር ነጥቢ',
  },
  om: {
    brandName: 'Muday Barnoota',
    brandSubtitle: 'Muday Tutoring · Waltajjii Barsiisota Manaa fi Toora Intarneetii',
    navFindTutor: 'Barsiisaa Barbaadi',
    navSessions: 'Beellama',
    navMessages: 'Ergaawwan',
    navExtras: 'Qormaata & Gaaffii',
    navAdmin: 'Bulchiinsa',
    ctaPostRequest: 'Barsiisaa Gaafadhu',
    roleParent: 'Maatii / Barataa',
    roleTutor: 'Fuula Barsiisaa',
    roleAdmin: 'Admin',
    ethiopianCalendar: 'Kalaandarii Itoophiyaa',
    gregorianCalendar: 'A.L.A',
    diasporaUsdToggle: 'Diyaaspooraa USD',
    heroTitle: 'Barsiisota qulqullina qaban manatti yookaan toora intarneetiin argadhaa.',
    heroSubtitle: 'KG hanga Kutaa 12, koorsii Freshman Yuunivarsiitii fi Afaanota barsiisota waraqaa eenyummaan mirkanaa’aniin.',
    modeHomeVisit: 'Manaa Manatti',
    modeOnline: 'Online 1:1',
    modeEither: 'Lamaanuu',
    escrowProtected: 'Kaffaltii Telebirr & Chapa Eegame',
    pinVerified: 'PIN Mirkaneessa Manaa',
    matchScoreLabel: 'Qabxii Waliigaltee',
    bookTrialBtn: 'Wayitii Yaalii',
    bookSessionBtn: 'Beellama Qabadhu',
    viewBreakdownBtn: 'Maaliif Barsiisaa Kana?',
  },
};

const ETHIOPIAN_MONTHS = [
  'Meskerem (መስከረም)',
  'Tikimt (ጥቅምት)',
  'Hidar (ኅዳር)',
  'Tahsas (ታኅሣሥ)',
  'Tir (ጥር)',
  'Yekatit (የካቲት)',
  'Megabit (መጋቢት)',
  'Miazia (ሚያዝያ)',
  'Ginbot (ግንቦት)',
  'Sene (ሰኔ)',
  'Hamle (ሐምሌ)',
  'Nehase (ነሐሴ)',
  'Pagume (ጳጉሜን)',
];

/**
 * Converts a Gregorian Date string or Date object into Ethiopian Calendar display
 * and optionally converts 24h clock into Ethiopian 12-hour day/night time (where 6:00 AM = 12:00 ጠዋት).
 */
export function formatEthiopianDateTime(
  isoDate: string,
  useEthiopianCalendar: boolean,
  useEthiopianTime: boolean
): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;

  let datePart = '';
  if (!useEthiopianCalendar) {
    datePart = d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } else {
    // Approximate conversion for Ethiopian calendar (7-8 years behind Gregorian)
    const gYear = d.getFullYear();
    const gMonth = d.getMonth(); // 0-11
    const gDay = d.getDate();

    // Ethiopian New Year is Sep 11 (or Sep 12)
    let ethYear = gYear - 8;
    if (gMonth > 8 || (gMonth === 8 && gDay >= 11)) {
      ethYear = gYear - 7;
    }

    const startOfEthYear = new Date(gMonth > 8 || (gMonth === 8 && gDay >= 11) ? gYear : gYear - 1, 8, 11);
    const diffDays = Math.max(0, Math.floor((d.getTime() - startOfEthYear.getTime()) / (1000 * 60 * 60 * 24)));
    const ethMonthIndex = Math.min(12, Math.floor(diffDays / 30));
    const ethDay = (diffDays % 30) + 1;

    datePart = `${ETHIOPIAN_MONTHS[ethMonthIndex].split(' ')[0]} ${ethDay}, ${ethYear} ዓ.ም`;
  }

  const hours24 = d.getHours();
  const minutes = d.getMinutes().toString().padStart(2, '0');

  if (!useEthiopianTime) {
    const period = hours24 >= 12 ? 'PM' : 'AM';
    const h12 = hours24 % 12 || 12;
    return `${datePart} · ${h12}:${minutes} ${period}`;
  }

  // Ethiopian Time is shifted by 6 hours from standard clock
  const shifted = (hours24 + 6) % 12 || 12;
  let ethPeriod = 'ቀን (Day)';
  if (hours24 >= 6 && hours24 < 12) ethPeriod = 'ጠዋት (Morning)';
  else if (hours24 >= 12 && hours24 < 18) ethPeriod = 'ከሰዓት (Afternoon)';
  else if (hours24 >= 18 && hours24 < 24) ethPeriod = 'ምሽት (Evening)';
  else ethPeriod = 'ሌሊት (Night)';

  return `${datePart} · ${shifted}:${minutes} ${ethPeriod}`;
}

export function formatCurrency(amountEtb: number, showDiasporaUsd: boolean): string {
  const rate = 125; // 1 USD ≈ 125 ETB
  if (!showDiasporaUsd) {
    return `${Math.round(amountEtb).toLocaleString()} ETB`;
  }
  const usd = (amountEtb / rate).toFixed(2);
  return `$${usd} USD (${Math.round(amountEtb).toLocaleString()} ETB)`;
}
