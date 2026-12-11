export interface OliveThemePalette {
  id: 'default' | 'olive-emerald' | 'olive-champagne' | 'olive-dusty-rose' | 'olive-dusty-blue' | 'olive-navy' | 'olive-burgundy';
  color: string;
  label: Record<'ru' | 'uz' | 'en', string>;
}

export const OLIVE_THEME_PALETTES: readonly OliveThemePalette[] = [
  { id: 'default', color: '#565e3d', label: { ru: 'Олива', uz: 'Zaytun', en: 'Olive' } },
  { id: 'olive-emerald', color: '#0f4c3a', label: { ru: 'Изумруд', uz: 'Zumrad', en: 'Emerald' } },
  { id: 'olive-champagne', color: '#d8c3a5', label: { ru: 'Шампань', uz: 'Shampan', en: 'Champagne' } },
  { id: 'olive-dusty-rose', color: '#7d4357', label: { ru: 'Пыльная роза', uz: 'Changli atirgul', en: 'Dusty Rose' } },
  { id: 'olive-dusty-blue', color: '#405368', label: { ru: 'Пыльный голубой', uz: 'Changli havorang', en: 'Dusty Blue' } },
  { id: 'olive-navy', color: '#0d1b2a', label: { ru: 'Тёмно-синий', uz: 'Toʻq koʻk', en: 'Midnight Navy' } },
  { id: 'olive-burgundy', color: '#6b1724', label: { ru: 'Бордо', uz: 'Bordo', en: 'Burgundy' } },
];

export interface SwanThemePalette {
  id: 'swan-lake' | 'swan-emerald' | 'swan-champagne' | 'swan-rose' | 'swan-lavender' | 'swan-navy' | 'swan-burgundy';
  color: string;
  label: Record<'ru' | 'uz' | 'en', string>;
}

export interface VelvetThemePalette {
  id: 'velvet-burgundy' | 'velvet-emerald' | 'velvet-navy' | 'velvet-plum' | 'velvet-terracotta' | 'velvet-olive' | 'velvet-noir';
  color: string;
  label: Record<'ru' | 'uz' | 'en', string>;
}

export const SWAN_THEME_PALETTES: readonly SwanThemePalette[] = [
  { id: 'swan-lake', color: '#3f5f86', label: { ru: 'Озеро', uz: "Ko'l", en: 'Lake' } },
  { id: 'swan-emerald', color: '#1f5a4c', label: { ru: 'Изумруд', uz: 'Zumrad', en: 'Emerald' } },
  { id: 'swan-champagne', color: '#b08a5a', label: { ru: 'Шампань', uz: 'Shampan', en: 'Champagne' } },
  { id: 'swan-rose', color: '#8c3b55', label: { ru: 'Роза', uz: 'Atirgul', en: 'Rose' } },
  { id: 'swan-lavender', color: '#6a5a8c', label: { ru: 'Лаванда', uz: 'Lavanda', en: 'Lavender' } },
  { id: 'swan-navy', color: '#14213d', label: { ru: 'Ночь', uz: 'Tun', en: 'Night' } },
  { id: 'swan-burgundy', color: '#6b1724', label: { ru: 'Бордо', uz: 'Bordo', en: 'Burgundy' } },
];

export const VELVET_THEME_PALETTES: readonly VelvetThemePalette[] = [
  { id: 'velvet-burgundy', color: '#6b1424', label: { ru: 'Бордо', uz: 'Bordo', en: 'Burgundy' } },
  { id: 'velvet-emerald', color: '#1f4a3d', label: { ru: 'Изумруд', uz: 'Zumrad', en: 'Emerald' } },
  { id: 'velvet-navy', color: '#1b2a4a', label: { ru: 'Тёмно-синий', uz: 'Toʻq koʻk', en: 'Midnight Navy' } },
  { id: 'velvet-plum', color: '#4a2140', label: { ru: 'Слива', uz: "Olxo'ri", en: 'Plum' } },
  { id: 'velvet-terracotta', color: '#8a3b2a', label: { ru: 'Терракота', uz: 'Terrakota', en: 'Terracotta' } },
  { id: 'velvet-olive', color: '#4f5532', label: { ru: 'Олива', uz: 'Zaytun', en: 'Olive' } },
  { id: 'velvet-noir', color: '#26201f', label: { ru: 'Графит', uz: 'Grafit', en: 'Noir' } },
];

