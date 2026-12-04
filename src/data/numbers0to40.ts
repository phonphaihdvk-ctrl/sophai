import { QuizOption, QuizQuestion, VocabItem } from '../types';

export const NUMBERS_0_TO_40 = Array.from({ length: 41 }, (_, n) => n); // 0, 1, 2, ..., 40

interface NumberLexiconEntry {
  word: string;
  ipa: string;
  khPhonetic: string;
  khWord: string;
  exampleEn: string;
  exampleKh: string;
  note?: string;
}

const ONES_EN = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'] as const;
const ONES_IPA = ['/ˈzɪəroʊ/', '/wʌn/', '/tuː/', '/θriː/', '/fɔːr/', '/faɪv/', '/sɪks/', '/ˈsevən/', '/eɪt/', '/naɪn/'] as const;
const ONES_KH_PH = ['ហ្ស៊ី-រ៉ូ', 'វ័ន', 'ធូ', 'ហ្វ្រី', 'ហ្វរ', 'ហ្វាយ', 'ស៊ិក', 'សេ-វិន', 'អេត', 'ណាញ'] as const;
const ONES_KH = ['សូន្យ', 'មួយ', 'ពីរ', 'បី', 'បួន', 'ប្រាំ', 'ប្រាំមួយ', 'ប្រាំពីរ', 'ប្រាំបី', 'ប្រាំបួន'] as const;

const TEENS_META: Record<number, { word: string; ipa: string; khPhonetic: string; khWord: string; note?: string }> = {
  10: { word: 'Ten', ipa: '/ten/', khPhonetic: 'ថែន', khWord: 'ដប់' },
  11: { word: 'Eleven', ipa: '/ɪˈlevən/', khPhonetic: 'អ៊ី-ឡេ-វិន', khWord: 'ដប់មួយ', note: '១១ ជាពាក្យពិសេស "eleven" មិនប្រើ -teen ទេ។' },
  12: { word: 'Twelve', ipa: '/twelv/', khPhonetic: 'ធ្វែលហ្វ', khWord: 'ដប់ពីរ', note: '១២ ជាពាក្យពិសេស "twelve" មិនប្រើ -teen ទេ។' },
  13: { word: 'Thirteen', ipa: '/ˌθɜːrˈtiːn/', khPhonetic: 'សឺ-ធីន', khWord: 'ដប់បី', note: 'សង្កត់សំឡេងលើព្យាង្គទី២ (-TEEN) ខុសពី thirty (30)។' },
  14: { word: 'Fourteen', ipa: '/ˌfɔːrˈtiːn/', khPhonetic: 'ហ្វរ-ធីន', khWord: 'ដប់បួន', note: 'fourteen (14) មានអក្សរ u ប៉ុន្តែ forty (40) គ្មាន u ទេ។' },
  15: { word: 'Fifteen', ipa: '/ˌfɪfˈtiːn/', khPhonetic: 'ហ្វីហ្វ-ធីន', khWord: 'ដប់ប្រាំ', note: 'ប្រើ "fif-" មិនមែន "five-" ទេ៖ fifteen។' },
  16: { word: 'Sixteen', ipa: '/ˌsɪkˈstiːn/', khPhonetic: 'ស៊ិក-ស្ទីន', khWord: 'ដប់ប្រាំមួយ' },
  17: { word: 'Seventeen', ipa: '/ˌsevənˈtiːn/', khPhonetic: 'សេ-វិន-ធីន', khWord: 'ដប់ប្រាំពីរ' },
  18: { word: 'Eighteen', ipa: '/ˌeɪˈtiːn/', khPhonetic: 'អេ-ធីន', khWord: 'ដប់ប្រាំបី', note: 'eighteen មានអក្សរ t តែមួយ (eight + een)។' },
  19: { word: 'Nineteen', ipa: '/ˌnaɪnˈtiːn/', khPhonetic: 'ណាញ-ធីន', khWord: 'ដប់ប្រាំបួន' },
};

const KH_DIGITS = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩'];

export function toKhmerNumeral(n: number): string {
  return String(n)
    .split('')
    .map((ch) => KH_DIGITS[Number(ch)] ?? ch)
    .join('');
}

