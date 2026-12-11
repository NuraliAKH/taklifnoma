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

export const DRESS_PALETTES: Record<string, string[]> = {
  default: ['#465443', '#73806a', '#a9ad98', '#aabbd0', '#d8e0e5', '#f6f2e9'],
  'olive-emerald': ['#0F4C3A', '#1B4D3E', '#537C6C', '#D4AF37', '#E8D7A1', '#FDFBF7'],
  'olive-champagne': ['#D8C3A5', '#E6D7C3', '#C7A17A', '#D6B680', '#F0E5D7', '#FAF8F5'],
  'olive-dusty-rose': ['#C48B9F', '#D8A7B1', '#E8B4A2', '#F1C9BE', '#9A5F75', '#FFF9FA'],
  'olive-dusty-blue': ['#8E9AAF', '#AEB8C7', '#9BAF9D', '#C9D4D0', '#E6EBEF', '#FFFFFF'],
  'olive-navy': ['#0D1B2A', '#1B263B', '#415A77', '#778DA9', '#C0C0C0', '#EEF3F8'],
  'olive-burgundy': ['#581845', '#6B1724', '#8B3042', '#B76E79', '#D4AF37', '#F4E8DC'],
};