export const GOLDKEY_THEME_PALETTES: readonly ThemePalette[] = [
  { id: 'goldkey-mono', color: '#141414', label: { ru: 'Чёрно-белый', uz: 'Oq-qora', en: 'Black & White' } },
  { id: 'goldkey-burgundy', color: '#5a1522', label: { ru: 'Кремовый и бордо', uz: 'Krem va bordo', en: 'Cream & Burgundy' } },
];

export const DRESS_PALETTES: Record<string, string[]> = {
  default: ['#465443', '#73806a', '#a9ad98', '#aabbd0', '#d8e0e5', '#f6f2e9'],
  'olive-emerald': ['#0F4C3A', '#1B4D3E', '#537C6C', '#D4AF37', '#E8D7A1', '#FDFBF7'],
  'olive-champagne': ['#D8C3A5', '#E6D7C3', '#C7A17A', '#D6B680', '#F0E5D7', '#FAF8F5'],
  'olive-dusty-rose': ['#C48B9F', '#D8A7B1', '#E8B4A2', '#F1C9BE', '#9A5F75', '#FFF9FA'],
  'olive-dusty-blue': ['#8E9AAF', '#AEB8C7', '#9BAF9D', '#C9D4D0', '#E6EBEF', '#FFFFFF'],
  'olive-navy': ['#0D1B2A', '#1B263B', '#415A77', '#778DA9', '#C0C0C0', '#EEF3F8'],
  'olive-burgundy': ['#581845', '#6B1724', '#8B3042', '#B76E79', '#D4AF37', '#F4E8DC'],
  'swan-lake': ['#1f3557', '#8fa6bf', '#e9e1d0', '#c9a24a'],
  'swan-emerald': ['#1f5a4c', '#6f9c8a', '#efe6d2', '#c9a24a'],
  'swan-champagne': ['#7a5a3a', '#b08a5a', '#ead9bd', '#f7f0e3'],
  'swan-rose': ['#7a2a43', '#c48a9a', '#f1dfe2', '#d8b77a'],
  'swan-lavender': ['#4b3d6e', '#9a8cc0', '#e6e0f0', '#c9b37e'],
  'swan-navy': ['#14213d', '#3e5376', '#c0c7d4', '#d4af37'],
  'swan-burgundy': ['#5a1220', '#8e2b3d', '#e8d5cf', '#d4af37'],
  'goldkey-mono': ['#141414', '#4a4a4a', '#9a9a9a', '#d9d6cf'],
  'goldkey-burgundy': ['#5c1824', '#9a5a63', '#e2b9b4', '#f2e6d2'],
  'velvet-burgundy': ['#6b1424', '#8e283b', '#b86e79', '#d4af37', '#f5ebe0'],
  'velvet-emerald': ['#1f4a3d', '#336b59', '#6a9685', '#d4af37', '#f7f3ea'],
  'velvet-navy': ['#1b2a4a', '#2e4470', '#637aa3', '#c9b37e', '#f4f1ea'],
  'velvet-plum': ['#4a2140', '#6e3660', '#a36b92', '#d4b483', '#f7f0f2'],
  'velvet-terracotta': ['#8a3b2a', '#b05640', '#d18873', '#e2c29b', '#faf2ea'],
  'velvet-olive': ['#4f5532', '#6e7548', '#9ea37a', '#d4c39c', '#f6f2e9'],
  'velvet-noir': ['#26201f', '#4a403e', '#857874', '#c9b37e', '#f5f0e8'],
};

export interface ThemePalette {
  id: string;
  color: string;
  label: Record<'ru' | 'uz' | 'en', string>;
}

const L = (ru: string, uz: string, en: string) => ({ ru, uz, en });