export function getNumberLexicon(n: number): NumberLexiconEntry {
  const khNum = toKhmerNumeral(n);

  if (n >= 0 && n <= 9) {
    const word = ONES_EN[n];
    const khWord = ONES_KH[n];
    const examples: Record<number, { en: string; kh: string; note?: string }> = {
      0: { en: 'There are zero mistakes in her notebook.', kh: 'មិនមានកំហុស (សូន្យ) នៅក្នុងសៀវភៅកត់ត្រារបស់នាងទេ។' },
      1: { en: 'I have one English dictionary on my desk.', kh: 'ខ្ញុំមានវចនានុក្រមអង់គ្លេសមួយក្បាលនៅលើតុ។' },
      2: { en: 'She brings two blue pens to class.', kh: 'នាងយកប៊ិកពណ៌ខៀវពីរដើមមកថ្នាក់រៀន។' },
      3: { en: 'Three students read the dialogue together.', kh: 'សិស្សបីនាក់អានការសន្ទនាជាមួយគ្នា។', note: 'បញ្ចេញសំឡេង "th" (/θriː/) ឱ្យច្បាស់។' },
      4: { en: 'There are four chairs around the table.', kh: 'មានកៅអីបួននៅជុំវិញតុ។' },
      5: { en: 'Our class takes a five-minute break.', kh: 'ថ្នាក់យើងសម្រាករយៈពេលប្រាំនាទី។' },
      6: { en: 'Six green apples are in the basket.', kh: 'មានផ្លែប៉ោមពណ៌បៃតងប្រាំមួយផ្លែនៅក្នុងកន្ត្រក។', note: 'បញ្ចេញសំឡេង -x (/ks/) នៅចុងពាក្យ six។' },
      7: { en: 'There are seven days in one week.', kh: 'មានប្រាំពីរថ្ងៃនៅក្នុងមួយសប្តាហ៍។' },
      8: { en: 'School starts at eight o’clock every morning.', kh: 'សាលាចាប់ផ្តើមនៅម៉ោងប្រាំបីព្រឹករៀងរាល់ថ្ងៃ។', note: 'អក្សរ gh មិនបញ្ចេញសំឡេងទេ (អានថា /eɪt/)។' },
      9: { en: 'Nine notebooks sit neatly on the shelf.', kh: 'សៀវភៅកត់ត្រាប្រាំបួនក្បាលតម្រៀបយ៉ាងស្អាតលើធ្នើរ។' },
    };
    const ex = examples[n];
    return {
      word,
      ipa: ONES_IPA[n],
      khPhonetic: ONES_KH_PH[n],
      khWord,
      exampleEn: ex.en,
      exampleKh: ex.kh,
      note: ex.note,
    };
  }

  if (n >= 10 && n <= 19) {
    const meta = TEENS_META[n];
    return {
      word: meta.word,
      ipa: meta.ipa,
      khPhonetic: meta.khPhonetic,
      khWord: meta.khWord,
      exampleEn: `We counted ${meta.word.toLowerCase()} (${n}) books in the classroom.`,
      exampleKh: `យើងបានរាប់សៀវភៅចំនួន ${meta.khWord} (${khNum}) ក្បាលនៅក្នុងថ្នាក់រៀន។`,
      note: meta.note,
    };
  }

  if (n === 20) {
    return {
      word: 'Twenty',
      ipa: '/ˈtwenti/',
      khPhonetic: 'ធ្វិន-ធី',
      khWord: 'ម្ភៃ',
      exampleEn: 'There are twenty desks inside our English classroom.',
      exampleKh: 'មានតុចំនួនម្ភៃ (២០) នៅក្នុងបន្ទប់រៀនភាសាអង់គ្លេសរបស់យើង។',
      note: 'ចាប់ពី ២០ ឡើងទៅ ខ្ទង់ដប់បញ្ចប់ដោយ "-ty" (សង្កត់សំឡេងព្យាង្គទី១)។',
    };
  }

  if (n >= 21 && n <= 29) {
    const unit = n % 10;
    const unitWord = ONES_EN[unit].toLowerCase();
    return {
      word: `Twenty-${unitWord}`,
      ipa: `/ˌtwenti ${ONES_IPA[unit].replace(/\//g, '')}/`,
      khPhonetic: `ធ្វិន-ធី-${ONES_KH_PH[unit]}`,
      khWord: `ម្ភៃ${ONES_KH[unit]}`,
      exampleEn: `Please open your workbook to page twenty-${unitWord} (${n}).`,
      exampleKh: `សូមបើកសៀវភៅលំហាត់ទៅទំព័រទីម្ភៃ${ONES_KH[unit]} (${khNum})។`,
      note: 'លេខផ្សំ ២១–២៩ ត្រូវប្រើសញ្ញាត្រេ (-) ជានិច្ច៖ twenty-one, twenty-two...',
    };
  }

  if (n === 30) {
    return {
      word: 'Thirty',
      ipa: '/ˈθɜːrti/',
      khPhonetic: 'សឺ-ធី',
      khWord: 'សាមសិប',
      exampleEn: 'We practice speaking English for thirty minutes every evening.',
      exampleKh: 'យើងហាត់និយាយភាសាអង់គ្លេសរយៈពេលសាមសិប (៣០) នាទីរៀងរាល់ល្ងាច។',
      note: 'កុំច្រឡំ thirteen (13) ជាមួយ thirty (30)។',
    };
  }

  if (n >= 31 && n <= 39) {
    const unit = n % 10;
    const unitWord = ONES_EN[unit].toLowerCase();
    return {
      word: `Thirty-${unitWord}`,
      ipa: `/ˌθɜːrti ${ONES_IPA[unit].replace(/\//g, '')}/`,
      khPhonetic: `សឺ-ធី-${ONES_KH_PH[unit]}`,
      khWord: `សាមសិប${ONES_KH[unit]}`,
      exampleEn: `Room thirty-${unitWord} (${n}) is on the first floor.`,
      exampleKh: `បន្ទប់លេខសាមសិប${ONES_KH[unit]} (${khNum}) ស្ថិតនៅជាន់ទីមួយ។`,
      note: 'លេខផ្សំ ៣១–៣៩ ត្រូវប្រើសញ្ញាត្រេ (-) ជានិច្ច៖ thirty-one, thirty-two...',
    };
  }

  // n === 40
  return {
    word: 'Forty',
    ipa: '/ˈfɔːrti/',
    khPhonetic: 'ហ្វរ-ធី',
    khWord: 'សែសិប',
    exampleEn: 'Forty students completed the numbers lesson today!',
    exampleKh: 'សិស្សសែសិប (៤០) នាក់បានបញ្ចប់មេរៀនលេខថ្ងៃនេះ!',
    note: 'ប្រយ័ត្នការប្រកប៖ four (មាន u) ប៉ុន្តែ forty (គ្មានអក្សរ u ទេ!)។',
  };
}

