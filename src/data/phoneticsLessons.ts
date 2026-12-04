import { Lesson } from '../types';

export type PhoneticSection = 'Vowels' | 'Diphthongs' | 'Consonants' | 'Notes';

export interface StandardPhoneticItem {
  id: string;
  section: PhoneticSection;
  khSection: string;
  symbol: string;
  ipa: string;
  englishNote: string;
  word: string;
  icon: string;
  khMeaning: string;
  khSoundCue: string;
  lengthType: 'short' | 'long';
  khSoundGuide: string;
  sampleSentenceEn: string;
  sampleSentenceKh: string;
}

export const STANDARD_PHONETICS_ITEMS: StandardPhoneticItem[] = [
  // ================= BEGINNER: VOWELS & DIPHTHONGS (Lesson 01) =================
  {
    id: 'v-01',
    section: 'Vowels',
    khSection: 'ស្រៈ',
    symbol: 'ɪ',
    ipa: '/sɪt/',
    englishNote: 'Short vowel',
    word: 'Sit',
    icon: '🪑',
    khMeaning: 'អង្គុយ',
    khSoundCue: 'អុិ',
    lengthType: 'short',
    khSoundGuide: 'ɪ (អុិ)',
    sampleSentenceEn: 'Sit down, please.',
    sampleSentenceKh: 'សូមអង្គុយចុះ។',
  },
  {
    id: 'v-02',
    section: 'Vowels',
    khSection: 'ស្រៈ',
    symbol: 'iː',
    ipa: '/siː/',
    englishNote: 'Long vowel',
    word: 'See',
    icon: '👀',
    khMeaning: 'ឃើញ',
    khSoundCue: 'អ៊ី',
    lengthType: 'long',
    khSoundGuide: 'iː (អ៊ី)',
    sampleSentenceEn: 'I can see you.',
    sampleSentenceKh: 'ខ្ញុំអាចឃើញអ្នក។',
  },
  {
    id: 'v-04',
    section: 'Vowels',
    khSection: 'ស្រៈ',
    symbol: 'ʌ',
    ipa: '/sʌn/',
    englishNote: 'Short vowel',
    word: 'Sun',
    icon: '☀️',
    khMeaning: 'ព្រះអាទិត្យ',
    khSoundCue: 'អាក់',
    lengthType: 'short',
    khSoundGuide: 'ʌ (អាក់)',
    sampleSentenceEn: 'The sun is bright.',
    sampleSentenceKh: 'ព្រះអាទិត្យភ្លឺច្បាស់។',
  },
  {
    id: 'v-05',
    section: 'Vowels',
    khSection: 'ស្រៈ',
    symbol: 'ɑː',
    ipa: '/kɑː/',
    englishNote: 'Long vowel',
    word: 'Car',
    icon: '🚗',
    khMeaning: 'ឡាន',
    khSoundCue: 'អា',
    lengthType: 'long',
    khSoundGuide: 'ɑː (អា)',
    sampleSentenceEn: 'This is my car.',
    sampleSentenceKh: 'នេះជាឡានរបស់ខ្ញុំ។',
  },
  {
    id: 'v-07',
    section: 'Vowels',
    khSection: 'ស្រៈ',
    symbol: 'ɔː',
    ipa: '/sɔː/',
    englishNote: 'Long vowel',
    word: 'Saw',
    icon: '🪚',
    khMeaning: 'បានឃើញ',
    khSoundCue: 'អ',
    lengthType: 'long',
    khSoundGuide: 'ɔː (អ)',
    sampleSentenceEn: 'I saw a bird.',
    sampleSentenceKh: 'ខ្ញុំបានឃើញសត្វស្លាបមួយ។',
  },
  {
    id: 'd-01',
    section: 'Diphthongs',
    khSection: 'ស្រៈផ្សំ',
    symbol: 'eɪ',
    ipa: '/seɪ/',
    englishNote: 'Diphthong',
    word: 'Say',
    icon: '🗣️',
    khMeaning: 'និយាយ',
    khSoundCue: 'អេ',
    lengthType: 'long',
    khSoundGuide: 'eɪ (អេ)',
    sampleSentenceEn: 'Say your name.',
    sampleSentenceKh: 'និយាយឈ្មោះរបស់អ្នក។',
  },
  {
    id: 'd-02',
    section: 'Diphthongs',
    khSection: 'ស្រៈផ្សំ',
    symbol: 'aɪ',
    ipa: '/maɪ/',
    englishNote: 'Diphthong',
    word: 'My',
    icon: '🙋',
    khMeaning: 'របស់ខ្ញុំ',
    khSoundCue: 'អាយ',
    lengthType: 'long',
    khSoundGuide: 'aɪ (អាយ)',
    sampleSentenceEn: 'This is my book.',
    sampleSentenceKh: 'នេះជាសៀវភៅរបស់ខ្ញុំ។',
  },
  {
    id: 'd-03',
    section: 'Diphthongs',
    khSection: 'ស្រៈផ្សំ',
    symbol: 'ɔɪ',
    ipa: '/bɔɪ/',
    englishNote: 'Diphthong',
    word: 'Boy',
    icon: '👦',
    khMeaning: 'ក្មេងប្រុស',
    khSoundCue: 'អយ',
    lengthType: 'long',
    khSoundGuide: 'ɔɪ (អយ)',
    sampleSentenceEn: 'The boy is kind.',
    sampleSentenceKh: 'ក្មេងប្រុសនោះចិត្តល្អ។',
  },
  {
    id: 'd-04',
    section: 'Diphthongs',
    khSection: 'ស្រៈផ្សំ',
    symbol: 'əʊ',
    ipa: '/ɡəʊ/',
    englishNote: 'Diphthong',
    word: 'Go',
    icon: '🚶',
    khMeaning: 'ទៅ',
    khSoundCue: 'អូ',
    lengthType: 'long',
    khSoundGuide: 'əʊ (អូ)',
    sampleSentenceEn: 'Let us go home.',
    sampleSentenceKh: 'តោះទៅផ្ទះ។',
  },

  // ================= INTERMEDIATE: CONSONANTS (Lesson 01) =================
  {
    id: 'c-01',
    section: 'Consonants',
    khSection: 'ព្យញ្ជនៈ',
    symbol: 'p',
    ipa: '/pen/',
    englishNote: 'Consonant',
    word: 'Pen',
    icon: '🖊️',
    khMeaning: 'ប៊ិច',
    khSoundCue: 'ផ',
    lengthType: 'short',
    khSoundGuide: 'p (ផ)',
    sampleSentenceEn: 'I have a pen.',
    sampleSentenceKh: 'ខ្ញុំមានប៊ិចមួយ។',
  },
  {
    id: 'c-07',
    section: 'Consonants',
    khSection: 'ព្យញ្ជនៈ',
    symbol: 'tʃ',
    ipa: '/tʃeə/',
    englishNote: 'Consonant',
    word: 'Chair',
    icon: '🪑',
    khMeaning: 'កៅអី',
    khSoundCue: 'ឆ',
    lengthType: 'short',
    khSoundGuide: 'tʃ (ឆ)',
    sampleSentenceEn: 'Take a chair.',
    sampleSentenceKh: 'អង្គុយកៅអីនេះ។',
  },
  {
    id: 'c-09',
    section: 'Consonants',
    khSection: 'ព្យញ្ជនៈ',
    symbol: 'dʒ',
    ipa: '/dʒæm/',
    englishNote: 'Consonant',
    word: 'Jam',
    icon: '🍓',
    khMeaning: 'ដំណាប់',
    khSoundCue: 'ជ',
    lengthType: 'short',
    khSoundGuide: 'dʒ (ជ)',
    sampleSentenceEn: 'Sweet mango jam.',
    sampleSentenceKh: 'ដំណាប់ស្វាយផ្អែម។',
  },
  {
    id: 'c-11',
    section: 'Consonants',
    khSection: 'ព្យញ្ជនៈ',
    symbol: 'θ',
    ipa: '/θɪŋk/',
    englishNote: 'Consonant',
    word: 'Think',
    icon: '💭',
    khMeaning: 'គិត',
    khSoundCue: 'ស',
    lengthType: 'short',
    khSoundGuide: 'θ (ស)',
    sampleSentenceEn: 'Think clearly.',
    sampleSentenceKh: 'គិតឱ្យច្បាស់។',
  },
  {
    id: 'c-12',
    section: 'Consonants',
    khSection: 'ព្យញ្ជនៈ',
    symbol: 'ð',
    ipa: '/ðɪs/',
    englishNote: 'Consonant',
    word: 'This',
    icon: '👉',
    khMeaning: 'នេះ',
    khSoundCue: 'ដ',
    lengthType: 'short',
    khSoundGuide: 'ð (ដ)',
    sampleSentenceEn: 'This is clear.',
    sampleSentenceKh: 'នេះច្បាស់ណាស់។',
  },

  // ================= ADVANCED: SILENT LETTERS, SYLLABIC ENDINGS & WORD STRESS (Lesson 01) =================
  {
    id: 'n-01',
    section: 'Notes',
    khSection: 'កំណត់សម្គាល់ការអាន',
    symbol: 'Silent t',
    ipa: '/ˈkɑːsəl/',
    englishNote: 'Silent t',
    word: 'Castle',
    icon: '🏰',
    khMeaning: 'ប្រាសាទ',
    khSoundCue: 'ខាសឹល',
    lengthType: 'long',
    khSoundGuide: 'Silent t (ខាសឹល)',
    sampleSentenceEn: 'An old castle.',
    sampleSentenceKh: 'ប្រាសាទចាស់មួយ។',
  },
  {
    id: 'n-02',
    section: 'Notes',
    khSection: 'កំណត់សម្គាល់ការអាន',
    symbol: 'n̩ · l̩',
    ipa: '/ˈbʌtn̩/ · /ˈæpl̩/',
    englishNote: 'Syllabic ending',
    word: 'Button · Apple',
    icon: '🍎',
    khMeaning: 'ប៊ូតុង · ផ្លែប៉ោម',
    khSoundCue: 'អឹន · អឹល',
    lengthType: 'short',
    khSoundGuide: 'n̩ · l̩ (អឹន · អឹល)',
    sampleSentenceEn: 'Button and apple.',
    sampleSentenceKh: 'ប៊ូតុង និងផ្លែប៉ោម។',
  },
  {
    id: 'n-03',
    section: 'Notes',
    khSection: 'កំណត់សម្គាល់ការអាន',
    symbol: 'ˈ',
    ipa: '/bəˈnɑːnə/',
    englishNote: 'Primary stress',
    word: 'Banana',
    icon: '🍌',
    khMeaning: 'ផ្លែចេក',
    khSoundCue: 'សង្កត់សំឡេង',
    lengthType: 'long',
    khSoundGuide: 'ˈ (សង្កត់សំឡេង)',
    sampleSentenceEn: 'A ripe banana.',
    sampleSentenceKh: 'ផ្លែចេកទុំមួយ។',
  },
];

