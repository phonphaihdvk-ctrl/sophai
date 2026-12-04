/**
 * Translation Display Rules Helper
 *
 * 1. Numbers (0–40, 41–100, Large Numbers, Ordinals):
 *    - Do NOT show automatic Khmer word translations by default on number cards or quiz options.
 *    - Only display Khmer translation for numbers when the user explicitly toggles KH ON.
 * 2. Days, Months, Years & Tenses:
 *    - ALWAYS display clear Khmer translations / explanations directly.
 */

export const DAY_KHMER: Record<string, string> = {
  Monday: 'ថ្ងៃច័ន្ទ',
  Tuesday: 'ថ្ងៃអង្គារ',
  Wednesday: 'ថ្ងៃពុធ',
  Thursday: 'ថ្ងៃព្រហស្បតិ៍',
  Friday: 'ថ្ងៃសុក្រ',
  Saturday: 'ថ្ងៃសៅរ៍',
  Sunday: 'ថ្ងៃអាទិត្យ',
};

export interface DomainMatchInput {
  lessonId?: string;
  topicId?: string;
  english?: string;
  promptEn?: string;
  partOfSpeechKhmer?: string;
  itemId?: string;
  questionId?: string;
}

const NUMBER_LESSON_IDS = new Set(['beg-6', 'int-5', 'adv-3', 'adv-4']);
const NUMBER_TOPIC_IDS = new Set([
  'numbers-0-40',
  'numbers-41-100',
  'large-numbers',
  'ordinals',
  'numbers-0-100',
  'higher-numbers',
  'ordinal-numbers',
]);

const ALWAYS_KHMER_LESSON_IDS = new Set([
  'beg-7', // Days of the Week & Weekly Routine
  'beg-time-09',
  'int-6', // 12 Months of the Year & Dates
  'int-7', // Pure Seasons (12 Seasons)
  'int-8', // Sequence & Order Expressions
  'int-time-09',
  'adv-time-09',
  'beg-2', // Daily Routine & Time
]);

const ALWAYS_KHMER_TOPIC_IDS = new Set([
  'days-of-week',
  'days-months',
  'months-12',
  'seasons-sequence',
  'seasons-only',
  'sequence-order',
  'tenses',
  'routine',
  'clock-24h',
  'clock-hours-minutes',
  'clock-12h-24h',
  'clock-time-reading',
  'clock-hms',
  'clock-timezones',
]);

const ALWAYS_KHMER_YEAR_IDS = new Set([
  'v-a3-1999',
  'v-a3-2026',
  'q-a3-10',
  'q-a3-11',
  'q-a3-18',
]);

export function khmerDigitsToAscii(text: string): string {
  const khDigits = '០១២៣៤៥៦៧៨៩';
  return String(text || '').replace(/[០-៩]/g, (ch) => {
    const idx = khDigits.indexOf(ch);
    return idx >= 0 ? String(idx) : ch;
  });
}

export function isAlwaysKhmerDomain(input: DomainMatchInput): boolean {
  const { lessonId, topicId, english, promptEn, partOfSpeechKhmer, itemId, questionId } = input;

  if (itemId && ALWAYS_KHMER_YEAR_IDS.has(itemId)) return true;
  if (questionId && ALWAYS_KHMER_YEAR_IDS.has(questionId)) return true;
  if (partOfSpeechKhmer === 'ឆ្នាំ') return true;

  if (lessonId && (ALWAYS_KHMER_LESSON_IDS.has(lessonId) || lessonId.startsWith('tense-'))) {
    return true;
  }
  if (
    questionId &&
    (questionId.startsWith('q-tense-') ||
      questionId.startsWith('q-b7-') ||
      questionId.startsWith('q-i6-') ||
      questionId.startsWith('q-i7-') ||
      questionId.startsWith('q-i8-') ||
      questionId.startsWith('q-bt9-') ||
      questionId.startsWith('q-it9-') ||
      questionId.startsWith('q-at9-'))
  ) {
    return true;
  }
  if (topicId && ALWAYS_KHMER_TOPIC_IDS.has(topicId)) {
    return true;
  }

  const combined = `${english || ''} ${promptEn || ''}`.toLowerCase();
  if (!combined.trim()) return false;

  // Explicit Years or Tense names
  if (
    /\byear\s+(19\d\d|20\d\d)\b/i.test(combined) ||
    /\bhistorical year\b/i.test(combined) ||
    /\bpresent simple|present continuous|present perfect|past simple|past continuous|past perfect|future simple|future continuous|future perfect\b/i.test(combined)
  ) {
    return true;
  }

  // Standalone Days / Months / Seasons (excluding ordinal-only lesson items unless matched above)
  if (!lessonId || !NUMBER_LESSON_IDS.has(lessonId)) {
    if (
      /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december|spring|summer|autumn|fall|winter|rainy season|dry season|monsoon season|cool season|hot season|harvest season|flood season|planting season)\b/i.test(
        combined
      )
    ) {
      return true;
    }
  }

  return false;
}

