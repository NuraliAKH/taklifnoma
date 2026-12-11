import React, { memo, useEffect, useId, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  CalendarPlus,
  Check,
  ChevronDown,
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
import type { ScheduleItem, WebsiteTemplateProps } from './types';
import { parseEventDateTime, useCountdownTimer } from '../../utils/timer';
import { PrivacyConsentCheckbox } from '../../components/PrivacyConsentCheckbox';
import { SWAN_THEME_PALETTES, DRESS_PALETTES } from './palettes';
import './SwanLakeWeddingSite.css';

const SWAN_THEME_PALETTE_IDS = new Set<string>(
  SWAN_THEME_PALETTES.map((palette) => palette.id),
);

const DEFAULT_SWAN_DRESS_PALETTE = [
  '#7a1424',
  '#22334a',
  '#6c849d',
  '#b8cbe0',
  '#faf5ec',
];

const DRESS_COLOR_LABELS: Record<string, Record<'ru' | 'uz' | 'en', string>> = {
  '#7a1424': { ru: 'Бордо', uz: 'Bordo', en: 'Burgundy' },
  '#6b1724': { ru: 'Бордо', uz: 'Bordo', en: 'Burgundy' },
  '#581845': { ru: 'Сливовый', uz: 'Olxoʻri', en: 'Plum' },
  '#22334a': { ru: 'Глубокий синий', uz: 'Toʻq koʻk', en: 'Deep Navy' },
  '#0d1b2a': { ru: 'Полуночный синий', uz: 'Tungi koʻk', en: 'Midnight Navy' },
  '#1b263b': { ru: 'Тёмно-синий', uz: 'Toʻq koʻk', en: 'Navy' },
  '#405368': { ru: 'Озёрный', uz: 'Koʻl rangi', en: 'Lake Blue' },
  '#415a77': { ru: 'Синий сланец', uz: 'Koʻkish', en: 'Slate Blue' },
  '#6c849d': { ru: 'Дымчато-голубой', uz: 'Moviy', en: 'Misty Blue' },
  '#778da9': { ru: 'Серо-голубой', uz: 'Kulrang koʻk', en: 'Dusty Blue' },
  '#8faac4': { ru: 'Небесный', uz: 'Osmon rangi', en: 'Sky Blue' },
  '#b8cbe0': { ru: 'Голубой лёд', uz: 'Muz havorang', en: 'Ice Blue' },
  '#d8e4ef': { ru: 'Туманно-голубой', uz: 'Tumanli koʻk', en: 'Powder Blue' },
  '#faf5ec': { ru: 'Сливочный', uz: 'Qaymoqrang', en: 'Ivory Cream' },
  '#f6f1e7': { ru: 'Кремовый', uz: 'Krem', en: 'Cream' },
  '#fdfbf7': { ru: 'Молочный', uz: 'Sut rang', en: 'Milk White' },
  '#ffffff': { ru: 'Белый', uz: 'Oq', en: 'White' },
  '#0f4c3a': { ru: 'Изумрудный', uz: 'Zumrad', en: 'Emerald' },
  '#1b4d3e': { ru: 'Хвойный', uz: 'Toʻq yashil', en: 'Forest' },
  '#537c6c': { ru: 'Шалфей', uz: 'Shalfey', en: 'Sage' },
  '#d4af37': { ru: 'Золотой', uz: 'Oltin', en: 'Gold' },
  '#e8d7a1': { ru: 'Шампань', uz: 'Shampan', en: 'Champagne' },
  '#d8c3a5': { ru: 'Тёплый беж', uz: 'Iliq bej', en: 'Warm Beige' },
  '#c7a17a': { ru: 'Карамель', uz: 'Karamel', en: 'Caramel' },
  '#8b5a2b': { ru: 'Бронзовый', uz: 'Bronza', en: 'Bronze' },
  '#c48b9f': { ru: 'Пыльная роза', uz: 'Changli atirgul', en: 'Dusty Rose' },
  '#d8a7b1': { ru: 'Пудровый', uz: 'Pudra', en: 'Blush' },
  '#7f223d': { ru: 'Винный', uz: 'Vino', en: 'Wine' },
  '#5e2961': { ru: 'Сливовый', uz: 'Siyohrang', en: 'Plum' },
  '#b49fcd': { ru: 'Лаванда', uz: 'Lavanda', en: 'Lavender' },
  '#e1d6ed': { ru: 'Сиреневый', uz: 'Binafsha', en: 'Lilac' },
  '#c0c0c0': { ru: 'Серебряный', uz: 'Kumush', en: 'Silver' },
};

const addMinutes = (time: string, minutes: number) => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!match) return time;
  const total = (Number(match[1]) * 60 + Number(match[2]) + minutes) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};

const Reveal: React.FC<
  React.PropsWithChildren<{ className?: string; delay?: number; calm?: boolean }>
> = ({ children, className = '', delay = 0, calm = false }) => {
  if (calm) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
};

const HeartDivider = memo<{ className?: string }>(({ className = '' }) => (
  <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
    <span className="h-px w-12 bg-[var(--swan-title,var(--swan-accent))] opacity-40" />
    <svg viewBox="0 0 24 22" className="h-3.5 w-4 text-[var(--swan-title,var(--swan-accent))]" fill="currentColor">
      <path d="M12 20.6C12 20.6 2 14.1 2 7.2C2 3.8 4.7 1.4 7.7 1.4C9.6 1.4 11.2 2.4 12 3.9C12.8 2.4 14.4 1.4 16.3 1.4C19.3 1.4 22 3.8 22 7.2C22 14.1 12 20.6 12 20.6Z" />
    </svg>
    <span className="h-px w-12 bg-[var(--swan-title,var(--swan-accent))] opacity-40" />
  </div>
));
HeartDivider.displayName = 'HeartDivider';

const OVAL_PEARLS = Array.from({ length: 44 }, (_, index) => {
  const angle = (index / 44) * Math.PI * 2;
  return {
    cx: Number((160 + 126 * Math.cos(angle)).toFixed(2)),
    cy: Number((200 + 174 * Math.sin(angle)).toFixed(2)),
  };
});

