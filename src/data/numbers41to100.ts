import { VocabItem } from '../types';
import { toKhmerNumeral } from './numbers0to40';

export const NUMBERS_41_TO_100 = Array.from({ length: 60 }, (_, idx) => 41 + idx);

interface Number41To100Entry {
  word: string;
  ipa: string;
  khPhonetic: string;
  khWord: string;
  exampleEn: string;
  exampleKh: string;
  note?: string;
}

const ONES_EN = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'] as const;
const ONES_IPA = ['', 'wʌn', 'tuː', 'θriː', 'fɔːr', 'faɪv', 'sɪks', 'ˈsevən', 'eɪt', 'naɪn'] as const;
const ONES_KH_PH = ['', 'វ័ន', 'ធូ', 'ហ្វ្រី', 'ហ្វរ', 'ហ្វាយ', 'ស៊ិក', 'សេ-វិន', 'អេត', 'ណាញ'] as const;
const ONES_KH = ['', 'មួយ', 'ពីរ', 'បី', 'បួន', 'ប្រាំ', 'ប្រាំមួយ', 'ប្រាំពីរ', 'ប្រាំបី', 'ប្រាំបួន'] as const;

const TENS_META: Record<
  number,
  {
    word: string;
    ipaBase: string;
    ipaSolo: string;
    khPhonetic: string;
    khWord: string;
    note?: string;
  }
> = {
  40: {
    word: 'Forty',
    ipaBase: 'fɔːrti',
    ipaSolo: '/ˈfɔːrti/',
    khPhonetic: 'ហ្វរ-ធី',
    khWord: 'សែសិប',
    note: 'ប្រយ័ត្នការប្រកប៖ forty គ្មានអក្សរ "u" ទេ ហើយប្រើសញ្ញាត្រេ (-) ពី 41 ដល់ 49។',
  },
  50: {
    word: 'Fifty',
    ipaBase: 'fɪfti',
    ipaSolo: '/ˈfɪfti/',
    khPhonetic: 'ហ្វីហ្វ-ធី',
    khWord: 'ហាសិប',
    note: 'ប្រើ "fif-" មិនមែន "fiv-" ទេ ហើយសង្កត់សំឡេងព្យាង្គទី១ (FIF-ty) ខុសពី fifteen (15)។',
  },
  60: {
    word: 'Sixty',
    ipaBase: 'sɪksti',
    ipaSolo: '/ˈsɪksti/',
    khPhonetic: 'ស៊ិក-ស្ទី',
    khWord: 'ហុកសិប',
    note: 'sixty (60) សង្កត់សំឡេងដើម ចំណែក sixteen (16) សង្កត់សំឡេងចុង។',
  },
  70: {
    word: 'Seventy',
    ipaBase: 'sevənti',
    ipaSolo: '/ˈsevənti/',
    khPhonetic: 'សេ-វិន-ធី',
    khWord: 'ចិតសិប',
    note: 'seventy (70) សង្កត់សំឡេងព្យាង្គទី១ (SEV-en-ty)។',
  },
  80: {
    word: 'Eighty',
    ipaBase: 'eɪti',
    ipaSolo: '/ˈeɪti/',
    khPhonetic: 'អេ-ធី',
    khWord: 'ប៉ែតសិប',
    note: 'ប្រយ័ត្នការប្រកប៖ eighty មានអក្សរ "t" តែមួយ (មិនមែន eightty ទេ)។',
  },
  90: {
    word: 'Ninety',
    ipaBase: 'naɪnti',
    ipaSolo: '/ˈnaɪnti/',
    khPhonetic: 'ណាញ-ធី',
    khWord: 'កៅសិប',
    note: 'ប្រយ័ត្នការប្រកប៖ ninety រក្សាអក្សរ "e" (កុំលុប e ចោលដូច ninty)។',
  },
};

