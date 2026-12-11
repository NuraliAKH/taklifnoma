import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight, Copy, Music2, Pause } from 'lucide-react';
import type { CalendarEvent } from './shared';
import {
  createSectionVisibility,
  downloadIcs,
  formatCardNumber,
  formatEventDate,
  getDemoContent,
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
import { GoldDefs } from './goldenKey/GoldArt';
import { Cover } from './goldenKey/Cover';
import { Outfit, type OutfitKind } from './goldenKey/Outfits';
import { Landscape, WaxSeal } from './goldenKey/Scenery';
import './GoldenKeyWeddingSite.css';

type Lang = 'ru' | 'uz' | 'en';

const COPY = {
  ru: {
    label: 'Свадебное приглашение',
    hint: 'Нажмите на ключ',
    unlock: 'Открыть приглашение ключом',
    skip: 'Пропустить',
    dear: 'Дорогие родные и близкие!',
    intro:
      'Есть дни, которые хочется прожить в кругу самых дорогих людей. Один из них уже совсем скоро — и нам будет по-настоящему радостно, если вы будете рядом.',
    storyA: 'У этой истории',
    storyB: 'есть дата',
    invitation: 'Приглашение',
    venue: 'Место встречи',
    map: 'Посмотреть на карте',
    cal: 'Добавить в календарь',
    program: 'Программа дня',
    dress: 'Дресс-код',
    dressScript: 'настроение вечера',
    dressText: 'Нам будет приятно, если в ваших образах найдутся оттенки нашей палитры.',
    ideas: 'Несколько идей для вдохновения',
    her: 'Для девушек',
    him: 'Для мужчин',
    prev: 'Предыдущий образ',
    next: 'Следующий образ',
    look: 'Образ',
    details: 'Детали',
    demoNotes:
      'Подарки: Самый ценный подарок — ваше присутствие. Если захотите порадовать нас, мы будем благодарны за вклад в нашу будущую историю.\nЦветы: Пожалуйста, не дарите цветы — мы уезжаем сразу после торжества.\nДети: Этот вечер мы задумали как праздник для взрослых.',
    card: 'Реквизиты для подарка',
    copy: 'Скопировать',
    copied: 'Скопировано',
    gallery: 'Моменты',
    rsvp: 'Анкета гостя',
    rsvpText: 'Пожалуйста, подтвердите присутствие — так мы сможем всё подготовить с заботой о каждом.',
    name: 'Имя и фамилия',
    yes: 'С радостью приду',
    no: 'К сожалению, не смогу',
    count: 'Количество гостей',
    wishes: 'Пожелание или вопрос',
    send: 'Отправить ответ',
    thanks: 'Спасибо! Ваш ответ уже у нас.',
    again: 'Заполнить ещё раз',
    love: 'С любовью,',
    until: 'до нашей встречи',
    units: ['дней', 'часов', 'минут', 'секунд'],
    stay: 'Всегда на связи',
    stayText: 'Если появятся вопросы о дне торжества, наш координатор с радостью поможет.',
    coordinator: 'Ваш координатор',
    play: 'Включить музыку',
    pause: 'Выключить музыку',
    defSchedule: ['Сбор гостей', 'Церемония', 'Свадебный ужин', 'Первый танец'],
  },
  uz: {
    label: 'Toʻy taklifnomasi',
    hint: 'Kalitni bosing',
    unlock: 'Taklifnomani kalit bilan ochish',
    skip: 'Oʻtkazib yuborish',
    dear: 'Aziz yaqinlarimiz!',
    intro:
      'Baʼzi kunlarni eng qadrli insonlar davrasida oʻtkazgimiz keladi. Shunday kunlardan biri juda yaqin — siz yonimizda boʻlsangiz, quvonchimiz cheksiz boʻladi.',
    storyA: 'Bu hikoyaning',
    storyB: 'sanasi bor',
    invitation: 'Taklifnoma',
    venue: 'Uchrashuv joyi',
    map: 'Xaritada koʻrish',
    cal: 'Taqvimga qoʻshish',
    program: 'Kun dasturi',
    dress: 'Dress-kod',
    dressScript: 'oqshom kayfiyati',
    dressText: 'Liboslaringizda palitramiz ranglari boʻlsa, biz juda xursand boʻlamiz.',
    ideas: 'Ilhom uchun bir nechta gʻoya',
    her: 'Qizlar uchun',
    him: 'Erkaklar uchun',
    prev: 'Oldingi obraz',
    next: 'Keyingi obraz',
    look: 'Obraz',
    details: 'Tafsilotlar',
    demoNotes:
      'Sovgʻalar: Eng qimmatli sovgʻa — sizning ishtirokingiz.\nGullar: Iltimos, gul olib kelmang — bayramdan soʻng darhol safarga chiqamiz.\nBolalar: Bu oqshomni kattalar uchun bayram sifatida rejalashtirdik.',
    card: 'Sovgʻa uchun rekvizitlar',
    copy: 'Nusxa olish',
    copied: 'Nusxa olindi',
    gallery: 'Lahzalar',
    rsvp: 'Mehmon anketasi',
    rsvpText: 'Iltimos, ishtirokingizni tasdiqlang — har bir mehmon uchun gʻamxoʻrlik bilan tayyorlanamiz.',
    name: 'Ism va familiya',
    yes: 'Albatta kelaman',
    no: 'Afsuski, kela olmayman',
    count: 'Mehmonlar soni',
    wishes: 'Tilak yoki savol',
    send: 'Javobni yuborish',
    thanks: 'Rahmat! Javobingiz qabul qilindi.',
    again: 'Qayta toʻldirish',
    love: 'Muhabbat bilan,',
    until: 'uchrashguncha',
    units: ['kun', 'soat', 'daqiqa', 'soniya'],
    stay: 'Doim aloqada',
    stayText: 'Bayram kuni boʻyicha savollar boʻlsa, koordinatorimiz mamnuniyat bilan yordam beradi.',
    coordinator: 'Sizning koordinatoringiz',
    play: 'Musiqani yoqish',
    pause: 'Musiqani oʻchirish',
    defSchedule: ['Mehmonlar tashrifi', 'Nikoh marosimi', 'Toʻy kechasi', 'Birinchi raqs'],
  },
  en: {
    label: 'Wedding invitation',
    hint: 'Tap the key',
    unlock: 'Unlock the invitation with the key',
    skip: 'Skip',
    dear: 'Dear family and friends!',
    intro:
      'Some days are meant to be spent with the people closest to our hearts. One of them is almost here — and it would mean the world to us to have you by our side.',
    storyA: 'This story',
    storyB: 'has a date',
    invitation: 'Invitation',
    venue: 'The venue',
    map: 'View on the map',
    cal: 'Add to calendar',
    program: 'Order of the day',
    dress: 'Dress code',
    dressScript: 'the mood of the evening',
    dressText: 'We would love to see a touch of our palette in what you wear.',
    ideas: 'A few ideas for inspiration',
    her: 'For her',
    him: 'For him',
    prev: 'Previous look',
    next: 'Next look',
    look: 'Look',
    details: 'Details',
    demoNotes:
      'Gifts: Your presence is the greatest gift. Should you wish to treat us, a contribution to our next chapter would be warmly appreciated.\nFlowers: Kindly no flowers — we leave right after the celebration.\nChildren: We have planned this evening as an adults-only celebration.',
    card: 'Gift details',
    copy: 'Copy',
    copied: 'Copied',
    gallery: 'Moments',
    rsvp: 'Guest RSVP',
    rsvpText: 'Kindly let us know if you can join us, so we can prepare everything with care.',
    name: 'Full name',
    yes: 'Joyfully accept',
    no: 'Regretfully decline',
    count: 'Number of guests',
    wishes: 'A wish or a question',
    send: 'Send reply',
    thanks: 'Thank you! Your reply has reached us.',
    again: 'Fill in again',
    love: 'With love,',
    until: 'until we meet',
    units: ['days', 'hours', 'minutes', 'seconds'],
    stay: 'Always in touch',
    stayText: 'If you have any questions about the day, our coordinator will be glad to help.',
    coordinator: 'Your coordinator',
    play: 'Play music',
    pause: 'Pause music',
    defSchedule: ['Guests arrive', 'Ceremony', 'Wedding dinner', 'First dance'],
  },
} as const;

const PALETTES = new Set(['goldkey-mono', 'goldkey-burgundy']);
const DEMO_HERO = '/golden-key/hero-warm.webp';
const DEMO_VENUE = '/olive-editorial-venue.webp';
const DEMO_CLOSING = '/olive-editorial-details.webp';

/* ---------------------------------------------------------------- reveal */

const Reveal: React.FC<{
  children: React.ReactNode;
  calm: boolean;
  className?: string;
  as?: 'div' | 'section';
  id?: string;
  ready?: boolean;
}> = ({ children, calm, className = '', as = 'div', id, ready = true }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (calm || !ready || seen) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      (e) => {
        if (e.some((x) => x.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [calm, ready, seen]);
  const Tag = as as 'div';
  return (
    <Tag ref={ref} id={id} className={`gk-rv ${calm ? 'is-calm' : seen ? 'is-in' : ''} ${className}`}>
      {children}
    </Tag>
  );
};

const Heart: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 32 28" className={className} aria-hidden="true" focusable="false">
    <path
      d="M16 26.5C9 21 2 15.6 2 9.2 2 5 5.2 2 9.1 2c2.8 0 5 1.6 6.9 4.2C17.9 3.6 20.1 2 22.9 2 26.8 2 30 5 30 9.2c0 6.4-7 11.8-14 17.3Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
  </svg>
);

const Heading: React.FC<{ title: string; script?: string }> = ({ title, script }) => (
  <header className="gk-head">
    <h2 className="gk-display">{title}</h2>
    {script && <p className="gk-script gk-head-script">{script}</p>}
  </header>
);

/* ------------------------------------------------------------- carousel */

const Looks: React.FC<{ title: string; kinds: OutfitKind[]; uid: string; t: { prev: string; next: string; look: string } }> = ({
  title,
  kinds,
  uid,
  t,
}) => {
  const [i, setI] = useState(0);
  const start = useRef<number | null>(null);
  const go = (d: number) => setI((v) => (v + d + kinds.length) % kinds.length);
  return (
    <div className="gk-looks" role="group" aria-roledescription="carousel" aria-label={title}>
      <p className="gk-micro gk-looks-title">{title}</p>
      <div
        className="gk-looks-view"
        onPointerDown={(e) => (start.current = e.clientX)}
        onPointerUp={(e) => {
          if (start.current === null) return;
          const dx = e.clientX - start.current;
          start.current = null;
          if (Math.abs(dx) > 36) go(dx < 0 ? 1 : -1);
        }}
        onPointerCancel={() => (start.current = null)}
      >
        <div className="gk-looks-track" style={{ transform: `translate3d(${-i * 100}%,0,0)` }}>
          {kinds.map((k, n) => (
            <div key={k} className="gk-looks-slide" aria-hidden={n !== i} aria-label={`${t.look} ${n + 1} / ${kinds.length}`}>
              <Outfit kind={k} uid={`${uid}-${k}`} />
            </div>
          ))}
        </div>
      </div>
      <div className="gk-looks-nav">
        <button type="button" className="gk-arrow" onClick={() => go(-1)} aria-label={t.prev}>
          <ChevronLeft strokeWidth={1.2} />
        </button>
        <div className="gk-dots" aria-hidden="true">
          {kinds.map((k, n) => (
            <span key={k} data-on={n === i} />
          ))}
        </div>
        <button type="button" className="gk-arrow" onClick={() => go(1)} aria-label={t.next}>
          <ChevronRight strokeWidth={1.2} />
        </button>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------ programme */

const Programme: React.FC<{ items: { time?: string; title?: string; desc?: string }[]; still: boolean }> = ({ items, still }) => {
  const listRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const [y, setY] = useState(0);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const rows = () => Array.from(list.querySelectorAll<HTMLElement>('[data-row]'));
    const place = (n: number) => {
      const r = rows()[n];
      if (r) setY(r.offsetTop + r.offsetHeight / 2);
    };
    if (still) {
      setActive(0);
      place(0);
      return;
    }
    let raf = 0;
    const tick = () => {
      raf = 0;
      const line = window.innerHeight * 0.55;
      let n = 0;
      rows().forEach((r, k) => {
        if (r.getBoundingClientRect().top < line) n = k;
      });
      setActive(n);
      place(n);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick();
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      document.removeEventListener('scroll', onScroll, { capture: true });
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [still, items.length]);

  return (
    <ol className="gk-program" ref={listRef}>
      <span className="gk-program-line" aria-hidden="true" />
      <span className="gk-program-heart" aria-hidden="true" style={{ transform: `translate3d(-50%, ${y}px, 0) translateY(-50%)` }}>
        <Heart />
      </span>
      {items.map((s, k) => (
        <li key={k} data-row data-active={k === active}>
          <span className="gk-program-time">{s.time}</span>
          <span className="gk-program-dot" aria-hidden="true" />
          <span className="gk-program-text">
            <span className="gk-program-title">{s.title}</span>
            {s.desc && <span className="gk-program-desc">{s.desc}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
};

function parseNotes(text: string): { label: string; text: string }[] {
  return text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const m = l.match(/^([^:]{2,32}):\s*(.+)$/);
      return m ? { label: m[1], text: m[2] } : { label: '', text: l };
    });
}

/* ================================================================= site */

export const GoldenKeyWeddingSite: React.FC<WebsiteTemplateProps> = ({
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
  const uid = 'gk' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const reduced = Boolean(useReducedMotion());
  const framed = isPreview || isCatalogPreview;
  const calm = useCalmMotion(framed);
  const [activeLang, setActiveLang] = useState<Lang>(lang);
  const [phase, setPhase] = useState<'idle' | 'opening' | 'done'>('idle');
  const announced = useRef(false);
  const ovalRef = useRef<HTMLDivElement>(null);
  const { copied, copy } = useCopyToClipboard();
  const [localName, setLocalName] = useState('');
  const [localAttending, setLocalAttending] = useState<boolean | null>(null);
  const [localCount, setLocalCount] = useState(1);
  const [localWishes, setLocalWishes] = useState('');
  const [localSuccess, setLocalSuccess] = useState(false);

  const t = COPY[activeLang];
  useEffect(() => setActiveLang(lang), [lang]);

  // the editor's "cover" tab brings the cover back
  useEffect(() => {
    if (isPreview && !isOpened) {
      setPhase('idle');
      announced.current = false;
    }
  }, [isPreview, isOpened]);

  const showCover = !isCatalogPreview && phase !== 'done' && !(isOpened && phase === 'idle');
  const opened = !showCover;

  useEffect(() => {
    if (framed || !showCover) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.scrollTo(0, 0);
    return () => {
      document.body.style.overflow = prev || '';
    };
  }, [framed, showCover]);

  const start = useCallback(() => {
    setPhase('opening');
    if (!announced.current) {
      announced.current = true;
      onOpenEnvelope?.();
    }
  }, [onOpenEnvelope]);
  const finish = useCallback(() => setPhase('done'), []);

  /* ---------- content */
  const demo = useMemo(() => getDemoContent(activeLang), [activeLang]);
  const groom = isDemo(isPreview, data.groomName, demo.groomName) || '';
  const bride = isDemo(isPreview, data.brideName, demo.brideName) || '';
  const names = groom && bride ? `${groom} & ${bride}` : groom || bride;
  const initials = [groom, bride]
    .filter(Boolean)
    .map((n) => n.trim()[0]?.toUpperCase())
    .join('');
  const venue = isDemo(isPreview, data.venue, demo.venue) || '';
  const address = isDemo(isPreview, data.address, demo.address) || '';
  const intro = (data.loveStory && data.loveStory.trim()) || t.intro;
  const dateStr = data.date || '2027-09-12';
  const time = data.time || '17:00';
  const eventStart = useMemo(() => parseEventDateTime(dateStr, time), [dateStr, time]);
  const fmt = useMemo(() => formatEventDate(dateStr, activeLang), [dateStr, activeLang]);
  const mm = String(eventStart.getMonth() + 1).padStart(2, '0');
  const slashDate = `${fmt.day} / ${mm} / ${fmt.year}`;
  const dotDate = `${fmt.day} · ${mm} · ${fmt.year}`;
  // ru needs the genitive month ("12 сентября"); formatEventDate().month is nominative
  const longDate =
    activeLang === 'uz'
      ? `${eventStart.getDate()}-${fmt.month} ${fmt.year}`
      : activeLang === 'ru'
        ? `${eventStart.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })} ${fmt.year}`
        : `${eventStart.getDate()} ${fmt.month} ${fmt.year}`;
  const countdown = useCountdownTimer(dateStr, time, timeLeft);
  const visible = useMemo(() => createSectionVisibility(data.hiddenSections), [data.hiddenSections]);

  const photos: string[] = Array.isArray(data.photos) ? data.photos.filter(Boolean) : [];
  const heroPhoto = data.photoUrl ? getMediaUrl(data.photoUrl) : DEMO_HERO;
  const venuePhoto = data.venuePhoto ? getMediaUrl(data.venuePhoto) : photos[0] ? getMediaUrl(photos[0]) : DEMO_VENUE;
  const closingPhoto = photos[1] ? getMediaUrl(photos[1]) : data.photoUrl ? heroPhoto : DEMO_CLOSING;
  const gallery = photos.slice(2).map(getMediaUrl);

  const palette = typeof data.themePalette === 'string' && PALETTES.has(data.themePalette) ? data.themePalette : 'goldkey-mono';
  const dressColors = useMemo<string[]>(() => {
    if (Array.isArray(data.dressColors) && data.dressColors.length) return data.dressColors.slice(0, 5);
    if (typeof data.dressColors === 'string' && data.dressColors.trim())
      return data.dressColors
        .split(',')
        .map((c: string) => c.trim())
        .filter(Boolean)
        .slice(0, 5);
    return DRESS_PALETTES[palette];
  }, [data.dressColors, palette]);

  const schedule = useMemo(() => {
    const own = Array.isArray(data.schedule) && data.schedule.length ? data.schedule : Array.isArray(data.scheduleItems) ? data.scheduleItems : [];
    if (own.length) return own;
    if (isPreview) return demo.schedule;
    const [h, m] = time.split(':').map(Number);
    return t.defSchedule.map((title, i) => {
      const tot = ((h || 0) * 60 + (m || 0) + i * 60) % 1440;
      return { time: `${String(Math.floor(tot / 60)).padStart(2, '0')}:${String(tot % 60).padStart(2, '0')}`, title };
    });
  }, [data.schedule, data.scheduleItems, isPreview, demo.schedule, time, t.defSchedule]);

  const notes = useMemo(
    () => parseNotes((data.details && String(data.details)) || (isPreview ? t.demoNotes : '')),
    [data.details, isPreview, t.demoNotes],
  );
  const card = data.giftCardNumber ? formatCardNumber(data.giftCardNumber) : isPreview ? maskCardExample() : '';

  const calEvent: CalendarEvent = useMemo(
    () => ({
      title: names ? `${names} — ${t.invitation}` : t.invitation,
      start: eventStart,
      durationMinutes: 300,
      location: [venue, address].filter(Boolean).join(', '),
    }),
    [names, t.invitation, eventStart, venue, address],
  );

  const attending = rsvpState ? rsvpState.attending : localAttending;
  const success = rsvpState ? rsvpState.isSuccess : localSuccess;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rsvpState) {
      void rsvpState.onSubmit(e);
      return;
    }
    setLocalSuccess(true);
  };

  const lockPreview = framed && showCover;
  const units = [countdown.days, countdown.hours, countdown.minutes, countdown.seconds];
  const showPhone = visible('phone', data.showPhone) && Boolean(data.phone || isPreview);
  const phone = data.phone || '+998 90 123 45 67';

  return (
    <div
      className={`gk-root ${palette === 'goldkey-burgundy' ? 'gk-burgundy' : 'gk-mono'} ${framed ? 'is-framed' : ''} ${opened ? 'is-open' : ''}`}
      style={lockPreview ? { height: '100%', overflow: 'hidden' } : undefined}
    >
      <GoldDefs uid={uid} />
      <div className="gk-grain gk-grain-page" aria-hidden="true" />

      {!isCatalogPreview && (
        <div className={`gk-lang ${framed ? 'is-abs' : ''}`} role="group" aria-label="Language">
          {(['ru', 'uz', 'en'] as const).map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={activeLang === l}
              onClick={() => {
                setActiveLang(l);
                onLanguageChange?.(l);
              }}
            >
              {l}
            </button>
          ))}
        </div>
      )}

      {showCover && (
        <Cover
          uid={uid}
          label={t.label}
          hint={t.hint}
          skipLabel={t.skip}
          unlockLabel={t.unlock}
          date={dotDate}
          photo={heroPhoto}
          ovalRef={ovalRef}
          framed={framed}
          interactive={!isCatalogPreview}
          calm={calm}
          reduced={reduced}
          onStart={start}
          onDone={finish}
        />
      )}

      <main className="gk-col">
        {/* hero */}
        <section className="gk-hero" aria-label={names || t.label}>
          <div className="gk-oval-wrap">
            <div className="gk-oval" ref={ovalRef}>
              <img src={heroPhoto} alt={names} decoding="async" fetchPriority="high" />
            </div>
            <span className="gk-oval-line" aria-hidden="true" />
          </div>
          <Reveal calm={calm} ready={opened} className="gk-hero-text">
            {names && (
              <h1 className="gk-names">
                {groom && <span className="gk-script">{groom}</span>}
                {groom && bride && <span className="gk-amp">&amp;</span>}
                {bride && <span className="gk-script">{bride}</span>}
              </h1>
            )}
            <p className="gk-hero-date">{slashDate}</p>
          </Reveal>
        </section>

        {/* intro */}
        <Reveal as="section" calm={calm} className="gk-sec gk-intro">
          <h2 className="gk-display gk-display-sm">{t.dear}</h2>
          <p className="gk-mono-text">{intro}</p>
        </Reveal>

        {/* save the date */}
        {visible('calendar') && (
          <Reveal as="section" calm={calm} className="gk-sec gk-save">
            <div className="gk-land" aria-hidden="true">
              <Landscape uid={uid} />
            </div>
            <div className="gk-save-copy">
              <h2 className="gk-display">{t.storyA}</h2>
              <p className="gk-script gk-save-script">{t.storyB}</p>
            </div>
            <div className="gk-envelope" aria-hidden="true">
              <div className="gk-env-back" />
              <div className="gk-env-card">
                <p className="gk-micro">{t.invitation}</p>
                {names && <p className="gk-script gk-env-names">{names}</p>}
                <p className="gk-env-date">{dotDate}</p>
              </div>
              <div className="gk-env-front" />
              <div className="gk-env-flap" />
              {initials && (
                <div className="gk-env-seal">
                  <WaxSeal uid={uid} initials={initials} />
                </div>
              )}
            </div>
            <p className="gk-pill">
              {longDate}
              {time ? ` · ${time}` : ''}
            </p>
          </Reveal>
        )}

        {/* venue */}
        {visible('venue') && (venue || address) && (
          <Reveal as="section" calm={calm} className="gk-sec gk-venue">
            <Heading title={t.venue} />
            <figure className="gk-venue-photo">
              <img src={venuePhoto} alt={venue} loading="lazy" decoding="async" />
            </figure>
            {venue && <p className="gk-venue-name">{venue}</p>}
            {address && <p className="gk-mono-text gk-venue-address">{address}</p>}
            <p className="gk-micro gk-venue-when">
              {fmt.weekday} · {time}
            </p>
            <div className="gk-actions">
              <a className="gk-btn-outline" href={getYandexMapsUrl(venue, address)} target="_blank" rel="noreferrer">
                {t.map}
              </a>
              <button type="button" className="gk-link" onClick={() => downloadIcs(calEvent)}>
                {t.cal}
              </button>
            </div>
          </Reveal>
        )}

        {/* programme */}
        {visible('schedule', data.showSchedule) && schedule.length > 0 && (
          <Reveal as="section" calm={calm} className="gk-sec gk-programme">
            <Heading title={t.program} />
            <Programme items={schedule} still={reduced} />
          </Reveal>
        )}

        {/* dress code */}
        {visible('dressCode', data.showDressCode) && (
          <Reveal as="section" calm={calm} className="gk-sec gk-dress">
            <Heading title={t.dress} script={t.dressScript} />
            <p className="gk-mono-text">{t.dressText}</p>
            <div className="gk-swatches" aria-hidden="true">
              {dressColors.map((c, i) => (
                <span key={i} style={{ background: c, zIndex: dressColors.length - i }} />
              ))}
            </div>
            <p className="gk-micro gk-ideas">{t.ideas}</p>
            <Looks title={t.her} kinds={['women-a', 'women-b']} uid={uid} t={t} />
            <Looks title={t.him} kinds={['men-a', 'men-b']} uid={uid} t={t} />
          </Reveal>
        )}

        {/* details */}
        {(notes.length > 0 || (visible('giftCard', data.showGiftCard) && card)) && (
          <Reveal as="section" calm={calm} className="gk-sec gk-details">
            <Heading title={t.details} />
            <dl className="gk-notes">
              {notes.map((n, i) => (
                <div key={i}>
                  {n.label && <dt className="gk-micro">{n.label}</dt>}
                  <dd className="gk-mono-text">{n.text}</dd>
                </div>
              ))}
            </dl>
            {visible('giftCard', data.showGiftCard) && card && (
              <div className="gk-card">
                <p className="gk-micro">{t.card}</p>
                <p className="gk-card-number">{card}</p>
                {data.giftCardOwner && <p className="gk-mono-text">{data.giftCardOwner}</p>}
                {data.giftCardNumber && (
                  <button type="button" className="gk-link" onClick={() => copy(String(data.giftCardNumber).replace(/\s/g, ''))}>
                    {copied ? <Check size={13} /> : <Copy size={13} />}
                    {copied ? t.copied : t.copy}
                  </button>
                )}
              </div>
            )}
          </Reveal>
        )}

        {visible('gallery', data.showGallery) && gallery.length > 0 && (
          <Reveal as="section" calm={calm} className="gk-sec gk-gallery">
            <Heading title={t.gallery} />
            <div className="gk-gallery-grid">
              {gallery.map((src, i) => (
                <img key={i} src={src} alt="" loading="lazy" decoding="async" />
              ))}
            </div>
          </Reveal>
        )}

        {/* rsvp */}
        {visible('rsvp', data.showRsvp) && (
          <Reveal as="section" id="rsvp" calm={calm} className="gk-sec gk-rsvp">
            <Heading title={t.rsvp} />
            <p className="gk-mono-text">{t.rsvpText}</p>
            {success ? (
              <div className="gk-thanks" role="status">
                <Heart className="gk-thanks-heart" />
                <p>{t.thanks}</p>
                {!rsvpState && (
                  <button type="button" className="gk-link" onClick={() => setLocalSuccess(false)}>
                    {t.again}
                  </button>
                )}
              </div>
            ) : (
              <form className="gk-form" onSubmit={submit}>
                <label className="gk-field">
                  <span className="gk-micro">{t.name}</span>
                  <input
                    required
                    autoComplete="name"
                    value={rsvpState ? rsvpState.name : localName}
                    onChange={(e) => (rsvpState ? rsvpState.setName(e.target.value) : setLocalName(e.target.value))}
                  />
                </label>
                <div className="gk-radios" role="radiogroup" aria-label={t.rsvp}>
                  {[true, false].map((v) => (
                    <label key={String(v)} className="gk-radio">
                      <input
                        type="radio"
                        name={`${uid}-att`}
                        checked={attending === v}
                        onChange={() => (rsvpState ? rsvpState.setAttending(v) : setLocalAttending(v))}
                      />
                      <span className="gk-radio-mark" aria-hidden="true" />
                      <span>{v ? t.yes : t.no}</span>
                    </label>
                  ))}
                </div>
                {attending !== false && (
                  <label className="gk-field">
                    <span className="gk-micro">{t.count}</span>
                    <select
                      value={rsvpState ? rsvpState.guestCount : localCount}
                      onChange={(e) =>
                        rsvpState ? rsvpState.setGuestCount(Number(e.target.value)) : setLocalCount(Number(e.target.value))
                      }
                    >
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <label className="gk-field">
                  <span className="gk-micro">{t.wishes}</span>
                  <textarea
                    rows={3}
                    value={rsvpState ? rsvpState.wishes : localWishes}
                    onChange={(e) => (rsvpState ? rsvpState.setWishes(e.target.value) : setLocalWishes(e.target.value))}
                  />
                </label>
                <PrivacyConsentCheckbox lang={activeLang} className="gk-consent" checkboxClassName="gk-consent-box" linkClassName="gk-consent-link" />
                {rsvpState?.error && (
                  <p role="alert" className="gk-error">
                    {rsvpState.error}
                  </p>
                )}
                <button type="submit" className="gk-btn-solid" disabled={attending === null || Boolean(rsvpState?.isSubmitting)}>
                  {t.send}
                </button>
              </form>
            )}
          </Reveal>
        )}

        {/* closing */}
        <Reveal as="section" calm={calm} className="gk-sec gk-closing">
          <div className="gk-oval-wrap gk-oval-sm">
            <div className="gk-oval">
              <img src={closingPhoto} alt="" loading="lazy" decoding="async" />
            </div>
            <span className="gk-oval-line" aria-hidden="true" />
          </div>
          <p className="gk-script gk-love">{t.love}</p>
          {names && <p className="gk-display gk-display-sm">{names}</p>}
          <p className="gk-micro">{t.until}</p>
          {visible('countdown', data.showCountdown) && (
            <div className="gk-count" role="timer">
              {units.map((n, i) => (
                <div key={i}>
                  <b>{String(n).padStart(2, '0')}</b>
                  <span>{t.units[i]}</span>
                </div>
              ))}
            </div>
          )}
          <p className="gk-closing-date">{dotDate}</p>
          <Heart className="gk-closing-heart" />
        </Reveal>
      </main>

      {/* footer */}
      {showPhone && (
        <footer className="gk-footer">
          <div className="gk-col">
            <p className="gk-script gk-footer-script">{t.stay}</p>
            <p className="gk-mono-text">{t.stayText}</p>
            <p className="gk-micro">{t.coordinator}</p>
            <a className="gk-btn-outline gk-btn-light" href={`tel:${phone.replace(/[^\d+]/g, '')}`}>
              {phone}
            </a>
          </div>
        </footer>
      )}

      {opened && onToggleAudio && !isCatalogPreview && (
        <button type="button" className={`gk-music ${framed ? 'is-abs' : ''}`} onClick={onToggleAudio} aria-label={isPlaying ? t.pause : t.play}>
          {isPlaying ? <Pause size={15} strokeWidth={1.4} /> : <Music2 size={15} strokeWidth={1.4} />}
        </button>
      )}
    </div>
  );
};

export default GoldenKeyWeddingSite;