export const STANDARD_PHONETIC_BY_ID: Record<string, StandardPhoneticItem> = Object.fromEntries(
  STANDARD_PHONETICS_ITEMS.map((item) => [item.id, item])
);

function mapPhoneticEntryToVocab(entry: StandardPhoneticItem, level: Lesson['level']) {
  const cleanSpeechWord = entry.word.includes('·') ? entry.word.replace('·', ',') : entry.word;
  return {
    id: entry.id,
    english: cleanSpeechWord,
    phonetic: entry.ipa,
    khmerPhonetic: entry.khSoundGuide,
    khmerMeaning: entry.khMeaning,
    partOfSpeech:
      entry.section === 'Vowels' || entry.section === 'Diphthongs'
        ? ('noun' as const)
        : ('phrase' as const),
    partOfSpeechKhmer: entry.khSection,
    exampleEn: entry.sampleSentenceEn,
    exampleKh: entry.sampleSentenceKh,
    level,
    topicId:
      entry.section === 'Vowels'
        ? 'phonetics-vowels'
        : entry.section === 'Diphthongs'
        ? 'phonetics-diphthongs'
        : entry.section === 'Consonants'
        ? 'phonetics-consonants'
        : 'phonetics-notes',
  };
}

export const BEGINNER_PHONETICS_LESSON: Lesson = {
  id: 'beg-phonetics-01',
  level: 'beginner',
  levelNumber: 1,
  order: 1,
  titleEn: 'English Phonetics: Vowels & Diphthongs',
  titleKh: 'សូរសព្ទអង់គ្លេស៖ ស្រៈ និងស្រៈផ្សំ (ការបញ្ចេញសំឡេង)',
  category: 'pronunciation',
  descriptionEn:
    'Start with foundational IPA vowels and diphthongs, clear pronunciation notes, audio practice, and example sentences before further lessons.',
  descriptionKh:
    'ចាប់ផ្តើមរៀនសំឡេងស្រៈ និងស្រៈផ្សំអង់គ្លេស (IPA) ជាមួយការពន្យល់ខ្មែរច្បាស់ៗ និងសំឡេងអាន មុនពេលចូលមេរៀនបន្តបន្ទាប់។',
  iconName: 'Volume2',
  xpReward: 70,
  durationMinutes: 20,
  vocabulary: STANDARD_PHONETICS_ITEMS.filter(
    (e) => e.section === 'Vowels' || e.section === 'Diphthongs'
  ).map((e) => mapPhoneticEntryToVocab(e, 'beginner')),
  dialogue: [
    {
      id: 'd-bp1-1',
      speaker: 'Teacher',
      speakerKh: 'គ្រូបង្រៀន',
      avatarColor: 'bg-sky-600',
      english: 'Repeat carefully: /ɪ/ in "sit" is short and quick, while /iː/ in "see" is long and clear.',
      khmer: 'ថាឱ្យច្បាស់តាមគ្រូ៖ សំឡេង /ɪ/ ក្នុងពាក្យ "sit" គឺខ្លីរហ័ស ចំណែក /iː/ ក្នុងពាក្យ "see" គឺវែងនិងច្បាស់។',
      audioText: 'Repeat carefully: sit is short and quick, while see is long and clear.',
    },
    {
      id: 'd-bp1-2',
      speaker: 'Student',
      speakerKh: 'សិស្ស',
      avatarColor: 'bg-emerald-600',
      english: 'Got it! And /ʌ/ in "sun" is a short natural sound, while /aɪ/ in "my" glides cleanly.',
      khmer: 'យល់ហើយ! ហើយ /ʌ/ ក្នុងពាក្យ "sun" បញ្ចេញខ្លីនិងធម្មជាតិ ចំណែក /aɪ/ ក្នុងពាក្យ "my" រំកិលសំឡេងពី «អា» ទៅ «អ៊ី»។',
      audioText: 'Got it! And sun is a short natural sound, while my glides cleanly.',
    },
  ],
  grammar: {
    titleEn: 'Short Vowels, Long Vowels & Diphthongs in IPA',
    titleKh: 'ស្រៈខ្លី ស្រៈវែង និងស្រៈផ្សំក្នុងនិមិត្តសញ្ញា IPA',
    explanationEn:
      'In IPA, two dots /ː/ indicate a long held vowel sound (/iː/, /ɑː/, /ɔː/). Single symbols like /ɪ/ and /ʌ/ are short, while two-symbol diphthongs like /eɪ/ and /aɪ/ glide smoothly between two vowel positions.',
    explanationKh:
      'ក្នុង IPA សញ្ញាចុចពីរ /ː/ បង្ហាញថាស្រៈនោះត្រូវអានវែង (/iː/, /ɑː/, /ɔː/)។ ស្រៈទោលដូចជា /ɪ/ និង /ʌ/ អានខ្លី ចំណែកស្រៈផ្សំដូចជា /eɪ/ និង /aɪ/ រំកិលសំឡេងរលូនពីសំឡេងមួយទៅសំឡេងមួយទៀត។',
    formula: 'Short Vowel (/ɪ/, /ʌ/)  ·  Long Vowel (/iː/, /ɑː/, /ɔː/)  ·  Diphthong (/eɪ/, /aɪ/, /ɔɪ/, /əʊ/)',
    examples: [
      {
        en: 'sit /sɪt/ vs see /siː/',
        kh: 'sit (អង្គុយ — ស្រៈខ្លី /ɪ/) ទល់នឹង see (ឃើញ — ស្រៈ «អ៊ី» វែង /iː/)',
        tip: 'អូសសំឡេងឱ្យវែងពេលឃើញសញ្ញា /ː/។',
      },
      {
        en: 'sun /sʌn/ vs car /kɑː/',
        kh: 'sun (ព្រះអាទិត្យ — ស្រៈខ្លី /ʌ/) ទល់នឹង car (ឡាន — ស្រៈ «អា» វែង /ɑː/)',
        tip: 'បើកមាត់ធំនិងអូសវែងសម្រាប់ /ɑː/។',
      },
      {
        en: 'say /seɪ/, my /maɪ/, boy /bɔɪ/, go /ɡəʊ/',
        kh: 'ស្រៈផ្សំទាំង ៤ ប្តូរទម្រង់មាត់ថ្នមៗពីដើមព្យាង្គទៅចុងព្យាង្គ។',
        tip: 'ហាត់រំកិលបបូរមាត់ថ្នមៗដោយមិនកាត់ផ្តាច់សំឡេង។',
      },
    ],
  },
  reading: {
    titleEn: 'Reading Clearly Before Every Lesson',
    titleKh: 'ការអានសូរសព្ទឱ្យច្បាស់មុនចូលមេរៀននីមួយៗ',
    textEn:
      'Before learning everyday vocabulary, notice how English vowel length changes word meaning. "Sit" uses a quick /ɪ/, while "see" holds /iː/. "Sun" uses a short relaxed /ʌ/, while "car" opens wide with /ɑː/ and "saw" rounds the lips with /ɔː/. When two vowel symbols appear together, as in "say" /seɪ/, "my" /maɪ/, "boy" /bɔɪ/, and "go" /ɡəʊ/, your voice glides smoothly from the first sound to the second.',
    textKh:
      'មុនពេលរៀនពាក្យប្រចាំថ្ងៃ សូមសង្កេតមើលថារយៈពេលវែងឬខ្លីនៃស្រៈអង់គ្លេសអាចប្តូរអត្ថន័យពាក្យបាន។ ពាក្យ "sit" ប្រើសំឡេងខ្លី /ɪ/ ចំណែក "see" អូសសំឡេងវែង /iː/។ ពាក្យ "sun" ប្រើស្រៈខ្លី /ʌ/ រីឯ "car" បើកមាត់ធំជាមួយ /ɑː/ ហើយ "saw" មូលបបូរមាត់ជាមួយ /ɔː/។ ពេលមានស្រៈពីរជាប់គ្នាដូចក្នុង "say" /seɪ/, "my" /maɪ/, "boy" /bɔɪ/ និង "go" /ɡəʊ/ សំឡេងត្រូវរំកិលរលូនពីសំឡេងទី១ ទៅទី២។',
    comprehensionQuestions: [
      {
        id: 'rq-bp1-1',
        questionEn: 'Which IPA symbol marks a long vowel sound like /iː/ in "see"?',
        questionKh: 'តើនិមិត្តសញ្ញា IPA មួយណាបង្ហាញពីសំឡេងស្រៈវែងដូចជា /iː/ ក្នុងពាក្យ "see"?',
        options: [
          { id: 'a', text: 'Two dots (/ː/)' },
          { id: 'b', text: 'A capital letter' },
          { id: 'c', text: 'A question mark' },
          { id: 'd', text: 'A hyphen (-)' },
        ],
        correctOptionId: 'a',
        explanationEn: 'In IPA, /ː/ indicates that the vowel sound is held longer.',
        explanationKh: 'ក្នុងប្រព័ន្ធ IPA សញ្ញាចុចពីរ /ː/ បញ្ជាក់ថាស្រៈនោះត្រូវបញ្ចេញសំឡេងវែង។',
      },
      {
        id: 'rq-bp1-2',
        questionEn: 'Which word contains the short vowel /ʌ/?',
        questionKh: 'តើពាក្យមួយណាមានស្រៈខ្លី /ʌ/?',
        options: [
          { id: 'a', text: 'sun (/sʌn/)' },
          { id: 'b', text: 'see (/siː/)' },
          { id: 'c', text: 'car (/kɑː/)' },
          { id: 'd', text: 'boy (/bɔɪ/)' },
        ],
        correctOptionId: 'a',
        explanationEn: '"Sun" (/sʌn/) uses the short vowel /ʌ/.',
        explanationKh: 'ពាក្យ "sun" (/sʌn/) ប្រើស្រៈខ្លី /ʌ/ ដែលបញ្ចេញខ្លីនិងធម្មជាតិ។',
      },
      {
        id: 'rq-bp1-3',
        questionEn: 'How are diphthongs like /eɪ/, /aɪ/, /ɔɪ/, and /əʊ/ pronounced?',
        questionKh: 'តើស្រៈផ្សំដូចជា /eɪ/, /aɪ/, /ɔɪ/ និង /əʊ/ ត្រូវបញ្ចេញសំឡេងដូចម្តេច?',
        options: [
          { id: 'a', text: 'By gliding smoothly from the first sound to the second' },
          { id: 'b', text: 'By keeping the mouth completely closed' },
          { id: 'c', text: 'By staying silent on the vowel' },
          { id: 'd', text: 'By skipping the second vowel' },
        ],
        correctOptionId: 'a',
        explanationEn: 'Diphthongs glide smoothly from one vowel position into another.',
        explanationKh: 'ស្រៈផ្សំត្រូវបញ្ចេញដោយរំកិលសំឡេងរលូនពីស្រៈទី១ ទៅស្រៈទី២។',
      },
    ],
  },
  listeningExercises: [
    {
      id: 'le-bp1-1',
      titleEn: 'Short vs Long Vowels',
      titleKh: 'ស្រៈខ្លី និងស្រៈវែង',
      audioText: 'Sit and see the bright sun by the red car.',
      phonetic: '/sɪt ənd siː ðə braɪt sʌn baɪ ðə red kɑː/',
      khmerPhonetic: 'ស្តាប់ភាពខុសគ្នារវាង /ɪ/ ខ្លី (sit), /iː/ វែង (see), /ʌ/ ខ្លី (sun) និង /ɑː/ វែង (car)',
      khmerMeaning: 'អង្គុយ ហើយមើលព្រះអាទិត្យភ្លឺចែងចាំងនៅក្បែរឡានពណ៌ក្រហម។',
      tipKh: 'អូសសំឡេងឱ្យវែងលើ "see" និង "car" ប៉ុន្តែអាន "sit" និង "sun" ឱ្យខ្លីនិងធម្មជាតិ។',
    },
    {
      id: 'le-bp1-2',
      titleEn: 'Essential Diphthongs',
      titleKh: 'ស្រៈផ្សំសំខាន់ៗ',
      audioText: 'Say my name, boy, before we go.',
      phonetic: '/seɪ maɪ neɪm bɔɪ bɪˈfɔː wiː ɡəʊ/',
      khmerPhonetic: 'ហាត់រំកិលសំឡេងរលូនលើ /eɪ/ (say), /aɪ/ (my), /ɔɪ/ (boy) និង /əʊ/ (go)',
      khmerMeaning: 'ហៅឈ្មោះរបស់ខ្ញុំ កូនប្រុស មុនពេលពួកយើងចេញដំណើរទៅ។',
      tipKh: 'បញ្ចេញសំឡេងស្រៈផ្សំឱ្យរំកិលរលូន មិនបាច់កាត់ផ្តាច់ព្យាង្គទេ។',
    },
  ],
};