export function getNumber41To100Lexicon(n: number): Number41To100Entry {
  const khNum = toKhmerNumeral(n);

  if (n === 100) {
    return {
      word: 'One hundred',
      ipa: '/wʌn ˈhʌndrəd/',
      khPhonetic: 'វ័ន ហាន់-ដ្រឹត',
      khWord: 'មួយរយ',
      exampleEn: 'One hundred percent marks a perfect score on our final quiz.',
      exampleKh: 'មួយរយភាគរយ (១០០%) គឺជាពិន្ទុល្អឥតខ្ចោះសម្រាប់តេស្តបញ្ចប់។',
      note: 'អាចនិយាយបានទាំង "one hundred" ឬ "a hundred"។',
    };
  }

  const tens = Math.floor(n / 10) * 10;
  const unit = n % 10;
  const tensMeta = TENS_META[tens];

  if (unit === 0) {
    const soloExamples: Record<number, { en: string; kh: string }> = {
      50: {
        en: 'This quality shirt costs fifty dollars before discount.',
        kh: 'អាវគុណភាពល្អនេះមានតម្លៃហាសិប (៥០) ដុល្លារមុនពេលបញ្ចុះតម្លៃ។',
      },
      60: {
        en: 'There are sixty seconds in one minute and sixty minutes in one hour.',
        kh: 'មានហុកសិប (៦០) វិនាទីក្នុង ១ នាទី និង ៦០ នាទីក្នុង ១ ម៉ោង។',
      },
      70: {
        en: 'The speed limit on this highway is seventy kilometers per hour.',
        kh: 'ល្បឿនកំណត់នៅលើផ្លូវហាយវេនេះគឺចិតសិប (៧០) គីឡូម៉ែត្រក្នុងមួយម៉ោង។',
      },
      80: {
        en: 'Our team scored eighty points on the practice test.',
        kh: 'ក្រុមយើងទទួលបានប៉ែតសិប (៨០) ពិន្ទុលើតេស្តសាកល្បង។',
      },
      90: {
        en: 'The conference lasts ninety minutes from start to finish.',
        kh: 'សន្និសីទមានរយៈពេលកៅសិប (៩០) នាទីពីដើមដល់ចប់។',
      },
    };
    const ex = soloExamples[n] || {
      en: `We reviewed the number ${tensMeta.word.toLowerCase()} (${n}) in class today.`,
      kh: `យើងបានរំលឹកលេខ${tensMeta.khWord} (${khNum}) នៅក្នុងថ្នាក់ថ្ងៃនេះ។`,
    };
    return {
      word: tensMeta.word,
      ipa: tensMeta.ipaSolo,
      khPhonetic: tensMeta.khPhonetic,
      khWord: tensMeta.khWord,
      exampleEn: ex.en,
      exampleKh: ex.kh,
      note: tensMeta.note,
    };
  }

  const unitWord = ONES_EN[unit].toLowerCase();
  const fullWord = `${tensMeta.word}-${unitWord}`;
  const fullKh = `${tensMeta.khWord}${ONES_KH[unit]}`;

  const exampleTemplates = [
    {
      en: `Please turn to page ${fullWord.toLowerCase()} (${n}) in your textbook.`,
      kh: `សូមបើកសៀវភៅពុម្ពទៅទំព័រទី${fullKh} (${khNum})។`,
    },
    {
      en: `This item costs ${fullWord.toLowerCase()} (${n}) dollars at the market.`,
      kh: `ទំនិញនេះមានតម្លៃ${fullKh} (${khNum}) ដុល្លារនៅឯផ្សារ។`,
    },
    {
      en: `There are ${fullWord.toLowerCase()} (${n}) participants in the workshop.`,
      kh: `មានអ្នកចូលរួមចំនួន${fullKh} (${khNum}) នាក់នៅក្នុងសិក្ខាសាលា។`,
    },
  ];
  const ex = exampleTemplates[n % exampleTemplates.length];

  return {
    word: fullWord,
    ipa: `/ˌ${tensMeta.ipaBase} ˈ${ONES_IPA[unit]}/`,
    khPhonetic: `${tensMeta.khPhonetic}-${ONES_KH_PH[unit]}`,
    khWord: fullKh,
    exampleEn: ex.en,
    exampleKh: ex.kh,
    note: tensMeta.note,
  };
}

export const INTERMEDIATE_NUMBERS_41_TO_100_VOCAB: VocabItem[] = NUMBERS_41_TO_100.map((n) => {
  const entry = getNumber41To100Lexicon(n);
  const khNum = toKhmerNumeral(n);
  return {
    id: `v-i5-${n}`,
    english: `${entry.word} (${n})`,
    phonetic: entry.ipa,
    khmerPhonetic: entry.khPhonetic,
    khmerMeaning: `${entry.khWord} (${khNum})`,
    partOfSpeech: 'noun',
    partOfSpeechKhmer: 'ចំនួន',
    exampleEn: entry.exampleEn,
    exampleKh: entry.exampleKh,
    level: 'intermediate',
    topicId: 'numbers-41-100',
    notes: entry.note,
  };
});