// Hilal: ids = HILAL_PALETTES keys. 'emerald' omitted (identical to default).
export const HILAL_THEME_PALETTES: readonly ThemePalette[] = [
  { id: 'default', color: '#D4AF37', label: L('Изумруд и золото', 'Zumrad va oltin', 'Emerald & Gold') },
  { id: 'sapphire', color: '#7DD3FC', label: L('Сапфир', 'Sapfir', 'Sapphire') },
  { id: 'rose', color: '#F9A8D4', label: L('Роза', 'Atirgul', 'Rose') },
  { id: 'champagne-hilal', color: '#D8C3A5', label: L('Шампань', 'Shampan', 'Champagne') },
  { id: 'dusty-rose-hilal', color: '#E2B3BE', label: L('Пыльная роза', 'Changli atirgul', 'Dusty Rose') },
  { id: 'dusty-blue-hilal', color: '#BAC9DB', label: L('Пыльный голубой', 'Changli havorang', 'Dusty Blue') },
  { id: 'navy-hilal', color: '#C5D4E6', label: L('Тёмно-синий', 'Toʻq koʻk', 'Midnight Navy') },
  { id: 'burgundy-hilal', color: '#7A1B2E', label: L('Бордо', 'Bordo', 'Burgundy') },
];

// Envelope: ids = ENVELOPE_PALETTES keys. 'dusty-rose-envelope' omitted (near-identical to pink-envelope).
export const ENVELOPE_THEME_PALETTES: readonly ThemePalette[] = [
  { id: 'default', color: '#C2B2D1', label: L('Лаванда', 'Lavanda', 'Lavender') },
  { id: 'pink-envelope', color: '#DEAFB8', label: L('Роза', 'Atirgul', 'Rose') },
  { id: 'emerald-envelope', color: '#4F6F63', label: L('Изумруд', 'Zumrad', 'Emerald') },
  { id: 'champagne-envelope', color: '#D9CCA7', label: L('Шампань', 'Shampan', 'Champagne') },
  { id: 'dusty-blue-envelope', color: '#A6BAC9', label: L('Пыльный голубой', 'Changli havorang', 'Dusty Blue') },
  { id: 'navy-envelope', color: '#364A5F', label: L('Тёмно-синий', 'Toʻq koʻk', 'Midnight Navy') },
  { id: 'burgundy-envelope', color: '#733C47', label: L('Бордо', 'Bordo', 'Burgundy') },
];

export const ZAR_THEME_PALETTES: readonly ThemePalette[] = [
  { id: 'default', color: '#C9A55A', label: L('Золото', 'Oltin', 'Gold') },
  { id: 'zar-emerald', color: '#1f5a4c', label: L('Изумруд', 'Zumrad', 'Emerald') },
  { id: 'zar-navy', color: '#14213d', label: L('Тёмно-синий', 'Toʻq koʻk', 'Midnight Navy') },
];

export const MARMAR_THEME_PALETTES: readonly ThemePalette[] = [
  { id: 'default', color: '#C5A265', label: L('Золото', 'Oltin', 'Gold') },
  { id: 'marmar-sage', color: '#8a9a7b', label: L('Шалфей', 'Marmarak', 'Sage') },
  { id: 'marmar-blush', color: '#d9a7a7', label: L('Румянец', 'Pushti', 'Blush') },
  { id: 'marmar-navy', color: '#1f2f4d', label: L('Тёмно-синий', 'Toʻq koʻk', 'Midnight Navy') },
];

export const ANOR_THEME_PALETTES: readonly ThemePalette[] = [
  { id: 'default', color: '#7A1B2E', label: L('Гранат', 'Anor', 'Pomegranate') },
  { id: 'anor-olive', color: '#565e3d', label: L('Олива', 'Zaytun', 'Olive') },
  { id: 'anor-navy', color: '#14213d', label: L('Тёмно-синий', 'Toʻq koʻk', 'Midnight Navy') },
  { id: 'anor-gold', color: '#D4AF37', label: L('Золото', 'Oltin', 'Gold') },
];