const OvalBaroqueFrameSvg = memo<{ className?: string }>(({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 320 400"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-frame-body`} x1="20" y1="15" x2="300" y2="385" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="color-mix(in srgb, var(--swan-frame) 48%, #ffffff)" />
          <stop offset="35%" stopColor="color-mix(in srgb, var(--swan-frame) 84%, #ffffff)" />
          <stop offset="68%" stopColor="var(--swan-frame)" />
          <stop offset="100%" stopColor="color-mix(in srgb, var(--swan-frame) 62%, #000000)" />
        </linearGradient>
        <linearGradient id={`${uid}-frame-inner`} x1="285" y1="365" x2="35" y2="35" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="color-mix(in srgb, var(--swan-frame) 46%, #ffffff)" />
          <stop offset="50%" stopColor="var(--swan-frame)" />
          <stop offset="100%" stopColor="color-mix(in srgb, var(--swan-frame) 56%, #000000)" />
        </linearGradient>
        <linearGradient id={`${uid}-frame-gold`} x1="40" y1="20" x2="280" y2="380" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff7df" />
          <stop offset="38%" stopColor="var(--swan-gold)" />
          <stop offset="72%" stopColor="color-mix(in srgb, var(--swan-gold) 78%, #5a3f12)" />
          <stop offset="100%" stopColor="var(--swan-gold)" />
        </linearGradient>
        <radialGradient id={`${uid}-pearl`} cx="35%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="var(--swan-cream)" />
          <stop offset="100%" stopColor="color-mix(in srgb, var(--swan-gold) 68%, #6d5324)" />
        </radialGradient>
      </defs>

      {/* Outer sculpted baroque oval frame */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M160 14 C238 14 298 96 298 200 C298 304 238 386 160 386 C82 386 22 304 22 200 C22 96 82 14 160 14 Z M160 36 C96 36 44 109 44 200 C44 291 96 364 160 364 C224 364 276 291 276 200 C276 109 224 36 160 36 Z"
        fill={`url(#${uid}-frame-body)`}
        stroke={`url(#${uid}-frame-gold)`}
        strokeWidth="1.4"
      />

      {/* Recessed inner oval molding (double oval) */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M160 31 C227 31 281 106 281 200 C281 294 227 369 160 369 C93 369 39 294 39 200 C39 106 93 31 160 31 Z M160 39 C98 39 47 111 47 200 C47 289 98 361 160 361 C222 361 273 289 273 200 C273 111 222 39 160 39 Z"
        fill={`url(#${uid}-frame-inner)`}
      />

      {/* Double gold bevel rims */}
      <ellipse cx="160" cy="200" rx="134" ry="182" stroke={`url(#${uid}-frame-gold)`} strokeWidth="1.2" opacity="0.88" />
      <ellipse cx="160" cy="200" rx="116" ry="164" stroke={`url(#${uid}-frame-gold)`} strokeWidth="2.1" />
      <ellipse cx="160" cy="200" rx="112" ry="160" stroke={`url(#${uid}-frame-gold)`} strokeWidth="0.9" opacity="0.72" />

      {/* Pearls along the oval contour */}
      <g>
        {OVAL_PEARLS.map((pearl, idx) => (
          <circle
            key={idx}
            cx={pearl.cx}
            cy={pearl.cy}
            r="2.6"
            fill={`url(#${uid}-pearl)`}
            stroke="color-mix(in srgb, var(--swan-frame) 65%, #000000)"
            strokeWidth="0.45"
          />
        ))}
      </g>

      {/* Top baroque scroll cartouche */}
      <g>
        <path
          d="M110 22 C119 10 132 10 140 18 C146 8 153 5 160 5 C167 5 174 8 180 18 C188 10 201 10 210 22 C198 28 184 26 174 22 C169 27 165 29 160 29 C155 29 151 27 146 22 C136 26 122 28 110 22 Z"
          fill={`url(#${uid}-frame-body)`}
          stroke={`url(#${uid}-frame-gold)`}
          strokeWidth="1.3"
        />
        <path
          d="M118 20 C123 14 131 15 135 20 M202 20 C197 14 189 15 185 20"
          stroke={`url(#${uid}-frame-gold)`}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <ellipse cx="160" cy="17" rx="7.5" ry="5.5" fill={`url(#${uid}-frame-inner)`} stroke={`url(#${uid}-frame-gold)`} strokeWidth="1.2" />
        <circle cx="160" cy="17" r="2.6" fill={`url(#${uid}-pearl)`} />
        <circle cx="131" cy="18" r="2" fill={`url(#${uid}-pearl)`} />
        <circle cx="189" cy="18" r="2" fill={`url(#${uid}-pearl)`} />
      </g>

      {/* Bottom baroque scroll cartouche */}
      <g>
        <path
          d="M110 378 C119 390 132 390 140 382 C146 392 153 395 160 395 C167 395 174 392 180 382 C188 390 201 390 210 378 C198 372 184 374 174 378 C169 373 165 371 160 371 C155 371 151 373 146 378 C136 374 122 372 110 378 Z"
          fill={`url(#${uid}-frame-body)`}
          stroke={`url(#${uid}-frame-gold)`}
          strokeWidth="1.3"
        />
        <path
          d="M118 380 C123 386 131 385 135 380 M202 380 C197 386 189 385 185 380"
          stroke={`url(#${uid}-frame-gold)`}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <ellipse cx="160" cy="383" rx="7.5" ry="5.5" fill={`url(#${uid}-frame-inner)`} stroke={`url(#${uid}-frame-gold)`} strokeWidth="1.2" />
        <circle cx="160" cy="383" r="2.6" fill={`url(#${uid}-pearl)`} />
        <circle cx="131" cy="382" r="2" fill={`url(#${uid}-pearl)`} />
        <circle cx="189" cy="382" r="2" fill={`url(#${uid}-pearl)`} />
      </g>

      {/* Left & right carved scroll brackets */}
      <g>
        <path
          d="M23 166 C11 174 11 186 20 193 C13 200 13 200 20 207 C11 214 11 226 23 234"
          fill={`url(#${uid}-frame-body)`}
          stroke={`url(#${uid}-frame-gold)`}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="17" cy="200" r="2.2" fill={`url(#${uid}-pearl)`} />
        <path
          d="M297 166 C309 174 309 186 300 193 C307 200 307 200 300 207 C309 214 309 226 297 234"
          fill={`url(#${uid}-frame-body)`}
          stroke={`url(#${uid}-frame-gold)`}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="303" cy="200" r="2.2" fill={`url(#${uid}-pearl)`} />
      </g>
    </svg>
  );
});
OvalBaroqueFrameSvg.displayName = 'OvalBaroqueFrameSvg';

const LaceHeartSvg = memo<{ className?: string }>(({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 260 236"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-lace-bg`} x1="130" y1="14" x2="130" y2="226" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="var(--swan-cream)" />
        </linearGradient>
      </defs>

      {/* Scalloped lace silhouette */}
      <path
        d="M130 42 C112 14 70 10 42 32 C16 52 10 92 26 124 C45 162 94 198 130 224 C166 198 215 162 234 124 C250 92 244 52 218 32 C190 10 148 14 130 42 Z"
        fill={`url(#${uid}-lace-bg)`}
        stroke="var(--swan-gold)"
        strokeWidth="1.2"
        strokeDasharray="1.5 3.5"
        strokeLinecap="round"
      />

      {/* Scalloped lace edge pearls */}
      <path
        d="M130 42 C112 14 70 10 42 32 C16 52 10 92 26 124 C45 162 94 198 130 224 C166 198 215 162 234 124 C250 92 244 52 218 32 C190 10 148 14 130 42 Z"
        stroke="#ffffff"
        strokeWidth="6.5"
        strokeDasharray="0.5 11"
        strokeLinecap="round"
      />

      {/* Inner openwork lace filigree border */}
      <path
        d="M130 55 C115 31 77 27 52 46 C31 62 27 95 40 120 C56 151 99 183 130 206 C161 183 204 151 220 120 C233 95 229 62 208 46 C183 27 145 31 130 55 Z"
        fill="none"
        stroke="var(--swan-accent)"
        strokeOpacity="0.22"
        strokeWidth="1.2"
        strokeDasharray="3 4"
      />

      <path
        d="M130 64 C117 42 82 38 59 55 C41 69 38 97 49 119 C63 145 102 173 130 194 C158 173 197 145 211 119 C222 97 219 69 201 55 C178 38 143 42 130 64 Z"
        fill="none"
        stroke="var(--swan-gold)"
        strokeOpacity="0.45"
        strokeWidth="1"
      />
    </svg>
  );
});
LaceHeartSvg.displayName = 'LaceHeartSvg';

const PlaqueBackdropSvg = memo<{ className?: string }>(({ className = '' }) => (
  <svg
    viewBox="0 0 360 460"
    preserveAspectRatio="none"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    {/* Shaped plaque: arched top & concave corners */}
    <path
      d="M42 32 C108 8 252 8 318 32 C318 48 330 58 346 58 L346 402 C330 402 318 412 318 428 C252 448 108 448 42 428 C42 412 30 402 14 402 L14 58 C30 58 42 48 42 32 Z"
      fill="var(--swan-plaque)"
    />
    {/* Thin inner golden line */}
    <path
      d="M49 40 C112 18 248 18 311 40 C313 53 324 63 338 65 L338 395 C324 397 313 407 311 420 C248 438 112 438 49 420 C47 407 36 397 22 395 L22 65 C36 63 47 53 49 40 Z"
      stroke="var(--swan-gold)"
      strokeWidth="1.2"
      strokeOpacity="0.82"
      vectorEffect="non-scaling-stroke"
    />
  </svg>
));
PlaqueBackdropSvg.displayName = 'PlaqueBackdropSvg';

export const SwanLakeWeddingSite: React.FC<WebsiteTemplateProps> = ({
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
  const [localOpened, setLocalOpened] = useState(false);
  const [activeLang, setActiveLang] = useState<'ru' | 'uz' | 'en'>(lang);
  const [localName, setLocalName] = useState('');
  const [localAttending, setLocalAttending] = useState<boolean | null>(null);
  const [localGuestCount, setLocalGuestCount] = useState(1);
  const [localWishes, setLocalWishes] = useState('');
  const [localSuccess, setLocalSuccess] = useState(false);

  const opened = isOpened || localOpened;
  const calm = useCalmMotion(isPreview);
  const { copied: addressCopied, copy: copyAddress } = useCopyToClipboard();
  const { copied: cardCopied, copy: copyCard } = useCopyToClipboard();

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
    if (isPreview && !isOpened) setLocalOpened(false);
  }, [isOpened, isPreview]);

  useEffect(() => {
    setActiveLang(lang);
  }, [lang]);

  const changeLanguage = (nextLang: 'ru' | 'uz' | 'en') => {
    setActiveLang(nextLang);
    onLanguageChange?.(nextLang);
  };

  const copy = useMemo(() => {
    if (activeLang === 'uz') {
      return {
        invite: 'Toʻyga taklifnoma',
        open: 'Taklifnomani oching',
        scroll: 'Pastga suring',
        dear: 'Aziz yaqinlarimiz',
        intro: 'Hayotimizdagi eng muhim va quvonchli kunni siz bilan birga nishonlashdan baxtiyor boʻlamiz.',
        onThisDay: 'Ushbu kunda',
        countdown: 'Tantanagacha qoldi',
        days: 'kun',
        hours: 'soat',
        minutes: 'daqiqa',
        seconds: 'soniya',
        addToCalendar: 'Taqvimga qoʻshish',
        googleCalendar: 'Google Taqvim',
        place: 'Tadbir manzili',
        openMap: 'Xaritani ochish',
        googleMaps: 'Google Xarita',
        copyAddress: 'Manzilni nusxalash',
        addressCopied: 'Manzil nusxalandi!',
        mapPlaceholder: 'Manzil xaritasi',
        schedule: 'Kun dasturi',
        dress: 'Dress-kod',
        dressText: 'Bayramimiz ranglariga mos liboslarda tashrif buyursangiz, xursand boʻlamiz.',
        details: 'Tafsilotlar',
        gift: 'Toʻy sovgʻasi',
        giftDesc: 'Biz uchun eng katta sovgʻa — sizning tashrifingiz. Agar tabriklamoqchi boʻlsangiz, oilamiz byudjetiga hissa qoʻshishingiz mumkin.',
        cardHolder: 'Qabul qiluvchi',
        copyCard: 'Kartani nusxalash',
        cardCopied: 'Nusxalandi!',
        rsvp: 'Mehmon anketasi',
        rsvpIntro: 'Iltimos, ishtirokingizni oldindan tasdiqlang.',
        namePlaceholder: 'Ism va familiyangiz',
        yes: 'Albatta kelaman',
        no: 'Kela olmayman',
        guestCount: 'Mehmonlar soni',
        wishesPlaceholder: 'Samimiy tilaklaringiz',
        send: 'Javobni yuborish',
        thanks: 'Rahmat, javobingiz qabul qilindi!',
        previewSuccessNote: 'Mehmonlar javob yuborgandan soʻng shu xabar koʻrinadi',
        resetPreviewRsvp: 'Qaytadan toʻldirish',
        musicPlay: 'Musiqani yoqish',
        musicPause: 'Musiqani pauza qilish',
        waiting: 'Sizni kutamiz',
        waitingPrefix: 'Sizni koʻrishdan baxtiyor boʻlamiz:',
        withLove: 'Muhabbat ila',
        welcome: 'Mehmonlarni kutib olish',
        ceremony: 'Nikoh marosimi',
        dinner: 'Toʻy oqshomi',
        cake: 'Toʻy torti',
        finale: 'Oqshom yakuni',
      };
    }
    if (activeLang === 'en') {
      return {
        invite: 'Wedding Invitation',
        open: 'Open Invitation',
        scroll: 'Scroll',
        dear: 'Dear Family & Friends',
        intro: 'We would love to share the most meaningful and joyful day of our lives with you.',
        onThisDay: 'On This Day',
        countdown: 'Until the Celebration',
        days: 'days',
        hours: 'hours',
        minutes: 'min',
        seconds: 'sec',
        addToCalendar: 'Add to Calendar',
        googleCalendar: 'Google Calendar',
        place: 'Wedding Venue',
        openMap: 'Open Map',
        googleMaps: 'Google Maps',
        copyAddress: 'Copy address',
        addressCopied: 'Address copied!',
        mapPlaceholder: 'Location Map',
        schedule: 'Day Schedule',
        dress: 'Dress Code',
        dressText: 'We would be delighted if your attire reflects the harmonious palette of our celebration.',
        details: 'Details',
        gift: 'Wedding Gift',
        giftDesc: 'Your presence is our greatest gift. Should you wish to honor us with a contribution, you may use the card below.',
        cardHolder: 'Recipient',
        copyCard: 'Copy card',
        cardCopied: 'Copied!',
        rsvp: 'Guest RSVP',
        rsvpIntro: 'Please confirm your attendance in advance.',
        namePlaceholder: 'Your full name',
        yes: 'Joyfully accept',
        no: 'Regretfully decline',
        guestCount: 'Number of guests',
        wishesPlaceholder: 'Your warm wishes for the couple',
        send: 'Send response',
        thanks: 'Thank you, your response is saved!',
        previewSuccessNote: 'This is what guests will see after submitting',
        resetPreviewRsvp: 'Fill again',
        musicPlay: 'Play music',
        musicPause: 'Pause music',
        waiting: 'We Await You',
        waitingPrefix: 'We will be happy to see you on',
        withLove: 'With Love',
        welcome: 'Guest Welcome',
        ceremony: 'Wedding Ceremony',
        dinner: 'Gala Dinner',
        cake: 'Wedding Cake',
        finale: 'Evening Finale',
      };
    }
    return {
      invite: 'Приглашение на свадьбу',
      open: 'Открыть приглашение',
      scroll: 'Листайте',
      dear: 'Дорогие родные и близкие',
      intro: 'Мы счастливы пригласить вас разделить с нами самый нежный и особенный день нашей жизни — день нашей свадьбы.',
      onThisDay: 'В этот день',
      countdown: 'До торжества осталось',
      days: 'дней',
      hours: 'часов',
      minutes: 'минут',
      seconds: 'секунд',
      addToCalendar: 'Добавить в календарь',
      googleCalendar: 'Google Календарь',
      place: 'Место торжества',
      openMap: 'Открыть карту',
      googleMaps: 'Google Карты',
      copyAddress: 'Скопировать адрес',
      addressCopied: 'Адрес скопирован!',
      mapPlaceholder: 'Карта проезда',
      schedule: 'Программа дня',
      dress: 'Дресс-код',
      dressText: 'Мы будем искренне рады, если вы поддержите цветовую палитру нашего торжества в своих нарядах.',
      details: 'Детали',
      gift: 'Свадебный комплимент',
      giftDesc: 'Главный подарок для нас — ваше тепло и присутствие. Если вы хотите сделать памятный комплимент, можете поддержать нашу семью.',
      cardHolder: 'Получатель',
      copyCard: 'Скопировать карту',
      cardCopied: 'Скопировано!',
      rsvp: 'Анкета гостя',
      rsvpIntro: 'Пожалуйста, подтвердите ваше присутствие.',
      namePlaceholder: 'Имя и фамилия',
      yes: 'С радостью приду',
      no: 'К сожалению, не смогу',
      guestCount: 'Количество гостей',
      wishesPlaceholder: 'Ваши пожелания молодожёнам',
      send: 'Отправить ответ',
      thanks: 'Спасибо, ваш ответ принят!',
      previewSuccessNote: 'Так увидят гости после отправки',
      resetPreviewRsvp: 'Заполнить снова',
      musicPlay: 'Включить музыку',
      musicPause: 'Поставить музыку на паузу',
      waiting: 'Ждём вас',
      waitingPrefix: 'Будем счастливы видеть вас',
      withLove: 'С любовью',
      welcome: 'Сбор гостей',
      ceremony: 'Церемония',
      dinner: 'Свадебный банкет',
      cake: 'Свадебный торт',
      finale: 'Завершение вечера',
    };
  }, [activeLang]);

  const demo = useMemo(() => getDemoContent(activeLang), [activeLang]);
  const groomName = isDemo(isPreview, data.groomName, demo.groomName) || '';
  const brideName = isDemo(isPreview, data.brideName, demo.brideName) || '';
  const hasCoupleNames = Boolean(groomName || brideName);
  const coupleTitle = groomName && brideName
    ? `${groomName} & ${brideName}`
    : (groomName || brideName || '');
  const stackCoupleNames = groomName.trim().length + brideName.trim().length > 18;

  const targetDateStr = data.date || (isPreview ? '2026-08-12' : '');
  const time = data.time || '17:00';
  const venue = isDemo(isPreview, data.venue, demo.venue) || '';
  const address = isDemo(isPreview, data.address, demo.address) || '';
  const couplePhoto = getMediaUrl(data.photoUrl) || getMediaUrl(data.photos?.[0]) || '';

  const sectionVisible = useMemo(
    () => createSectionVisibility(data.hiddenSections),
    [data.hiddenSections],
  );

  const parsedDate = useMemo(
    () => parseEventDateTime(targetDateStr || '2026-08-12', time),
    [targetDateStr, time],
  );
  const formattedDate = useMemo(
    () => formatEventDate(targetDateStr || '2026-08-12', activeLang),
    [targetDateStr, activeLang],
  );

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
  const mapQuery = [venue, address].filter(Boolean).join(' ').trim();
  const yandexMapEmbedUrl = mapQuery
    ? `https://yandex.ru/map-widget/v1/?text=${encodeURIComponent(mapQuery)}&z=16`
    : '';

  const countdown = useCountdownTimer(targetDateStr, time, timeLeft);

  const schedule: ScheduleItem[] = Array.isArray(data.schedule) && data.schedule.length
    ? data.schedule
    : (Array.isArray(data.scheduleItems) && data.scheduleItems.length
        ? data.scheduleItems
        : (isPreview && demo.schedule
            ? demo.schedule
            : [
                { time, title: copy.welcome },
                { time: addMinutes(time, 30), title: copy.ceremony },
                { time: addMinutes(time, 60), title: copy.dinner },
                { time: addMinutes(time, 300), title: copy.cake },
                { time: addMinutes(time, 360), title: copy.finale },
              ]));

  const rawCard = data.giftCardNumber?.trim() || '';
  const hasCard = Boolean(rawCard);
  const displayCardNumber = hasCard ? formatCardNumber(rawCard) : (isPreview ? maskCardExample() : '');
  const cardOwner = data.giftCardOwner || (isPreview ? (coupleTitle || demo.coupleNames) : '');

  const sealMark = groomName && brideName
    ? `${groomName.trim().charAt(0).toUpperCase()} & ${brideName.trim().charAt(0).toUpperCase()}`
    : (hasCoupleNames ? coupleTitle.trim().charAt(0).toUpperCase() : 'S');

  const activePalette =
    typeof data.themePalette === 'string' && SWAN_THEME_PALETTE_IDS.has(data.themePalette)
      ? data.themePalette
      : 'swan-lake';

  const defaultDressPalette =
    DRESS_PALETTES[activePalette] || DRESS_PALETTES.default || DEFAULT_SWAN_DRESS_PALETTE;

  const dressPalette = useMemo(() => {
    if (Array.isArray(data.dressColors) && data.dressColors.length > 0) {
      return data.dressColors;
    }
    if (typeof data.dressColors === 'string' && data.dressColors.trim()) {
      return data.dressColors
        .split(',')
        .map((c: string) => c.trim())
        .filter(Boolean);
    }
    return defaultDressPalette;
  }, [data.dressColors, defaultDressPalette]);

  const openEnvelope = () => {
    if (opened) return; // cover stays clickable while it fades out
    setLocalOpened(true);
    onOpenEnvelope?.();
  };

  const submitLocal = (event: React.FormEvent) => {
    event.preventDefault();
    if (rsvpState) {
      rsvpState.onSubmit(event);
      return;
    }
    setLocalSuccess(true);
  };

  const attending = rsvpState?.attending ?? localAttending;
  const rsvpName = rsvpState?.name ?? localName;
  const success = rsvpState?.isSuccess ?? localSuccess;
  const guestCount = rsvpState?.guestCount ?? localGuestCount;
  const wishes = rsvpState?.wishes ?? localWishes;

  return (
    <div
      className={`swan-invite swan-palette-${activePalette.slice(5)} ${calm ? 'swan-calm' : ''}`}
    >
      <div className="swan-column">
        {!isCatalogPreview && (
          <div
            className={`swan-lang-switcher ${isPreview ? 'absolute' : 'fixed'} left-1/2 top-4 z-[140] flex -translate-x-1/2 items-center gap-1 rounded-full p-1`}
            role="group"
            aria-label="Language / Til / Язык"
          >
            {(['ru', 'uz', 'en'] as const).map((language) => (
              <button
                key={language}
                type="button"
                className="swan-lang-btn rounded-full px-3 py-1 font-sans text-[11px] font-semibold uppercase tracking-[0.1em]"
                data-active={activeLang === language}
                aria-pressed={activeLang === language}
                onClick={() => changeLanguage(language)}
              >
                {language}
              </button>
            ))}
          </div>
        )}

        {/* Splash Cover ("Открыть приглашение") */}
        <AnimatePresence>
          {!opened && (
            <motion.div
              className={`${
                isPreview
                  ? 'absolute left-0 top-0 h-[640px] max-h-[100svh] min-h-[480px] w-full'
                  : 'fixed inset-0 min-h-[100svh]'
              } swan-cover z-[100] flex cursor-pointer justify-center px-6`}
              initial={{ opacity: 1 }}
              exit={
                calm
                  ? { opacity: 0, transition: { duration: 0.3 } }
                  : {
                      opacity: 0,
                      scale: 1.08,
                      filter: 'blur(8px)',
                      transition: { duration: 1.1, ease: [0.65, 0, 0.35, 1], delay: 0.15 },
                    }
              }
              onClick={openEnvelope}
              role="button"
              tabIndex={0}
              aria-label={copy.open}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openEnvelope();
                }
              }}
            >
              <div className="swan-art pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                <img
                  src="/swan-lake-hero.webp"
                  alt=""
                  aria-hidden="true"
                  width={756}
                  height={1344}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="swan-hero-img h-full w-full object-cover object-bottom"
                />
              </div>
              <div className="swan-cover-haze pointer-events-none absolute inset-0" aria-hidden="true" />
              <div className="swan-cover-arch pointer-events-none absolute" aria-hidden="true" />
              {/* light bloom while the cover dissolves into the hero */}
              <motion.div
                className="swan-cover-veil pointer-events-none absolute inset-0 z-20"
                aria-hidden="true"
                initial={{ opacity: 0 }}
                exit={calm ? { opacity: 0 } : { opacity: [0, 0.75, 0], transition: { duration: 1.2, times: [0, 0.35, 1] } }}
              />
              <motion.div
                className="swan-cover-card relative z-10 flex w-full max-w-[360px] flex-col items-center pt-[clamp(76px,12svh,128px)] text-center"
                initial={calm ? false : 'hidden'}
                animate="shown"
                exit={calm ? undefined : { opacity: 0, y: -28, transition: { duration: 0.5, ease: 'easeIn' } }}
                variants={{ hidden: {}, shown: { transition: { staggerChildren: 0.14, delayChildren: 0.2 } } }}
              >
                {[
                  <p key="invite" className="swan-caps text-[10px] font-semibold text-[var(--swan-ink-muted)]">
                    {copy.invite}
                  </p>,
                  <h2
                    key="names"
                    className="swan-serif-title mt-4 text-[clamp(2.4rem,11cqi,3.2rem)] leading-[1.02]"
                  >
                    {hasCoupleNames ? coupleTitle : copy.invite}
                  </h2>,
                  <HeartDivider key="divider" className="mt-5" />,
                  <p key="date" className="swan-caps mt-5 text-[11px] font-semibold text-[var(--swan-ink)]">
                    {formattedDate.day} · {formattedDate.month} · {formattedDate.year}
                  </p>,
                  <div key="cta" className="mt-7 flex flex-col items-center">
                    <span className="swan-cover-ripple relative flex h-[68px] w-[68px] items-center justify-center">
                      <span className="swan-cover-seal relative z-10 flex h-full w-full items-center justify-center rounded-full font-serif text-sm font-bold tracking-wider">
                        {sealMark}
                      </span>
                    </span>
                    <span className="swan-btn-accent swan-caps mt-6 inline-flex min-h-[44px] items-center justify-center px-7 py-2.5 text-[11px] font-semibold">
                      {copy.open}
                    </span>
                  </div>,
                ].map((child) => (
                  <motion.div
                    key={child.key}
                    variants={{
                      hidden: { opacity: 0, y: 18, filter: 'blur(4px)' },
                      shown: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } },
                    }}
                  >
                    {child}
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <main aria-hidden={!opened && !isPreview} inert={!opened && !isPreview}>
          {/* 1. HERO (100svh) */}
          <section
            className={`swan-hero flex flex-col justify-between overflow-hidden ${
              isPreview ? 'is-preview-hero' : ''
            }`}
          >
            <motion.div
              className="swan-art pointer-events-none absolute inset-0 overflow-hidden"
              aria-hidden="true"
              initial={calm ? false : { scale: 1.08 }}
              animate={opened || calm ? { scale: 1 } : { scale: 1.08 }}
              transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
            >
              <img
                src="/swan-lake-hero.webp"
                alt=""
                aria-hidden="true"
                width={756}
                height={1344}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="swan-hero-img h-full w-full object-cover object-bottom"
              />
            </motion.div>

            <motion.div
              className="relative z-10 flex flex-col items-center px-6 pt-16 pb-4 text-center sm:pt-20"
              initial={calm ? false : { opacity: 0, y: 24 }}
              animate={opened || calm ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: calm ? 0 : 0.7 }}
            >
              <p className="swan-caps text-[11px] font-semibold text-[var(--swan-ink)] opacity-90">
                {copy.invite}
              </p>

              {hasCoupleNames ? (
                <h1
                  className={`swan-serif-title mt-3 ${
                    stackCoupleNames
                      ? 'flex flex-col items-center text-[clamp(2.35rem,11cqi,3.3rem)] leading-[0.95]'
                      : 'text-[clamp(2.55rem,12cqi,3.75rem)] leading-[1.02]'
                  }`}
                >
                  {groomName && <span>{groomName}</span>}
                  {groomName && brideName && (
                    <span className={stackCoupleNames ? 'my-1 text-[0.65em]' : 'mx-2 text-[0.72em]'}>
                      &amp;
                    </span>
                  )}
                  {brideName && <span>{brideName}</span>}
                </h1>
              ) : (
                <h1 className="swan-serif-title mt-3 text-[clamp(2.4rem,11cqi,3.4rem)]">
                  {copy.invite}
                </h1>
              )}

              <HeartDivider className="mt-4" />

              <p className="swan-caps mt-3.5 text-[11px] font-semibold text-[var(--swan-ink)] opacity-90">
                {formattedDate.day} · {formattedDate.month} · {formattedDate.year}
              </p>
            </motion.div>

            {/* Scroll Cue over bottom lake */}
            <div className="relative z-10 flex flex-col items-center pb-5 text-white/95 drop-shadow-[0_1px_6px_rgba(10,18,32,0.55)]">
              <span className="swan-caps text-[10px] font-semibold tracking-[0.26em]">
                {copy.scroll}
              </span>
              <ChevronDown className="swan-chevron-float mt-1 h-4 w-4" aria-hidden="true" />
            </div>
          </section>

          {/* 2. GREETING + CARVED OVAL FRAME + LOVE STORY */}
          {sectionVisible('letter') && (
            <section id="letter" className="px-6 py-16 text-center">
              <Reveal calm={calm}>
                <h2 className="swan-serif-title text-[clamp(2rem,9.5cqi,2.75rem)]">
                  {copy.dear}
                </h2>
              </Reveal>

              {sectionVisible('photo', data.showHeroPhoto) && (
                <Reveal calm={calm} delay={0.08} className="mt-8">
                  <div className="swan-oval-wrap">
                    <div className="swan-oval-photo-mask bg-[var(--swan-sky-1)]">
                      {couplePhoto ? (
                        <img
                          src={couplePhoto}
                          alt={hasCoupleNames ? coupleTitle : copy.dear}
                          width={320}
                          height={400}
                          className="h-full w-full object-cover"
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <div className="swan-art h-full w-full" aria-hidden="true">
                          <img
                            src="/swan-lake-swans.webp"
                            alt=""
                            aria-hidden="true"
                            width={640}
                            height={640}
                            className="h-full w-full object-cover"
                            loading="lazy"
                            decoding="async"
                          />
                        </div>
                      )}
                    </div>
                    <OvalBaroqueFrameSvg className="pointer-events-none relative z-10 h-full w-full drop-shadow-[0_14px_26px_rgba(20,30,48,0.26)]" />
                  </div>
                </Reveal>
              )}

              {sectionVisible('loveStory', data.showLoveStory) && (
                <Reveal calm={calm} delay={0.14}>
                  <p className="swan-body mx-auto mt-8 max-w-sm text-[18px] leading-[1.68] sm:text-[19px]">
                    {data.loveStory || copy.intro}
                  </p>
                </Reveal>
              )}
            </section>
          )}

          {/* 3. ON THIS DAY (ENVELOPE + LACE HEART + COUNTDOWN + CALENDAR) */}
          {sectionVisible('calendar') && (
            <section id="date" className="overflow-x-clip px-6 py-14 text-center">
              <Reveal calm={calm}>
                <h2 className="swan-serif-title text-[clamp(2rem,9.5cqi,2.75rem)]">
                  {copy.onThisDay}
                </h2>
              </Reveal>

              <div className="swan-pocket-stage mt-8">
                <div className="swan-pocket-back" aria-hidden="true" />

                <motion.div
                  className="swan-lace-heart-wrap"
                  initial={calm ? false : { opacity: 0.72, y: 36 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="relative mx-auto w-full drop-shadow-[0_14px_26px_rgba(22,32,48,0.22)]">
                    <LaceHeartSvg className="h-auto w-full" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center px-6 pb-9 pt-3.5 text-center">
                      <span className="swan-caps text-[8.5px] font-semibold text-[var(--swan-ink-muted)] sm:text-[9px]">
                        {formattedDate.weekday}
                      </span>
                      <span className="swan-serif-title mt-0.5 text-[clamp(2.2rem,10.5cqi,2.85rem)] font-bold leading-none">
                        {formattedDate.day}
                      </span>
                      <span className="swan-caps mt-1 text-[8.5px] font-semibold leading-tight text-[var(--swan-ink)] sm:text-[9px]">
                        {formattedDate.month} {formattedDate.year}
                      </span>
                      <span className="mt-1 inline-flex items-center gap-1 font-sans text-[10.5px] font-semibold tracking-wider text-[var(--swan-accent)]">
                        <Clock3 className="h-3 w-3" aria-hidden="true" />
                        {time}
                      </span>
                    </div>
                  </div>
                </motion.div>

                <div className="swan-pocket-front" aria-hidden="true" />
              </div>

              {sectionVisible('countdown', data.showCountdown) && (
                <Reveal calm={calm} delay={0.08} className="mt-11">
                  <p className="swan-caps text-[10px] font-semibold text-[var(--swan-ink)] opacity-85">
                    {copy.countdown}
                  </p>
                  <div className="mx-auto mt-5 grid max-w-[340px] grid-cols-4 gap-2.5">
                    {[
                      [countdown.days, copy.days],
                      [countdown.hours, copy.hours],
                      [countdown.minutes, copy.minutes],
                      [countdown.seconds, copy.seconds],
                    ].map(([val, label]) => (
                      <div
                        key={String(label)}
                        className="swan-count-badge flex aspect-square flex-col items-center justify-center p-1"
                      >
                        <span className="font-serif text-2xl font-semibold leading-none text-[var(--swan-accent)] sm:text-[1.7rem]">
                          {String(val).padStart(2, '0')}
                        </span>
                        <span className="mt-1 font-sans text-[9px] font-semibold uppercase tracking-[0.08em] text-[var(--swan-ink-muted)]">
                          {label}
                        </span>
                      </div>
                    ))}
                  </div>
                </Reveal>
              )}

              <Reveal calm={calm} delay={0.14} className="mt-8 flex flex-col items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => downloadIcs(calendarEvent)}
                  className="swan-btn-accent swan-caps inline-flex min-h-[44px] items-center justify-center gap-2 px-6 py-2.5 text-[11px] font-semibold"
                >
                  <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                  {copy.addToCalendar}
                </button>
                <a
                  href={googleCalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[34px] items-center gap-1.5 font-sans text-[12px] font-medium text-[var(--swan-ink)] underline underline-offset-4 transition-opacity hover:opacity-75"
                >
                  <Calendar className="h-3.5 w-3.5 text-[var(--swan-title,var(--swan-accent))]" aria-hidden="true" />
                  {copy.googleCalendar}
                </a>
              </Reveal>
            </section>
          )}

          {/* 4. VENUE + LAZY YANDEX MAP + FLORAL BOUQUET */}
          {sectionVisible('venue') && (
            <section id="venue" className="px-6 pt-14 pb-6 text-center">
              <Reveal calm={calm}>
                <p className="swan-caps text-[10px] font-semibold text-[var(--swan-ink)] opacity-85">
                  {copy.place}
                </p>
                {venue && (
                  <h2 className="swan-serif-title mt-3 text-[clamp(2.05rem,9.5cqi,2.75rem)]">
                    {venue}
                  </h2>
                )}
                {address && (
                  <div className="mx-auto mt-3 flex max-w-sm items-center justify-center gap-2">
                    <p className="font-sans text-[13px] leading-relaxed text-[var(--swan-ink-muted)]">
                      {address}
                    </p>
                    <button
                      type="button"
                      onClick={() => copyAddress(address)}
                      className="swan-copy-btn inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[rgb(var(--swan-ink-rgb)/0.22)] bg-[var(--swan-cream)] text-[var(--swan-ink)] transition-colors hover:border-[var(--swan-accent)]"
                      aria-label={copy.copyAddress}
                      title={copy.copyAddress}
                    >
                      {addressCopied ? (
                        <Check className="h-3.5 w-3.5 text-emerald-700" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                )}
                {addressCopied && (
                  <p className="mt-1 font-sans text-[11px] font-medium text-[var(--swan-title,var(--swan-accent))]">
                    {copy.addressCopied}
                  </p>
                )}
              </Reveal>

              <Reveal calm={calm} delay={0.08} className="mt-7">
                <div className="swan-map-frame">
                  {isCatalogPreview || !yandexMapEmbedUrl ? (
                    <div className="flex h-52 flex-col items-center justify-center bg-gradient-to-br from-[var(--swan-cream)] via-[var(--swan-sky-1)] to-[var(--swan-sky-2)] px-4 text-center">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[rgb(var(--swan-accent-rgb)/0.12)] text-[var(--swan-accent)]">
                        <MapPin className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <p className="swan-caps mt-3 text-[10px] font-semibold text-[var(--swan-ink)]">
                        {copy.mapPlaceholder}
                      </p>
                      {venue && (
                        <p className="mt-1 font-serif text-base text-[var(--swan-ink-muted)]">
                          {venue}
                        </p>
                      )}
                    </div>
                  ) : (
                    <iframe
                      src={yandexMapEmbedUrl}
                      title={venue || copy.place}
                      loading="lazy"
                      className="block h-56 w-full border-0"
                      allowFullScreen
                    />
                  )}
                </div>
              </Reveal>

              {(venue || address) && (
                <Reveal calm={calm} delay={0.14} className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                  <a
                    href={yandexMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="swan-btn-accent swan-caps inline-flex min-h-[42px] items-center justify-center gap-1.5 px-5 py-2.5 text-[11px] font-semibold"
                  >
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    {copy.openMap}
                  </a>
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="swan-btn-outline swan-caps inline-flex min-h-[42px] items-center justify-center gap-1.5 px-5 py-2.5 text-[11px] font-semibold"
                  >
                    <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                    {copy.googleMaps}
                  </a>
                </Reveal>
              )}

              <Reveal calm={calm} delay={0.18} className="pointer-events-none mt-4 select-none">
                <div className="swan-art swan-bouquet-mask w-full overflow-hidden" aria-hidden="true">
                  <img
                    src="/swan-lake-flowers.webp"
                    alt=""
                    aria-hidden="true"
                    width={960}
                    height={540}
                    loading="lazy"
                    decoding="async"
                    className="block h-auto w-full"
                  />
                </div>
              </Reveal>
            </section>
          )}

          {/* 5. SCHEDULE DARK SHAPED PLAQUE + MINI SWANS */}
          {sectionVisible('schedule', data.showSchedule) && schedule.length > 0 && (
            <section id="schedule" className="px-5 py-14 text-center">
              <Reveal calm={calm}>
                <h2 className="swan-serif-title text-[clamp(2rem,9.5cqi,2.75rem)]">
                  {copy.schedule}
                </h2>
              </Reveal>

              <Reveal calm={calm} delay={0.08} className="mt-7">
                <div className="swan-plaque-box mx-auto max-w-[390px] drop-shadow-[0_22px_36px_rgba(14,22,36,0.28)]">
                  <PlaqueBackdropSvg className="pointer-events-none absolute inset-0 h-full w-full" />
                  <div className="relative z-10 px-9 py-12 text-center text-[var(--swan-cream)] sm:px-11 sm:py-14">
                    {schedule.map((item, index) => (
                      <div key={`${item.time || index}-${index}`} className="swan-plaque-item py-4">
                        {item.time && (
                          <p className="swan-caps text-[11px] font-semibold text-[var(--swan-gold)]">
                            {item.time}
                          </p>
                        )}
                        <p className="mt-1 font-serif text-[22px] font-medium leading-snug text-[var(--swan-cream)]">
                          {item.title || item.label}
                        </p>
                        {item.desc && (
                          <p className="mt-1 font-sans text-xs text-[var(--swan-cream)] opacity-80">
                            {item.desc}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>

              <Reveal calm={calm} delay={0.16} className="pointer-events-none mt-7 flex justify-center select-none">
                <div className="swan-art swan-swans-mask w-[200px] max-w-[220px] overflow-hidden" aria-hidden="true">
                  <img
                    src="/swan-lake-swans-cut.webp"
                    alt=""
                    aria-hidden="true"
                    width={640}
                    height={640}
                    loading="lazy"
                    decoding="async"
                    className="block h-auto w-full"
                  />
                </div>
              </Reveal>
            </section>
          )}

          {/* 6. DRESS CODE + CORNER FLOWER */}
          {sectionVisible('dressCode', data.showDressCode) && (
            <section id="dress-code" className="px-6 py-12 text-center">
              <Reveal calm={calm}>
                <div className="swan-cream-card relative overflow-hidden px-6 pb-14 pt-11">
                  <div
                    className="swan-art swan-corner-flower-mask pointer-events-none absolute bottom-0 right-0 z-0 w-32 select-none overflow-hidden sm:w-36"
                    aria-hidden="true"
                  >
                    <img
                      src="/swan-lake-flowers.webp"
                      alt=""
                      aria-hidden="true"
                      width={960}
                      height={540}
                      loading="lazy"
                      decoding="async"
                      className="block h-auto w-full opacity-90"
                    />
                  </div>

                  <div className="relative z-10">
                    <h2 className="swan-serif-title text-[clamp(2rem,9.5cqi,2.7rem)]">
                      {copy.dress}
                    </h2>
                    <HeartDivider className="mt-3.5" />
                    <p className="swan-body mx-auto mt-5 max-w-xs text-[17px] leading-relaxed">
                      {copy.dressText}
                    </p>

                    <div className="mt-7 flex flex-wrap items-start justify-center gap-4">
                      {dressPalette.map((rawColor: string, idx: number) => {
                        const normalized = rawColor.trim().toLowerCase();
                        const colorLabel = DRESS_COLOR_LABELS[normalized]?.[activeLang];
                        return (
                          <div
                            key={`${rawColor}-${idx}`}
                            className="flex w-16 flex-col items-center"
                          >
                            <span
                              className="h-12 w-12 rounded-full border-2 border-white shadow-[0_6px_14px_rgba(20,30,48,0.16)]"
                              style={{ backgroundColor: rawColor }}
                              aria-label={colorLabel || rawColor}
                            />
                            {colorLabel && (
                              <span className="mt-2 font-sans text-[10px] font-medium leading-tight text-[var(--swan-ink-muted)]">
                                {colorLabel}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </Reveal>
            </section>
          )}

          {/* 7. DETAILS, GIFT CARD, RSVP FORM, PHONE */}
          {data.details && sectionVisible('details') && (
            <section id="details" className="px-6 py-8 text-center">
              <Reveal calm={calm}>
                <div className="swan-cream-card px-6 py-8">
                  <h2 className="swan-serif-title text-[clamp(1.85rem,9cqi,2.45rem)]">
                    {copy.details}
                  </h2>
                  <HeartDivider className="mt-3" />
                  <p className="swan-body mx-auto mt-4 max-w-sm text-[17px] leading-relaxed">
                    {data.details}
                  </p>
                </div>
              </Reveal>
            </section>
          )}

          {sectionVisible('giftCard', data.showGiftCard) && (hasCard || isPreview) && (
            <section id="gift" className="px-6 py-10 text-center">
              <Reveal calm={calm}>
                <h2 className="swan-serif-title text-[clamp(1.95rem,9cqi,2.6rem)]">
                  {copy.gift}
                </h2>
                <p className="swan-body mx-auto mt-3 max-w-sm text-[17px] leading-relaxed">
                  {copy.giftDesc}
                </p>

                <div className="swan-gift-card relative mx-auto mt-6 max-w-[330px] overflow-hidden p-5 text-left">
                  <div className="flex items-center justify-between">
                    <div className="flex h-7 w-10 items-center justify-center rounded bg-gradient-to-tr from-amber-400 via-amber-200 to-amber-500">
                      <div className="h-4 w-6 rounded-sm border border-amber-900/40" />
                    </div>
                    {isPreview && !hasCard && (
                      <span className="rounded-full border border-amber-200/40 bg-amber-300/15 px-2.5 py-0.5 font-sans text-[10px] font-medium text-amber-100">
                        {demo.giftCardExampleLabel}
                      </span>
                    )}
                  </div>

                  <p className="mt-5 select-all font-mono text-lg font-medium tracking-wider text-white">
                    {displayCardNumber}
                  </p>

                  <div className="mt-4 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <p className="swan-caps text-[9px] text-white/70">{copy.cardHolder}</p>
                      <p className="truncate font-sans text-xs font-medium uppercase tracking-wide text-white/95">
                        {cardOwner}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyCard(rawCard || '8600000000000000')}
                      className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1.5 font-sans text-[11px] font-medium text-white transition-colors hover:bg-white/25"
                      aria-label={copy.copyCard}
                    >
                      {cardCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-300" />
                          <span>{copy.cardCopied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>{copy.copyCard}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </Reveal>
            </section>
          )}

          {sectionVisible('rsvp', data.showRsvp) && (
            <section id="rsvp" className="px-6 py-10 text-center">
              <Reveal calm={calm}>
                <div className="swan-cream-card px-6 py-9">
                  <h2 className="swan-serif-title text-[clamp(2rem,9.5cqi,2.7rem)]">
                    {copy.rsvp}
                  </h2>
                  <p className="swan-body mx-auto mt-2.5 max-w-xs text-[17px] leading-relaxed">
                    {copy.rsvpIntro}
                  </p>

                  {success ? (
                    <div className="mt-8 text-center">
                      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--swan-accent)] text-white">
                        <Check className="h-5 w-5" />
                      </span>
                      <p className="mt-4 font-serif text-xl font-medium text-[var(--swan-ink)]">
                        {copy.thanks}
                      </p>
                      {!rsvpState && (
                        <>
                          <p className="mt-1.5 font-sans text-xs text-[var(--swan-ink-muted)]">
                            {copy.previewSuccessNote}
                          </p>
                          <button
                            type="button"
                            onClick={() => setLocalSuccess(false)}
                            className="mt-4 font-sans text-xs font-medium text-[var(--swan-accent)] underline underline-offset-4"
                          >
                            {copy.resetPreviewRsvp}
                          </button>
                        </>
                      )}
                    </div>
                  ) : (
                    <form onSubmit={submitLocal} className="mt-6 space-y-3.5 text-left">
                      <div>
                        <label htmlFor="swan-rsvp-name" className="sr-only">
                          {copy.namePlaceholder}
                        </label>
                        <input
                          id="swan-rsvp-name"
                          className="swan-input"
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
                          aria-pressed={attending === true}
                          onClick={() =>
                            rsvpState ? rsvpState.setAttending(true) : setLocalAttending(true)
                          }
                          className="swan-choice min-h-[44px] rounded-full px-3 py-2 font-sans text-[12px] font-medium leading-tight"
                        >
                          {copy.yes}
                        </button>
                        <button
                          type="button"
                          data-active={attending === false}
                          aria-pressed={attending === false}
                          onClick={() =>
                            rsvpState ? rsvpState.setAttending(false) : setLocalAttending(false)
                          }
                          className="swan-choice min-h-[44px] rounded-full px-3 py-2 font-sans text-[12px] font-medium leading-tight"
                        >
                          {copy.no}
                        </button>
                      </div>

                      <label className="block">
                        <span className="swan-caps block text-[10px] font-semibold text-[var(--swan-ink-muted)]">
                          {copy.guestCount}
                        </span>
                        <select
                          className="swan-input mt-1.5"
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
                        <label htmlFor="swan-rsvp-wishes" className="sr-only">
                          {copy.wishesPlaceholder}
                        </label>
                        <textarea
                          id="swan-rsvp-wishes"
                          className="swan-input min-h-[84px] resize-none"
                          value={wishes}
                          onChange={(e) =>
                            rsvpState
                              ? rsvpState.setWishes(e.target.value)
                              : setLocalWishes(e.target.value)
                          }
                          placeholder={copy.wishesPlaceholder}
                        />
                      </div>

                      <PrivacyConsentCheckbox lang={activeLang} />

                      <button
                        type="submit"
                        disabled={
                          rsvpState
                            ? rsvpState.isSubmitting || attending === null
                            : attending === null
                        }
                        className="swan-btn-accent swan-caps flex min-h-[46px] w-full items-center justify-center gap-2 px-5 py-3 text-[11px] font-semibold disabled:opacity-45"
                      >
                        <Send className="h-4 w-4" aria-hidden="true" />
                        {copy.send}
                      </button>
                    </form>
                  )}
                </div>
              </Reveal>
            </section>
          )}

          {sectionVisible('phone', data.showPhone) && data.phone && (
            <section className="px-6 py-4 text-center">
              <Reveal calm={calm}>
                <a
                  href={`tel:${data.phone}`}
                  className="swan-btn-outline inline-flex min-h-[42px] items-center justify-center gap-2 px-5 py-2 font-sans text-sm font-medium"
                >
                  <Phone className="h-4 w-4 text-[var(--swan-accent)]" aria-hidden="true" />
                  {data.phone}
                </a>
              </Reveal>
            </section>
          )}

          {/* 8. OUTRO + SWANS */}
          <footer className="px-6 pt-12 pb-12 text-center">
            <Reveal calm={calm} className="pb-6">
              <h2 className="swan-serif-title text-[clamp(2.1rem,10cqi,2.85rem)]">
                {copy.waiting}
              </h2>
              <p className="swan-body mx-auto mt-3 max-w-xs text-[18px] leading-relaxed">
                {copy.waitingPrefix} {formattedDate.full}
              </p>
              <p className="swan-caps mt-6 text-[10px] font-semibold text-[var(--swan-ink-muted)]">
                {copy.withLove}
              </p>
              {hasCoupleNames && (
                <p className="swan-serif-title mt-2 text-[clamp(2rem,9.5cqi,2.75rem)]">
                  {coupleTitle}
                </p>
              )}
            </Reveal>

            <Reveal calm={calm} delay={0.1} className="pointer-events-none flex justify-center select-none">
              <div className="swan-art swan-swans-mask w-[210px] max-w-[220px] overflow-hidden" aria-hidden="true">
                <img
                  src="/swan-lake-swans-cut.webp"
                  alt=""
                  aria-hidden="true"
                  width={640}
                  height={640}
                  loading="lazy"
                  decoding="async"
                  className="block h-auto w-full"
                />
              </div>
            </Reveal>
          </footer>
        </main>

        {/* Floating Audio Button */}
        {opened && onToggleAudio && !isCatalogPreview && (
          <button
            type="button"
            className="swan-floating-audio fixed bottom-5 right-5 z-50 flex h-12 w-12 items-center justify-center rounded-full transition-transform hover:scale-105 active:scale-95"
            onClick={onToggleAudio}
            aria-label={isPlaying ? copy.musicPause : copy.musicPlay}
          >
            {isPlaying ? (
              <Pause className="h-4 w-4" fill="currentColor" />
            ) : (
              <Music2 className="h-4 w-4" />
            )}
          </button>
        )}
      </div>
    </div>
  );
};
