import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  Calendar,
  CalendarPlus,
  Check,
  Clock3,
  Copy,
  MapPin,
  Music2,
  Navigation,
  Pause,
  Phone,
  Send,
} from 'lucide-react';
import type { CalendarEvent } from './shared';
import {
  createSectionVisibility,
  downloadIcs,
  formatCardNumber,
  formatEventDate,
  getDemoContent,
  getGoogleCalendarUrl,
  getGoogleMapsUrl,
  getMediaUrl,
  getYandexMapsUrl,
  isDemo,
  maskCardExample,
  useCalmMotion,
  useCopyToClipboard,
} from './shared';
import type { WebsiteTemplateProps } from './types';
import { parseEventDateTime, useCountdownTimer } from '../../utils/timer';
import { PrivacyConsentCheckbox } from '../../components/PrivacyConsentCheckbox';
import { DRESS_PALETTES } from './palettes';
import './VelvetWeddingSite.css';

const DEFAULT_HERO = '/olive-editorial-hero.webp';
const DEFAULT_VENUE = '/olive-editorial-venue.webp';
const DEFAULT_DETAIL = '/olive-editorial-details.webp';

const VELVET_PALETTE_IDS = new Set<string>([
  'velvet-burgundy',
  'velvet-emerald',
  'velvet-navy',
  'velvet-plum',
  'velvet-terracotta',
  'velvet-olive',
  'velvet-noir',
]);

const DEFAULT_VELVET_DRESS_PALETTE = [
  'var(--v-accent)',
  'var(--v-accent-deep)',
  'var(--v-gold)',
  'var(--v-cream)',
  'var(--v-ink)',
];

const addMinutes = (time: string, minutes: number) => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!match) return time;
  const total = (Number(match[1]) * 60 + Number(match[2]) + minutes) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  calm?: boolean;
}