export const MALIKA_THEME_PALETTES: readonly ThemePalette[] = [
  { id: 'default', color: '#2C2420', label: L('Классика', 'Klassik', 'Classic') },
  { id: 'malika-sage', color: '#8a9a7b', label: L('Шалфей', 'Marmarak', 'Sage') },
  { id: 'malika-dusty-blue', color: '#8E9AAF', label: L('Пыльный голубой', 'Changli havorang', 'Dusty Blue') },
  { id: 'malika-burgundy', color: '#6b1724', label: L('Бордо', 'Bordo', 'Burgundy') },
];

export interface PaletteGroup {
  palettes: readonly ThemePalette[];
  /** colour-duplicate template id -> palette key it stands for */
  duplicateIds: Record<number, string>;
}

// Single source of truth: base template id -> palettes + legacy duplicate ids.
export const PALETTE_GROUPS: Record<number, PaletteGroup> = {
  4: { palettes: ZAR_THEME_PALETTES, duplicateIds: {} },
  5: { palettes: MARMAR_THEME_PALETTES, duplicateIds: {} },
  6: { palettes: ANOR_THEME_PALETTES, duplicateIds: {} },
  7: {
    palettes: HILAL_THEME_PALETTES,
    duplicateIds: { 11: 'sapphire', 12: 'rose', 20: 'champagne-hilal', 21: 'dusty-rose-hilal', 22: 'dusty-blue-hilal', 23: 'navy-hilal', 24: 'burgundy-hilal' },
  },
  8: {
    palettes: ENVELOPE_THEME_PALETTES,
    duplicateIds: { 13: 'pink-envelope', 14: 'emerald-envelope', 15: 'champagne-envelope', 16: 'dusty-rose-envelope', 17: 'dusty-blue-envelope', 18: 'navy-envelope', 19: 'burgundy-envelope' },
  },
  9: { palettes: MALIKA_THEME_PALETTES, duplicateIds: {} },
  25: {
    palettes: OLIVE_THEME_PALETTES,
    duplicateIds: { 26: 'olive-emerald', 27: 'olive-champagne', 28: 'olive-dusty-rose', 29: 'olive-dusty-blue', 30: 'olive-navy', 31: 'olive-burgundy' },
  },
  33: { palettes: SWAN_THEME_PALETTES, duplicateIds: {} },
  34: { palettes: VELVET_THEME_PALETTES, duplicateIds: {} },
  35: { palettes: GOLDKEY_THEME_PALETTES, duplicateIds: {} },
};

const groupOf = (templateId: number | string | undefined): { group?: PaletteGroup; key?: string } => {
  const n = Number(templateId);
  for (const [base, g] of Object.entries(PALETTE_GROUPS)) {
    if (n === Number(base)) return { group: g };
    if (g.duplicateIds[n]) return { group: g, key: g.duplicateIds[n] };
  }
  // legacy string ids ('olive-emerald', 'swan-...', 'velvet-...')
  const s = String(templateId || '');
  if (s.includes('swan')) return { group: PALETTE_GROUPS[33] };
  if (s.includes('goldkey') || s.includes('golden-key')) return { group: PALETTE_GROUPS[35] };
  if (s.includes('velvet')) return { group: PALETTE_GROUPS[34] };
  if (s.includes('olive')) return { group: PALETTE_GROUPS[25], key: Object.values(PALETTE_GROUPS[25].duplicateIds).find(k => k === s) };
  return {};
};

export const getThemePalettes = (templateId: number | string | undefined): readonly ThemePalette[] | undefined =>
  groupOf(templateId).group?.palettes;

/** Duplicate id -> its own palette key; base id -> first palette of its group; unknown -> undefined. */
export const getDefaultThemePalette = (templateId: number | string | undefined): string | undefined => {
  const { group, key } = groupOf(templateId);
  return key ?? group?.palettes[0]?.id;
};

export const isColourDuplicateId = (templateId: number | string | undefined): boolean =>
  Object.values(PALETTE_GROUPS).some((g) => Number(templateId) in g.duplicateIds);