export const BEGINNER_NUMBERS_0_TO_40_VOCAB: VocabItem[] = NUMBERS_0_TO_40.map((n) => {
  const entry = getNumberLexicon(n);
  const khNum = toKhmerNumeral(n);
  return {
    id: `v-b6-${n}`,
    english: `${entry.word} (${n})`,
    phonetic: entry.ipa,
    khmerPhonetic: entry.khPhonetic,
    khmerMeaning: `${entry.khWord} (${khNum})`,
    partOfSpeech: 'noun',
    partOfSpeechKhmer: 'ចំនួន',
    exampleEn: entry.exampleEn,
    exampleKh: entry.exampleKh,
    level: 'beginner',
    topicId: 'numbers-0-40',
    notes: entry.note,
  };
});

function pickDistractorNumbers(target: number): [number, number, number] {
  const candidates: number[] = [];
  if (target >= 13 && target <= 19) {
    candidates.push(target + 10, target === 13 ? 30 : target === 14 ? 40 : target - 10);
  } else if (target === 30) {
    candidates.push(13, 20, 40);
  } else if (target === 40) {
    candidates.push(14, 30, 24);
  } else if (target >= 21 && target <= 29) {
    candidates.push(target + 10, target - 10, target === 29 ? 28 : target + 1);
  } else if (target >= 31 && target <= 39) {
    candidates.push(target - 10, target - 20, target === 39 ? 40 : target + 1);
  } else {
    candidates.push((target + 2) % 41, (target + 10) % 41, (target + 15) % 41);
  }

  const unique: number[] = [];
  for (const c of candidates) {
    if (c >= 0 && c <= 40 && c !== target && !unique.includes(c)) {
      unique.push(c);
    }
  }
  let offset = 1;
  while (unique.length < 3) {
    const candidate = (target + offset * 3) % 41;
    if (candidate !== target && !unique.includes(candidate)) {
      unique.push(candidate);
    }
    offset++;
  }
  return [unique[0], unique[1], unique[2]];
}