const Reveal: React.FC<RevealProps> = ({ children, className = '', calm = false }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<boolean>(calm);

  useEffect(() => {
    if (calm) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [calm]);

  return (
    <div ref={ref} className={`velvet-reveal ${visible ? 'is-visible' : ''} ${className}`}>
      {children}
    </div>
  );
};

const ThreeHeartsDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center justify-center gap-2.5 ${className}`} aria-hidden="true">
    {[0, 1, 2].map((i) => (
      <svg key={i} viewBox="0 0 24 22" className="h-3.5 w-3.5 opacity-80" fill="var(--v-cream)">
        <path d="M12 20.6C11.4 20.1 2 12.9 2 6.8C2 3.5 4.6 1 7.8 1C9.7 1 11.2 1.9 12 3.3C12.8 1.9 14.3 1 16.2 1C19.4 1 22 3.5 22 6.8C22 12.9 12.6 20.1 12 20.6Z" />
      </svg>
    ))}
  </div>
);

const TornPaperEdge: React.FC<{ position: 'top' | 'bottom' }> = ({ position }) => (
  <svg
    viewBox="0 0 480 28"
    preserveAspectRatio="none"
    aria-hidden="true"
    className={`pointer-events-none relative z-10 block h-6 w-full ${position === 'bottom' ? 'rotate-180' : ''}`}
  >
    <path
      fill="var(--v-cream)"
      d="M0,0 L480,0 L480,14 L462,21 L445,10 L424,23 L401,12 L382,25 L360,11 L337,22 L316,9 L292,24 L270,13 L248,23 L225,8 L201,24 L179,11 L156,22 L134,10 L111,25 L88,12 L64,21 L42,9 L19,22 L0,13 Z"
    />
  </svg>
);

const HeartWaxSeal: React.FC<{
  sealMark: string;
  gradId: string;
  innerGradId: string;
}> = ({ sealMark, gradId, innerGradId }) => (
  <svg viewBox="0 0 120 120" className="h-28 w-28 sm:h-32 sm:w-32" aria-hidden="true">
    <defs>
      <radialGradient id={gradId} cx="35%" cy="28%" r="72%">
        <stop offset="0%" stopColor="var(--v-cream)" />
        <stop offset="38%" stopColor="var(--v-gold)" />
        <stop offset="82%" stopColor="var(--v-gold)" stopOpacity="0.88" />
        <stop offset="100%" stopColor="var(--v-accent-deep)" stopOpacity="0.85" />
      </radialGradient>
      <radialGradient id={innerGradId} cx="42%" cy="36%" r="62%">
        <stop offset="0%" stopColor="var(--v-cream)" stopOpacity="0.95" />
        <stop offset="55%" stopColor="var(--v-gold)" />
        <stop offset="100%" stopColor="var(--v-accent-deep)" stopOpacity="0.65" />
      </radialGradient>
    </defs>

    {/* Organic melted wax heart contour */}
    <path
      d="M60 107 C54 102 15 74 13 42 C12 22 28 11 44 13 C52 14 57 20 60 26 C63 20 68 14 76 13 C92 11 108 22 107 42 C105 74 66 102 60 107 Z"
      fill={`url(#${gradId})`}
      stroke="var(--v-cream)"
      strokeOpacity="0.55"
      strokeWidth="1.2"
    />

    {/* Inner pressed wax rim */}
    <path
      d="M60 97 C55 92 22 68 21 43 C20 28 32 20 44 21 C51 22 57 28 60 34 C63 28 69 22 76 21 C88 20 100 28 99 43 C98 68 65 92 60 97 Z"
      fill={`url(#${innerGradId})`}
      stroke="var(--v-accent-deep)"
      strokeOpacity="0.32"
      strokeWidth="1.5"
    />

    {/* Embossed intertwined wedding rings */}
    <g
      fill="none"
      stroke="var(--v-accent-deep)"
      strokeOpacity="0.58"
      strokeWidth="1.4"
    >
      <circle cx="53.5" cy="43" r="8.5" />
      <circle cx="66.5" cy="43" r="8.5" />
    </g>
    <g fill="none" stroke="var(--v-cream)" strokeOpacity="0.65" strokeWidth="0.7">
      <circle cx="53.5" cy="43" r="8.5" />
      <circle cx="66.5" cy="43" r="8.5" />
    </g>

    {/* Embossed initials */}
    <text
      x="60"
      y="69"
      textAnchor="middle"
      fill="var(--v-accent-deep)"
      fillOpacity="0.82"
      fontFamily="'Cormorant Garamond', Georgia, serif"
      fontSize="14"
      fontWeight="700"
      letterSpacing="1.6"
    >
      {sealMark}
    </text>
  </svg>
);

export const VelvetWeddingSite: React.FC<WebsiteTemplateProps> = ({
  data,
  lang = 'ru',
  isOpened = false,
  onOpenEnvelope,
  isPlaying = false,
  onToggleAudio,
  timeLeft,
  rsvpState,
  isPreview = false,
  isCatalogPreview = false,
  onLanguageChange,
}) => {
  const uid = useId().replace(/:/g, '');
  const prefersReducedMotion = useReducedMotion();
  const calm = useCalmMotion(isPreview || isCatalogPreview);

  const [localOpened, setLocalOpened] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const openTimerRef = useRef<number | null>(null);

  const [activeLang, setActiveLang] = useState<'ru' | 'uz' | 'en'>(lang);
  const [localName, setLocalName] = useState('');
  const [localAttending, setLocalAttending] = useState<boolean | null>(null);
  const [localGuestCount, setLocalGuestCount] = useState(1);
  const [localWishes, setLocalWishes] = useState('');
  const [localSuccess, setLocalSuccess] = useState(false);

  const timelineSectionRef = useRef<HTMLElement>(null);
  const timelinePathRef = useRef<SVGPathElement>(null);

  const { copied: addressCopied, copy: copyAddress } = useCopyToClipboard();
  const { copied: cardCopied, copy: copyCard } = useCopyToClipboard();

  const opened = isOpened || localOpened;

  useEffect(() => {
    return () => {
      if (openTimerRef.current) {
        window.clearTimeout(openTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isPreview && !isOpened) {
      if (openTimerRef.current) {
        window.clearTimeout(openTimerRef.current);
      }
      setIsOpening(false);
      setLocalOpened(false);
    }
  }, [isOpened, isPreview]);

  useEffect(() => {
    if (isPreview || isCatalogPreview) return;
    if (opened) {
      document.body.style.overflow = '';
      return;
    }
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous || '';
    };
  }, [isPreview, isCatalogPreview, opened]);

  useEffect(() => {
    setActiveLang(lang);
  }, [lang]);

  const changeLanguage = (nextLang: 'ru' | 'uz' | 'en') => {
    setActiveLang(nextLang);
    onLanguageChange?.(nextLang);
  };

  const triggerOpenEnvelope = useCallback(() => {
    if (opened || isOpening) return;
    if (prefersReducedMotion) {
      setLocalOpened(true);
      onOpenEnvelope?.();
      return;
    }
    setIsOpening(true);
    openTimerRef.current = window.setTimeout(() => {
      setIsOpening(false);
      setLocalOpened(true);
      onOpenEnvelope?.();
    }, 2200);
  }, [opened, isOpening, prefersReducedMotion, onOpenEnvelope]);

  const skipEnvelope = useCallback(
    (event: React.MouseEvent) => {
      event.stopPropagation();
      if (openTimerRef.current) {
        window.clearTimeout(openTimerRef.current);
      }
      setIsOpening(false);
      setLocalOpened(true);
      onOpenEnvelope?.();
    },
    [onOpenEnvelope]
  );

  // Scroll-driven wavy SVG stroke-dashoffset (no continuous rAF loop)
  useEffect(() => {
    const section = timelineSectionRef.current;
    const path = timelinePathRef.current;
    if (!section || !path) return;

    if (calm) {
      path.style.strokeDashoffset = '0';
      return;
    }

    let rafId = 0;
    let isVisible = false;

    const updateProgress = () => {
      rafId = 0;
      const rect = section.getBoundingClientRect();
      const viewportH = window.innerHeight || 800;
      const start = viewportH * 0.78;
      const distance = Math.max(rect.height * 0.85, 220);
      const progress = Math.min(1, Math.max(0, (start - rect.top) / distance));
      path.style.strokeDashoffset = String(1 - progress);
    };

    const onScroll = () => {
      if (!isVisible || rafId) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    if (typeof IntersectionObserver === 'undefined') {
      path.style.strokeDashoffset = '0';
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible) {
          updateProgress();
          window.addEventListener('scroll', onScroll, { passive: true });
        } else {
          window.removeEventListener('scroll', onScroll);
        }
      },
      { threshold: 0.02 }
    );

    observer.observe(section);
    updateProgress();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [calm, opened]);

  const copy = useMemo(() => {
    if (activeLang === 'uz') {
      return {
        invite: 'Toʻyga taklifnoma',
        tapSeal: 'Muhrni bosing',
        skip: 'Oʻtkazib yuborish',
        heroNote: 'Biz turmush quryapmiz!',
        marquee: 'BIZNING UNUTILMAS KUNIMIZ',
        dearPrefix: 'AZIZ',
        dearScript: 'qadrli',
        dearSuffix: 'YAQINLARIMIZ VA DOʻSTLARIMIZ!',
        intro: 'Hayotimizdagi eng muhim va quvonchli kunni siz bilan birga nishonlashdan baxtiyor boʻlamiz.',
        locationTitle: 'Tadbir manzili',
        openMap: 'Xaritani ochish',
        yandexMaps: 'Yandex Xarita',
        googleMaps: 'Google Xarita',
        copyAddress: 'Manzilni nusxalash',
        addressCopied: 'Manzil nusxalandi!',
        scheduleTitle: 'Kechki dastur',
        dressTitle: 'Dress-kod',
        dressText: 'Bayramimiz ranglarini qoʻllab-quvvatlasangiz, juda xursand boʻlamiz.',
        wishesTitle: 'Tilaklar',
        wishesList: [
          'Biz uchun eng katta sovgʻa — sizning samimiy tabassumingiz va ushbu baxtli kunda yonimizda boʻlishingizdir.',
          'Guldastalar oʻrniga kelgusidagi oilaviy sayohatlarimiz yoki qalbimizdagi iliq tilaklaringiz bizni yanada quvontiradi.',
          'Bayramimiz sokin va qulay muhitda oʻtishi uchun iltimos, kechaga kayfiyatingiz bilan tashrif buyuring.',
        ],
        giftTitle: 'Toʻy sovgʻasi',
        giftDesc: 'Agar tabriklamoqchi boʻlsangiz, oilamiz byudjetiga oʻz hissangizni qoʻshishingiz mumkin.',
        cardHolder: 'Qabul qiluvchi',
        copyCard: 'Kartani nusxalash',
        cardCopied: 'Nusxalandi!',
        countdownTitle: 'Toʻygacha qoldi:',
        days: 'kun',
        hours: 'soat',
        minutes: 'daqiqa',
        seconds: 'soniya',
        downloadIcs: '.ics yuklab olish',
        googleCalendar: 'Google Taqvim',
        rsvpTitle: 'Mehmon anketasi',
        rsvpIntro: 'Iltimos, ishtirokingizni tasdiqlang.',
        namePlaceholder: 'Ism va familiyangiz',
        guestCount: 'Mehmonlar soni',
        wishesPlaceholder: 'Yangi turmush qurganlarga tilaklaringiz',
        yes: 'Albatta kelaman',
        no: 'Afsuski, kela olmayman',
        send: 'Yuborish',
        thanks: 'Rahmat, javobingiz qabul qilindi!',
        previewSuccessNote: 'Mehmonlar javob yuborgandan soʻng shu xabar koʻrinadi',
        resetPreviewRsvp: 'Qaytadan toʻldirish',
        finaleTitle: 'Tez orada koʻrishguncha!',
        musicPlay: 'Musiqani yoqish',
        musicPause: 'Musiqani pauza qilish',
        welcome: 'Mehmonlarni kutib olish',
        ceremony: 'Marosim',
        dinner: 'Toʻy oqshomi',
        cake: 'Toʻy torti',
        finale: 'Yakun',
      };
    }
    if (activeLang === 'en') {
      return {
        invite: 'Wedding invitation',
        tapSeal: 'Tap the seal',
        skip: 'Skip',
        heroNote: 'We are getting married!',
        marquee: 'OUR SPECIAL CELEBRATION',
        dearPrefix: 'DEAR',
        dearScript: 'beloved',
        dearSuffix: 'FAMILY & FRIENDS!',
        intro: 'We would love to share the most important and joyful day of our lives with you.',
        locationTitle: 'Wedding Venue',
        openMap: 'Open Map',
        yandexMaps: 'Yandex Maps',
        googleMaps: 'Google Maps',
        copyAddress: 'Copy address',
        addressCopied: 'Address copied!',
        scheduleTitle: 'Day Timeline',
        dressTitle: 'Dress Code',
        dressText: 'We would be delighted if you supported the color palette of our celebration.',
        wishesTitle: 'Wishes',
        wishesList: [
          'Your warm presence and sincere smiles on this special evening mean the world to us.',
          'Please feel free to leave white attire for the bride and bring your brightest celebration mood.',
          'We kindly ask you to refrain from confetti so the venue remains clean and comfortable for everyone.',
        ],
        giftTitle: 'Wedding Gift',
        giftDesc: 'Your presence is our greatest gift. If you wish to bless our new family, you may do so below.',
        cardHolder: 'Recipient',
        copyCard: 'Copy card',
        cardCopied: 'Copied!',
        countdownTitle: 'Until our wedding:',
        days: 'days',
        hours: 'hours',
        minutes: 'minutes',
        seconds: 'seconds',
        downloadIcs: 'Download .ics',
        googleCalendar: 'Google Calendar',
        rsvpTitle: 'Guest RSVP',
        rsvpIntro: 'Please confirm your attendance below.',
        namePlaceholder: 'Your full name',
        guestCount: 'Number of guests',
        wishesPlaceholder: 'Your wishes for the couple',
        yes: 'Joyfully accept',
        no: 'Regretfully decline',
        send: 'Send',
        thanks: 'Thank you, your response is saved!',
        previewSuccessNote: 'This is what guests will see after submitting',
        resetPreviewRsvp: 'Fill again',
        finaleTitle: 'See you soon!',
        musicPlay: 'Play music',
        musicPause: 'Pause music',
        welcome: 'Welcome',
        ceremony: 'Ceremony',
        dinner: 'Wedding dinner',
        cake: 'Wedding cake',
        finale: 'Finale',
      };
    }
    return {
      invite: 'Приглашение на свадьбу',
      tapSeal: 'Нажмите на печать',
      skip: 'Пропустить',
      heroNote: 'Мы женимся!',
      marquee: 'НАШЕ ОСОБЕННОЕ СОБЫТИЕ',
      dearPrefix: 'ДОРОГИЕ',
      dearScript: 'наши',
      dearSuffix: 'БЛИЗКИЕ, РОДНЫЕ И ДРУЗЬЯ!',
      intro: 'Мы очень хотим сделать этот день особенным, поэтому приглашаем вас разделить с нами торжество, посвящённое дню нашей свадьбы.',
      locationTitle: 'Локация',
      openMap: 'Открыть карту',
      yandexMaps: 'Яндекс Карты',
      googleMaps: 'Google Карты',
      copyAddress: 'Скопировать адрес',
      addressCopied: 'Адрес скопирован!',
      scheduleTitle: 'Тайминг',
      dressTitle: 'Дресс-код',
      dressText: 'Мы будем очень благодарны, если вы поддержите цветовую палитру нашей свадьбы.',
      wishesTitle: 'Пожелания',
      wishesList: [
        'Самое главное для нас — ваше присутствие, тёплые объятия и искренние улыбки в этот особенный вечер.',
        'Пожалуйста, оставьте белый цвет наряда для невесты и захватите с собой прекрасное настроение.',
        'Просим воздержаться от громких хлопушек и конфетти — пусть этот вечер останется уютным и элегантным.',
      ],
      giftTitle: 'Свадебный комплимент',
      giftDesc: 'Главный подарок для нас — ваше внимание. При желании вы можете поддержать наш семейный бюджет.',
      cardHolder: 'Получатель',
      copyCard: 'Скопировать карту',
      cardCopied: 'Скопировано!',
      countdownTitle: 'До свадьбы осталось:',
      days: 'дней',
      hours: 'часов',
      minutes: 'минут',
      seconds: 'секунд',
      downloadIcs: 'Скачать .ics',
      googleCalendar: 'Google Календарь',
      rsvpTitle: 'Анкета гостя',
      rsvpIntro: 'Пожалуйста, подтвердите ваше присутствие.',
      namePlaceholder: 'Имя и фамилия',
      guestCount: 'Количество гостей',
      wishesPlaceholder: 'Ваши пожелания молодожёнам',
      yes: 'С радостью приду',
      no: 'К сожалению, не смогу',
      send: 'Отправить',
      thanks: 'Спасибо, ваш ответ принят!',
      previewSuccessNote: 'Так увидят гости после отправки',
      resetPreviewRsvp: 'Заполнить снова',
      finaleTitle: 'До скорой встречи!',
      musicPlay: 'Включить музыку',
      musicPause: 'Поставить музыку на паузу',
      welcome: 'Сбор гостей',
      ceremony: 'Церемония',
      dinner: 'Начало банкета',
      cake: 'Торт',
      finale: 'Финал',
    };
  }, [activeLang]);

  const demo = useMemo(() => getDemoContent(activeLang), [activeLang]);
  const groomName = isDemo(isPreview, data.groomName, demo.groomName) || '';
  const brideName = isDemo(isPreview, data.brideName, demo.brideName) || '';
  const hasCoupleNames = Boolean(groomName || brideName);
  const coupleTitle =
    groomName && brideName
      ? `${groomName} & ${brideName}`
      : groomName || brideName || '';

  const targetDateStr = data.date || (isPreview ? '2026-08-12' : '');
  const time = data.time || '17:00';
  const venue = isDemo(isPreview, data.venue, demo.venue) || '';
  const address = isDemo(isPreview, data.address, demo.address) || '';

  const heroPhoto = getMediaUrl(data.photoUrl) || DEFAULT_HERO;
  const venuePhoto = getMediaUrl(data.venuePhoto || data.photos?.[0]) || DEFAULT_VENUE;
  const detailPhoto = getMediaUrl(data.photos?.[1]) || DEFAULT_DETAIL;

  const sectionVisible = useMemo(
    () => createSectionVisibility(data.hiddenSections),
    [data.hiddenSections]
  );

  const parsedDate = useMemo(
    () => parseEventDateTime(targetDateStr || '2026-08-12', time),
    [targetDateStr, time]
  );
  const formattedDate = useMemo(
    () => formatEventDate(targetDateStr || '2026-08-12', activeLang),
    [targetDateStr, activeLang]
  );

  const dateInfo = useMemo(() => {
    const d = parsedDate;
    return {
      day: formattedDate.day,
      month: formattedDate.month,
      numericMonth: String(d.getMonth() + 1).padStart(2, '0'),
      year: formattedDate.year,
      shortYear: formattedDate.year.slice(-2),
    };
  }, [parsedDate, formattedDate]);

  const calendarEvent: CalendarEvent = useMemo(() => {
    const title = hasCoupleNames ? `${coupleTitle} — ${copy.invite}` : copy.invite;
    return {
      title,
      start: parsedDate,
      durationMinutes: 240,
      location: [venue, address].filter(Boolean).join(', '),
      description: data.loveStory || copy.intro,
    };
  }, [hasCoupleNames, coupleTitle, copy.invite, copy.intro, data.loveStory, parsedDate, venue, address]);

  const googleCalUrl = useMemo(() => getGoogleCalendarUrl(calendarEvent), [calendarEvent]);
  const yandexMapsUrl = useMemo(() => getYandexMapsUrl(venue, address), [venue, address]);
  const googleMapsUrl = useMemo(() => getGoogleMapsUrl(venue, address), [venue, address]);

  const countdown = useCountdownTimer(targetDateStr, time, timeLeft);

  const schedule = Array.isArray(data.schedule) && data.schedule.length
    ? data.schedule
    : Array.isArray(data.scheduleItems) && data.scheduleItems.length
      ? data.scheduleItems
      : isPreview && demo.schedule
        ? demo.schedule
        : [
            { time, title: copy.welcome },
            { time: addMinutes(time, 30), title: copy.ceremony },
            { time: addMinutes(time, 60), title: copy.dinner },
            { time: addMinutes(time, 300), title: copy.cake },
            { time: addMinutes(time, 360), title: copy.finale },
          ];

  const userGalleryPhotos = useMemo(() => {
    if (!Array.isArray(data.photos)) return [];
    return data.photos.map(getMediaUrl).filter(Boolean).slice(0, 8);
  }, [data.photos]);

  const galleryPhotos =
    userGalleryPhotos.length > 0
      ? userGalleryPhotos
      : isPreview
        ? [DEFAULT_HERO, DEFAULT_VENUE, DEFAULT_DETAIL]
        : [];

  const rawCard = data.giftCardNumber?.trim() || '';
  const hasCard = Boolean(rawCard);
  const displayCardNumber = hasCard
    ? formatCardNumber(rawCard)
    : isPreview
      ? maskCardExample()
      : '';
  const cardOwner = data.giftCardOwner || (isPreview ? coupleTitle || demo.coupleNames : '');

  const sealMark =
    groomName && brideName
      ? `${groomName.trim().charAt(0).toUpperCase()} & ${brideName.trim().charAt(0).toUpperCase()}`
      : hasCoupleNames
        ? coupleTitle.trim().charAt(0).toUpperCase()
        : 'W';

  const activePalette =
    typeof data.themePalette === 'string' && VELVET_PALETTE_IDS.has(data.themePalette)
      ? data.themePalette
      : 'velvet-burgundy';
  const paletteClass = `velvet-palette-${activePalette.slice(7)}`;

  const dressPalette = useMemo<string[]>(() => {
    if (Array.isArray(data.dressColors) && data.dressColors.length > 0) {
      return data.dressColors;
    }
    if (typeof data.dressColors === 'string' && data.dressColors.trim()) {
      return data.dressColors
        .split(',')
        .map((c: string) => c.trim())
        .filter(Boolean);
    }
    return DRESS_PALETTES[activePalette] || DEFAULT_VELVET_DRESS_PALETTE;
  }, [data.dressColors, activePalette]);

  const wishBlocks = useMemo(() => {
    const customWish = data.wishText?.trim();
    const customDetails = data.details?.trim();
    if (customWish && customDetails && customWish !== customDetails) {
      return [customWish, customDetails];
    }
    if (customWish) return [customWish];
    if (customDetails) return [customDetails];
    return copy.wishesList;
  }, [data.wishText, data.details, copy.wishesList]);

  const attending = rsvpState?.attending ?? localAttending;
  const rsvpName = rsvpState?.name ?? localName;
  const success = rsvpState?.isSuccess ?? localSuccess;
  const guestCount = rsvpState?.guestCount ?? localGuestCount;
  const wishes = rsvpState?.wishes ?? localWishes;

  const submitLocal = (event: React.FormEvent) => {
    event.preventDefault();
    if (rsvpState) {
      rsvpState.onSubmit(event);
      return;
    }
    setLocalSuccess(true);
  };

  const heroHeartGradId = `velvet-heart-grad-${uid}`;
  const sealGradId = `velvet-seal-grad-${uid}`;
  const sealInnerGradId = `velvet-seal-inner-${uid}`;

  const lockPreview = (isPreview || isCatalogPreview) && !opened;

  return (
    // Closed preview: clip to the preview frame so the absolute envelope covers the visible area, not the whole page.
    <div className={`velvet-invite ${paletteClass}`} style={lockPreview ? { height: '100%', overflow: 'hidden' } : undefined}>
      <div className="velvet-shell" style={lockPreview ? { height: '100%', overflow: 'hidden' } : undefined}>
        {/* Language Switcher */}
        {!isCatalogPreview && (
          <div
            className={`velvet-lang-switcher ${isPreview ? 'absolute' : 'fixed'} left-4 top-4 z-[120] flex items-center gap-0.5 rounded-full p-1`}
            role="group"
            aria-label="Language / Til / Язык"
          >
            {(['ru', 'uz', 'en'] as const).map((language) => (
              <button
                key={language}
                type="button"
                className="velvet-lang-btn rounded-full px-2.5 py-1 font-sans text-[11px] font-semibold uppercase tracking-[0.08em]"
                data-active={activeLang === language}
                aria-pressed={activeLang === language}
                onClick={() => changeLanguage(language)}
              >
                {language}
              </button>
            ))}
          </div>
        )}

        {/* 1-2. Velvet Envelope Screen + Opening Animation */}
        {!opened && (
          <div
            className={`${
              isPreview || isCatalogPreview
                ? 'absolute inset-0 min-h-[540px]'
                : 'fixed inset-0 min-h-[100svh]'
            } velvet-envelope z-[100] flex cursor-pointer items-center justify-center ${
              isOpening ? 'is-opening' : ''
            }`}
            onClick={triggerOpenEnvelope}
            role="button"
            tabIndex={0}
            aria-label={copy.tapSeal}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerOpenEnvelope();
              }
            }}
          >
            <div className="velvet-envelope-bg" />
            <div className="velvet-envelope-noise" />

            {/* 4 Velvet Envelope Flaps */}
            <div className="velvet-flap velvet-flap-left" />
            <div className="velvet-flap velvet-flap-right" />
            <div className="velvet-flap velvet-flap-top" />
            <div className="velvet-flap velvet-flap-bottom" />

            {/* Diagonal X-fold light creases */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="velvet-fold-lines h-full w-full"
              aria-hidden="true"
            >
              <line
                x1="0"
                y1="0"
                x2="100"
                y2="100"
                stroke="var(--v-cream)"
                strokeOpacity="0.16"
                strokeWidth="0.25"
              />
              <line
                x1="100"
                y1="0"
                x2="0"
                y2="100"
                stroke="var(--v-cream)"
                strokeOpacity="0.16"
                strokeWidth="0.25"
              />
            </svg>

            {/* Golden linear floral animation (step a) */}
            <svg
              viewBox="0 0 400 500"
              className="velvet-opening-florals h-full w-full"
              fill="none"
              aria-hidden="true"
            >
              {/* Top-left floral sprig */}
              <path
                className="velvet-floral-path"
                pathLength={100}
                strokeWidth="1.25"
                strokeLinecap="round"
                d="M46 110 C82 142 126 178 168 212 M92 150 C88 122 104 102 126 108 C122 128 106 144 92 150 Z M126 178 C148 162 174 166 178 186 C158 190 138 186 126 178 Z"
              />
              {/* Top-right floral sprig */}
              <path
                className="velvet-floral-path"
                pathLength={100}
                strokeWidth="1.25"
                strokeLinecap="round"
                d="M354 110 C318 142 274 178 232 212 M308 150 C312 122 296 102 274 108 C278 128 294 144 308 150 Z M274 178 C252 162 226 166 222 186 C242 190 262 186 274 178 Z"
              />
              {/* Bottom-left rose curve */}
              <path
                className="velvet-floral-path"
                pathLength={100}
                strokeWidth="1.25"
                strokeLinecap="round"
                d="M54 396 C98 358 138 320 172 288 M104 352 C82 346 72 322 88 308 C102 318 108 334 104 352 Z M136 322 C138 298 156 284 172 294 C164 312 150 320 136 322 Z"
              />
              {/* Bottom-right rose curve */}
              <path
                className="velvet-floral-path"
                pathLength={100}
                strokeWidth="1.25"
                strokeLinecap="round"
                d="M346 396 C302 358 262 320 228 288 M296 352 C318 346 328 322 312 308 C298 318 292 334 296 352 Z M264 322 C262 298 244 284 228 294 C236 312 250 320 264 322 Z"
              />
            </svg>

            {/* Skip Button top-right */}
            {!isCatalogPreview && (
              <button
                type="button"
                onClick={skipEnvelope}
                className="velvet-skip-btn velvet-sans absolute right-4 top-4 z-20 rounded-full border border-[var(--v-cream)]/30 bg-[var(--v-accent-deep)]/45 px-3.5 py-1.5 text-[11px] font-medium tracking-wider text-[var(--v-cream)]/85 backdrop-blur-sm transition-colors hover:bg-[var(--v-cream)]/20"
              >
                {copy.skip}
              </button>
            )}

            {/* Central Heart Wax Seal + Halo + Caption */}
            <div className="relative z-10 flex flex-col items-center px-6 text-center">
              <div className="relative flex items-center justify-center">
                <div className="velvet-seal-halo absolute h-32 w-32" aria-hidden="true" />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerOpenEnvelope();
                  }}
                  aria-label={copy.tapSeal}
                  className={`velvet-seal-btn relative flex items-center justify-center rounded-full focus:outline-none ${
                    calm ? 'is-calm' : ''
                  }`}
                >
                  <HeartWaxSeal
                    sealMark={sealMark}
                    gradId={sealGradId}
                    innerGradId={sealInnerGradId}
                  />
                </button>
              </div>

              <p className="velvet-seal-caption velvet-label mt-5 text-[11px] font-semibold text-[var(--v-cream)]/85">
                {copy.tapSeal}
              </p>
            </div>

            {/* X-Flash Beams & Light Flood (step c-d) */}
            <div className="velvet-x-flash" aria-hidden="true">
              <div className="velvet-beam velvet-beam-1" />
              <div className="velvet-beam velvet-beam-2" />
            </div>
            <div className="velvet-light-flood" aria-hidden="true" />
          </div>
        )}

        {/* Main Website Content */}
        <main aria-hidden={!opened && !isPreview}>
          {/* 3. HERO */}
          <section className="relative bg-[var(--v-cream)] pb-2 pt-3 text-[var(--v-cream)]">
            <div className="relative mx-auto px-3">
              {/* Large Velvet Heart SVG */}
              <div className="relative mx-auto w-full">
                <svg
                  viewBox="0 0 440 410"
                  className="block h-auto w-full drop-shadow-[0_14px_30px_rgba(0,0,0,0.18)]"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id={heroHeartGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="var(--v-accent)" />
                      <stop offset="100%" stopColor="var(--v-accent-deep)" />
                    </linearGradient>
                  </defs>
                  <path
                    fill={`url(#${heroHeartGradId})`}
                    d="M220 398 C206 386 18 258 14 134 C11 56 68 12 132 14 C174 15 204 42 220 74 C236 42 266 15 308 14 C372 12 429 56 426 134 C422 258 234 386 220 398 Z"
                  />
                  <path
                    fill="none"
                    stroke="var(--v-cream)"
                    strokeOpacity="0.22"
                    strokeWidth="1.2"
                    d="M220 385 C206 373 28 250 24 134 C22 64 73 24 132 26 C170 27 199 52 220 86 C241 52 270 27 308 26 C367 24 418 64 416 134 C412 250 234 373 220 385 Z"
                  />
                </svg>

                {/* Heart Text Content Overlay */}
                <div className="absolute inset-x-0 top-[15%] grid grid-cols-12 items-start px-7 sm:px-9">
                  {/* Left: Couple Names UPPERCASE */}
                  <div className="col-span-7 pr-2 pt-3 text-left">
                    {hasCoupleNames ? (
                      <h1 className="velvet-serif text-[clamp(1.45rem,5.8vw,2.05rem)] font-semibold uppercase leading-[1.08] tracking-[0.08em] text-[var(--v-cream)]">
                        {groomName && <span className="block break-words">{groomName}</span>}
                        {groomName && brideName && (
                          <span className="velvet-script my-0.5 block text-[1.15em] font-normal lowercase tracking-normal text-[var(--v-gold)]">
                            &amp;
                          </span>
                        )}
                        {brideName && <span className="block break-words">{brideName}</span>}
                      </h1>
                    ) : (
                      <h1 className="velvet-serif text-2xl font-semibold uppercase leading-tight tracking-[0.08em] text-[var(--v-cream)]">
                        {copy.invite}
                      </h1>
                    )}
                  </div>

                  {/* Right: Date Column DD / MM / YY + Script Note */}
                  <div className="col-span-5 flex flex-col items-end text-right">
                    <div className="velvet-serif flex flex-col items-center leading-[0.88] text-[var(--v-cream)]">
                      <span className="text-[clamp(1.8rem,7vw,2.45rem)] font-semibold">
                        {dateInfo.day}
                      </span>
                      <span className="my-0.5 h-px w-5 bg-[var(--v-gold)]/70" />
                      <span className="text-[clamp(1.8rem,7vw,2.45rem)] font-semibold">
                        {dateInfo.numericMonth}
                      </span>
                      <span className="my-0.5 h-px w-5 bg-[var(--v-gold)]/70" />
                      <span className="text-[clamp(1.8rem,7vw,2.45rem)] font-semibold">
                        {dateInfo.shortYear}
                      </span>
                    </div>
                    <p className="velvet-script mt-2 max-w-[130px] text-[1.15rem] leading-tight text-[var(--v-gold)]">
                      {copy.heroNote}
                    </p>
                  </div>
                </div>
              </div>

              {/* Hero Couple Photo overlapping bottom of heart */}
              {sectionVisible('photo', data.showHeroPhoto) && (
                <div className="relative z-10 mx-auto -mt-16 min-[370px]:-mt-24 min-[420px]:-mt-28 w-[78%] max-w-[330px]">
                  <div className="overflow-hidden rounded-t-[160px] rounded-b-[18px] border-4 border-[var(--v-cream)] bg-[var(--v-cream)] shadow-[0_18px_42px_rgba(0,0,0,0.22)]">
                    <img
                      src={heroPhoto}
                      alt={hasCoupleNames ? coupleTitle : copy.invite}
                      loading="eager"
                      decoding="async"
                      className="aspect-[4/5] w-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Marquee Ribbon */}
            <div className="velvet-surface mt-6 overflow-hidden py-3 text-[var(--v-cream)]">
              <div className={`velvet-marquee-track relative z-10 ${calm ? 'is-calm' : ''}`}>
                {[0, 1].map((dup) => (
                  <div key={dup} className="flex shrink-0 items-center">
                    {Array.from({ length: 4 }).map((_, idx) => (
                      <span
                        key={idx}
                        className="velvet-label mx-4 inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.22em]"
                      >
                        <span>{copy.marquee}</span>
                        <span className="text-[var(--v-gold)]" aria-hidden="true">
                          •
                        </span>
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 4. ПРИГЛАШЕНИЕ (Envelope Card + Tilted Stamp) */}
          {sectionVisible('letter', data.showLoveStory) && (
            <section id="letter" className="bg-[var(--v-cream)] px-5 pb-16 pt-16 text-[var(--v-ink)]">
              <Reveal calm={calm}>
                <div className="velvet-surface relative mx-auto rounded-2xl px-6 pb-10 pt-14 text-center text-[var(--v-cream)] shadow-[0_20px_48px_rgba(0,0,0,0.2)]">
                  {/* Inner fine frame */}
                  <div
                    className="pointer-events-none absolute inset-3 rounded-xl border border-[var(--v-cream)]/20"
                    aria-hidden="true"
                  />

                  {/* Tilted Postage Stamp Card */}
                  <div className="velvet-stamp-card relative z-10 mx-auto -mt-24 mb-7 flex h-24 w-32 flex-col items-center justify-center rounded-sm px-3 py-2 text-center">
                    <span className="velvet-label text-[9px] font-semibold text-[var(--v-accent)]">
                      {dateInfo.day}.{dateInfo.numericMonth}.{dateInfo.shortYear}
                    </span>
                    <span className="velvet-serif mt-1 text-xl font-bold tracking-widest text-[var(--v-ink)]">
                      {sealMark}
                    </span>
                  </div>

                  <div className="relative z-10">
                    <h2 className="velvet-serif text-[1.35rem] font-semibold uppercase leading-snug tracking-[0.1em] text-[var(--v-cream)]">
                      {copy.dearPrefix}{' '}
                      <span className="velvet-script mx-1 text-[1.75rem] font-normal lowercase tracking-normal text-[var(--v-gold)]">
                        {copy.dearScript}
                      </span>{' '}
                      <span className="block">{copy.dearSuffix}</span>
                    </h2>

                    <p className="velvet-sans mx-auto mt-5 max-w-xs text-[13.5px] leading-[1.85] text-[var(--v-cream)]/90">
                      {data.loveStory || copy.intro}
                    </p>

                    <p className="velvet-script mt-6 text-[2.25rem] leading-none text-[var(--v-gold)]">
                      {formattedDate.day} {formattedDate.month} {formattedDate.year}
                    </p>
                  </div>
                </div>
              </Reveal>
            </section>
          )}

          {/* 5. ЛОКАЦИЯ (Accent block + Arch Photo + Cream Map Buttons) */}
          {sectionVisible('venue') && (
            <section id="venue" className="velvet-surface px-6 py-16 text-center text-[var(--v-cream)]">
              <Reveal calm={calm} className="relative z-10">
                <h2 className="velvet-script text-[2.8rem] leading-none text-[var(--v-cream)]">
                  {copy.locationTitle}
                </h2>

                <div className="velvet-arch-frame mx-auto mt-7 max-w-[290px]">
                  <div className="velvet-arch-inner aspect-[3/4] w-full bg-[var(--v-accent-deep)]">
                    <img
                      src={venuePhoto}
                      alt={venue || copy.locationTitle}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>

                {venue && (
                  <h3 className="velvet-serif mt-7 text-2xl font-semibold uppercase tracking-[0.1em] text-[var(--v-gold)]">
                    {venue}
                  </h3>
                )}

                {address && (
                  <div className="mt-3 flex items-center justify-center gap-2">
                    <p className="velvet-sans max-w-xs text-[12px] font-medium uppercase leading-relaxed tracking-[0.1em] text-[var(--v-cream)]/90">
                      {address}
                    </p>
                    <button
                      type="button"
                      onClick={() => copyAddress(address)}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--v-cream)]/35 text-[var(--v-cream)] transition-colors hover:bg-[var(--v-cream)]/15"
                      aria-label={copy.copyAddress}
                      title={copy.copyAddress}
                    >
                      {addressCopied ? (
                        <Check className="h-3.5 w-3.5 text-[var(--v-gold)]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                )}

                {addressCopied && (
                  <p className="velvet-sans mt-1.5 text-[11px] text-[var(--v-gold)]">
                    {copy.addressCopied}
                  </p>
                )}

                <div className="mt-4 inline-flex items-center gap-1.5 text-[var(--v-cream)]/80">
                  <Clock3 className="h-3.5 w-3.5 text-[var(--v-gold)]" />
                  <span className="velvet-label text-[11px] font-semibold">{time}</span>
                </div>

                {(venue || address) && (
                  <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
                    <a
                      href={yandexMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="velvet-sans inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[var(--v-cream)] px-5 py-2.5 text-[12px] font-semibold text-[var(--v-ink)] shadow-md transition-transform hover:-translate-y-0.5"
                    >
                      <MapPin className="h-3.5 w-3.5 text-[var(--v-accent)]" />
                      {copy.yandexMaps}
                    </a>
                    <a
                      href={googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="velvet-sans inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[var(--v-cream)] px-5 py-2.5 text-[12px] font-semibold text-[var(--v-ink)] shadow-md transition-transform hover:-translate-y-0.5"
                    >
                      <Navigation className="h-3.5 w-3.5 text-[var(--v-accent)]" />
                      {copy.googleMaps}
                    </a>
                  </div>
                )}
              </Reveal>
            </section>
          )}

          {/* 6. ТАЙМИНГ (Cream bg + Scroll-drawn Wavy SVG + Heart tip + Zigzag) */}
          {sectionVisible('schedule', data.showSchedule) && (
            <section
              ref={timelineSectionRef}
              id="timeline"
              className="bg-[var(--v-cream)] px-5 py-16 text-[var(--v-ink)]"
            >
              <Reveal calm={calm}>
                <h2 className="velvet-script text-center text-[2.9rem] leading-none text-[var(--v-accent)]">
                  {copy.scheduleTitle}
                </h2>
              </Reveal>

              <div className="relative mx-auto mt-10 max-w-sm pb-8 pt-2">
                {/* Wavy vertical SVG line drawn on scroll */}
                <div
                  className="pointer-events-none absolute inset-y-0 left-1/2 flex w-24 -translate-x-1/2 flex-col items-center"
                  aria-hidden="true"
                >
                  <svg
                    viewBox="0 0 100 600"
                    preserveAspectRatio="none"
                    className="h-[calc(100%-20px)] w-full"
                  >
                    <path
                      d="M50 0 C86 60 86 120 50 160 C14 200 14 260 50 300 C86 340 86 400 50 440 C14 480 14 540 50 600"
                      fill="none"
                      stroke="rgb(var(--v-accent-rgb) / 0.16)"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                    <path
                      ref={timelinePathRef}
                      pathLength={1}
                      d="M50 0 C86 60 86 120 50 160 C14 200 14 260 50 300 C86 340 86 400 50 440 C14 480 14 540 50 600"
                      fill="none"
                      stroke="var(--v-accent)"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeDasharray="1"
                      strokeDashoffset={calm ? '0' : '1'}
                    />
                  </svg>
                  <svg viewBox="0 0 24 22" className="mt-0.5 h-5 w-5 shrink-0" fill="var(--v-accent)">
                    <path d="M12 20.6C11.4 20.1 2 12.9 2 6.8C2 3.5 4.6 1 7.8 1C9.7 1 11.2 1.9 12 3.3C12.8 1.9 14.3 1 16.2 1C19.4 1 22 3.5 22 6.8C22 12.9 12.6 20.1 12 20.6Z" />
                  </svg>
                </div>

                {/* Zigzag Items */}
                <div className="relative z-10 space-y-10 py-4">
                  {schedule.map((item: any, index: number) => {
                    const isRight = index % 2 === 1;
                    return (
                      <Reveal
                        key={`${item.time}-${index}`}
                        calm={calm}
                        className={`flex items-center ${isRight ? 'justify-end text-left' : 'justify-start text-right'}`}
                      >
                        <div
                          className={`w-[42%] rounded-xl border border-[var(--v-accent)]/15 bg-[var(--v-cream)]/90 px-3 py-2.5 shadow-sm ${
                            isRight ? 'ml-auto' : 'mr-auto'
                          }`}
                        >
                          <p className="velvet-serif text-xl font-bold leading-none text-[var(--v-accent)]">
                            {item.time}
                          </p>
                          <p className="velvet-sans mt-1.5 text-[12.5px] font-semibold leading-snug text-[var(--v-ink)]">
                            {item.title || item.label}
                          </p>
                          {item.desc && (
                            <p className="velvet-sans mt-1 text-[11px] leading-snug text-[var(--v-ink)]/70">
                              {item.desc}
                            </p>
                          )}
                        </div>
                      </Reveal>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* 7. ДРЕСС-КОД (Palette Circles + Scroll-Snap Photo Strip) */}
          {(sectionVisible('dressCode', data.showDressCode) || (sectionVisible('gallery', data.showGallery) && galleryPhotos.length > 0)) && (
            <section className="bg-[var(--v-cream)] px-5 pb-14 pt-6 text-center text-[var(--v-ink)]">
              {sectionVisible('dressCode', data.showDressCode) && (
              <Reveal calm={calm}>
                <h2 className="velvet-script text-[2.85rem] leading-none text-[var(--v-accent)]">
                  {copy.dressTitle}
                </h2>
                <p className="velvet-sans mx-auto mt-4 max-w-xs text-[13.5px] leading-relaxed text-[var(--v-ink)]/80">
                  {copy.dressText}
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  {dressPalette.map((color, idx) => (
                    <span
                      key={`${color}-${idx}`}
                      className="h-11 w-11 rounded-full border border-[var(--v-ink)]/15 shadow-sm"
                      style={{ backgroundColor: color }}
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </Reveal>
              )}

              {sectionVisible('gallery', data.showGallery) && galleryPhotos.length > 0 && (
                <Reveal calm={calm} className="mt-8">
                  <div className="velvet-snap-strip -mx-5 flex gap-3 overflow-x-auto px-5 pb-2">
                    {galleryPhotos.map((src, idx) => (
                      <div
                        key={`${src}-${idx}`}
                        className="w-[70%] shrink-0 snap-center overflow-hidden rounded-2xl border border-[var(--v-accent)]/20 shadow-md"
                      >
                        <img
                          src={src}
                          alt={`${copy.dressTitle} ${idx + 1}`}
                          loading="lazy"
                          decoding="async"
                          className="aspect-[3/4] w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </Reveal>
              )}
            </section>
          )}

          {/* 8. ПОЖЕЛАНИЯ (Accent bg + Torn Paper SVG + White Flower Silhouette + 3-Hearts + Optional Gift Card) */}
          {((sectionVisible('details') && sectionVisible('wishes')) || (sectionVisible('giftCard', data.showGiftCard) && (hasCard || isPreview))) && (
            <section className="velvet-surface relative text-[var(--v-cream)]">
              <TornPaperEdge position="top" />

              {/* Decorative white/cream flower silhouette */}
              <svg
                viewBox="0 0 180 260"
                className="pointer-events-none absolute -right-6 top-16 z-0 h-56 w-40 opacity-[0.14]"
                fill="var(--v-cream)"
                aria-hidden="true"
              >
                <path d="M98 250 C96 196 100 144 108 92 C110 82 114 82 112 92 C104 144 102 196 104 250 Z" />
                <path d="M110 84 C88 76 74 54 88 38 C98 28 112 34 114 48 C118 32 134 26 144 38 C156 54 140 76 118 84 C142 86 158 106 144 122 C132 134 114 124 110 106 C106 124 88 134 76 122 C62 106 78 86 110 84 Z" />
                <path d="M102 154 C74 148 56 128 62 114 C80 120 96 136 102 154 Z" />
                <path d="M106 184 C132 174 152 156 148 142 C130 146 114 164 106 184 Z" />
              </svg>

              <div className="relative z-10 px-6 py-10 text-center">
                {sectionVisible('details') && sectionVisible('wishes') && (
                <Reveal calm={calm}>
                  <h2 className="velvet-script text-[2.85rem] leading-none text-[var(--v-cream)]">
                    {copy.wishesTitle}
                  </h2>

                  <div className="mx-auto mt-7 max-w-sm space-y-5">
                    {wishBlocks.map((text, idx) => (
                      <React.Fragment key={idx}>
                        <p className="velvet-sans text-[13.5px] leading-[1.85] text-[var(--v-cream)]/92">
                          {text}
                        </p>
                        {idx < wishBlocks.length - 1 && <ThreeHeartsDivider />}
                      </React.Fragment>
                    ))}

                    {data.wishFrom && (
                      <p className="velvet-script text-2xl text-[var(--v-gold)]">
                        {data.wishFrom}
                      </p>
                    )}
                  </div>
                </Reveal>
                )}

                {sectionVisible('giftCard', data.showGiftCard) && (hasCard || isPreview) && (
                  <Reveal calm={calm} className="mt-10">
                    <ThreeHeartsDivider className="mb-7" />
                    <div className="mx-auto max-w-xs rounded-2xl border border-[var(--v-cream)]/25 bg-[var(--v-accent-deep)]/60 p-5 text-left shadow-lg backdrop-blur-sm">
                      <div className="flex items-center justify-between">
                        <span className="velvet-label text-[10px] font-semibold text-[var(--v-gold)]">
                          {copy.giftTitle}
                        </span>
                        {isPreview && !hasCard && (
                          <span className="rounded-full border border-[var(--v-gold)]/40 bg-[var(--v-gold)]/15 px-2 py-0.5 font-sans text-[10px] text-[var(--v-gold)]">
                            {demo.giftCardExampleLabel}
                          </span>
                        )}
                      </div>
                      <p className="velvet-sans mt-2 text-[11.5px] leading-relaxed text-[var(--v-cream)]/80">
                        {copy.giftDesc}
                      </p>
                      <p className="mt-4 select-all font-mono text-lg font-semibold tracking-wider text-[var(--v-cream)]">
                        {displayCardNumber}
                      </p>
                      <div className="mt-3 flex items-end justify-between gap-2">
                        <div className="min-w-0">
                          <p className="velvet-label text-[9px] text-[var(--v-cream)]/60">
                            {copy.cardHolder}
                          </p>
                          <p className="velvet-sans truncate text-xs font-medium uppercase text-[var(--v-cream)]/90">
                            {cardOwner}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyCard(rawCard || '8600000000000000')}
                          className="velvet-sans inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--v-cream)] px-3 py-1.5 text-[11px] font-semibold text-[var(--v-ink)] transition-transform active:scale-95"
                        >
                          {cardCopied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[var(--v-accent)]" />
                              <span>{copy.cardCopied}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 text-[var(--v-accent)]" />
                              <span>{copy.copyCard}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </Reveal>
                )}
              </div>

              <TornPaperEdge position="bottom" />
            </section>
          )}

          {/* 9. ОТСЧЁТ (Countdown + Add to Calendar) */}
          {sectionVisible('countdown', data.showCountdown) && (
            <section className="bg-[var(--v-cream)] px-5 py-16 text-center text-[var(--v-ink)]">
              <Reveal calm={calm}>
                <h2 className="velvet-script text-[2.6rem] leading-tight text-[var(--v-accent)]">
                  {copy.countdownTitle}
                </h2>

                <div className="mx-auto mt-7 grid max-w-sm grid-cols-7 items-center border-y border-[var(--v-accent)]/25 py-5">
                  <div>
                    <p className="velvet-serif text-3xl font-semibold leading-none sm:text-4xl">
                      {String(countdown.days).padStart(2, '0')}
                    </p>
                    <p className="velvet-label mt-1.5 text-[9px] text-[var(--v-ink)]/70">
                      {copy.days}
                    </p>
                  </div>
                  <span className="velvet-serif text-2xl font-medium text-[var(--v-accent)]">:</span>
                  <div>
                    <p className="velvet-serif text-3xl font-semibold leading-none sm:text-4xl">
                      {String(countdown.hours).padStart(2, '0')}
                    </p>
                    <p className="velvet-label mt-1.5 text-[9px] text-[var(--v-ink)]/70">
                      {copy.hours}
                    </p>
                  </div>
                  <span className="velvet-serif text-2xl font-medium text-[var(--v-accent)]">:</span>
                  <div>
                    <p className="velvet-serif text-3xl font-semibold leading-none sm:text-4xl">
                      {String(countdown.minutes).padStart(2, '0')}
                    </p>
                    <p className="velvet-label mt-1.5 text-[9px] text-[var(--v-ink)]/70">
                      {copy.minutes}
                    </p>
                  </div>
                  <span className="velvet-serif text-2xl font-medium text-[var(--v-accent)]">:</span>
                  <div>
                    <p className="velvet-serif text-3xl font-semibold leading-none sm:text-4xl">
                      {String(countdown.seconds).padStart(2, '0')}
                    </p>
                    <p className="velvet-label mt-1.5 text-[9px] text-[var(--v-ink)]/70">
                      {copy.seconds}
                    </p>
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => downloadIcs(calendarEvent)}
                    className="velvet-sans inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--v-accent)]/40 px-4 py-2 text-[12px] font-medium text-[var(--v-accent)] transition-colors hover:bg-[var(--v-accent)] hover:text-[var(--v-cream)]"
                  >
                    <CalendarPlus className="h-3.5 w-3.5" />
                    {copy.downloadIcs}
                  </button>
                  <a
                    href={googleCalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="velvet-sans inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--v-accent)]/40 px-4 py-2 text-[12px] font-medium text-[var(--v-accent)] transition-colors hover:bg-[var(--v-accent)] hover:text-[var(--v-cream)]"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    {copy.googleCalendar}
                  </a>
                </div>
              </Reveal>
            </section>
          )}

          {/* 10. RSVP «Анкета гостя» */}
          {sectionVisible('rsvp', data.showRsvp) && (
            <section id="rsvp" className="bg-[var(--v-cream)] px-5 pb-16 pt-6 text-[var(--v-ink)]">
              <Reveal calm={calm}>
                <div className="rounded-2xl border border-[var(--v-accent)]/25 bg-[var(--v-cream)] p-6 shadow-[0_12px_32px_rgba(0,0,0,0.06)]">
                  <h2 className="velvet-script text-center text-[2.75rem] leading-none text-[var(--v-accent)]">
                    {copy.rsvpTitle}
                  </h2>
                  <p className="velvet-sans mt-2.5 text-center text-[13px] text-[var(--v-ink)]/75">
                    {copy.rsvpIntro}
                  </p>

                  {success ? (
                    <div className="mt-8 text-center">
                      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--v-accent)] text-[var(--v-cream)]">
                        <Check className="h-6 w-6" />
                      </span>
                      <p className="velvet-serif mt-4 text-xl font-semibold text-[var(--v-ink)]">
                        {copy.thanks}
                      </p>
                      {!rsvpState && (
                        <>
                          <p className="velvet-sans mt-2 text-xs text-[var(--v-ink)]/65">
                            {copy.previewSuccessNote}
                          </p>
                          <button
                            type="button"
                            onClick={() => setLocalSuccess(false)}
                            className="velvet-sans mt-4 inline-flex items-center text-xs font-medium text-[var(--v-accent)] underline"
                          >
                            {copy.resetPreviewRsvp}
                          </button>
                        </>
                      )}
                    </div>
                  ) : (
                    <form onSubmit={submitLocal} className="mt-6 space-y-4">
                      <div>
                        <label htmlFor={`velvet-rsvp-name-${uid}`} className="sr-only">
                          {copy.namePlaceholder}
                        </label>
                        <input
                          id={`velvet-rsvp-name-${uid}`}
                          className="velvet-input"
                          value={rsvpName}
                          onChange={(e) =>
                            rsvpState ? rsvpState.setName(e.target.value) : setLocalName(e.target.value)
                          }
                          placeholder={copy.namePlaceholder}
                          required
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          data-active={attending === true}
                          onClick={() =>
                            rsvpState ? rsvpState.setAttending(true) : setLocalAttending(true)
                          }
                          className="velvet-choice velvet-sans min-h-11 rounded-xl px-3 py-2 text-[12.5px] font-medium leading-tight"
                        >
                          {copy.yes}
                        </button>
                        <button
                          type="button"
                          data-active={attending === false}
                          onClick={() =>
                            rsvpState ? rsvpState.setAttending(false) : setLocalAttending(false)
                          }
                          className="velvet-choice velvet-sans min-h-11 rounded-xl px-3 py-2 text-[12.5px] font-medium leading-tight"
                        >
                          {copy.no}
                        </button>
                      </div>

                      <label className="block">
                        <span className="velvet-label text-[10px] font-semibold text-[var(--v-accent)]">
                          {copy.guestCount}
                        </span>
                        <select
                          className="velvet-input mt-1"
                          value={guestCount}
                          onChange={(e) =>
                            rsvpState
                              ? rsvpState.setGuestCount(Number(e.target.value))
                              : setLocalGuestCount(Number(e.target.value))
                          }
                        >
                          {[1, 2, 3, 4, 5].map((count) => (
                            <option key={count} value={count}>
                              {count}
                            </option>
                          ))}
                        </select>
                      </label>

                      <div>
                        <label htmlFor={`velvet-rsvp-wishes-${uid}`} className="sr-only">
                          {copy.wishesPlaceholder}
                        </label>
                        <textarea
                          id={`velvet-rsvp-wishes-${uid}`}
                          className="velvet-input min-h-20 resize-none"
                          value={wishes}
                          onChange={(e) =>
                            rsvpState
                              ? rsvpState.setWishes(e.target.value)
                              : setLocalWishes(e.target.value)
                          }
                          placeholder={copy.wishesPlaceholder}
                        />
                      </div>

                      <PrivacyConsentCheckbox
                        lang={activeLang}
                        checkboxClassName="mt-0.5 h-3.5 w-3.5 shrink-0 velvet-consent-checkbox"
                      />

                      {rsvpState?.error && (
                        <p
                          role="alert"
                          className="velvet-sans rounded-lg border border-[var(--v-accent)]/35 bg-[var(--v-accent)]/10 px-3 py-2 text-center text-xs font-medium text-[var(--v-accent)]"
                        >
                          {rsvpState.error}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={
                          rsvpState ? rsvpState.isSubmitting || attending === null : attending === null
                        }
                        className="velvet-label flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[var(--v-accent)] px-5 py-3 text-[12px] font-semibold text-[var(--v-cream)] shadow-md transition-opacity hover:opacity-95 disabled:opacity-45"
                      >
                        {rsvpState?.isSubmitting ? (
                          <Clock3 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Send className="h-4 w-4" />
                        )}
                        {copy.send}
                      </button>
                    </form>
                  )}
                </div>
              </Reveal>
            </section>
          )}

          {/* 11. ФИНАЛ */}
          <footer className="velvet-surface px-6 pb-24 pt-16 text-center text-[var(--v-cream)]">
            <Reveal calm={calm} className="relative z-10">
              <div className="mx-auto max-w-[260px] overflow-hidden rounded-t-[130px] rounded-b-2xl border-2 border-[var(--v-cream)]/40 p-1.5 shadow-xl">
                <div className="overflow-hidden rounded-t-[122px] rounded-b-xl">
                  <img
                    src={detailPhoto}
                    alt={hasCoupleNames ? coupleTitle : copy.finaleTitle}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/5] w-full object-cover"
                  />
                </div>
              </div>

              <p className="velvet-script mt-8 text-[2.7rem] leading-none text-[var(--v-gold)]">
                {copy.finaleTitle}
              </p>

              {hasCoupleNames && (
                <p className="velvet-serif mt-3 text-2xl font-semibold uppercase tracking-[0.12em] text-[var(--v-cream)]">
                  {coupleTitle}
                </p>
              )}

              <p className="velvet-label mt-3 text-[11px] text-[var(--v-cream)]/75">
                {dateInfo.day} · {dateInfo.month} · {dateInfo.year}
              </p>

              {sectionVisible('phone', data.showPhone) && data.phone && (
                <a
                  href={`tel:${data.phone}`}
                  className="velvet-sans mt-6 inline-flex items-center gap-2 rounded-full border border-[var(--v-cream)]/30 px-4 py-2 text-xs text-[var(--v-cream)]/90 transition-colors hover:bg-[var(--v-cream)]/10"
                >
                  <Phone className="h-3.5 w-3.5 text-[var(--v-gold)]" />
                  {data.phone}
                </a>
              )}
            </Reveal>
          </footer>
        </main>

        {/* Floating Music Button */}
        {opened && onToggleAudio && !isCatalogPreview && (
          <button
            type="button"
            className="velvet-floating-music fixed bottom-5 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full transition-transform hover:scale-105 active:scale-95"
            onClick={onToggleAudio}
            aria-label={isPlaying ? copy.musicPause : copy.musicPlay}
          >
            {isPlaying ? <Pause className="h-4 w-4" fill="currentColor" /> : <Music2 className="h-4 w-4" />}
          </button>
        )}
      </div>
    </div>
  );
};