export function isNumberDomain(input: DomainMatchInput): boolean {
  // Years (e.g., Year 1999, Year 2026 inside adv-3) are always Khmer, not plain numbers
  if (isAlwaysKhmerDomain(input)) {
    return false;
  }

  const { lessonId, topicId, partOfSpeechKhmer, itemId, questionId } = input;
  if (lessonId && NUMBER_LESSON_IDS.has(lessonId)) return true;
  if (topicId && NUMBER_TOPIC_IDS.has(topicId)) return true;
  if (partOfSpeechKhmer === 'ចំនួន' || partOfSpeechKhmer === 'តម្លៃប្រាក់') return true;
  if (
    itemId &&
    (itemId.startsWith('v-b6-') ||
      itemId.startsWith('v-i5-') ||
      itemId.startsWith('v-a3-') ||
      itemId.startsWith('v-a4-'))
  ) {
    return true;
  }
  if (
    questionId &&
    (questionId.startsWith('q-b6-') ||
      questionId.startsWith('q-i5-') ||
      questionId.startsWith('q-a3-') ||
      questionId.startsWith('q-a4-'))
  ) {
    return true;
  }

  return false;
}

export function shouldDisplayKhmer(params: {
  isNumberItem: boolean;
  isAlwaysKhmer: boolean;
  showNumberKhmer: boolean;
  showGeneralKhmer: boolean;
}): boolean {
  if (params.isNumberItem) {
    return params.showNumberKhmer;
  }
  if (params.isAlwaysKhmer) {
    return true;
  }
  return params.showGeneralKhmer;
}

/**
 * Strips automatic Khmer words from Number quiz options when KH toggle is OFF,
 * preserving numerals/ASCII units cleanly (e.g. "សូន្យ (០)" -> "0",
 * "ប្រាំម៉ឺនរៀល (៥០,០០០ រៀល)" -> "50,000 KHR", "ទីមួយ / លំដាប់ទី ១ (1st)" -> "1st").
 */
export function formatNumberOptionWithoutKhmer(rawText: string): string {
  const text = String(rawText || '').trim();
  if (!/[\u1780-\u17FF]/.test(text)) {
    return text;
  }

  // Extract parenthetical content if it holds a numeral / symbol
  const parenMatch = text.match(/\(([^)]+)\)/);
  if (parenMatch) {
    const innerAscii = khmerDigitsToAscii(parenMatch[1])
      .replace(/រៀល/g, 'KHR')
      .replace(/ដុល្លារ/g, 'USD')
      .replace(/[\u1780-\u17FF]+/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (/[0-9$]/.test(innerAscii)) {
      return innerAscii;
    }
  }

  // Otherwise remove Khmer characters and tidy punctuation
  const stripped = khmerDigitsToAscii(text)
    .replace(/រៀល/g, 'KHR')
    .replace(/[\u1780-\u17FF]+/g, '')
    .replace(/\(\s*\)/g, '')
    .replace(/[/•|]+\s*$/g, '')
    .replace(/^\s*[/•|]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  return stripped || text;
}

/**
 * Removes embedded Khmer words from Number quiz prompts when KH toggle is OFF
 * so learners are not shown automatic Khmer number words unless they toggle KH on.
 */
export function formatNumberPromptWithoutKhmer(rawPromptEn: string): string {
  let prompt = String(rawPromptEn || '').trim();
  if (!prompt) return prompt;

  // Convert quoted Khmer+numeral expressions like "ដប់ប្រាំបី (១៨)" -> "18"
  prompt = prompt.replace(/"([^"]*[\u1780-\u17FF][^"]*)"/g, (_match, inner: string) => {
    const paren = inner.match(/\(([^)]+)\)/);
    if (paren) {
      const num = khmerDigitsToAscii(paren[1]).replace(/[\u1780-\u17FF]+/g, '').trim();
      if (num) return `"${num}"`;
    }
    const ascii = khmerDigitsToAscii(inner).replace(/[\u1780-\u17FF]+/g, '').trim();
    return ascii ? `"${ascii}"` : 'this number';
  });

  // Remove trailing Khmer parenthetical like (ទីប្រាំ) or (២៨)
  prompt = prompt.replace(/\(([^)]*[\u1780-\u17FF][^)]*)\)/g, (_m, inner: string) => {
    const ascii = khmerDigitsToAscii(inner).replace(/[\u1780-\u17FF]+/g, '').trim();
    return ascii ? `(${ascii})` : '';
  });

  // Normalize "mean in Khmer?" phrasing when Khmer translation mode is hidden
  prompt = prompt
    .replace(/mean in Khmer\?/i, 'equal as a numeral?')
    .replace(/What does "([^"]+)" mean,\s*as opposed to "([^"]+)"\?/i, 'What number is "$1" (as opposed to "$2")?')
    .replace(/What does "([^"]+)" mean\?/i, 'What value is "$1"?')
    .replace(/What does "([^"]+)" represent on Cambodian banknotes\?/i, 'Which banknote value is "$1"?')
    .replace(/[\u1780-\u17FF]+/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  return prompt;
}