export const BEGINNER_NUMBERS_0_TO_40_QUESTIONS: QuizQuestion[] = NUMBERS_0_TO_40.map((n) => {
  const entry = getNumberLexicon(n);
  const khNum = toKhmerNumeral(n);
  const [d1, d2, d3] = pickDistractorNumbers(n);
  const m1 = getNumberLexicon(d1);
  const m2 = getNumberLexicon(d2);
  const m3 = getNumberLexicon(d3);

  const mode = n % 3;

  if (mode === 0) {
    // en-to-kh (auto-formats to clean numerals when KH toggle is OFF, Khmer words when KH toggle is ON)
    const options: QuizOption[] = [
      { id: `opt-b6-n-${n}-a`, text: `${entry.khWord} (${khNum})`, subtext: entry.ipa },
      { id: `opt-b6-n-${n}-b`, text: `${m1.khWord} (${toKhmerNumeral(d1)})`, subtext: m1.word },
      { id: `opt-b6-n-${n}-c`, text: `${m2.khWord} (${toKhmerNumeral(d2)})`, subtext: m2.word },
      { id: `opt-b6-n-${n}-d`, text: `${m3.khWord} (${toKhmerNumeral(d3)})`, subtext: m3.word },
    ];
    return {
      id: `q-b6-n-${n}`,
      level: 'beginner',
      lessonId: 'beg-6',
      type: 'en-to-kh',
      promptEn: `What does "${entry.word}" mean?`,
      promptKh: `តើពាក្យ "${entry.word}" មានន័យដូចម្តេចជាភាសាខ្មែរ?`,
      audioText: entry.word,
      options,
      correctOptionId: `opt-b6-n-${n}-a`,
      explanationEn: `"${entry.word}" represents the number ${n}.`,
      explanationKh: `"${entry.word}" មានន័យថា ${entry.khWord} (${khNum})។`,
    };
  }

  if (mode === 1) {
    // kh-to-en
    const options: QuizOption[] = [
      { id: `opt-b6-n-${n}-a`, text: entry.word, subtext: `${entry.ipa} — ${khNum}` },
      { id: `opt-b6-n-${n}-b`, text: m1.word, subtext: toKhmerNumeral(d1) },
      { id: `opt-b6-n-${n}-c`, text: m2.word, subtext: toKhmerNumeral(d2) },
      { id: `opt-b6-n-${n}-d`, text: m3.word, subtext: toKhmerNumeral(d3) },
    ];
    return {
      id: `q-b6-n-${n}`,
      level: 'beginner',
      lessonId: 'beg-6',
      type: 'kh-to-en',
      promptEn: `How do you write ${n} in English words?`,
      promptKh: `តើលេខ ${khNum} (${n}) សរសេរជាអក្សរអង់គ្លេសដូចម្តេច?`,
      audioText: entry.word,
      options,
      correctOptionId: `opt-b6-n-${n}-a`,
      explanationEn: `${n} is written "${entry.word}" in English.`,
      explanationKh: `លេខ ${khNum} (${n}) សរសេរជាភាសាអង់គ្លេសថា "${entry.word}"។`,
    };
  }

  // fill-blank
  const options: QuizOption[] = [
    { id: `opt-b6-n-${n}-a`, text: entry.word.toLowerCase(), subtext: khNum },
    { id: `opt-b6-n-${n}-b`, text: m1.word.toLowerCase(), subtext: toKhmerNumeral(d1) },
    { id: `opt-b6-n-${n}-c`, text: m2.word.toLowerCase(), subtext: toKhmerNumeral(d2) },
    { id: `opt-b6-n-${n}-d`, text: m3.word.toLowerCase(), subtext: toKhmerNumeral(d3) },
  ];
  return {
    id: `q-b6-n-${n}`,
    level: 'beginner',
    lessonId: 'beg-6',
    type: 'fill-blank',
    promptEn: `Complete the sentence with the word for ${n}: "I counted ___ items." (${n})`,
    promptKh: `បំពេញល្បះសម្រាប់លេខ ${khNum} (${n})៖ "I counted ___ items."`,
    audioText: `I counted ${entry.word.toLowerCase()} items.`,
    options,
    correctOptionId: `opt-b6-n-${n}-a`,
    explanationEn: `${n} is spelled "${entry.word.toLowerCase()}".`,
    explanationKh: `លេខ ${khNum} សរសេរថា "${entry.word.toLowerCase()}"។`,
  };
});