export const INTERMEDIATE_PHONETICS_LESSON: Lesson = {
  id: 'int-phonetics-01',
  level: 'intermediate',
  levelNumber: 2,
  order: 1,
  titleEn: 'English Phonetics: Essential Consonants',
  titleKh: 'សូរសព្ទអង់គ្លេស៖ ព្យញ្ជនៈសំខាន់ៗ (ការបញ្ចេញសំឡេង)',
  category: 'pronunciation',
  descriptionEn:
    'Master high-impact English consonants (/p/, /tʃ/, /dʒ/, /θ/, /ð/) including voiced vs. voiceless "th" sounds with clear pronunciation notes and audio.',
  descriptionKh:
    'សិក្សាព្យញ្ជនៈសំខាន់ៗ (/p/, /tʃ/, /dʒ/, /θ/, /ð/) និងភាពខុសគ្នារវាងសំឡេង "th" មានសំឡេងរំញ័រ និងគ្មានសំឡេងរំញ័រ។',
  iconName: 'Volume2',
  xpReward: 95,
  durationMinutes: 20,
  vocabulary: STANDARD_PHONETICS_ITEMS.filter((e) => e.section === 'Consonants').map((e) =>
    mapPhoneticEntryToVocab(e, 'intermediate')
  ),
  dialogue: [
    {
      id: 'd-ip1-1',
      speaker: 'Coach',
      speakerKh: 'គ្រូបង្វឹក',
      avatarColor: 'bg-indigo-600',
      english: 'Put your hand on your throat: "think" (/θ/) uses soft air only, while "this" (/ð/) vibrates.',
      khmer: 'ដាក់ដៃលើបំពង់ករបស់អ្នក៖ ពាក្យ "think" (/θ/) ផ្លុំខ្យល់ស្រាលប៉ុណ្ណោះ ចំណែក "this" (/ð/) មានសំឡេងរំញ័របំពង់ក។',
      audioText: 'Put your hand on your throat: think uses soft air only, while this vibrates.',
    },
    {
      id: 'd-ip1-2',
      speaker: 'Learner',
      speakerKh: 'សិស្ស',
      avatarColor: 'bg-sky-600',
      english: 'And /tʃ/ in "chair" bursts strongly, while /dʒ/ in "jam" adds clear voice!',
      khmer: 'ហើយ /tʃ/ ក្នុងពាក្យ "chair" បង្ហុយខ្យល់ខ្លាំង ចំណែក /dʒ/ ក្នុងពាក្យ "jam" មានសំឡេងរំញ័រច្បាស់!',
      audioText: 'And chair bursts strongly, while jam adds clear voice!',
    },
  ],
  grammar: {
    titleEn: 'Voiceless vs. Voiced Consonants (/tʃ/ vs /dʒ/, /θ/ vs /ð/)',
    titleKh: 'ព្យញ្ជនៈគ្មានសំឡេងរំញ័រ ទល់នឹងព្យញ្ជនៈមានសំឡេងរំញ័រ',
    explanationEn:
      'Pairs like /tʃ/ & /dʒ/ and /θ/ & /ð/ share the exact same tongue position. The difference is voicing: voiceless sounds (/p/, /tʃ/, /θ/) use breath only, while voiced sounds (/dʒ/, /ð/) vibrate the vocal cords.',
    explanationKh:
      'គូព្យញ្ជនៈ /tʃ/ & /dʒ/ និង /θ/ & /ð/ ប្រើទីតាំងអណ្តាតដូចគ្នា។ ភាពខុសគ្នាគឺការរំញ័របំពង់ក៖ សំឡេងគ្មានរំញ័រ (/p/, /tʃ/, /θ/) ប្រើតែខ្យល់ រីឯសំឡេងមានរំញ័រ (/dʒ/, /ð/) ធ្វើឱ្យបំពង់កញ័រ។',
    formula: 'Voiceless (Breath): /p/, /tʃ/, /θ/   vs   Voiced (Vibration): /dʒ/, /ð/',
    examples: [
      {
        en: 'chair /tʃeə/ vs jam /dʒæm/',
        kh: '/tʃ/ គ្មានសំឡេងរំញ័រ (chair) ទល់នឹង /dʒ/ មានសំឡេងរំញ័រ (jam)',
        tip: 'ប៉ះបំពង់កដើម្បីសាកល្បងការរំញ័រសំឡេង។',
      },
      {
        en: 'think /θɪŋk/ vs this /ðɪs/',
        kh: '/θ/ ផ្លុំខ្យល់គ្មានរំញ័រ (think) ទល់នឹង /ð/ រំញ័របំពង់ក (this)',
        tip: 'ដាក់ចុងអណ្តាតនៅចន្លោះធ្មេញទាំងគូ កុំជំនួសដោយ /t/ ឬ /s/។',
      },
      {
        en: 'pen /pen/',
        kh: '/p/ បង្ហុយខ្យល់ពីបបូរមាត់ឱ្យច្បាស់នៅដើមព្យាង្គ។',
        tip: 'បង្ហុយខ្យល់ច្បាស់ដើម្បីបែងចែក "pen" ពី "ben"។',
      },
    ],
  },
  reading: {
    titleEn: 'Speaking Consonants Clearly in Everyday Work',
    titleKh: 'ការបញ្ចេញសំឡេងព្យញ្ជនៈឱ្យច្បាស់ក្នុងការងារប្រចាំថ្ងៃ',
    textEn:
      'Clear consonants make your English immediately understandable. A firm puff of air on /p/ separates "pen" from "ben." For "th" spellings, place your tongue tip lightly between your teeth instead of using /t/ or /s/. Use voiceless /θ/ in "think" and voiced /ð/ in "this." Finally, distinguish crisp /tʃ/ in "chair" from voiced /dʒ/ in "jam."',
    textKh:
      'ការបញ្ចេញសំឡេងព្យញ្ជនៈបានច្បាស់ធ្វើឱ្យអ្នកដទៃស្តាប់យល់ភាសាអង់គ្លេសរបស់អ្នកភ្លាមៗ។ ការបង្ហុយខ្យល់ច្បាស់លើ /p/ ជួយបែងចែក "pen" ពី "ben"។ សម្រាប់អក្សរ "th" សូមដាក់ចុងអណ្តាតស្រាលៗនៅចន្លោះធ្មេញ ជំនួសឱ្យការអានជា /t/ ឬ /s/ ដោយប្រើ /θ/ គ្មានរំញ័រក្នុង "think" និង /ð/ មានរំញ័រក្នុង "this"។',
    comprehensionQuestions: [
      {
        id: 'rq-ip1-1',
        questionEn: 'How should your tongue be positioned for /θ/ ("think") and /ð/ ("this")?',
        questionKh: 'តើត្រូវដាក់អណ្តាតនៅត្រង់ណាសម្រាប់សំឡេង /θ/ ("think") និង /ð/ ("this")?',
        options: [
          { id: 'a', text: 'Tongue tip lightly between the teeth' },
          { id: 'b', text: 'Lips tightly closed together' },
          { id: 'c', text: 'Tongue curled far back in the throat' },
          { id: 'd', text: 'Exactly the same as /p/' },
        ],
        correctOptionId: 'a',
        explanationEn: 'Both /θ/ and /ð/ are articulated with the tongue tip lightly between the teeth.',
        explanationKh: 'ទាំង /θ/ និង /ð/ ត្រូវដាក់ចុងអណ្តាតស្រាលៗនៅចន្លោះធ្មេញ។',
      },
      {
        id: 'rq-ip1-2',
        questionEn: 'Which word starts with the voiced consonant /dʒ/?',
        questionKh: 'តើពាក្យមួយណាចាប់ផ្តើមដោយព្យញ្ជនៈមានសំឡេងរំញ័រ /dʒ/?',
        options: [
          { id: 'a', text: 'jam (/dʒæm/)' },
          { id: 'b', text: 'chair (/tʃeə/)' },
          { id: 'c', text: 'pen (/pen/)' },
          { id: 'd', text: 'think (/θɪŋk/)' },
        ],
        correctOptionId: 'a',
        explanationEn: '"Jam" (/dʒæm/) begins with the voiced /dʒ/ sound.',
        explanationKh: 'ពាក្យ "jam" (/dʒæm/) ចាប់ផ្តើមដោយសំឡេង /dʒ/ ដែលមានការរំញ័របំពង់ក។',
      },
      {
        id: 'rq-ip1-3',
        questionEn: 'What separates "this" (/ð/) from "think" (/θ/)?',
        questionKh: 'តើអ្វីបែងចែកសំឡេង "this" (/ð/) ពី "think" (/θ/)?',
        options: [
          { id: 'a', text: '"This" vibrates the vocal cords (voiced), while "think" uses breath only' },
          { id: 'b', text: '"Think" is completely silent' },
          { id: 'c', text: '"This" has a silent "t"' },
          { id: 'd', text: 'There is no difference' },
        ],
        correctOptionId: 'a',
        explanationEn: '/ð/ in "this" is voiced (vocal cords vibrate), whereas /θ/ in "think" is voiceless.',
        explanationKh: 'សំឡេង /ð/ ក្នុង "this" មានរំញ័របំពង់ក ចំណែក /θ/ ក្នុង "think" ផ្លុំតែខ្យល់គ្មានរំញ័រទេ។',
      },
    ],
  },
  listeningExercises: [
    {
      id: 'le-ip1-1',
      titleEn: 'Voiced vs Voiceless "th"',
      titleKh: 'ភាពខុសគ្នានៃសំឡេង "th"',
      audioText: 'Think carefully about this pen on the chair.',
      phonetic: '/θɪŋk ˈkeəfəli əˈbaʊt ðɪs pen ɒn ðə tʃeə/',
      khmerPhonetic: 'ហាត់ដាក់ចុងអណ្តាតនៅចន្លោះធ្មេញលើ /θ/ (think) និង /ð/ (this, the) ហើយបង្ហុយខ្យល់ /p/ និង /tʃ/',
      khmerMeaning: 'គិតឱ្យបានល្អិតល្អន់អំពីប៊ិចនេះនៅលើកៅអី។',
      tipKh: 'កុំអាន "think" ទៅជា "tink" និងកុំអាន "this" ទៅជា "dis" ឬ "zis"។',
    },
    {
      id: 'le-ip1-2',
      titleEn: 'Consonant Contrast Practice',
      titleKh: 'ការហាត់បែងចែកព្យញ្ជនៈ',
      audioText: 'Please place the sweet jam beside that chair.',
      phonetic: '/pliːz pleɪs ðə swiːt dʒæm bɪˈsaɪd ðæt tʃeə/',
      khmerPhonetic: 'សង្កេតភាពខុសគ្នារវាង /dʒ/ មានរំញ័រ (jam) និង /tʃ/ បង្ហុយខ្យល់ (chair)',
      khmerMeaning: 'សូមដាក់ដំណាប់ផ្អែមនៅក្បែរកៅអីនោះ។',
      tipKh: 'បញ្ចេញសំឡេងរំញ័រលើ "jam" និងបង្ហុយខ្យល់ច្បាស់លើ "chair" និង "please"។',
    },
  ],
};

