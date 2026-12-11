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
  'velvet-burgundy': ['#6b1424', '#8e283b', '#b86e79', '#d4af37', '#f5ebe0'],
  'velvet-emerald': ['#1f4a3d', '#336b59', '#6a9685', '#d4af37', '#f7f3ea'],
  'velvet-navy': ['#1b2a4a', '#2e4470', '#637aa3', '#c9b37e', '#f4f1ea'],
  'velvet-plum': ['#4a2140', '#6e3660', '#a36b92', '#d4b483', '#f7f0f2'],
  'velvet-terracotta': ['#8a3b2a', '#b05640', '#d18873', '#e2c29b', '#faf2ea'],
  'velvet-olive': ['#4f5532', '#6e7548', '#9ea37a', '#d4c39c', '#f6f2e9'],
  'velvet-noir': ['#26201f', '#4a403e', '#857874', '#c9b37e', '#f5f0e8'],
};
