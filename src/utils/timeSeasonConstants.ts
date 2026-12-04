export const TIME_DAY_KH: Record<string, { kh: string; badge: string }> = {
  Today:     { kh: 'ថ្ងៃនេះ',       badge: 'bg-teal-100 text-teal-800 border-teal-300 dark:bg-teal-950/70 dark:text-teal-200 dark:border-teal-700' },
  Monday:    { kh: 'ថ្ងៃច័ន្ទ',      badge: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-700' },
  Tuesday:   { kh: 'ថ្ងៃអង្គារ',     badge: 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/70 dark:text-rose-200 dark:border-rose-700' },
  Wednesday: { kh: 'ថ្ងៃពុធ',       badge: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-700' },
  Thursday:  { kh: 'ថ្ងៃព្រហស្បតិ៍', badge: 'bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-950/70 dark:text-orange-200 dark:border-orange-700' },
  Friday:    { kh: 'ថ្ងៃសុក្រ',      badge: 'bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-950/70 dark:text-sky-200 dark:border-sky-700' },
  Saturday:  { kh: 'ថ្ងៃសៅរ៍',      badge: 'bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-950/70 dark:text-purple-200 dark:border-purple-700' },
  Sunday:    { kh: 'ថ្ងៃអាទិត្យ',    badge: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-950/70 dark:text-red-200 dark:border-red-700' },
  Weekday:   { kh: 'ថ្ងៃធ្វើការ',    badge: 'bg-teal-100 text-teal-800 border-teal-300 dark:bg-teal-950/70 dark:text-teal-200 dark:border-teal-700' },
  Weekend:   { kh: 'ចុងសប្ដាហ៍',    badge: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-400/50' },
};

// 1. ពាក្យលំដាប់ (ដាក់នៅមេរៀន Sequence / Order មិនដាក់ក្នុង Seasons ទេ)
export const SEQUENCE_ONLY_ITEMS = [
  { en: "First", kh: "ដំបូង" },
  { en: "Next", kh: "បន្ទាប់" },
  { en: "Then", kh: "បន្ទាប់មក" },
  { en: "Finally", kh: "ចុងក្រោយ" },
];

// 2. មេរៀនរដូវកាលសុទ្ធ (លើសពី ១០ items គ្មាន First/Next/Then/Finally)
export const SEASONS_ONLY_ITEMS = [
  { id: "s1", en: "Rainy season", kh: "រដូវវស្សា", icon: "🌧️", badge: "bg-sky-100 text-sky-800 border-sky-300" },
  { id: "s2", en: "Dry season", kh: "រដូវប្រាំង", icon: "☀️", badge: "bg-amber-100 text-amber-800 border-amber-300" },
  { id: "s3", en: "Summer", kh: "រដូវក្ដៅ", icon: "🌞", badge: "bg-orange-100 text-orange-800 border-orange-300" },
  { id: "s4", en: "Winter", kh: "រដូវរងា", icon: "❄️", badge: "bg-cyan-100 text-cyan-800 border-cyan-300" },
  { id: "s5", en: "Spring", kh: "រដូវផ្ការីក", icon: "🌸", badge: "bg-pink-100 text-pink-800 border-pink-300" },
  { id: "s6", en: "Autumn", kh: "រដូវស្លឹកឈើជ្រុះ", icon: "🍂", badge: "bg-amber-100 text-amber-800 border-amber-300" },
  { id: "s7", en: "Monsoon season", kh: "រដូវមូសុង", icon: "⛈️", badge: "bg-indigo-100 text-indigo-800 border-indigo-300" },
  { id: "s8", en: "Cool season", kh: "រដូវត្រជាក់", icon: "🍃", badge: "bg-teal-100 text-teal-800 border-teal-300" },
  { id: "s9", en: "Hot season", kh: "រដូវក្ដៅហួតហែង", icon: "🔥", badge: "bg-red-100 text-red-800 border-red-300" },
  { id: "s10", en: "Harvest season", kh: "រដូវច្រូតកាត់", icon: "🌾", badge: "bg-lime-100 text-lime-800 border-lime-300" },
  { id: "s11", en: "Flood season", kh: "រដូវទឹកឡើង", icon: "🌊", badge: "bg-blue-100 text-blue-800 border-blue-300" },
  { id: "s12", en: "Planting season", kh: "រដូវដាំដុះ", icon: "🌱", badge: "bg-emerald-100 text-emerald-800 border-emerald-300" },
];

export const SEASON_INFO: Record<string, { kh: string; icon: string; badge: string }> = {
  'Rainy season':    { kh: 'រដូវវស្សា',         icon: '🌧️', badge: 'bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-950/70 dark:text-sky-200 dark:border-sky-700' },
  'Dry season':      { kh: 'រដូវប្រាំង',         icon: '☀️', badge: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-700' },
  Summer:            { kh: 'រដូវក្ដៅ',          icon: '🌞', badge: 'bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-950/70 dark:text-orange-200 dark:border-orange-700' },
  Winter:            { kh: 'រដូវរងា',           icon: '❄️', badge: 'bg-cyan-100 text-cyan-800 border-cyan-300 dark:bg-cyan-950/70 dark:text-cyan-200 dark:border-cyan-700' },
  Spring:            { kh: 'រដូវផ្ការីក',        icon: '🌸', badge: 'bg-pink-100 text-pink-800 border-pink-300 dark:bg-pink-950/70 dark:text-pink-200 dark:border-pink-700' },
  Autumn:            { kh: 'រដូវស្លឹកឈើជ្រុះ', icon: '🍂', badge: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-700' },
  Fall:              { kh: 'រដូវស្លឹកឈើជ្រុះ', icon: '🍂', badge: 'bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-950/70 dark:text-orange-200 dark:border-orange-700' },
  'Monsoon season':  { kh: 'រដូវមូសុង',         icon: '⛈️', badge: 'bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-950/70 dark:text-indigo-200 dark:border-indigo-700' },
  'Cool season':     { kh: 'រដូវត្រជាក់',       icon: '🍃', badge: 'bg-teal-100 text-teal-800 border-teal-300 dark:bg-teal-950/70 dark:text-teal-200 dark:border-teal-700' },
  'Hot season':      { kh: 'រដូវក្ដៅហួតហែង',   icon: '🔥', badge: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-950/70 dark:text-red-200 dark:border-red-700' },
  'Harvest season':  { kh: 'រដូវច្រូតកាត់',      icon: '🌾', badge: 'bg-lime-100 text-lime-800 border-lime-300 dark:bg-lime-950/70 dark:text-lime-200 dark:border-lime-700' },
  'Flood season':    { kh: 'រដូវទឹកឡើង',        icon: '🌊', badge: 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/70 dark:text-blue-200 dark:border-blue-700' },
  'Planting season': { kh: 'រដូវដាំដុះ',        icon: '🌱', badge: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-700' },
};

export const MONTHS_12_KH = [
  { en: 'January',   kh: 'ខែមករា',    badge: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-950/70 dark:text-red-200 dark:border-red-700', header: 'from-red-500 to-rose-600', border: 'border-red-200 dark:border-red-800', bg: 'from-red-50 via-white to-rose-50 dark:from-slate-900 dark:via-slate-800 dark:to-red-950/40' },
  { en: 'February',  kh: 'ខែកុម្ភៈ',   badge: 'bg-pink-100 text-pink-800 border-pink-300 dark:bg-pink-950/70 dark:text-pink-200 dark:border-pink-700', header: 'from-pink-500 to-fuchsia-600', border: 'border-pink-200 dark:border-pink-800', bg: 'from-pink-50 via-white to-fuchsia-50 dark:from-slate-900 dark:via-slate-800 dark:to-pink-950/40' },
  { en: 'March',     kh: 'ខែមីនា',    badge: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-700', header: 'from-emerald-500 to-teal-600', border: 'border-emerald-200 dark:border-emerald-800', bg: 'from-emerald-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-800 dark:to-emerald-950/40' },
  { en: 'April',     kh: 'ខែមេសា',    badge: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-700', header: 'from-amber-500 to-orange-500', border: 'border-amber-200 dark:border-amber-800', bg: 'from-amber-50 via-white to-orange-50 dark:from-slate-900 dark:via-slate-800 dark:to-amber-950/40' },
  { en: 'May',       kh: 'ខែឧសភា',   badge: 'bg-lime-100 text-lime-800 border-lime-300 dark:bg-lime-950/70 dark:text-lime-200 dark:border-lime-700', header: 'from-lime-500 to-green-600', border: 'border-lime-200 dark:border-lime-800', bg: 'from-lime-50 via-white to-green-50 dark:from-slate-900 dark:via-slate-800 dark:to-lime-950/40' },
  { en: 'June',      kh: 'ខែមិថុនា',   badge: 'bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-950/70 dark:text-sky-200 dark:border-sky-700', header: 'from-sky-500 to-blue-600', border: 'border-sky-200 dark:border-sky-800', bg: 'from-sky-50 via-white to-blue-50 dark:from-slate-900 dark:via-slate-800 dark:to-sky-950/40' },
  { en: 'July',      kh: 'ខែកក្កដា',   badge: 'bg-cyan-100 text-cyan-800 border-cyan-300 dark:bg-cyan-950/70 dark:text-cyan-200 dark:border-cyan-700', header: 'from-cyan-500 to-teal-600', border: 'border-cyan-200 dark:border-cyan-800', bg: 'from-cyan-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-800 dark:to-cyan-950/40' },
  { en: 'August',    kh: 'ខែសីហា',    badge: 'bg-teal-100 text-teal-800 border-teal-300 dark:bg-teal-950/70 dark:text-teal-200 dark:border-teal-700', header: 'from-teal-500 to-emerald-600', border: 'border-teal-200 dark:border-teal-800', bg: 'from-teal-50 via-white to-emerald-50 dark:from-slate-900 dark:via-slate-800 dark:to-teal-950/40' },
  { en: 'September', kh: 'ខែកញ្ញា',   badge: 'bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-950/70 dark:text-indigo-200 dark:border-indigo-700', header: 'from-indigo-500 to-violet-600', border: 'border-indigo-200 dark:border-indigo-800', bg: 'from-indigo-50 via-white to-violet-50 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-950/40' },
  { en: 'October',   kh: 'ខែតុលា',    badge: 'bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-950/70 dark:text-orange-200 dark:border-orange-700', header: 'from-orange-500 to-amber-600', border: 'border-orange-200 dark:border-orange-800', bg: 'from-orange-50 via-white to-amber-50 dark:from-slate-900 dark:via-slate-800 dark:to-orange-950/40' },
  { en: 'November',  kh: 'ខែវិច្ឆិកា',  badge: 'bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-950/70 dark:text-purple-200 dark:border-purple-700', header: 'from-purple-500 to-indigo-600', border: 'border-purple-200 dark:border-purple-800', bg: 'from-purple-50 via-white to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-purple-950/40' },
  { en: 'December',  kh: 'ខែធ្នូ',     badge: 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/70 dark:text-blue-200 dark:border-blue-700', header: 'from-blue-600 to-indigo-700', border: 'border-blue-200 dark:border-blue-800', bg: 'from-blue-50 via-white to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-blue-950/40' },
] as const;

export const MONTHS_12_MAP: Record<string, (typeof MONTHS_12_KH)[number]> = Object.fromEntries(
  MONTHS_12_KH.map((m) => [m.en, m])
);

export function getSeasonInfo(word: string): { kh: string; icon: string; badge: string } | undefined {
  const normalized = word.trim();
  if (SEASON_INFO[normalized]) return SEASON_INFO[normalized];
  if (/^autumn\s*\/\s*fall$/i.test(normalized)) return SEASON_INFO.Autumn;
  const lower = normalized.toLowerCase();
  const matchedKey = Object.keys(SEASON_INFO).find((k) => k.toLowerCase() === lower);
  return matchedKey ? SEASON_INFO[matchedKey] : undefined;
}