export const ADVANCED_PHONETICS_LESSON: Lesson = {
  id: 'adv-phonetics-01',
  level: 'advanced',
  levelNumber: 3,
  order: 1,
  titleEn: 'English Phonetics: Silent Letters, Syllabic Endings & Word Stress',
  titleKh: 'សូរសព្ទអង់គ្លេស៖ អក្សរស្ងៀម ព្យាង្គចុង និងការសង្កត់សំឡេងពាក្យ',
  category: 'pronunciation',
  descriptionEn:
    'Master advanced pronunciation nuances: silent consonants ("castle"), syllabic /n̩/ and /l̩/ ("button", "apple"), and IPA primary stress (/ˈ/).',
  descriptionKh:
    'ស្ទាត់ជំនាញផ្នែកបញ្ចេញសំឡេងកម្រិតខ្ពស់៖ អក្សរស្ងៀម ព្យាង្គចុង /n̩/ និង /l̩/ និងការប្រើសញ្ញាសង្កត់សំឡេង /ˈ/ ក្នុង IPA។',
  iconName: 'Volume2',
  xpReward: 120,
  durationMinutes: 25,
  vocabulary: STANDARD_PHONETICS_ITEMS.filter((e) => e.section === 'Notes').map((e) =>
    mapPhoneticEntryToVocab(e, 'advanced')
  ),
  dialogue: [
    {
      id: 'd-ap1-1',
      speaker: 'Presenter',
      speakerKh: 'អ្នកណែនាំ',
      avatarColor: 'bg-purple-600',
      english: 'Notice how "castle" drops the silent "t" (/ˈkɑːsəl/), and "banana" puts main stress on the second syllable (/bəˈnɑːnə/).',
      khmer: 'សង្កេតមើលថាពាក្យ "castle" មិនបញ្ចេញសំឡេងអក្សរ "t" ទេ (/ˈkɑːsəl/) ហើយពាក្យ "banana" សង្កត់សំឡេងលើព្យាង្គទី២ (/bəˈnɑːnə/)។',
      audioText: 'Notice how castle drops the silent t, and banana puts main stress on the second syllable.',
    },
    {
      id: 'd-ap1-2',
      speaker: 'Colleague',
      speakerKh: 'សហការី',
      avatarColor: 'bg-rose-600',
      english: 'And in "button" (/ˈbʌtn̩/) or "apple" (/ˈæpl̩/), the final consonant forms its own quick syllable.',
      khmer: 'ហើយក្នុងពាក្យ "button" (/ˈbʌtn̩/) ឬ "apple" (/ˈæpl̩/) ព្យញ្ជនៈចុងបង្កើតជាព្យាង្គខ្លីដោយខ្លួនឯង។',
      audioText: 'And in button or apple, the final consonant forms its own quick syllable.',
    },
  ],
  grammar: {
    titleEn: 'Silent Letters, Syllabic Consonants & IPA Primary Stress (/ˈ/)',
    titleKh: 'អក្សរស្ងៀម ព្យាង្គចុង /n̩/ /l̩/ និងសញ្ញាសង្កត់សំឡេង /ˈ/',
    explanationEn:
      'In English IPA, the stress mark /ˈ/ appears immediately BEFORE the stressed syllable. Silent letters (like "t" in "castle") are omitted in IPA, while syllabic consonants /n̩/ and /l̩/ let the ending consonant carry the syllable without a heavy extra vowel.',
    explanationKh:
      'ក្នុង IPA សញ្ញាសង្កត់សំឡេង /ˈ/ ត្រូវដាក់នៅពីមុខព្យាង្គដែលត្រូវសង្កត់។ អក្សរស្ងៀមដូចជា "t" ក្នុង "castle" មិនបញ្ចេញសំឡេងក្នុង IPA ទេ រីឯព្យាង្គចុង /n̩/ និង /l̩/ អនុញ្ញាតឱ្យសំឡេង /n/ ឬ /l/ បង្កើតជាព្យាង្គស្រាលៗដោយខ្លួនឯង។',
    formula: 'Primary Stress: /ˈ/ before syllable   |   Silent "t": /ˈkɑːsəl/   |   Syllabic: /ˈbʌtn̩/, /ˈæpl̩/',
    examples: [
      {
        en: 'castle -> /ˈkɑːsəl/ (silent "t")',
        kh: 'កុំអានអក្សរ "t" នៅកណ្តាលពាក្យ castle ឡើយ។',
        tip: 'អានស្រដៀង "ខាសសឹល" ដោយគ្មានសំឡេង "t"។',
      },
      {
        en: 'button -> /ˈbʌtn̩/, apple -> /ˈæpl̩/',
        kh: 'បញ្ចេញសំឡេង /n/ និង /l/ នៅចុងព្យាង្គឱ្យរលូនដោយមិនបន្ថែមស្រៈធ្ងន់។',
        tip: 'បន្ថយកម្លាំងសំឡេងលើព្យាង្គចុងបន្តិច។',
      },
      {
        en: 'banana -> /bəˈnɑːnə/',
        kh: 'សញ្ញា /ˈ/ នៅមុខ "-nɑː-" បញ្ជាក់ថាព្យាង្គទី២ ត្រូវអានខ្ពស់និងច្បាស់ជាងគេ។',
        tip: 'បន្ទាបសំឡេង /bə/ នៅព្យាង្គទី១ ហើយសង្កត់លើ "-nɑː-"។',
      },
    ],
  },
  reading: {
    titleEn: 'Natural Rhythm in Spoken English',
    titleKh: 'ចង្វាក់ធម្មជាតិក្នុងការនិយាយភាសាអង់គ្លេស',
    textEn:
      'Advanced fluency depends on natural rhythm as much as individual sounds. Silent letters such as the "t" in "castle" (/ˈkɑːsəl/) disappear completely in speech. Syllabic endings in "button" (/ˈbʌtn̩/) and "apple" (/ˈæpl̩/) keep final syllables light and connected. Above all, follow the IPA primary stress mark /ˈ/ before the main syllable—for example, stressing the middle syllable in "banana" (/bəˈnɑːnə/).',
    textKh:
      'ភាពស្ទាត់ជំនាញកម្រិតខ្ពស់ពឹងផ្អែកលើចង្វាក់សំឡេងធម្មជាតិដូចគ្នានឹងសំឡេងអក្សរនីមួយៗដែរ។ អក្សរស្ងៀមដូចជា "t" ក្នុង "castle" (/ˈkɑːsəl/) មិនត្រូវបានអានទេ។ ព្យាង្គចុងក្នុង "button" (/ˈbʌtn̩/) និង "apple" (/ˈæpl̩/) ជួយឱ្យព្យាង្គចុងស្រាលនិងរលូន។ សំខាន់បំផុត សូមសង្កត់សំឡេងតាមសញ្ញា /ˈ/ ដែលនៅពីមុខព្យាង្គសំខាន់ ដូចជាព្យាង្គកណ្តាលក្នុង "banana" (/bəˈnɑːnə/)។',
    comprehensionQuestions: [
      {
        id: 'rq-ap1-1',
        questionEn: 'Which letter is silent in the pronunciation of "castle" (/ˈkɑːsəl/)?',
        questionKh: 'តើអក្សរមួយណាមិនបញ្ចេញសំឡេងក្នុងពាក្យ "castle" (/ˈkɑːsəl/)?',
        options: [
          { id: 'a', text: 'The letter "t"' },
          { id: 'b', text: 'The letter "c"' },
          { id: 'c', text: 'The letter "s"' },
          { id: 'd', text: 'The letter "l"' },
        ],
        correctOptionId: 'a',
        explanationEn: 'In "castle" (/ˈkɑːsəl/), the "t" is silent and is not pronounced.',
        explanationKh: 'ក្នុងពាក្យ "castle" (/ˈkɑːsəl/) អក្សរ "t" ជាអក្សរស្ងៀម មិនត្រូវបញ្ចេញសំឡេងទេ។',
      },
      {
        id: 'rq-ap1-2',
        questionEn: 'In IPA, where is the primary stress mark (/ˈ/) placed?',
        questionKh: 'ក្នុងប្រព័ន្ធ IPA តើសញ្ញាសង្កត់សំឡេង (/ˈ/) ត្រូវដាក់នៅកន្លែងណា?',
        options: [
          { id: 'a', text: 'Immediately before the stressed syllable' },
          { id: 'b', text: 'At the very end of the word' },
          { id: 'c', text: 'Only on silent letters' },
          { id: 'd', text: 'Between two separate sentences' },
        ],
        correctOptionId: 'a',
        explanationEn: 'The primary stress mark /ˈ/ is placed right before the stressed syllable.',
        explanationKh: 'សញ្ញាសង្កត់សំឡេង /ˈ/ ត្រូវដាក់នៅខាងមុខព្យាង្គដែលត្រូវសង្កត់សំឡេង។',
      },
      {
        id: 'rq-ap1-3',
        questionEn: 'Which syllable receives primary stress in "banana" (/bəˈnɑːnə/)?',
        questionKh: 'តើព្យាង្គមួយណាត្រូវសង្កត់សំឡេងក្នុងពាក្យ "banana" (/bəˈnɑːnə/)?',
        options: [
          { id: 'a', text: 'The second syllable (-nɑː-)' },
          { id: 'b', text: 'The first syllable (bə-)' },
          { id: 'c', text: 'The last syllable (-nə)' },
          { id: 'd', text: 'Every syllable equally' },
        ],
        correctOptionId: 'a',
        explanationEn: '/bəˈnɑːnə/ places primary stress on the second syllable "-nɑː-".',
        explanationKh: '/bəˈnɑːnə/ ដាក់សញ្ញា /ˈ/ នៅមុខ "-nɑː-" ដូច្នេះត្រូវសង្កត់សំឡេងលើព្យាង្គទី២។',
      },
    ],
  },
  listeningExercises: [
    {
      id: 'le-ap1-1',
      titleEn: 'Silent Letters, Syllabic Endings & Stress',
      titleKh: 'អក្សរស្ងៀម ព្យាង្គចុង និងការសង្កត់សំឡេង',
      audioText: 'Inside the old castle, press the button and enjoy an apple or a banana.',
      phonetic: '/ɪnˈsaɪd ði əʊld ˈkɑːsəl pres ðə ˈbʌtn̩ ənd ɪnˈdʒɔɪ ən ˈæpl̩ ɔːr ə bəˈnɑːnə/',
      khmerPhonetic: 'មិនបាច់អាន "t" ក្នុង castle, បន្ធូរព្យាង្គចុង button/apple និងសង្កត់លើព្យាង្គទី២ នៃ banana',
      khmerMeaning: 'នៅខាងក្នុងប្រាសាទចាស់ សូមចុចប៊ូតុង ហើយញ៉ាំផ្លែប៉ោម ឬផ្លែចេក។',
      tipKh: 'អានលឿននិងរលូនលើព្យាង្គដែលមិនសង្កត់សំឡេង ដើម្បីឱ្យស្តាប់ទៅដូចអ្នកនិយាយដើម។',
    },
  ],
};
