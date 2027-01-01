import { DifficultyLevel, Lesson, QuizQuestion } from '../types';

export type ApdBlockTone =
  | 'amber'
  | 'sky'
  | 'pink'
  | 'red'
  | 'lavender'
  | 'mint';

export type ApdBlockIcon =
  | 'volume'
  | 'sparkles'
  | 'compare'
  | 'layers'
  | 'pointer'
  | 'glasses'
  | 'book'
  | 'flask'
  | 'scale'
  | 'check'
  | 'recap'
  | 'link';

export interface ApdSubCard {
  labelEn: string;
  labelKh: string;
  icon: ApdBlockIcon;
  formula?: string;
  detailEn: string;
  detailKh: string;
  exampleEn: string;
  exampleKh: string;
  highlights?: string[];
  tone?: ApdBlockTone;
}

export interface ApdSectionBlock {
  id: string;
  number: number;
  titleEn: string;
  titleKh: string;
  introEn: string;
  introKh: string;
  tone: ApdBlockTone;
  icon: ApdBlockIcon;
  subCards: ApdSubCard[];
  exampleSummary?: {
    labelEn: string;
    labelKh: string;
    lines: { en: string; kh: string; highlights?: string[]; badge?: string }[];
  };
}

export interface ApdMcQuizItem {
  id: string;
  promptEn: string;
  promptKh: string;
  options: { key: 'A' | 'B' | 'C' | 'D'; en: string; kh: string }[];
  correctKey: 'A' | 'B' | 'C' | 'D';
  explanationEn: string;
  explanationKh: string;
}

export interface ApdFillQuizItem {
  id: string;
  beforeBlank: string;
  afterBlank: string;
  hintEn: string;
  hintKh: string;
  acceptedAnswers: string[];
  displayAnswer: string;
  ruleTag: string;
  explanationEn: string;
  explanationKh: string;
  arenaOptions: { text: string; kh: string }[];
}

export interface ApdLessonPartData {
  id:
    | 'lesson-articles-plurals-part-1'
    | 'lesson-articles-plurals-part-2'
    | 'lesson-articles-plurals-part-3';
  part: 1 | 2 | 3;
  level: DifficultyLevel;
  levelLabelEn: string;
  titleEn: string;
  titleKh: string;
  badgeTerms: string[];
  summaryEn: string;
  summaryKh: string;
  theLinks: { lessonId: string; labelEn: string; labelKh: string }[];
  recap?: {
    titleEn: string;
    titleKh: string;
    bullets: { en: string; kh: string }[];
    links: { lessonId: string; labelEn: string; labelKh: string }[];
  };
  sections: ApdSectionBlock[];
  mcQuiz: ApdMcQuizItem[];
  fillQuiz: ApdFillQuizItem[];
}

export const ARTICLES_PLURALS_DEMO_LESSONS_BY_ID: Record<
  ApdLessonPartData['id'],
  ApdLessonPartData
> = {
  // =========================================================================
  // PART 1 — BEGINNER: a/an by Sound, Basic Plurals & Demonstratives
  // =========================================================================
  'lesson-articles-plurals-part-1': {
    id: 'lesson-articles-plurals-part-1',
    part: 1,
    level: 'beginner',
    levelLabelEn: 'Part 1 · Beginner Basics',
    titleEn: 'Articles (a / an), Basic Plurals & Demonstratives',
    titleKh: 'មូលដ្ឋាន a / an, ពហុវចនៈ និង Demonstratives (ភាគទី ១)',
    badgeTerms: ['a / an', 'plurals', 'this / that / these / those'],
    summaryEn:
      'Choose a/an by sound (including university, hour, honor), form regular and irregular plurals, and use this/that/these/those as adjectives or pronouns—linked to "the".',
    summaryKh:
      'រៀនជ្រើសរើស a/an តាមសំឡេង (រួមទាំង university, hour, honor) បង្កើតនាមពហុវចនៈទូទៅនិងមិនទៀងទាត់ និងប្រើ this/that/these/those ជាគុណនាមឬសព្វនាម ដោយភ្ជាប់ទៅកាន់មេរៀន "the"។',
    theLinks: [
      {
        lessonId: 'lesson-articles-part-1',
        labelEn: 'Linked Lesson: Using "the" (Part 1)',
        labelKh: 'ភ្ជាប់ទៅមេរៀន "the" (ភាគទី ១)',
      },
    ],
    sections: [
      {
        id: 'apd-p1-a-an-sound',
        number: 1,
        titleEn: 'Articles: "a" vs. "an" by Sound (Not Spelling!)',
        titleKh: 'ការប្រើ "a" និង "an" តាមសំឡេងដំបូង (មិនមែនតាមអក្សរទេ!)',
        introEn:
          'Always listen to the FIRST SOUND of the word right after a/an. Silent letters and "u" sounding like "you" (/juː/) often trick learners!',
        introKh:
          'ត្រូវស្តាប់សំឡេងដំបូងនៃពាក្យដែលនៅជាប់ a/an ជានិច្ច។ អក្សរ h ស្ងៀម និងអក្សរ u អានជា /យូ/ (/juː/) ជាករណីពិសេសដែលត្រូវចងចាំ!',
        tone: 'amber',
        icon: 'volume',
        subCards: [
          {
            labelEn: 'a + Consonant Sound',
            labelKh: 'a + សំឡេងព្យញ្ជនៈទូទៅ',
            icon: 'book',
            formula: 'a + /b, k, d, h, t.../ + singular noun',
            detailEn: 'Use "a" before words starting with a clear consonant sound (including voiced "h").',
            detailKh: 'ប្រើ «a» នៅមុខពាក្យផ្តើមដោយសំឡេងព្យញ្ជនៈច្បាស់ (រួមទាំង h បញ្ចេញសំឡេង)។',
            exampleEn: 'a book, a student, a house, a hospital',
            exampleKh: 'សៀវភៅមួយក្បាល សិស្សម្នាក់ ផ្ទះមួយខ្នង មន្ទីរពេទ្យមួយ',
            highlights: ['a'],
          },
          {
            labelEn: 'Fix: "a university" (/juː/ Sound)',
            labelKh: 'កែតម្រូវ៖ "a university" (សំឡេង /យូ/)',
            icon: 'sparkles',
            formula: 'a + university / uniform / useful tool',
            detailEn:
              '"University" starts with the letter "u", but it sounds like "you" (/juː/ = consonant /j/). So say "a university" (NOT *an university).',
            detailKh:
              'ពាក្យ «university» ផ្តើមដោយអក្សរ u មែន ប៉ុន្តែអានចេញសំឡេង «យូ» (/juː/) ដែលជាសំឡេងព្យញ្ជនៈ ដូច្នេះត្រូវប្រើ «a university» (មិនមែន an university ទេ)។',
            exampleEn: 'She studies at a university and wears a uniform.',
            exampleKh: 'នាងសិក្សានៅសាកលវិទ្យាល័យមួយ ហើយពាក់ឯកសណ្ឋានមួយ។',
            highlights: ['a'],
          },
          {
            labelEn: 'an + Vowel Sound (a, e, i, o, u)',
            labelKh: 'an + សំឡេងស្រៈ (/æ, e, ɪ, ɒ, ʌ/)',
            icon: 'check',
            formula: 'an + /vowel sound/ + singular noun',
            detailEn:
              'Use "an" before genuine vowel sounds—notice "an umbrella" (/ʌ/) takes "an", unlike "a university" (/juː/)!',
            detailKh:
              'ប្រើ «an» នៅមុខសំឡេងស្រៈពិតប្រាកដ — ចំណាំ៖ «an umbrella» (/អាំ/) ប្រើ an ខុសពី «a university» (/យូ/)!',
            exampleEn: 'an apple, an orange, an idea, an umbrella',
            exampleKh: 'ផ្លែប៉ោមមួយផ្លែ ផ្លែក្រូចមួយផ្លែ គំនិតមួយ ឆ័ត្រមួយ',
            highlights: ['an'],
          },
          {
            labelEn: 'Fix: "an hour" & "an honor" (Silent "h")',
            labelKh: 'កែតម្រូវ៖ "an hour" & "an honor" (អក្សរ h ស្ងៀម)',
            icon: 'flask',
            formula: 'an + hour / honor / honest man',
            detailEn:
              'The "h" in "hour" (/ˈaʊər/) and "honor" (/ˈɒnər/) is silent! Both begin with a vowel sound, so always use "an" (NOT *a hour / *a honor).',
            detailKh:
              'អក្សរ h ក្នុងពាក្យ «hour» និង «honor» មិនបញ្ចេញសំឡេងទេ! ពាក្យទាំងពីរចាប់ផ្តើមដោយសំឡេងស្រៈ ដូច្នេះត្រូវប្រើ «an hour» និង «an honor» ជានិច្ច។',
            exampleEn: 'We waited an hour. It is an honor to meet you.',
            exampleKh: 'យើងបានរង់ចាំមួយម៉ោង។ វាជាកិត្តិយសមួយដែលបានជួបអ្នក។',
            highlights: ['an'],
          },
        ],
        exampleSummary: {
          labelEn: 'Sound Check + Connection to "the"',
          labelKh: 'ពិនិត្យសំឡេង និងការភ្ជាប់ទៅ "the"',
          lines: [
            {
              badge: 'Sound Trap',
              en: 'a university (/juː/) vs. an umbrella (/ʌ/) · an hour / an honor (silent h)',
              kh: 'a university (សំឡេង /យូ/) ទល់នឹង an umbrella (សំឡេង /អាំ/) · an hour / an honor (h ស្ងៀម)',
              highlights: ['a', 'an'],
            },
            {
              badge: 'Link → "the"',
              en: 'First mention: I applied to a university. Second mention: The university is in Phnom Penh.',
              kh: 'លើកទី ១៖ a university (ទូទៅ) → លើកទី ២៖ The university (ជាក់លាក់)។',
              highlights: ['a', 'The'],
            },
          ],
        },
      },
      {
        id: 'apd-p1-basic-plurals',
        number: 2,
        titleEn: 'Basic Plurals (-s / -es / -ies & Core Irregulars)',
        titleKh: 'នាមពហុវចនៈមូលដ្ឋាន (-s / -es / -ies និងនាមមិនទៀងទាត់)',
        introEn:
          'When you have two or more countable nouns, drop "a/an" and change the noun to its plural form.',
        introKh:
          'ពេលមាននាមរាប់បានចាប់ពី ២ ឡើងទៅ ត្រូវដក «a/an» ចេញ ហើយប្តូរនាមទៅជាទម្រង់ពហុវចនៈ។',
        tone: 'sky',
        icon: 'layers',
        subCards: [
          {
            labelEn: '1. Regular + -s',
            labelKh: 'បន្ថែម -s ធម្មតា',
            icon: 'book',
            formula: 'noun + -s',
            detailEn: 'Most English nouns simply add -s in the plural.',
            detailKh: 'នាមអង់គ្លេសភាគច្រើនគ្រាន់តែថែម -s នៅខាងចុង។',
            exampleEn: 'one book → two books · one apple → three apples',
            exampleKh: 'សៀវភៅ ១ ក្បាល → សៀវភៅ ២ ក្បាល · ប៉ោម ១ → ប៉ោម ៣',
            highlights: ['books', 'apples'],
          },
          {
            labelEn: '2. Add -es (s, ss, sh, ch, x, z)',
            labelKh: 'បន្ថែម -es (ពាក្យចុង s, ss, sh, ch, x, z)',
            icon: 'sparkles',
            formula: 'bus → buses · watch → watches · box → boxes',
            detailEn: 'Nouns ending in hissing sounds (-s, -ss, -sh, -ch, -x, -z) add -es for clear pronunciation.',
            detailKh: 'នាមបញ្ចប់ដោយ s, ss, sh, ch, x, z ត្រូវថែម -es ដើម្បីអានឱ្យច្បាស់។',
            exampleEn: 'two buses, three classes, four dishes, five boxes',
            exampleKh: 'ឡានក្រុង ២ ថ្នាក់ ៣ ចាន ៤ ប្រអប់ ៥',
            highlights: ['buses', 'classes', 'dishes', 'boxes'],
          },
          {
            labelEn: '3. Consonant + y → -ies',
            labelKh: 'ព្យញ្ជនៈ + y → ប្តូរជា -ies',
            icon: 'compare',
            formula: 'city → cities · baby → babies (vs. boy → boys)',
            detailEn: 'If a consonant comes before -y, change -y to -ies. If a vowel comes before -y, just add -s!',
            detailKh: 'បើមុខអក្សរ y ជាព្យញ្ជនៈ ត្រូវប្តូរ y ជា ies។ បើមុខ y ជាស្រៈ ថែមតែ s (boy → boys)។',
            exampleEn: 'two cities, three babies, five stories · two days',
            exampleKh: 'ទីក្រុង ២ ទារក ៣ រឿង ៥ · ថ្ងៃ ២',
            highlights: ['cities', 'babies', 'stories', 'days'],
          },
          {
            labelEn: '4. Irregulars: man / child / foot',
            labelKh: 'ពហុវចនៈមិនទៀងទាត់ (ប្តូររូប)',
            icon: 'check',
            formula: 'man→men · child→children · foot→feet',
            detailEn: 'Do NOT add -s to these common irregular nouns; learn their special plural forms.',
            detailKh: 'ហាមថែម -s លើពាក្យទាំងនេះ — ត្រូវប្រើទម្រង់ពហុវចនៈពិសេសរបស់វា៖',
            exampleEn: 'two men, three children, two feet (also woman→women)',
            exampleKh: 'បុរស ២ នាក់ កុមារ ៣ នាក់ ជើង ២ (និង woman→women)',
            highlights: ['men', 'children', 'feet', 'women'],
          },
          {
            labelEn: '5. Same Form: fish & sheep',
            labelKh: 'ពាក្យមិនផ្លាស់ប្តូររូប (fish / sheep)',
            icon: 'scale',
            formula: '1 fish → 5 fish · 1 sheep → 10 sheep',
            detailEn: '"fish" and "sheep" keep the exact same spelling in singular and plural (never *sheeps).',
            detailKh: 'ពាក្យ «fish» និង «sheep» ប្រើរូបដដែលទាំងឯកវចនៈ និងពហុវចនៈ (មិនសរសេរ *sheeps ទេ)។',
            exampleEn: 'We saw one sheep and four fish in the pond.',
            exampleKh: 'យើងបានឃើញចៀម ១ ក្បាល និងត្រី ៤ ក្បាលក្នុងស្រះ។',
            highlights: ['sheep', 'fish'],
          },
        ],
      },
      {
        id: 'apd-p1-demonstratives',
        number: 3,
        titleEn: 'Demonstratives: this / that / these / those (Adj vs. Pronoun)',
        titleKh: 'ពាក្យចង្អុល this / that / these / those (គុណនាម ទល់នឹង សព្វនាម)',
        introEn:
          'Choose by NUMBER (singular vs. plural) and DISTANCE (near vs. far), then check whether a noun follows it!',
        introKh:
          'ជ្រើសរើសតាមចំនួន (ឯកវចនៈ ឬពហុវចនៈ) និងចម្ងាយ (ជិត ឬឆ្ងាយ) រួចមើលថាតើមាននាមនៅពីក្រោយវាឬអត់!',
        tone: 'lavender',
        icon: 'pointer',
        subCards: [
          {
            labelEn: 'Near: this (Singular) · these (Plural)',
            labelKh: 'នៅជិត៖ this (ឯកវចនៈ) · these (ពហុវចនៈ)',
            icon: 'pointer',
            formula: 'this + is / singular N  |  these + are / plural N',
            detailEn: 'Point to things close to you right now: "this" for 1 item, "these" for 2+ items.',
            detailKh: 'ចង្អុលវត្ថុនៅជិតអ្នក៖ «this» សម្រាប់ ១ និង «these» សម្រាប់ចាប់ពី ២ ឡើងទៅ។',
            exampleEn: 'This pen is blue. These pens are black.',
            exampleKh: 'ប៊ិចនេះពណ៌ខៀវ។ ប៊ិចទាំងនេះពណ៌ខ្មៅ។',
            highlights: ['This', 'These'],
          },
          {
            labelEn: 'Far: that (Singular) · those (Plural)',
            labelKh: 'នៅឆ្ងាយ៖ that (ឯកវចនៈ) · those (ពហុវចនៈ)',
            icon: 'compare',
            formula: 'that + is / singular N  |  those + are / plural N',
            detailEn: 'Point to things farther away: "that" for 1 item, "those" for 2+ items.',
            detailKh: 'ចង្អុលវត្ថុនៅឆ្ងាយពីអ្នក៖ «that» សម្រាប់ ១ និង «those» សម្រាប់ចាប់ពី ២ ឡើងទៅ។',
            exampleEn: 'That child is my cousin. Those children are playing.',
            exampleKh: 'កុមារនោះជាបងប្អូនជីដូនមួយរបស់ខ្ញុំ។ កុមារទាំងនោះកំពុងលេង។',
            highlights: ['That', 'Those'],
          },
          {
            labelEn: 'As Adjective (+ Noun After)',
            labelKh: 'ជាគុណនាម (មាននាមនៅពីក្រោយ)',
            icon: 'book',
            formula: 'this / that / these / those + NOUN',
            detailEn: 'When a noun comes immediately after it, the word acts as a Demonstrative Adjective (Determiner).',
            detailKh: 'ពេលមាននាមនៅជាប់ពីក្រោយ វាមាននាទីជាគុណនាមចង្អុល (Demonstrative Adjective)។',
            exampleEn: 'This book is helpful. Those sheep are white.',
            exampleKh: 'សៀវភៅនេះមានប្រយោជន៍។ ចៀមទាំងនោះមានពណ៌ស។',
            highlights: ['This', 'Those'],
          },
          {
            labelEn: 'As Pronoun (Stands Alone)',
            labelKh: 'ជាសព្វនាម (ឈរតែឯង គ្មាននាមពីក្រោយ)',
            icon: 'sparkles',
            formula: 'this / that / these / those + VERB',
            detailEn: 'When there is NO noun after it (followed directly by a verb like is/are), it acts as a Demonstrative Pronoun.',
            detailKh: 'ពេលគ្មាននាមនៅពីក្រោយ (មានកិរិយាសព្ទ is/are នៅជាប់) វាមាននាទីជាសព្វនាមចង្អុល។',
            exampleEn: 'This is a useful book. These are my feet.',
            exampleKh: 'នេះគឺជាសៀវភៅមានប្រយោជន៍មួយ។ ទាំងនេះគឺជាជើងរបស់ខ្ញុំ។',
            highlights: ['This', 'These'],
          },
        ],
        exampleSummary: {
          labelEn: 'How Demonstratives Connect to "the"',
          labelKh: 'ទំនាក់ទំនងរវាង Demonstratives និង "the"',
          lines: [
            {
              badge: 'Pointing vs. Known',
              en: 'This university is famous. → The university near the river is famous.',
              kh: 'This university (ចង្អុលនៅជិត) ទល់នឹង The university (ដឹងជាក់លាក់រួចហើយ)។',
              highlights: ['This', 'The'],
            },
            {
              badge: 'Plural Match',
              en: 'Those children read fast. → The children in Class A read fast.',
              kh: 'Those children (ចង្អុលនៅឆ្ងាយ) ទល់នឹង The children (ក្រុមជាក់លាក់)។',
              highlights: ['Those', 'The'],
            },
          ],
        },
      },
    ],
    mcQuiz: [
      {
        id: 'apd1-q1',
        promptEn: 'Which phrase correctly uses "a" or "an" with "university"?',
        promptKh: 'តើឃ្លាណាប្រើ "a" ឬ "an" ត្រឹមត្រូវជាមួយពាក្យ "university"?',
        options: [
          { key: 'A', en: 'an university', kh: 'an university (ខុស — /juː/ ជាសំឡេងព្យញ្ជនៈ)' },
          { key: 'B', en: 'a university', kh: 'a university (ត្រឹមត្រូវ — អាន /យូ/)' },
          { key: 'C', en: 'a universities', kh: 'a universities (ខុស)' },
          { key: 'D', en: 'an universities', kh: 'an universities (ខុស)' },
        ],
        correctKey: 'B',
        explanationEn: '"University" starts with the consonant sound /juː/ ("you"), so it takes "a university".',
        explanationKh: '«university» អានផ្តើមដោយសំឡេងព្យញ្ជនៈ /យូ/ (/juː/) ដូច្នេះត្រូវប្រើ «a university»។',
      },
      {
        id: 'apd1-q2',
        promptEn: 'Choose the right article: "The ceremony lasted ___ hour, and it was ___ honor to speak."',
        promptKh: 'ជ្រើសរើស article ត្រឹមត្រូវ៖ "The ceremony lasted ___ hour, and it was ___ honor to speak."',
        options: [
          { key: 'A', en: 'a / a', kh: 'a / a' },
          { key: 'B', en: 'an / a', kh: 'an / a' },
          { key: 'C', en: 'a / an', kh: 'a / an' },
          { key: 'D', en: 'an / an', kh: 'an / an (hour & honor មាន h ស្ងៀម)' },
        ],
        correctKey: 'D',
        explanationEn: 'Both "hour" and "honor" begin with a silent "h" (vowel sound), so both take "an".',
        explanationKh: 'ទាំង «hour» និង «honor» មានអក្សរ h ស្ងៀម (សំឡេងស្រៈ) ដូច្នេះទាំងពីរប្រើ «an»។',
      },
      {
        id: 'apd1-q3',
        promptEn: 'Compare: "___ umbrella" vs. "___ uniform".',
        promptKh: 'ប្រៀបធៀប៖ "___ umbrella" ទល់នឹង "___ uniform"។',
        options: [
          { key: 'A', en: 'an umbrella / a uniform', kh: 'an (/ʌ/) / a (/juː/)' },
          { key: 'B', en: 'a umbrella / an uniform', kh: 'a / an (បញ្ច្រាស)' },
          { key: 'C', en: 'an umbrella / an uniform', kh: 'an / an' },
          { key: 'D', en: 'a umbrella / a uniform', kh: 'a / a' },
        ],
        correctKey: 'A',
        explanationEn: '"Umbrella" starts with vowel sound /ʌ/ ("an umbrella"), while "uniform" starts with /juː/ ("a uniform").',
        explanationKh: '«umbrella» ផ្តើមដោយសំឡេងស្រៈ /អាំ/ (an) រីឯ «uniform» ផ្តើមដោយសំឡេង /យូ/ (a)។',
      },
      {
        id: 'apd1-q4',
        promptEn: 'What is the correct plural of "box" and "city"?',
        promptKh: 'តើទម្រង់ពហុវចនៈត្រឹមត្រូវរបស់ "box" និង "city" គឺអ្វី?',
        options: [
          { key: 'A', en: 'boxs / citys', kh: 'boxs / citys' },
          { key: 'B', en: 'boxes / cities', kh: 'boxes (-es) / cities (-ies)' },
          { key: 'C', en: 'boxes / citys', kh: 'boxes / citys' },
          { key: 'D', en: 'boxies / cities', kh: 'boxies / cities' },
        ],
        correctKey: 'B',
        explanationEn: 'Words ending in -x take -es ("boxes"), and consonant + y changes to -ies ("cities").',
        explanationKh: 'ពាក្យចុង -x ថែម -es (boxes) ហើយព្យញ្ជនៈ + y ប្តូរជា -ies (cities)។',
      },
      {
        id: 'apd1-q5',
        promptEn: 'Choose the sentence with ALL correct irregular plurals:',
        promptKh: 'ជ្រើសរើសប្រយោគដែលប្រើពហុវចនៈមិនទៀងទាត់ត្រឹមត្រូវទាំងអស់៖',
        options: [
          { key: 'A', en: 'Three mans and two childs hurt their foots.', kh: 'mans / childs / foots (ខុស)' },
          { key: 'B', en: 'Three men and two children hurt their feet.', kh: 'men / children / feet (ត្រឹមត្រូវ)' },
          { key: 'C', en: 'Three men and two childrens hurt their feet.', kh: 'childrens (ខុស)' },
          { key: 'D', en: 'Three mens and two children hurt their foot.', kh: 'mens / foot (ខុស)' },
        ],
        correctKey: 'B',
        explanationEn: 'The irregular plurals are man → men, child → children, and foot → feet.',
        explanationKh: 'ពហុវចនៈត្រឹមត្រូវគឺ man → men, child → children និង foot → feet។',
      },
      {
        id: 'apd1-q6',
        promptEn: 'Complete the sentence: "The farmer feeds five ___ and three ___ in the pond."',
        promptKh: 'បំពេញប្រយោគ៖ "The farmer feeds five ___ and three ___ in the pond."',
        options: [
          { key: 'A', en: 'sheeps / fishes', kh: 'sheeps / fishes' },
          { key: 'B', en: 'sheep / fish', kh: 'sheep / fish (រក្សារូបដដែល)' },
          { key: 'C', en: 'sheeps / fish', kh: 'sheeps / fish' },
          { key: 'D', en: 'sheepes / fishs', kh: 'sheepes / fishs' },
        ],
        correctKey: 'B',
        explanationEn: 'Both "sheep" and "fish" keep the same form in singular and plural.',
        explanationKh: 'ទាំង «sheep» និង «fish» រក្សាទម្រង់ដដែលសម្រាប់ឯកវចនៈ និងពហុវចនៈ។',
      },
      {
        id: 'apd1-q7',
        promptEn: 'You are holding two apples in your hand. Which sentence is right?',
        promptKh: 'អ្នកកំពុងកាន់ផ្លែប៉ោម ២ ផ្លែក្នុងដៃ។ តើប្រយោគណាត្រឹមត្រូវ?',
        options: [
          { key: 'A', en: 'This apples are sweet.', kh: 'This apples (ខុស)' },
          { key: 'B', en: 'These apples are sweet.', kh: 'These apples (ជិត + ពហុវចនៈ)' },
          { key: 'C', en: 'Those apples is sweet.', kh: 'Those apples is (ខុស)' },
          { key: 'D', en: 'That apple are sweet.', kh: 'That apple are (ខុស)' },
        ],
        correctKey: 'B',
        explanationEn: 'For plural nouns near you ("in your hand"), use "these" + plural verb "are".',
        explanationKh: 'សម្រាប់នាមពហុវចនៈនៅជិតអ្នក ប្រើ «these» + កិរិយាសព្ទ «are»។',
      },
      {
        id: 'apd1-q8',
        promptEn: 'In "Those shoes are clean," how is "Those" used?',
        promptKh: 'ក្នុងប្រយោគ "Those shoes are clean" តើ "Those" មាននាទីជាអ្វី?',
        options: [
          { key: 'A', en: 'Demonstrative Pronoun (stands alone)', kh: 'សព្វនាមចង្អុល (ឈរតែឯង)' },
          { key: 'B', en: 'Demonstrative Adjective (before the noun "shoes")', kh: 'គុណនាមចង្អុល (នៅមុខនាម shoes)' },
          { key: 'C', en: 'Indefinite Article', kh: 'Article មិនកំណត់' },
          { key: 'D', en: 'Irregular Plural Noun', kh: 'នាមពហុវចនៈមិនទៀងទាត់' },
        ],
        correctKey: 'B',
        explanationEn: 'Because "Those" modifies the noun "shoes" right after it, it is a Demonstrative Adjective.',
        explanationKh: 'ដោយសារ «Those» នៅមុខនាម «shoes» វាគឺជាគុណនាមចង្អុល (Demonstrative Adjective)។',
      },
      {
        id: 'apd1-q9',
        promptEn: 'Which sentence uses a Demonstrative Pronoun (standing alone without a noun after it)?',
        promptKh: 'តើប្រយោគណាប្រើ Demonstrative Pronoun (ឈរតែឯង គ្មាននាមនៅពីក្រោយ)?',
        options: [
          { key: 'A', en: 'This notebook is mine.', kh: 'This + notebook (គុណនាម)' },
          { key: 'B', en: 'These are my favorite books.', kh: 'These + are (សព្វនាម)' },
          { key: 'C', en: 'That bus goes to the market.', kh: 'That + bus (គុណនាម)' },
          { key: 'D', en: 'Those children live nearby.', kh: 'Those + children (គុណនាម)' },
        ],
        correctKey: 'B',
        explanationEn: '"These are..." has no noun right after "These", so "These" works as a Demonstrative Pronoun.',
        explanationKh: 'ក្នុង «These are...» គ្មាននាមនៅជាប់ក្រោយ «These» ទេ ដូច្នេះវាជាសព្វនាមចង្អុល។',
      },
      {
        id: 'apd1-q10',
        promptEn: 'Which pair correctly links "a/an" (1st mention) with "the" (2nd mention)?',
        promptKh: 'តើគូប្រយោគណាភ្ជាប់ a/an (លើកទី ១) ទៅ "the" (លើកទី ២) បានត្រឹមត្រូវ?',
        options: [
          { key: 'A', en: 'I saw an university. A university was huge.', kh: 'an university (ខុស)' },
          { key: 'B', en: 'I visited a university. The university was huge.', kh: 'a university → The university (ត្រឹមត្រូវ)' },
          { key: 'C', en: 'I waited a hour. The hour felt long.', kh: 'a hour (ខុស)' },
          { key: 'D', en: 'These are the child. A child smiled.', kh: 'These are the child (ខុស)' },
        ],
        correctKey: 'B',
        explanationEn: 'Use "a university" (/juː/) on first mention and "The university" when referring back to it.',
        explanationKh: 'ប្រើ «a university» លើកដំបូង រួចប្រើ «The university» ពេលនិយាយបន្តលើកទីពីរ។',
      },
      {
        id: 'apd1-q11',
        promptEn: 'Choose the correct phrase for boys playing across the street (far, plural):',
        promptKh: 'ជ្រើសរើសឃ្លាត្រឹមត្រូវសម្រាប់ក្មេងៗលេងនៅម្ខាងផ្លូវ (ឆ្ងាយ ពហុវចនៈ)៖',
        options: [
          { key: 'A', en: 'this boys', kh: 'this boys (ខុស)' },
          { key: 'B', en: 'that boys', kh: 'that boys (ខុស)' },
          { key: 'C', en: 'these boys', kh: 'these boys (ជិត)' },
          { key: 'D', en: 'those boys', kh: 'those boys (ឆ្ងាយ + ពហុវចនៈ)' },
        ],
        correctKey: 'D',
        explanationEn: 'Use "those" for plural nouns that are far from the speaker.',
        explanationKh: 'ប្រើ «those» សម្រាប់នាមពហុវចនៈដែលនៅឆ្ងាយពីអ្នកនិយាយ។',
      },
    ],
    fillQuiz: [
      {
        id: 'apd1-f1',
        beforeBlank: 'My sister studies at ',
        afterBlank: ' university in Phnom Penh.',
        hintEn: 'Sound starts with /juː/ (a / an)',
        hintKh: 'សំឡេងដំបូង /យូ/ (a / an)',
        acceptedAnswers: ['a'],
        displayAnswer: 'a',
        ruleTag: 'a/an by Sound',
        explanationEn: '"University" starts with consonant sound /juː/, so use "a".',
        explanationKh: '«university» ផ្តើមដោយសំឡេង /យូ/ ដូច្នេះប្រើ «a»។',
        arenaOptions: [
          { text: 'a', kh: 'a (សំឡេងព្យញ្ជនៈ /juː/)' },
          { text: 'an', kh: 'an' },
          { text: 'these', kh: 'these' },
          { text: 'those', kh: 'those' },
        ],
      },
      {
        id: 'apd1-f2',
        beforeBlank: 'It is ',
        afterBlank: ' honor to welcome you today.',
        hintEn: 'Silent "h" → vowel sound (a / an)',
        hintKh: 'អក្សរ h ស្ងៀម → សំឡេងស្រៈ (a / an)',
        acceptedAnswers: ['an'],
        displayAnswer: 'an',
        ruleTag: 'Silent "h"',
        explanationEn: '"Honor" starts with silent "h" (/ˈɒnər/), so use "an".',
        explanationKh: '«honor» មាន h ស្ងៀម ចេញសំឡេងស្រៈ ដូច្នេះប្រើ «an»។',
        arenaOptions: [
          { text: 'an', kh: 'an (h ស្ងៀម សំឡេងស្រៈ)' },
          { text: 'a', kh: 'a' },
          { text: 'these', kh: 'these' },
          { text: 'those', kh: 'those' },
        ],
      },
      {
        id: 'apd1-f3',
        beforeBlank: 'Two ',
        afterBlank: ' are reading books in the library. (plural of child)',
        hintEn: 'Irregular plural of "child"',
        hintKh: 'ពហុវចនៈមិនទៀងទាត់របស់ពាក្យ "child"',
        acceptedAnswers: ['children'],
        displayAnswer: 'children',
        ruleTag: 'Irregular Plural',
        explanationEn: 'The plural of "child" is "children" (never *childs).',
        explanationKh: 'ពហុវចនៈរបស់ «child» គឺ «children»។',
        arenaOptions: [
          { text: 'children', kh: 'children (ត្រឹមត្រូវ)' },
          { text: 'childs', kh: 'childs (ខុស)' },
          { text: 'childrens', kh: 'childrens (ខុស)' },
          { text: 'child', kh: 'child (ឯកវចនៈ)' },
        ],
      },
      {
        id: 'apd1-f4',
        beforeBlank: '',
        afterBlank: ' shoes over there across the hall belong to Dara. (far, plural)',
        hintEn: 'Far + plural demonstrative (This / That / These / Those)',
        hintKh: 'ឆ្ងាយ + ពហុវចនៈ (This / That / These / Those)',
        acceptedAnswers: ['those'],
        displayAnswer: 'Those',
        ruleTag: 'Demonstrative (Far Plural)',
        explanationEn: '"Over there" shows distance and "shoes" is plural, so use "Those".',
        explanationKh: '«over there» បង្ហាញថាឆ្ងាយ ហើយ «shoes» ជាពហុវចនៈ ដូច្នេះប្រើ «Those»។',
        arenaOptions: [
          { text: 'Those', kh: 'Those (ឆ្ងាយ + ពហុវចនៈ)' },
          { text: 'These', kh: 'These (ជិត + ពហុវចនៈ)' },
          { text: 'That', kh: 'That (ឆ្ងាយ + ឯកវចនៈ)' },
          { text: 'This', kh: 'This (ជិត + ឯកវចនៈ)' },
        ],
      },
      {
        id: 'apd1-f5',
        beforeBlank: 'We waited for ',
        afterBlank: ' hour before the train arrived.',
        hintEn: 'Silent "h" → vowel sound (a / an)',
        hintKh: 'អក្សរ h ស្ងៀម (a / an)',
        acceptedAnswers: ['an'],
        displayAnswer: 'an',
        ruleTag: 'Silent "h"',
        explanationEn: '"Hour" begins with silent "h" (/ˈaʊər/), so it takes "an hour".',
        explanationKh: '«hour» មាន h ស្ងៀម ផ្តើមដោយសំឡេងស្រៈ ដូច្នេះប្រើ «an hour»។',
        arenaOptions: [
          { text: 'an', kh: 'an (hour មាន h ស្ងៀម)' },
          { text: 'a', kh: 'a' },
          { text: 'the a', kh: 'the a' },
          { text: 'these', kh: 'these' },
        ],
      },
    ],
  },

  // =========================================================================
  // PART 2 — INTERMEDIATE: Quick Recap + f/fe->ves, Paired Nouns & Contrast with "the"
  // =========================================================================
  'lesson-articles-plurals-part-2': {
    id: 'lesson-articles-plurals-part-2',
    part: 2,
    level: 'intermediate',
    levelLabelEn: 'Part 2 · Intermediate Mastery',
    titleEn: 'Plurals (-f/-fe → -ves), Paired Nouns & Contrast with "The"',
    titleKh: 'ពហុវចនៈ (-f/-fe → -ves), នាមជាគូ និងការប្រៀបធៀបជាមួយ "The" (ភាគទី ២)',
    badgeTerms: ['-f/-fe → -ves', 'paired nouns', 'vs. the'],
    summaryEn:
      'Quick recap of Part 1, then master -f/-fe → -ves plurals, always-plural paired nouns (glasses, headphones), and how a/an & demonstratives contrast with "the".',
    summaryKh:
      'រំលឹកឡើងវិញភាគទី ១ រួចសិក្សាពហុវចនៈ -f/-fe → -ves នាមជាគូ (glasses, headphones) និងការប្រៀបធៀបជាមួយ "the"។',
    theLinks: [
      {
        lessonId: 'lesson-articles-part-2',
        labelEn: 'Linked Lesson: "The" & Zero Article (Part 2)',
        labelKh: 'ភ្ជាប់ទៅមេរៀន "the" (ភាគទី ២)',
      },
    ],
    recap: {
      titleEn: 'Quick Recap of Part 1 (Basics)',
      titleKh: 'រំលឹកសង្ខេបពីភាគទី ១ (មូលដ្ឋាន)',
      bullets: [
        {
          en: 'a/an follows SOUND: a university (/juː/), a uniform vs. an umbrella (/ʌ/), an hour & an honor (silent h).',
          kh: 'a/an តាមសំឡេង៖ a university, a uniform ទល់នឹង an umbrella, an hour, an honor (h ស្ងៀម)។',
        },
        {
          en: 'Basic plurals: -s/-es/-ies, irregulars (man→men, child→children, foot→feet), and same-form (fish, sheep).',
          kh: 'ពហុវចនៈមូលដ្ឋាន៖ -s/-es/-ies, មិនទៀងទាត់ (men, children, feet) និងរូបដដែល (fish, sheep)។',
        },
        {
          en: 'Demonstratives: this/that/these/those act as Adjectives before a noun ("This pen is...") or Pronouns alone ("This is...").',
          kh: 'Demonstratives៖ this/that/these/those ជាគុណនាមមុខនាម ឬជាសព្វនាមឈរតែឯង។',
        },
      ],
      links: [
        {
          lessonId: 'lesson-articles-plurals-part-1',
          labelEn: 'Review Part 1',
          labelKh: 'មើលភាគទី ១ ឡើងវិញ',
        },
        {
          lessonId: 'lesson-articles-part-1',
          labelEn: '"the" Part 1',
          labelKh: 'មេរៀន "the" ភាគ ១',
        },
        {
          lessonId: 'lesson-articles-part-2',
          labelEn: '"the" Part 2',
          labelKh: 'មេរៀន "the" ភាគ ២',
        },
      ],
    },
    sections: [
      {
        id: 'apd-p2-f-fe-ves',
        number: 1,
        titleEn: 'Nouns Ending in -f / -fe → -ves (+ Exceptions)',
        titleKh: 'នាមចុង -f / -fe ប្តូរជា -ves (និងករណីលើកលែង)',
        introEn:
          'Many nouns ending in -f or -fe drop the f/fe and add -ves in the plural—but watch out for common -fs exceptions!',
        introKh:
          'នាមជាច្រើនដែលបញ្ចប់ដោយ -f ឬ -fe ត្រូវប្តូរជា -ves ក្នុងទម្រង់ពហុវចនៈ — ប៉ុន្តែត្រូវប្រយ័ត្នករណីលើកលែងមួយចំនួនដែលថែម -s!',
        tone: 'amber',
        icon: 'layers',
        subCards: [
          {
            labelEn: '-f → -ves',
            labelKh: 'នាមចុង -f ប្តូរជា -ves',
            icon: 'sparkles',
            formula: 'leaf→leaves · wolf→wolves · shelf→shelves',
            detailEn: 'Common -f words change -f to -ves: leaf/leaves, wolf/wolves, loaf/loaves, half/halves, thief/thieves.',
            detailKh: 'ពាក្យចុង -f ជាច្រើនប្តូរជា -ves៖ leaf→leaves, wolf→wolves, shelf→shelves, half→halves។',
            exampleEn: 'Autumn leaves cover the ground. Put the books on the shelves.',
            exampleKh: 'ស្លឹកឈើរដូវស្លឹកឈើជ្រុះគ្របលើដី។ ដាក់សៀវភៅលើធ្នើរទាំងនោះ។',
            highlights: ['leaves', 'shelves'],
          },
          {
            labelEn: '-fe → -ves',
            labelKh: 'នាមចុង -fe ប្តូរជា -ves',
            icon: 'check',
            formula: 'knife→knives · life→lives · wife→wives',
            detailEn: 'Drop the -fe and add -ves: knife → knives, life → lives, wife → wives.',
            detailKh: 'លុប -fe ចោល រួចថែម -ves៖ knife → knives, life → lives, wife → wives។',
            exampleEn: 'Those kitchen knives are very sharp.',
            exampleKh: 'កាំបិតផ្ទះបាយទាំងនោះមុតណាស់។',
            highlights: ['knives'],
          },
          {
            labelEn: 'Exceptions: Keep -f + -s',
            labelKh: 'ករណីលើកលែង៖ រក្សា -f រួចថែម -s',
            icon: 'flask',
            formula: 'roof→roofs · chef→chefs · cliff→cliffs · chief→chiefs',
            detailEn: 'Do NOT change these to -ves! They simply add -s: roofs, chefs, cliffs, chiefs, beliefs.',
            detailKh: 'ពាក្យទាំងនេះមិនប្តូរជា -ves ទេ — គ្រាន់តែថែម -s៖ roofs, chefs, cliffs, chiefs។',
            exampleEn: 'The roofs of those houses were repaired by two chefs’ friends.',
            exampleKh: 'ដំបូលផ្ទះទាំងនោះត្រូវបានជួសជុល។',
            highlights: ['roofs'],
          },
          {
            labelEn: 'Agreement with Demonstratives',
            labelKh: 'ការផ្គូផ្គងជាមួយ these / those',
            icon: 'pointer',
            formula: 'this knife → these knives  |  that leaf → those leaves',
            detailEn: 'Remember to switch both the demonstrative AND the noun to plural together!',
            detailKh: 'ត្រូវប្តូរទាំងពាក្យចង្អុល និងនាមទៅជាពហុវចនៈព្រមគ្នា!',
            exampleEn: 'This loaf is warm, and those loaves are fresh too.',
            exampleKh: 'នំប៉័ងដុំនេះក្តៅ ហើយដុំទាំងនោះក៏ថ្មីដែរ។',
            highlights: ['This', 'those', 'loaves'],
          },
        ],
      },
      {
        id: 'apd-p2-paired-nouns',
        number: 2,
        titleEn: 'Paired Nouns (glasses, headphones, scissors)',
        titleKh: 'នាមជាគូដែលតែងតែជាពហុវចនៈ (glasses, headphones)',
        introEn:
          'Items with two joined parts (like glasses and headphones) are ALWAYS plural—never use "a/an" or "this/that" directly before them!',
        introKh:
          'វត្ថុដែលមានផ្នែកពីរផ្គុំគ្នា (ដូចជាវ៉ែនតា និងកាស) តែងតែប្រើជាទម្រង់ពហុវចនៈ — ហាមដាក់ a/an ឬ this/that នៅមុខវាផ្ទាល់!',
        tone: 'sky',
        icon: 'glasses',
        subCards: [
          {
            labelEn: 'glasses & headphones (Always Plural)',
            labelKh: 'glasses & headphones (ពហុវចនៈជានិច្ច)',
            icon: 'glasses',
            formula: 'these / those / the + glasses / headphones + ARE',
            detailEn: 'Say "these glasses", "my headphones", "are they?"—NEVER *a glasses or *this headphones.',
            detailKh: 'ត្រូវនិយាយ «these glasses», «my headphones» + កិរិយាសព្ទ «are» (មិនមែន *a glasses ទេ)។',
            exampleEn: 'Where are my glasses? Those headphones are wireless.',
            exampleKh: 'តើវ៉ែនតារបស់ខ្ញុំនៅឯណា? កាសទាំងនោះជាកាសឥតខ្សែ។',
            highlights: ['glasses', 'Those', 'headphones'],
          },
          {
            labelEn: 'Other Common Paired Nouns',
            labelKh: 'នាមជាគូផ្សេងទៀត',
            icon: 'layers',
            formula: 'scissors · jeans · trousers · shorts · sunglasses',
            detailEn: 'All two-part tools and clothing take plural verbs (are/were) and plural demonstratives (these/those).',
            detailKh: 'ឧបករណ៍ និងសម្លៀកបំពាក់មានពីរផ្នែកទាំងអស់ប្រើកិរិយាសព្ទពហុវចនៈ (are/were) និង these/those។',
            exampleEn: 'These scissors are sharp, and those jeans fit well.',
            exampleKh: 'កន្ត្រៃនេះមុត ហើយខោខូវប៊យនោះសមល្មមណាស់។',
            highlights: ['These', 'scissors', 'those', 'jeans'],
          },
          {
            labelEn: 'Counting with "a pair of ..."',
            labelKh: 'ការរាប់ដោយប្រើ "a pair of ..."',
            icon: 'scale',
            formula: 'a pair of glasses IS  |  two pairs of headphones ARE',
            detailEn: 'To count 1 item, use "a pair of glasses" (singular verb "is" agrees with "pair"). For 2+, use "two pairs of".',
            detailKh: 'ដើម្បីរាប់ចំនួន ១ ប្រើ «a pair of glasses» (+ is)។ សម្រាប់ ២ ឡើងទៅប្រើ «two pairs of...» (+ are)។',
            exampleEn: 'I bought a pair of headphones. This pair of glasses is light.',
            exampleKh: 'ខ្ញុំបានទិញកាសមួយ។ វ៉ែនតាមួយនេះស្រាលណាស់។',
            highlights: ['a', 'This'],
          },
          {
            labelEn: 'Pronoun Check with Paired Nouns',
            labelKh: 'ប្រើជាសព្វនាមជំនួសនាមជាគូ',
            icon: 'pointer',
            formula: 'These are mine. / Can I borrow them?',
            detailEn: 'Replace "glasses" or "headphones" with plural pronouns: "they / them / these / those" (NOT *it)!',
            detailKh: 'ជំនួស glasses ឬ headphones ដោយពាក្យពហុវចនៈ «they / them / these / those» (មិនមែន *it ទេ)!',
            exampleEn: 'I lost my glasses. Have you seen them? Yes, these are yours.',
            exampleKh: 'ខ្ញុំបាត់វ៉ែនតាហើយ។ តើអ្នកឃើញវាទេ? បាទ ទាំងនេះជារបស់អ្នក។',
            highlights: ['glasses', 'these'],
          },
        ],
      },
      {
        id: 'apd-p2-contrast-the',
        number: 3,
        titleEn: 'Contrast: a/an, Demonstratives & Plurals vs. "the"',
        titleKh: 'ប្រៀបធៀប៖ a/an, Demonstratives និងពហុវចនៈ ទល់នឹង "the"',
        introEn:
          'Understand when to use "the" (known/defined), "a/an" (any one singular), "this/that/these/those" (pointing distance), or Zero Article (∅ general plural).',
        introKh:
          'យល់ច្បាស់ពេលណាត្រូវប្រើ «the» (ដឹងជាក់លាក់) «a/an» (មួយណាក៏បាន) «this/that/these/those» (ចង្អុលចម្ងាយ) និង Zero Article (∅ ពហុវចនៈទូទៅ)។',
        tone: 'pink',
        icon: 'compare',
        subCards: [
          {
            labelEn: 'a/an vs. the (Singular)',
            labelKh: 'a/an ទល់នឹង the (ឯកវចនៈ)',
            icon: 'compare',
            formula: 'a/an (any 1)  vs.  the (exact known 1)',
            detailEn: 'Use "a/an" when it could be any one; use "the" when both people know which exact one.',
            detailKh: 'ប្រើ «a/an» ពេលមួយណាក៏បាន និងប្រើ «the» ពេលទាំងពីរនាក់ដឹងច្បាស់ថាមួយណា។',
            exampleEn: 'Bring a knife from the drawer. → Pass me the knife next to the plates.',
            exampleKh: 'យកកាំបិតមួយមក។ → ហុចកាំបិតនៅក្បែរចាននោះមកខ្ញុំ។',
            highlights: ['a', 'the'],
          },
          {
            labelEn: 'this/these vs. the (Pointing vs. Known)',
            labelKh: 'this/these ទល់នឹង the (ចង្អុល ទល់នឹង ដឹងដូចគ្នា)',
            icon: 'pointer',
            formula: 'these/those (near/far)  vs.  the (defined/shared)',
            detailEn: 'Use this/these/those to point by distance; use "the" when identifying by shared context or a phrase.',
            detailKh: 'ប្រើ this/these/those ដើម្បីចង្អុលជិត/ឆ្ងាយ រីឯ «the» បញ្ជាក់វត្ថុជាក់លាក់តាមបរិបទឬឃ្លាបន្ថែម។',
            exampleEn: 'These headphones are mine. vs. The headphones on the desk are broken.',
            exampleKh: 'កាសទាំងនេះជារបស់ខ្ញុំ (ចង្អុល) ទល់នឹង កាសនៅលើតុនោះខូចហើយ (បញ្ជាក់ទីតាំង)។',
            highlights: ['These', 'The'],
          },
          {
            labelEn: 'Zero Article (∅) vs. the (Plurals)',
            labelKh: 'Zero Article (∅) ទល់នឹង the (ពហុវចនៈ)',
            icon: 'scale',
            formula: '∅ Plural (all in general)  vs.  the + Plural (specific group)',
            detailEn: 'General truths about plural nouns take NO article (∅). Specific plural groups take "the".',
            detailKh: 'និយាយជាទូទៅពីនាមពហុវចនៈមិនប្រើ article ទេ (∅)។ បើសំដៅក្រុមជាក់លាក់ ត្រូវប្រើ «the»។',
            exampleEn: 'Wolves hunt in packs. vs. The wolves in this park are safe.',
            exampleKh: 'ឆ្កែព្រៃប្រមាញ់ជាហ្វូង (ទូទៅ) ទល់នឹង ឆ្កែព្រៃក្នុងឧទ្យាននេះមានសុវត្ថិភាព (ជាក់លាក់)។',
            highlights: ['The'],
          },
          {
            labelEn: 'Link to "the" (Part 2 Rules)',
            labelKh: 'ភ្ជាប់ទៅក្បួន "the" (ភាគទី ២)',
            icon: 'link',
            formula: 'a pair of headphones → the headphones · play the guitar',
            detailEn: 'Remember from "the" Part 2: superlatives ("the best headphones") and instruments ("the piano") also take "the".',
            detailKh: 'ភ្ជាប់ជាមួយមេរៀន "the" ភាគ ២៖ កម្រិតខ្ពស់បំផុត (the best headphones) និងឧបករណ៍ភ្លេងប្រើ «the»។',
            exampleEn: 'These are the best headphones in the studio.',
            exampleKh: 'ទាំងនេះគឺជាកាសល្អបំផុតនៅក្នុងស្ទូឌីយោ។',
            highlights: ['These', 'the'],
          },
        ],
        exampleSummary: {
          labelEn: 'Mint Contrast Check: General vs. Pointing vs. Specific "the"',
          labelKh: 'ឧទាហរណ៍ប្រៀបធៀប៖ ទូទៅ ទល់នឹង ចង្អុល ទល់នឹង "the"',
          lines: [
            {
              badge: 'Paired Noun',
              en: 'I need a pair of glasses. → These glasses help me read. → The glasses on the shelf are new.',
              kh: 'a pair of glasses (ទូទៅ) → These glasses (ចង្អុលជិត) → The glasses on the shelf (ជាក់លាក់)។',
              highlights: ['a', 'These', 'The'],
            },
            {
              badge: '-ves Plural',
              en: 'Trees drop leaves in autumn. → Those leaves look golden. → The leaves in our garden are dry.',
              kh: 'leaves (ទូទៅ ∅) → Those leaves (ចង្អុលឆ្ងាយ) → The leaves in our garden (ជាក់លាក់)។',
              highlights: ['Those', 'The'],
            },
          ],
        },
      },
    ],
    mcQuiz: [
      {
        id: 'apd2-q1',
        promptEn: 'What are the correct plurals of "leaf" and "knife"?',
        promptKh: 'តើពហុវចនៈត្រឹមត្រូវរបស់ "leaf" និង "knife" គឺអ្វី?',
        options: [
          { key: 'A', en: 'leafs / knifes', kh: 'leafs / knifes' },
          { key: 'B', en: 'leaves / knives', kh: 'leaves / knives (-f/-fe → -ves)' },
          { key: 'C', en: 'leavs / knivs', kh: 'leavs / knivs' },
          { key: 'D', en: 'leaves / knifes', kh: 'leaves / knifes' },
        ],
        correctKey: 'B',
        explanationEn: 'Both "leaf" (-f) and "knife" (-fe) change to -ves: "leaves" and "knives".',
        explanationKh: 'ទាំង «leaf» និង «knife» ប្តូរជា -ves គឺ «leaves» និង «knives»។',
      },
      {
        id: 'apd2-q2',
        promptEn: 'Which word is an EXCEPTION that takes -s (NOT -ves)?',
        promptKh: 'តើពាក្យណាជាករណីលើកលែងដែលថែម -s (មិនមែន -ves)?',
        options: [
          { key: 'A', en: 'wolf → wolves', kh: 'wolf → wolves' },
          { key: 'B', en: 'shelf → shelves', kh: 'shelf → shelves' },
          { key: 'C', en: 'roof → roofs', kh: 'roof → roofs (លើកលែង)' },
          { key: 'D', en: 'life → lives', kh: 'life → lives' },
        ],
        correctKey: 'C',
        explanationEn: '"Roof" is a key exception: its plural is "roofs" (never *rooves).',
        explanationKh: '«roof» ជាករណីលើកលែង៖ ពហុវចនៈគឺ «roofs»។',
      },
      {
        id: 'apd2-q3',
        promptEn: 'Choose the correct sentence with "glasses":',
        promptKh: 'ជ្រើសរើសប្រយោគត្រឹមត្រូវជាមួយ "glasses"៖',
        options: [
          { key: 'A', en: 'Where is my glasses?', kh: 'Where is (ខុស)' },
          { key: 'B', en: 'I bought a new glasses yesterday.', kh: 'a new glasses (ខុស)' },
          { key: 'C', en: 'These glasses are very comfortable.', kh: 'These glasses are (ត្រឹមត្រូវ)' },
          { key: 'D', en: 'This glasses looks stylish.', kh: 'This glasses looks (ខុស)' },
        ],
        correctKey: 'C',
        explanationEn: 'Paired nouns like "glasses" take plural demonstratives ("these/those") and plural verbs ("are").',
        explanationKh: 'នាមជាគូដូចជា «glasses» ត្រូវប្រើ «these/those» និងកិរិយាសព្ទ «are»។',
      },
      {
        id: 'apd2-q4',
        promptEn: 'How do you count ONE item of "headphones"?',
        promptKh: 'តើយើងរាប់ "headphones" ចំនួន ១ ដោយរបៀបណា?',
        options: [
          { key: 'A', en: 'a headphones', kh: 'a headphones (ខុស)' },
          { key: 'B', en: 'an headphone', kh: 'an headphone (ខុស)' },
          { key: 'C', en: 'a pair of headphones', kh: 'a pair of headphones (ត្រឹមត្រូវ)' },
          { key: 'D', en: 'one headphone pair are', kh: 'one headphone pair are (ខុស)' },
        ],
        correctKey: 'C',
        explanationEn: 'Use "a pair of headphones" (with a singular verb: "A pair of headphones is on the desk").',
        explanationKh: 'ប្រើ «a pair of headphones» ដើម្បីរាប់ចំនួន ១ (ប្រើកិរិយាសព្ទឯកវចនៈ «is» តាមពាក្យ pair)។',
      },
      {
        id: 'apd2-q5',
        promptEn: 'Which verb agrees with "This pair of glasses"?',
        promptKh: 'តើកិរិយាសព្ទណាត្រូវជាមួយ "This pair of glasses"?',
        options: [
          { key: 'A', en: 'This pair of glasses are expensive.', kh: 'are (ខុស)' },
          { key: 'B', en: 'This pair of glasses is expensive.', kh: 'is (ត្រូវតាម pair)' },
          { key: 'C', en: 'This pair of glasses were broken.', kh: 'were (ខុស)' },
          { key: 'D', en: 'This pair of glasses have arrived.', kh: 'have (ខុស)' },
        ],
        correctKey: 'B',
        explanationEn: 'The head noun is singular "pair", so use the singular verb "is".',
        explanationKh: 'នាមស្នូលគឺពាក្យ «pair» (ឯកវចនៈ) ដូច្នេះត្រូវប្រើកិរិយាសព្ទ «is»។',
      },
      {
        id: 'apd2-q6',
        promptEn: 'Compare "these" vs. "the": "___ headphones here on my desk are mine, and ___ headphones you left in Room 2 are yours."',
        promptKh: 'ប្រៀបធៀប "these" ទល់នឹង "the"៖ "___ headphones here on my desk are mine, and ___ headphones you left in Room 2 are yours."',
        options: [
          { key: 'A', en: 'This / a', kh: 'This / a' },
          { key: 'B', en: 'These / the', kh: 'These (នៅទីនេះ) / the (កំណត់ជាក់លាក់)' },
          { key: 'C', en: 'A / an', kh: 'A / an' },
          { key: 'D', en: 'That / those', kh: 'That / those' },
        ],
        correctKey: 'B',
        explanationEn: '"These" points to headphones right here near you; "the" specifies the exact ones defined by "you left in Room 2".',
        explanationKh: '«These» ចង្អុលកាសនៅជិតដៃ រីឯ «the» បញ្ជាក់កាសជាក់លាក់ដែលអ្នកភ្លេចក្នុងបន្ទប់លេខ ២។',
      },
      {
        id: 'apd2-q7',
        promptEn: 'Choose General (∅) vs. Specific ("the"): "___ wolves live in forests, but ___ wolves in that photo look calm."',
        promptKh: 'ជ្រើសរើស ទូទៅ (∅) ទល់នឹង ជាក់លាក់ ("the")៖ "___ wolves live in forests, but ___ wolves in that photo look calm."',
        options: [
          { key: 'A', en: 'The / ∅', kh: 'The / ∅' },
          { key: 'B', en: '∅ / the', kh: '∅ (ទូទៅ) / the (ក្នុងរូបភាពនោះ)' },
          { key: 'C', en: 'A / the', kh: 'A / the' },
          { key: 'D', en: 'These / a', kh: 'These / a' },
        ],
        correctKey: 'B',
        explanationEn: 'General plural statements take Zero Article (∅), while specific plurals defined by a phrase ("in that photo") take "the".',
        explanationKh: 'នាមពហុវចនៈន័យទូទៅប្រើ Zero Article (∅) រីឯនាមបញ្ជាក់ជាក់លាក់ («in that photo») ប្រើ «the»។',
      },
      {
        id: 'apd2-q8',
        promptEn: 'Replace the underlined noun: "I cannot find my scissors. Did you move ___?"',
        promptKh: 'ជំនួសនាម "my scissors"៖ "I cannot find my scissors. Did you move ___?"',
        options: [
          { key: 'A', en: 'it', kh: 'it (ខុស)' },
          { key: 'B', en: 'this', kh: 'this (ខុស)' },
          { key: 'C', en: 'them', kh: 'them (ត្រឹមត្រូវ — ពហុវចនៈ)' },
          { key: 'D', en: 'a pair', kh: 'a pair (មិនពេញលេញ)' },
        ],
        correctKey: 'C',
        explanationEn: '"Scissors" is always plural, so replace it with the plural object pronoun "them" (not "it").',
        explanationKh: '«scissors» ជាពហុវចនៈជានិច្ច ដូច្នេះត្រូវជំនួសដោយ «them» (មិនមែន it ទេ)។',
      },
      {
        id: 'apd2-q9',
        promptEn: 'Which sentence is 100% grammatically correct?',
        promptKh: 'តើប្រយោគណាត្រឹមត្រូវតាមវេយ្យាករណ៍ ១០០%?',
        options: [
          { key: 'A', en: 'The thieves hid behind the shelves.', kh: 'thieves / shelves (ត្រឹមត្រូវ)' },
          { key: 'B', en: 'The thiefs hid behind the shelfs.', kh: 'thiefs / shelfs (ខុស)' },
          { key: 'C', en: 'Those thiefs broke two rooves.', kh: 'thiefs / rooves (ខុស)' },
          { key: 'D', en: 'This shelves hold heavy books.', kh: 'This shelves (ខុស)' },
        ],
        correctKey: 'A',
        explanationEn: 'thief → thieves and shelf → shelves both follow the -f → -ves rule.',
        explanationKh: 'ទាំង thief → thieves និង shelf → shelves សុទ្ធតែប្តូរ -f ជា -ves។',
      },
      {
        id: 'apd2-q10',
        promptEn: 'Contrast "a/an" vs. "the": "Please bring ___ pair of scissors. Use ___ scissors on the top shelf."',
        promptKh: 'ប្រៀបធៀប "a/an" ទល់នឹង "the"៖ "Please bring ___ pair of scissors. Use ___ scissors on the top shelf."',
        options: [
          { key: 'A', en: 'the / a', kh: 'the / a' },
          { key: 'B', en: 'a / the', kh: 'a (pair) / the (ជាក់លាក់លើធ្នើរ)' },
          { key: 'C', en: 'an / the', kh: 'an / the' },
          { key: 'D', en: 'a / a', kh: 'a / a' },
        ],
        correctKey: 'B',
        explanationEn: '"a pair of scissors" introduces the tool generally, then "the scissors on the top shelf" identifies the exact pair.',
        explanationKh: '«a pair of scissors» ជាសំណើទូទៅ បន្ទាប់មក «the scissors on the top shelf» បញ្ជាក់កន្ត្រៃជាក់លាក់។',
      },
      {
        id: 'apd2-q11',
        promptEn: 'Which superlative + paired noun sentence properly connects to "the" Part 2 rules?',
        promptKh: 'តើប្រយោគណាភ្ជាប់នាមជាគូជាមួយក្បួន "the" (ភាគទី ២) បានត្រឹមត្រូវ?',
        options: [
          { key: 'A', en: 'These are best headphones in shop.', kh: 'ខ្វះ the' },
          { key: 'B', en: 'These are the best headphones in the shop.', kh: 'These + the best headphones (ត្រឹមត្រូវ)' },
          { key: 'C', en: 'This is a best headphones in the shop.', kh: 'This + a best headphones (ខុស)' },
          { key: 'D', en: 'Those is the best headphone.', kh: 'Those is (ខុស)' },
        ],
        correctKey: 'B',
        explanationEn: 'Superlatives ("the best") require "the", and "headphones" requires plural "These are".',
        explanationKh: 'កម្រិតខ្ពស់បំផុត («the best») ត្រូវប្រើ «the» ហើយ «headphones» ត្រូវប្រើ «These are»។',
      },
    ],
    fillQuiz: [
      {
        id: 'apd2-f1',
        beforeBlank: 'In autumn, red and gold ',
        afterBlank: ' fall from the trees. (plural of leaf)',
        hintEn: '-f → -ves plural of "leaf"',
        hintKh: 'ពហុវចនៈរបស់ "leaf" (-f → -ves)',
        acceptedAnswers: ['leaves'],
        displayAnswer: 'leaves',
        ruleTag: '-f → -ves',
        explanationEn: '"Leaf" changes -f to -ves → "leaves".',
        explanationKh: 'ពាក្យ «leaf» ប្តូរ -f ទៅជា -ves គឺ «leaves»។',
        arenaOptions: [
          { text: 'leaves', kh: 'leaves (ត្រឹមត្រូវ)' },
          { text: 'leafs', kh: 'leafs (ខុស)' },
          { text: 'leavs', kh: 'leavs (ខុស)' },
          { text: 'leafes', kh: 'leafes (ខុស)' },
        ],
      },
      {
        id: 'apd2-f2',
        beforeBlank: 'The workers repaired all the ',
        afterBlank: ' after the storm. (plural of roof)',
        hintEn: 'Exception! Just add -s to "roof"',
        hintKh: 'ករណីលើកលែង! ថែម -s លើ "roof"',
        acceptedAnswers: ['roofs'],
        displayAnswer: 'roofs',
        ruleTag: 'Exception (-fs)',
        explanationEn: '"Roof" is an exception to -ves; its plural is "roofs".',
        explanationKh: '«roof» ជាករណីលើកលែង — ពហុវចនៈគឺ «roofs»។',
        arenaOptions: [
          { text: 'roofs', kh: 'roofs (ត្រឹមត្រូវ)' },
          { text: 'rooves', kh: 'rooves (ខុស)' },
          { text: 'roofes', kh: 'roofes (ខុស)' },
          { text: 'rooveses', kh: 'rooveses (ខុស)' },
        ],
      },
      {
        id: 'apd2-f3',
        beforeBlank: 'Put ',
        afterBlank: ' glasses on the table right here. (near, plural)',
        hintEn: 'Near + plural demonstrative (this / that / these / those)',
        hintKh: 'ជិត + ពហុវចនៈ (this / that / these / those)',
        acceptedAnswers: ['these'],
        displayAnswer: 'these',
        ruleTag: 'Paired Noun + Demonstrative',
        explanationEn: '"Glasses" is always plural and "right here" is near, so use "these".',
        explanationKh: '«glasses» ជាពហុវចនៈជានិច្ច ហើយ «right here» នៅជិត ដូច្នេះប្រើ «these»។',
        arenaOptions: [
          { text: 'these', kh: 'these (ជិត + ពហុវចនៈ)' },
          { text: 'this', kh: 'this (ឯកវចនៈ)' },
          { text: 'that', kh: 'that (ឆ្ងាយ + ឯកវចនៈ)' },
          { text: 'a', kh: 'a (ឯកវចនៈ)' },
        ],
      },
      {
        id: 'apd2-f4',
        beforeBlank: 'She bought ',
        afterBlank: ' pair of headphones for online classes.',
        hintEn: 'Count 1 paired item (a / an / these)',
        hintKh: 'រាប់កាស ១ (a / an / these)',
        acceptedAnswers: ['a'],
        displayAnswer: 'a',
        ruleTag: 'Counting Paired Nouns',
        explanationEn: 'Use "a pair of headphones" to express one unit.',
        explanationKh: 'ប្រើ «a pair of headphones» ដើម្បីប្រាប់ចំនួន ១។',
        arenaOptions: [
          { text: 'a', kh: 'a (pair of headphones)' },
          { text: 'an', kh: 'an' },
          { text: 'these', kh: 'these' },
          { text: 'those', kh: 'those' },
        ],
      },
      {
        id: 'apd2-f5',
        beforeBlank: 'Please hand me ',
        afterBlank: ' headphones you used yesterday.',
        hintEn: 'Specific item known to both (the / a / an)',
        hintKh: 'កាសជាក់លាក់ដែលដឹងដូចគ្នា (the / a / an)',
        acceptedAnswers: ['the'],
        displayAnswer: 'the',
        ruleTag: 'Contrast with "the"',
        explanationEn: '"you used yesterday" makes the headphones specific, so use "the".',
        explanationKh: 'ឃ្លា «you used yesterday» បញ្ជាក់កាសជាក់លាក់ ដូច្នេះប្រើ «the»។',
        arenaOptions: [
          { text: 'the', kh: 'the (កាសជាក់លាក់)' },
          { text: 'a', kh: 'a' },
          { text: 'an', kh: 'an' },
          { text: 'this', kh: 'this' },
        ],
      },
    ],
  },

  // =========================================================================
  // PART 3 — ADVANCED: Quick Recap + Academic / Latin-Greek Plurals + "the"
  // =========================================================================
  'lesson-articles-plurals-part-3': {
    id: 'lesson-articles-plurals-part-3',
    part: 3,
    level: 'advanced',
    levelLabelEn: 'Part 3 · Advanced Academic',
    titleEn: 'Academic & Latin–Greek Plurals + Determiners with "The"',
    titleKh: 'ពហុវចនៈបែបសិក្សា ឡាតាំង-ក្រិក និងការប្រើជាមួយ "The" (ភាគទី ៣)',
    badgeTerms: ['diagnoses / analyses', 'phenomena / oxen', 'indices / appendices'],
    summaryEn:
      'Quick recap of Parts 1–2, then master academic plurals (diagnosis→diagnoses, analysis→analyses, oxen, syllabi/syllabuses, phenomena, crises, axes, indices/indexes, appendices/appendixes) with accurate determiner & "the" agreement.',
    summaryKh:
      'រំលឹកភាគទី ១–២ រួចស្វែងយល់ពហុវចនៈកម្រិតសិក្សា (diagnosis→diagnoses, analysis→analyses, oxen, syllabi/syllabuses, phenomena, crises, axes, indices/indexes, appendices/appendixes) និងការផ្គូផ្គងជាមួយ a/an, these/those និង "the"។',
    theLinks: [
      {
        lessonId: 'lesson-articles-part-3',
        labelEn: 'Linked Lesson: Advanced "The" (Part 3)',
        labelKh: 'ភ្ជាប់ទៅមេរៀន "the" (ភាគទី ៣)',
      },
    ],
    recap: {
      titleEn: 'Quick Recap of Parts 1 & 2',
      titleKh: 'រំលឹកសង្ខេបពីភាគទី ១ និង ភាគទី ២',
      bullets: [
        {
          en: 'Part 1: a/an by sound (a university, an hour, an honor); basic plurals (-s/-es/-ies, men, children, feet, fish/sheep); this/that/these/those (Adj vs. Pronoun).',
          kh: 'ភាគ ១៖ a/an តាមសំឡេង; ពហុវចនៈមូលដ្ឋាន; និង this/that/these/those (គុណនាម ទល់នឹង សព្វនាម)។',
        },
        {
          en: 'Part 2: -f/-fe → -ves (leaves, knives vs. roofs); always-plural paired nouns (these glasses, a pair of headphones); contrast with "the" vs. Zero Article (∅).',
          kh: 'ភាគ ២៖ -f/-fe → -ves; នាមជាគូ (glasses, headphones); និងការប្រៀបធៀបជាមួយ «the» និង Zero Article (∅)។',
        },
      ],
      links: [
        {
          lessonId: 'lesson-articles-plurals-part-1',
          labelEn: 'Part 1',
          labelKh: 'ភាគទី ១',
        },
        {
          lessonId: 'lesson-articles-plurals-part-2',
          labelEn: 'Part 2',
          labelKh: 'ភាគទី ២',
        },
        {
          lessonId: 'lesson-articles-part-3',
          labelEn: '"the" Part 3',
          labelKh: 'មេរៀន "the" ភាគ ៣',
        },
      ],
    },
    sections: [
      {
        id: 'apd-p3-greek-is-es',
        number: 1,
        titleEn: 'Greek -is → -es Plurals (Fix: diagnosis vs. analysis)',
        titleKh: 'ពហុវចនៈក្រិក -is → -es (កែតម្រូវ diagnosis ទល់នឹង analysis)',
        introEn:
          'Academic nouns ending in -is (/ɪs/) change to -es (/iːz/) in the plural—never add *-es after -is (*diagnosises / *analysises are errors!).',
        introKh:
          'នាមសិក្សាដែលបញ្ចប់ដោយ -is (/ɪs/) ត្រូវប្តូរជា -es (/iːz/) ក្នុងពហុវចនៈ — ហាមថែម -es ពីលើ -is ដូចជា *diagnosises ឬ *analysises ជាដាច់ខាត!',
        tone: 'amber',
        icon: 'flask',
        subCards: [
          {
            labelEn: 'Fix: diagnosis → diagnoses',
            labelKh: 'កែតម្រូវ៖ diagnosis → diagnoses',
            icon: 'check',
            formula: 'a diagnosis (/ɪs/) → two diagnoses (/iːz/)',
            detailEn:
              'Singular "diagnosis" ends in -sis; plural is "diagnoses" (NOT *diagnosises or *diagnosies).',
            detailKh:
              'ឯកវចនៈ «diagnosis» បញ្ចប់ដោយ -sis ហើយពហុវចនៈគឺ «diagnoses» (មិនមែន *diagnosises ទេ)។',
            exampleEn: 'The doctor gave an accurate diagnosis. Those two diagnoses match.',
            exampleKh: 'វេជ្ជបណ្ឌិតបានផ្តល់រោគវិនិច្ឆ័យត្រឹមត្រូវមួយ។ រោគវិនិច្ឆ័យទាំងពីរនោះដូចគ្នា។',
            highlights: ['an', 'Those', 'diagnoses'],
          },
          {
            labelEn: 'Fix: analysis → analyses',
            labelKh: 'កែតម្រូវ៖ analysis → analyses',
            icon: 'sparkles',
            formula: 'an analysis (/ɪs/) → the analyses (/iːz/)',
            detailEn:
              'Singular "analysis" takes "an" (vowel sound); plural is "analyses" (NOT *analysises or *analysies).',
            detailKh:
              'ឯកវចនៈ «analysis» ប្រើ «an» (សំឡេងស្រៈ) ហើយពហុវចនៈគឺ «analyses» (មិនមែន *analysises ទេ)។',
            exampleEn: 'An analysis takes time, and the analyses in this paper are thorough.',
            exampleKh: 'ការវិភាគមួយត្រូវការពេល ហើយការវិភាគទាំងឡាយក្នុងឯកសារនេះលម្អិតណាស់។',
            highlights: ['An', 'the', 'analyses'],
          },
          {
            labelEn: 'crisis → crises',
            labelKh: 'crisis → crises (វិបត្តិ)',
            icon: 'compare',
            formula: 'a crisis → several crises / the crises',
            detailEn: 'Follows the same -is → -es pattern: crisis → crises (also thesis→theses, basis→bases).',
            detailKh: 'តាមក្បួនដូចគ្នា -is → -es៖ crisis → crises (រួមទាំង thesis→theses, basis→bases)។',
            exampleEn: 'The country survived two economic crises over that decade.',
            exampleKh: 'ប្រទេសបានឆ្លងកាត់វិបត្តិសេដ្ឋកិច្ចចំនួនពីរក្នុងទសវត្សរ៍នោះ។',
            highlights: ['The', 'crises'],
          },
          {
            labelEn: 'axis → axes',
            labelKh: 'axis → axes (អ័ក្ស)',
            icon: 'scale',
            formula: 'an axis → the x and y axes (/ˈæksiːz/)',
            detailEn: 'Singular "an axis" takes "an"; plural is "axes" (pronounced /ˈæksiːz/ on charts and in geometry).',
            detailKh: 'ឯកវចនៈ «an axis» ប្រើ «an» ហើយពហុវចនៈគឺ «axes» (អាន /អ៊ែក-ស៊ីស/) លើក្រាហ្វ។',
            exampleEn: 'Label an axis clearly; both axes on this chart show growth.',
            exampleKh: 'ដាក់ឈ្មោះអ័ក្សឱ្យច្បាស់។ អ័ក្សទាំងពីរលើក្រាហ្វនេះបង្ហាញពីកំណើន។',
            highlights: ['an', 'axes'],
          },
        ],
      },
      {
        id: 'apd-p3-latin-greek-irregular',
        number: 2,
        titleEn: 'Classic & Greek/Latin Plurals (oxen, phenomena, syllabi)',
        titleKh: 'ពហុវចនៈពិសេស ឡាតាំង-ក្រិក (oxen, phenomena, syllabi)',
        introEn:
          'Recognize singular vs. plural forms in classic irregulars and academic -on / -us endings so your verbs and demonstratives always agree.',
        introKh:
          'សម្គាល់ទម្រង់ឯកវចនៈ និងពហុវចនៈនៃពាក្យបុរាណ និងពាក្យចុង -on / -us ដើម្បីផ្គូផ្គងកិរិយាសព្ទ និងពាក្យចង្អុលឱ្យត្រូវជានិច្ច។',
        tone: 'lavender',
        icon: 'book',
        subCards: [
          {
            labelEn: 'ox → oxen',
            labelKh: 'ox → oxen (គោឈ្មោល)',
            icon: 'layers',
            formula: 'an ox → two oxen / those oxen',
            detailEn: 'Like child→children, "ox" keeps the historic -en ending: "oxen" (NEVER *oxes). Notice "an ox" takes "an"!',
            detailKh: 'ដូច child→children ដែរ «ox» ប្រើ «oxen» (មិនមែន *oxes ទេ)។ ឯកវចនៈប្រើ «an ox»។',
            exampleEn: 'An ox pulled the cart. Those oxen belong to the village.',
            exampleKh: 'គោឈ្មោលមួយក្បាលទាញរទេះ។ គោទាំងនោះជារបស់ភូមិ។',
            highlights: ['An', 'Those', 'oxen'],
          },
          {
            labelEn: 'phenomenon → phenomena',
            labelKh: 'phenomenon → phenomena (បាតុភូត)',
            icon: 'sparkles',
            formula: 'a phenomenon IS  vs.  these phenomena ARE',
            detailEn: 'Greek -on → -a: "phenomenon" is singular; "phenomena" is ALWAYS plural (never say *"a phenomena"!).',
            detailKh: 'ក្រិក -on → -a៖ «phenomenon» ជាឯកវចនៈ រីឯ «phenomena» ជាពហុវចនៈជានិច្ច (ហាមនិយាយ *a phenomena)។',
            exampleEn: 'This phenomenon is rare, but these phenomena occur every winter.',
            exampleKh: 'បាតុភូតនេះកម្រណាស់ ប៉ុន្តែបាតុភូតទាំងនេះកើតឡើងរៀងរាល់រដូវរងា។',
            highlights: ['This', 'these', 'phenomena'],
          },
          {
            labelEn: 'syllabus → syllabi / syllabuses',
            labelKh: 'syllabus → syllabi / syllabuses (កម្មវិធីសិក្សា)',
            icon: 'book',
            formula: 'a syllabus → the syllabi (formal) / syllabuses (standard)',
            detailEn: 'Latin -us → -i gives formal "syllabi", while English regular "syllabuses" is also widely accepted!',
            detailKh: 'ឡាតាំង -us → -i បង្កើតជា «syllabi» (ផ្លូវការ) ហើយ «syllabuses» ក៏ត្រូវបានទទួលស្គាល់ដូចគ្នា។',
            exampleEn: 'The professor updated the syllabi (or syllabuses) for all courses.',
            exampleKh: 'សាស្ត្រាចារ្យបានកែសម្រួលកម្មវិធីសិក្សាទាំងអស់សម្រាប់មុខវិជ្ជា។',
            highlights: ['The', 'syllabi', 'syllabuses'],
          },
          {
            labelEn: 'Verb & Demonstrative Agreement',
            labelKh: 'ការផ្គូផ្គងកិរិយាសព្ទ និង Demonstratives',
            icon: 'check',
            formula: 'this phenomenon IS  |  these phenomena / analyses ARE',
            detailEn: 'Pair singular nouns with this/that + is/was; pair Latin-Greek plurals with these/those/the + are/were.',
            detailKh: 'នាមឯកវចនៈប្រើ this/that + is/was; នាមពហុវចនៈប្រើ these/those/the + are/were។',
            exampleEn: 'These are fascinating phenomena. That crisis was resolved.',
            exampleKh: 'ទាំងនេះជាបាតុភូតគួរឱ្យចាប់អារម្មណ៍។ វិបត្តិនោះត្រូវបានដោះស្រាយហើយ។',
            highlights: ['These', 'phenomena', 'That'],
          },
        ],
      },
      {
        id: 'apd-p3-dual-forms-the',
        number: 3,
        titleEn: 'Dual Plurals (indices/indexes, appendices/appendixes) & Academic "the"',
        titleKh: 'ពហុវចនៈពីរទម្រង់ (indices/indexes, appendices/appendixes) និង "the" កម្រិតខ្ពស់',
        introEn:
          'Some Latin nouns have TWO accepted plural forms depending on context—and pair seamlessly with a/an, demonstratives, and "the".',
        introKh:
          'នាមឡាតាំងខ្លះមានទម្រង់ពហុវចនៈ ២ ដែលត្រឹមត្រូវទាំងពីរតាមបរិបទ ហើយភ្ជាប់ជាមួយ a/an, demonstratives និង «the»។',
        tone: 'sky',
        icon: 'scale',
        subCards: [
          {
            labelEn: 'index → indices / indexes',
            labelKh: 'index → indices / indexes (សន្ទស្សន៍ / លិបិក្រម)',
            icon: 'scale',
            formula: 'indices (math/finance)  |  indexes (books/databases)',
            detailEn: 'Use "indices" in mathematics, economics, and science; use "indexes" for book back-pages or search indexes.',
            detailKh: 'ប្រើ «indices» ក្នុងគណិតវិទ្យា សេដ្ឋកិច្ច និងវិទ្យាសាស្ត្រ; ប្រើ «indexes» សម្រាប់តារាងលិបិក្រមសៀវភៅ។',
            exampleEn: 'Economic indices rose, and the indexes at the back of these books were updated.',
            exampleKh: 'សន្ទស្សន៍សេដ្ឋកិច្ចបានកើនឡើង ហើយលិបិក្រមនៅចុងសៀវភៅទាំងនេះត្រូវបានធ្វើបច្ចុប្បន្នភាព។',
            highlights: ['indices', 'the', 'indexes', 'these'],
          },
          {
            labelEn: 'appendix → appendices / appendixes',
            labelKh: 'appendix → appendices / appendixes (ឧបសម្ព័ន្ធ)',
            icon: 'book',
            formula: 'appendices (academic reports)  |  appendixes (anatomy / informal)',
            detailEn: 'Use "appendices" in formal papers, theses, and legal documents; "appendixes" is common in medicine or informal books.',
            detailKh: 'ប្រើ «appendices» ក្នុងរបាយការណ៍សិក្សា និក្ខេបបទ និងឯកសារផ្លូវការ; «appendixes» ប្រើក្នុងវេជ្ជសាស្ត្រ ឬទូទៅ។',
            exampleEn: 'Attach an appendix now; review the appendices at the end of the report.',
            exampleKh: 'ភ្ជាប់ឧបសម្ព័ន្ធមួយឥឡូវនេះ; ពិនិត្យមើលឧបសម្ព័ន្ធទាំងឡាយនៅចុងរបាយការណ៍។',
            highlights: ['an', 'the', 'appendices'],
          },
          {
            labelEn: 'General (∅) vs. Specific ("the") Academic Nouns',
            labelKh: 'នាមសិក្សាទូទៅ (∅) ទល់នឹង ជាក់លាក់ ("the")',
            icon: 'compare',
            formula: '∅ Crises test leaders.  vs.  The crises of 2020 changed policy.',
            detailEn: 'Connect to "the" Part 3: abstract or plural academic nouns take ∅ in general statements, and "the" when defined.',
            detailKh: 'ភ្ជាប់ទៅមេរៀន "the" ភាគ ៣៖ នាមពហុវចនៈទូទៅប្រើ ∅ រីឯនាមបញ្ជាក់ជាក់លាក់ប្រើ «the»។',
            exampleEn: 'Phenomena in nature inspire scientists. The phenomena in that lab are unique.',
            exampleKh: 'បាតុភូតធម្មជាតិជំរុញអ្នកវិទ្យាសាស្ត្រ (ទូទៅ)។ បាតុភូតក្នុងមន្ទីរពិសោធន៍នោះពិសេសណាស់ (ជាក់លាក់)។',
            highlights: ['The'],
          },
          {
            labelEn: 'Link to "the" (Part 3 Nuances)',
            labelKh: 'ភ្ជាប់ទៅមេរៀន "the" (ភាគទី ៣)',
            icon: 'link',
            formula: 'the + adj (the academic / the elderly) · the + species',
            detailEn: 'In Part 3 of "the", learn how "the + adjective" acts as a plural group ("the elderly need accurate diagnoses").',
            detailKh: 'ក្នុងមេរៀន "the" ភាគ ៣៖ ទម្រង់ «the + adjective» ជាក្រុមមនុស្សពហុវចនៈ (ឧ. the elderly need accurate diagnoses)។',
            exampleEn: 'The elderly benefit from early diagnoses and careful analyses.',
            exampleKh: 'មនុស្សចាស់ទទួលបានអត្ថប្រយោជន៍ពីរោគវិនិច្ឆ័យដំបូង និងការវិភាគលម្អិត។',
            highlights: ['The', 'diagnoses', 'analyses'],
          },
        ],
        exampleSummary: {
          labelEn: 'Academic Precision Summary (Singular → Plural)',
          labelKh: 'តារាងសង្ខេបកម្រិតខ្ពស់ (ឯកវចនៈ → ពហុវចនៈ)',
          lines: [
            {
              badge: '-is → -es',
              en: 'a diagnosis → diagnoses · an analysis → analyses · a crisis → crises · an axis → axes',
              kh: 'diagnosis→diagnoses · analysis→analyses · crisis→crises · axis→axes',
              highlights: ['diagnoses', 'analyses', 'crises', 'axes'],
            },
            {
              badge: 'Classic & Dual',
              en: 'an ox → oxen · a phenomenon → phenomena · a syllabus → syllabi/syllabuses · indices/indexes · appendices/appendixes',
              kh: 'ox→oxen · phenomenon→phenomena · syllabus→syllabi/syllabuses · indices/indexes · appendices/appendixes',
              highlights: ['oxen', 'phenomena', 'syllabi', 'syllabuses', 'indices', 'appendices'],
            },
          ],
        },
      },
    ],
    mcQuiz: [
      {
        id: 'apd3-q1',
        promptEn: 'Which pair correctly fixes the plurals of "diagnosis" and "analysis"?',
        promptKh: 'តើគូពាក្យណាប្តូរពហុវចនៈរបស់ "diagnosis" និង "analysis" បានត្រឹមត្រូវ?',
        options: [
          { key: 'A', en: 'diagnosises / analysises', kh: 'diagnosises / analysises (ខុស)' },
          { key: 'B', en: 'diagnoses / analyses', kh: 'diagnoses / analyses (-is → -es)' },
          { key: 'C', en: 'diagnosies / analysies', kh: 'diagnosies / analysies (ខុស)' },
          { key: 'D', en: 'diagnosis / analysis', kh: 'diagnosis / analysis (ឯកវចនៈ)' },
        ],
        correctKey: 'B',
        explanationEn: 'Greek -is nouns change -is to -es: "diagnosis → diagnoses" and "analysis → analyses".',
        explanationKh: 'នាមក្រិកចុង -is ប្តូរជា -es គឺ «diagnosis → diagnoses» និង «analysis → analyses»។',
      },
      {
        id: 'apd3-q2',
        promptEn: 'Choose the right article and plural: "We need ___ accurate diagnosis before comparing ___ analyses."',
        promptKh: 'ជ្រើសរើស article និងពាក្យត្រឹមត្រូវ៖ "We need ___ accurate diagnosis before comparing ___ analyses."',
        options: [
          { key: 'A', en: 'a / a', kh: 'a / a' },
          { key: 'B', en: 'an / the', kh: 'an (accurate) / the (analyses)' },
          { key: 'C', en: 'an / a', kh: 'an / a' },
          { key: 'D', en: 'a / the', kh: 'a / the' },
        ],
        correctKey: 'B',
        explanationEn: '"Accurate" starts with a vowel sound ("an accurate diagnosis"), and plural "analyses" takes "the" (never "a").',
        explanationKh: '«accurate» ផ្តើមដោយសំឡេងស្រៈ (an) ហើយ «analyses» ជាពហុវចនៈដូច្នេះប្រើ «the»។',
      },
      {
        id: 'apd3-q3',
        promptEn: 'What is the correct plural of "ox"?',
        promptKh: 'តើទម្រង់ពហុវចនៈត្រឹមត្រូវរបស់ "ox" គឺអ្វី?',
        options: [
          { key: 'A', en: 'oxes', kh: 'oxes (ខុស)' },
          { key: 'B', en: 'oxen', kh: 'oxen (ត្រឹមត្រូវ)' },
          { key: 'C', en: 'oxes’', kh: 'oxes’ (ខុស)' },
          { key: 'D', en: 'ox', kh: 'ox (ឯកវចនៈ)' },
        ],
        correctKey: 'B',
        explanationEn: '"Ox" is a classic irregular plural ending in -en: "oxen".',
        explanationKh: '«ox» គឺជាពហុវចនៈមិនទៀងទាត់ដែលបញ្ចប់ដោយ -en គឺ «oxen»។',
      },
      {
        id: 'apd3-q4',
        promptEn: 'Which sentence uses "phenomenon / phenomena" correctly?',
        promptKh: 'តើប្រយោគណាប្រើ "phenomenon / phenomena" បានត្រឹមត្រូវ?',
        options: [
          { key: 'A', en: 'This phenomena is hard to explain.', kh: 'This phenomena is (ខុស)' },
          { key: 'B', en: 'A phenomena occurred last night.', kh: 'A phenomena (ខុស)' },
          { key: 'C', en: 'These phenomena are well documented.', kh: 'These phenomena are (ត្រឹមត្រូវ)' },
          { key: 'D', en: 'Those phenomenon were studied.', kh: 'Those phenomenon (ខុស)' },
        ],
        correctKey: 'C',
        explanationEn: '"Phenomena" is plural, so it pairs with "these" and plural verb "are". Singular is "a phenomenon".',
        explanationKh: '«phenomena» ជាពហុវចនៈ ដូច្នេះប្រើ «These phenomena are...»។',
      },
      {
        id: 'apd3-q5',
        promptEn: 'Which plural options are BOTH accepted for "syllabus"?',
        promptKh: 'តើពាក្យណាខ្លះជាទម្រង់ពហុវចនៈត្រឹមត្រូវទាំងពីរសម្រាប់ "syllabus"?',
        options: [
          { key: 'A', en: 'syllabi and syllabuses', kh: 'syllabi និង syllabuses (ត្រឹមត្រូវទាំងពីរ)' },
          { key: 'B', en: 'syllabuses and syllabies', kh: 'syllabies (ខុស)' },
          { key: 'C', en: 'syllaben and syllabi', kh: 'syllaben (ខុស)' },
          { key: 'D', en: 'syllabuses and syllabus', kh: 'syllabus ជាឯកវចនៈ' },
        ],
        correctKey: 'A',
        explanationEn: 'Both Latin-derived "syllabi" (formal) and regular "syllabuses" are correct.',
        explanationKh: 'ទាំង «syllabi» (បែបឡាតាំងផ្លូវការ) និង «syllabuses» សុទ្ធតែត្រឹមត្រូវ។',
      },
      {
        id: 'apd3-q6',
        promptEn: 'Complete the academic sentence: "Global ___ require calm leadership; ___ crisis in 2008 taught us much."',
        promptKh: 'បំពេញប្រយោគ៖ "Global ___ require calm leadership; ___ crisis in 2008 taught us much."',
        options: [
          { key: 'A', en: 'crisises / a', kh: 'crisises / a' },
          { key: 'B', en: 'crises / the', kh: 'crises / the (វិបត្តិជាក់លាក់ឆ្នាំ ២០០៨)' },
          { key: 'C', en: 'crisis / the', kh: 'crisis / the' },
          { key: 'D', en: 'crises / an', kh: 'crises / an' },
        ],
        correctKey: 'B',
        explanationEn: 'Plural of "crisis" is "crises", and "in 2008" makes "the crisis" specific.',
        explanationKh: 'ពហុវចនៈរបស់ «crisis» គឺ «crises» ហើយ «in 2008» បញ្ជាក់ «the crisis» ជាក់លាក់។',
      },
      {
        id: 'apd3-q7',
        promptEn: 'How should you label the plural of "axis" on a scientific chart?',
        promptKh: 'តើពហុវចនៈរបស់ "axis" លើក្រាហ្វវិទ្យាសាស្ត្រសរសេរដូចម្តេច?',
        options: [
          { key: 'A', en: 'axises', kh: 'axises (ខុស)' },
          { key: 'B', en: 'axen', kh: 'axen (ខុស)' },
          { key: 'C', en: 'the x and y axes', kh: 'axes (ត្រឹមត្រូវ)' },
          { key: 'D', en: 'axii', kh: 'axii (ខុស)' },
        ],
        correctKey: 'C',
        explanationEn: 'Like other -is nouns, "axis" becomes "axes" (/ˈæksiːz/).',
        explanationKh: 'ដូចនាមចុង -is ផ្សេងទៀត «axis» ប្តូរជា «axes» (/អ៊ែក-ស៊ីស/)។',
      },
      {
        id: 'apd3-q8',
        promptEn: 'In economics and statistics, which plural of "index" is preferred?',
        promptKh: 'ក្នុងវិស័យសេដ្ឋកិច្ច និងស្ថិតិ តើពហុវចនៈណារបស់ "index" ត្រូវបានប្រើជាទូទៅ?',
        options: [
          { key: 'A', en: 'indices (e.g., price indices)', kh: 'indices (សេដ្ឋកិច្ច/គណិតវិទ្យា)' },
          { key: 'B', en: 'indexs', kh: 'indexs (ខុស)' },
          { key: 'C', en: 'indicies', kh: 'indicies (ប្រកបខុស)' },
          { key: 'D', en: 'indexen', kh: 'indexen (ខុស)' },
        ],
        correctKey: 'A',
        explanationEn: '"Indices" is standard in math, science, and economics, whereas "indexes" is common for book back-pages.',
        explanationKh: '«indices» ប្រើក្នុងគណិតវិទ្យា និងសេដ្ឋកិច្ច រីឯ «indexes» ប្រើសម្រាប់លិបិក្រមសៀវភៅ។',
      },
      {
        id: 'apd3-q9',
        promptEn: 'In a formal thesis or research report, which plural of "appendix" is preferred?',
        promptKh: 'ក្នុងនិក្ខេបបទ ឬរបាយការណ៍ស្រាវជ្រាវផ្លូវការ តើពហុវចនៈណារបស់ "appendix" ត្រូវបាននិយមប្រើ?',
        options: [
          { key: 'A', en: 'appendixes', kh: 'appendixes (ប្រើក្នុងវេជ្ជសាស្ត្រ/ទូទៅ)' },
          { key: 'B', en: 'appendices', kh: 'appendices (របាយការណ៍សិក្សាផ្លូវការ)' },
          { key: 'C', en: 'appendixes’', kh: 'appendixes’ (ខុស)' },
          { key: 'D', en: 'appendicis', kh: 'appendicis (ខុស)' },
        ],
        correctKey: 'B',
        explanationEn: '"Appendices" is preferred for formal academic/legal documents; "appendixes" is common in anatomy or informal use.',
        explanationKh: '«appendices» ជាទម្រង់និយមប្រើក្នុងឯកសារសិក្សាផ្លូវការ រីឯ «appendixes» ប្រើក្នុងវេជ្ជសាស្ត្រ។',
      },
      {
        id: 'apd3-q10',
        promptEn: 'Which sentence correctly combines "the + adjective" (Part 3 "the") with an academic plural?',
        promptKh: 'តើប្រយោគណាផ្សំ «the + adjective» (មេរៀន "the" ភាគ ៣) ជាមួយនាមពហុវចនៈសិក្សាបានត្រឹមត្រូវ?',
        options: [
          { key: 'A', en: 'The elderly needs accurate diagnosises.', kh: 'needs / diagnosises (ខុស)' },
          { key: 'B', en: 'The elderly need accurate diagnoses.', kh: 'The elderly need ... diagnoses (ត្រឹមត្រូវ)' },
          { key: 'C', en: 'An elderly need a diagnoses.', kh: 'An elderly / a diagnoses (ខុស)' },
          { key: 'D', en: 'Elderly needs the diagnosis.', kh: 'ខ្វះ the / កិរិយាសព្ទខុស' },
        ],
        correctKey: 'B',
        explanationEn: '"The elderly" takes a plural verb ("need"), and the plural of "diagnosis" is "diagnoses".',
        explanationKh: '«The elderly» ប្រើកិរិយាសព្ទពហុវចនៈ «need» ហើយពហុវចនៈរបស់ diagnosis គឺ «diagnoses»។',
      },
      {
        id: 'apd3-q11',
        promptEn: 'Compare Demonstrative Pronoun vs. Adjective: "___ are the appendices you requested."',
        promptKh: 'ប្រៀបធៀបសព្វនាម ទល់នឹង គុណនាម៖ "___ are the appendices you requested."',
        options: [
          { key: 'A', en: 'This (Adjective)', kh: 'This (ឯកវចនៈ)' },
          { key: 'B', en: 'These (Pronoun)', kh: 'These (សព្វនាមឈរមុខ are)' },
          { key: 'C', en: 'That (Pronoun)', kh: 'That (ឯកវចនៈ)' },
          { key: 'D', en: 'An (Article)', kh: 'An (ឯកវចនៈ)' },
        ],
        correctKey: 'B',
        explanationEn: '"These" agrees with plural "are" and "appendices", and stands alone before the verb as a Demonstrative Pronoun.',
        explanationKh: '«These» ត្រូវជាមួយ «are» និង «appendices» ហើយឈរមុខកិរិយាសព្ទជាសព្វនាមចង្អុល។',
      },
    ],
    fillQuiz: [
      {
        id: 'apd3-f1',
        beforeBlank: 'Two specialists confirmed these medical ',
        afterBlank: '. (plural of diagnosis)',
        hintEn: '-is → -es (NOT diagnosises)',
        hintKh: '-is → -es (មិនមែន diagnosises ទេ)',
        acceptedAnswers: ['diagnoses'],
        displayAnswer: 'diagnoses',
        ruleTag: 'diagnosis → diagnoses',
        explanationEn: 'Change -is to -es: "diagnosis → diagnoses".',
        explanationKh: 'ប្តូរ -is ជា -es៖ «diagnosis → diagnoses»។',
        arenaOptions: [
          { text: 'diagnoses', kh: 'diagnoses (ត្រឹមត្រូវ)' },
          { text: 'diagnosises', kh: 'diagnosises (ខុស)' },
          { text: 'diagnosies', kh: 'diagnosies (ខុស)' },
          { text: 'diagnosis', kh: 'diagnosis (ឯកវចនៈ)' },
        ],
      },
      {
        id: 'apd3-f2',
        beforeBlank: 'The team published three detailed ',
        afterBlank: ' of the data. (plural of analysis)',
        hintEn: '-is → -es (NOT analysises)',
        hintKh: '-is → -es (មិនមែន analysises ទេ)',
        acceptedAnswers: ['analyses'],
        displayAnswer: 'analyses',
        ruleTag: 'analysis → analyses',
        explanationEn: 'Change -is to -es: "analysis → analyses".',
        explanationKh: 'ប្តូរ -is ជា -es៖ «analysis → analyses»។',
        arenaOptions: [
          { text: 'analyses', kh: 'analyses (ត្រឹមត្រូវ)' },
          { text: 'analysises', kh: 'analysises (ខុស)' },
          { text: 'analysies', kh: 'analysies (ខុស)' },
          { text: 'analysis', kh: 'analysis (ឯកវចនៈ)' },
        ],
      },
      {
        id: 'apd3-f3',
        beforeBlank: 'Natural ',
        afterBlank: ' like eclipses fascinate astronomers. (plural of phenomenon)',
        hintEn: 'Greek -on → -a',
        hintKh: 'ក្រិក -on → -a',
        acceptedAnswers: ['phenomena'],
        displayAnswer: 'phenomena',
        ruleTag: 'phenomenon → phenomena',
        explanationEn: 'The plural of "phenomenon" is "phenomena".',
        explanationKh: 'ពហុវចនៈរបស់ «phenomenon» គឺ «phenomena»។',
        arenaOptions: [
          { text: 'phenomena', kh: 'phenomena (ត្រឹមត្រូវ)' },
          { text: 'phenomenons', kh: 'phenomenons (ខុស)' },
          { text: 'phenomenon', kh: 'phenomenon (ឯកវចនៈ)' },
          { text: 'phenomenas', kh: 'phenomenas (ខុស)' },
        ],
      },
      {
        id: 'apd3-f4',
        beforeBlank: 'A pair of ',
        afterBlank: ' plowed the rice field at dawn. (plural of ox)',
        hintEn: 'Classic -en plural of "ox"',
        hintKh: 'ពហុវចនៈបុរាណចុង -en របស់ "ox"',
        acceptedAnswers: ['oxen'],
        displayAnswer: 'oxen',
        ruleTag: 'ox → oxen',
        explanationEn: 'The plural of "ox" is "oxen" (never *oxes).',
        explanationKh: 'ពហុវចនៈរបស់ «ox» គឺ «oxen»។',
        arenaOptions: [
          { text: 'oxen', kh: 'oxen (ត្រឹមត្រូវ)' },
          { text: 'oxes', kh: 'oxes (ខុស)' },
          { text: 'ox', kh: 'ox (ឯកវចនៈ)' },
          { text: 'oxens', kh: 'oxens (ខុស)' },
        ],
      },
      {
        id: 'apd3-f5',
        beforeBlank: 'Please attach the reference ',
        afterBlank: ' at the end of the report. (formal plural of appendix)',
        hintEn: 'Formal academic plural: appendices (or appendixes)',
        hintKh: 'ពហុវចនៈផ្លូវការ៖ appendices (ឬ appendixes)',
        acceptedAnswers: ['appendices', 'appendixes'],
        displayAnswer: 'appendices',
        ruleTag: 'Dual Academic Plural',
        explanationEn: '"Appendices" is preferred in formal academic reports ("appendixes" is also accepted).',
        explanationKh: '«appendices» និយមប្រើក្នុងរបាយការណ៍សិក្សាផ្លូវការ («appendixes» ក៏ត្រូវដែរ)។',
        arenaOptions: [
          { text: 'appendices', kh: 'appendices (ផ្លូវការ · ត្រឹមត្រូវ)' },
          { text: 'appendicis', kh: 'appendicis (ខុស)' },
          { text: 'appendix', kh: 'appendix (ឯកវចនៈ)' },
          { text: 'appendiceses', kh: 'appendiceses (ខុស)' },
        ],
      },
    ],
  },
};

function buildApdQuizForArena(data: ApdLessonPartData): QuizQuestion[] {
  const mcMapped: QuizQuestion[] = data.mcQuiz.map((q) => ({
    id: q.id,
    level: data.level,
    lessonId: data.id,
    type: 'grammar',
    promptEn: q.promptEn,
    promptKh: q.promptKh,
    audioText: q.promptEn,
    options: q.options.map((opt) => ({
      id: opt.key,
      text: opt.en,
      subtext: opt.kh,
    })),
    correctOptionId: q.correctKey,
    explanationEn: q.explanationEn,
    explanationKh: q.explanationKh,
  }));

  const fillMapped: QuizQuestion[] = data.fillQuiz.map((f) => {
    const promptSentence = `${f.beforeBlank}___${f.afterBlank}`;
    const keys: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];
    const options = f.arenaOptions.slice(0, 4).map((o, idx) => ({
      id: keys[idx],
      text: o.text,
      subtext: o.kh,
    }));
    const correctIdx = f.arenaOptions.findIndex(
      (o) => o.text.toLowerCase() === f.displayAnswer.toLowerCase()
    );
    return {
      id: `${f.id}-arena`,
      level: data.level,
      lessonId: data.id,
      type: 'grammar',
      promptEn: `Fill in the blank: "${promptSentence}"`,
      promptKh: `បំពេញចន្លោះ៖ "${promptSentence}" (${f.hintKh})`,
      audioText: `${f.beforeBlank}${f.displayAnswer}${f.afterBlank}`,
      options,
      correctOptionId: keys[correctIdx >= 0 ? correctIdx : 0],
      explanationEn: f.explanationEn,
      explanationKh: f.explanationKh,
    };
  });

  return [...mcMapped, ...fillMapped];
}

export const BEGINNER_ARTICLES_PLURALS_LESSON: Lesson = {
  id: 'lesson-articles-plurals-part-1',
  level: 'beginner',
  levelNumber: 1,
  order: 14,
  titleEn: ARTICLES_PLURALS_DEMO_LESSONS_BY_ID['lesson-articles-plurals-part-1'].titleEn,
  titleKh: ARTICLES_PLURALS_DEMO_LESSONS_BY_ID['lesson-articles-plurals-part-1'].titleKh,
  category: 'grammar',
  descriptionEn: ARTICLES_PLURALS_DEMO_LESSONS_BY_ID['lesson-articles-plurals-part-1'].summaryEn,
  descriptionKh: ARTICLES_PLURALS_DEMO_LESSONS_BY_ID['lesson-articles-plurals-part-1'].summaryKh,
  iconName: 'BookOpen',
  xpReward: 70,
  durationMinutes: 16,
  vocabulary: [
    {
      id: 'v-apd1-1',
      english: 'a university',
      phonetic: '/ə ˌjuːnɪˈvɜːrsəti/',
      khmerPhonetic: 'អឹ យូ-នី-វើ-ស៊ី-ធី',
      khmerMeaning: 'សាកលវិទ្យាល័យមួយ (សំឡេង /យូ/)',
      partOfSpeech: 'phrase',
      partOfSpeechKhmer: 'កន្សោមនាម',
      exampleEn: 'She studies at a university.',
      exampleKh: 'នាងសិក្សានៅសាកលវិទ្យាល័យមួយ។',
      level: 'beginner',
      topicId: 'grammar-apd-1',
    },
    {
      id: 'v-apd1-2',
      english: 'an hour / an honor',
      phonetic: '/æn ˈaʊər/ · /æn ˈɒnər/',
      khmerPhonetic: 'អែន អាវ-អឺ · អែន អន់-ណឺ',
      khmerMeaning: 'មួយម៉ោង / កិត្តិយសមួយ (h ស្ងៀម)',
      partOfSpeech: 'phrase',
      partOfSpeechKhmer: 'កន្សោមនាម',
      exampleEn: 'We waited an hour; it was an honor to meet you.',
      exampleKh: 'យើងបានរង់ចាំមួយម៉ោង; វាជាកិត្តិយសមួយ។',
      level: 'beginner',
      topicId: 'grammar-apd-1',
    },
    {
      id: 'v-apd1-3',
      english: 'children / men / feet / sheep',
      phonetic: '/ˈtʃɪldrən/ · /men/ · /fiːt/ · /ʃiːp/',
      khmerPhonetic: 'ឈីល-ដ្រិន · មែន · ហ្វីត · ស៊ីព',
      khmerMeaning: 'កុមារ / បុរស / ជើង / ចៀម (ពហុវចនៈ)',
      partOfSpeech: 'noun',
      partOfSpeechKhmer: 'នាមពហុវចនៈ',
      exampleEn: 'These children saw three sheep.',
      exampleKh: 'កុមារទាំងនេះបានឃើញចៀមបីក្បាល។',
      level: 'beginner',
      topicId: 'grammar-apd-1',
    },
  ],
  grammar: {
    titleEn: 'Articles (a/an), Basic Plurals & Demonstratives (Part 1)',
    titleKh: 'មូលដ្ឋាន a/an, ពហុវចនៈ និង Demonstratives (ភាគទី ១)',
    explanationEn: ARTICLES_PLURALS_DEMO_LESSONS_BY_ID['lesson-articles-plurals-part-1'].summaryEn,
    explanationKh: ARTICLES_PLURALS_DEMO_LESSONS_BY_ID['lesson-articles-plurals-part-1'].summaryKh,
    formula: 'a/an (by sound) | -s/-es/-ies, men, children, feet, fish/sheep | this/that/these/those',
    examples: [
      {
        en: 'a university, an hour, an honor',
        kh: 'a នៅមុខសំឡេង /យូ/ និង an នៅមុខ h ស្ងៀម។',
      },
      {
        en: 'This book is new. (Adj) vs. This is my book. (Pronoun)',
        kh: 'this/that/these/those ជាគុណនាមមុខនាម ឬជាសព្វនាមឈរតែឯង។',
      },
    ],
  },
};

export const INTERMEDIATE_ARTICLES_PLURALS_LESSON: Lesson = {
  id: 'lesson-articles-plurals-part-2',
  level: 'intermediate',
  levelNumber: 2,
  order: 12,
  titleEn: ARTICLES_PLURALS_DEMO_LESSONS_BY_ID['lesson-articles-plurals-part-2'].titleEn,
  titleKh: ARTICLES_PLURALS_DEMO_LESSONS_BY_ID['lesson-articles-plurals-part-2'].titleKh,
  category: 'grammar',
  descriptionEn: ARTICLES_PLURALS_DEMO_LESSONS_BY_ID['lesson-articles-plurals-part-2'].summaryEn,
  descriptionKh: ARTICLES_PLURALS_DEMO_LESSONS_BY_ID['lesson-articles-plurals-part-2'].summaryKh,
  iconName: 'BookOpen',
  xpReward: 80,
  durationMinutes: 17,
  vocabulary: [
    {
      id: 'v-apd2-1',
      english: 'leaves / knives / roofs',
      phonetic: '/liːvz/ · /naɪvz/ · /ruːfs/',
      khmerPhonetic: 'លីហ្វស៍ · ណាយហ្វស៍ · រូហ្វស៍',
      khmerMeaning: 'ស្លឹកឈើ / កាំបិត / ដំបូល (ពហុវចនៈ)',
      partOfSpeech: 'noun',
      partOfSpeechKhmer: 'នាមពហុវចនៈ',
      exampleEn: 'Autumn leaves fell on the roofs.',
      exampleKh: 'ស្លឹកឈើជ្រុះលើដំបូលទាំងនោះ។',
      level: 'intermediate',
      topicId: 'grammar-apd-2',
    },
    {
      id: 'v-apd2-2',
      english: 'glasses / headphones',
      phonetic: '/ˈɡlæsɪz/ · /ˈhedfoʊnz/',
      khmerPhonetic: 'ហ្គ្លាស-ស៊ីស · ហេដ-ហ្វូនស៍',
      khmerMeaning: 'វ៉ែនតា / កាស (នាមជាគូពហុវចនៈជានិច្ច)',
      partOfSpeech: 'noun',
      partOfSpeechKhmer: 'នាមពហុវចនៈ',
      exampleEn: 'These glasses are clean, and those headphones are mine.',
      exampleKh: 'វ៉ែនតាទាំងនេះស្អាត ហើយកាសទាំងនោះជារបស់ខ្ញុំ។',
      level: 'intermediate',
      topicId: 'grammar-apd-2',
    },
    {
      id: 'v-apd2-3',
      english: 'a pair of headphones',
      phonetic: '/ə peər əv ˈhedfoʊnz/',
      khmerPhonetic: 'អឹ ភែ អឹវ ហេដ-ហ្វូនស៍',
      khmerMeaning: 'កាសមួយគូ (ប្រើកិរិយាសព្ទឯកវចនៈ is)',
      partOfSpeech: 'phrase',
      partOfSpeechKhmer: 'កន្សោមនាម',
      exampleEn: 'A pair of headphones is on the desk.',
      exampleKh: 'កាសមួយនៅលើតុ។',
      level: 'intermediate',
      topicId: 'grammar-apd-2',
    },
  ],
  grammar: {
    titleEn: '-f/-fe → -ves, Paired Nouns & Contrast with "The" (Part 2)',
    titleKh: '-f/-fe → -ves, នាមជាគូ និងប្រៀបធៀបជាមួយ "The" (ភាគទី ២)',
    explanationEn: ARTICLES_PLURALS_DEMO_LESSONS_BY_ID['lesson-articles-plurals-part-2'].summaryEn,
    explanationKh: ARTICLES_PLURALS_DEMO_LESSONS_BY_ID['lesson-articles-plurals-part-2'].summaryKh,
    formula: '-f/-fe → -ves (vs. roofs) | these/the glasses/headphones | ∅ General vs. the + Specific',
    examples: [
      {
        en: 'These glasses are new. vs. The glasses on the shelf are mine.',
        kh: 'These (ចង្អុលជិត) ទល់នឹង The (កំណត់ជាក់លាក់)។',
      },
      {
        en: 'I bought a pair of headphones.',
        kh: 'ប្រើ a pair of... ដើម្បីរាប់នាមជាគូ ១។',
      },
    ],
  },
};

export const ADVANCED_ARTICLES_PLURALS_LESSON: Lesson = {
  id: 'lesson-articles-plurals-part-3',
  level: 'advanced',
  levelNumber: 3,
  order: 8,
  titleEn: ARTICLES_PLURALS_DEMO_LESSONS_BY_ID['lesson-articles-plurals-part-3'].titleEn,
  titleKh: ARTICLES_PLURALS_DEMO_LESSONS_BY_ID['lesson-articles-plurals-part-3'].titleKh,
  category: 'grammar',
  descriptionEn: ARTICLES_PLURALS_DEMO_LESSONS_BY_ID['lesson-articles-plurals-part-3'].summaryEn,
  descriptionKh: ARTICLES_PLURALS_DEMO_LESSONS_BY_ID['lesson-articles-plurals-part-3'].summaryKh,
  iconName: 'BookOpen',
  xpReward: 90,
  durationMinutes: 18,
  vocabulary: [
    {
      id: 'v-apd3-1',
      english: 'diagnoses / analyses',
      phonetic: '/ˌdaɪəɡˈnoʊsiːz/ · /əˈnæləsiːz/',
      khmerPhonetic: 'ដាយ-អឹហ្គ-ណូ-ស៊ីស · អឹ-ណែល-ឡឹ-ស៊ីស',
      khmerMeaning: 'រោគវិនិច្ឆ័យ (ពហុវចនៈ) / ការវិភាគ (ពហុវចនៈ)',
      partOfSpeech: 'noun',
      partOfSpeechKhmer: 'នាមពហុវចនៈ',
      exampleEn: 'The doctors compared both diagnoses and their analyses.',
      exampleKh: 'គ្រូពេទ្យបានប្រៀបធៀបរោគវិនិច្ឆ័យទាំងពីរ និងការវិភាគរបស់ពួកគេ។',
      level: 'advanced',
      topicId: 'grammar-apd-3',
    },
    {
      id: 'v-apd3-2',
      english: 'phenomena / crises / axes / oxen',
      phonetic: '/fəˈnɒmɪnə/ · /ˈkraɪsiːz/ · /ˈæksiːz/ · /ˈɒksən/',
      khmerPhonetic: 'ហ្វឹ-ណម-មី-ណា · ក្រាយ-ស៊ីស · អ៊ែក-ស៊ីស · អក់-សិន',
      khmerMeaning: 'បាតុភូត / វិបត្តិ / អ័ក្ស / គោឈ្មោល (ពហុវចនៈ)',
      partOfSpeech: 'noun',
      partOfSpeechKhmer: 'នាមពហុវចនៈ',
      exampleEn: 'These phenomena and economic crises shaped the study.',
      exampleKh: 'បាតុភូតទាំងនេះ និងវិបត្តិសេដ្ឋកិច្ចបានកំណត់ការសិក្សា។',
      level: 'advanced',
      topicId: 'grammar-apd-3',
    },
    {
      id: 'v-apd3-3',
      english: 'syllabi / indices / appendices',
      phonetic: '/ˈsɪləbaɪ/ · /ˈɪndɪsiːz/ · /əˈpendɪsiːz/',
      khmerPhonetic: 'ស៊ីល-ឡឹ-បាយ · អ៊ីន-ឌី-ស៊ីស · អឹ-ផេន-ឌី-ស៊ីស',
      khmerMeaning: 'កម្មវិធីសិក្សា / សន្ទស្សន៍ / ឧបសម្ព័ន្ធ (ពហុវចនៈ)',
      partOfSpeech: 'noun',
      partOfSpeechKhmer: 'នាមពហុវចនៈ',
      exampleEn: 'Check the syllabi, price indices, and final appendices.',
      exampleKh: 'ពិនិត្យកម្មវិធីសិក្សា សន្ទស្សន៍តម្លៃ និងឧបសម្ព័ន្ធចុងក្រោយ។',
      level: 'advanced',
      topicId: 'grammar-apd-3',
    },
  ],
  grammar: {
    titleEn: 'Academic & Latin–Greek Plurals + "The" (Part 3)',
    titleKh: 'ពហុវចនៈសិក្សា ឡាតាំង-ក្រិក និង "The" (ភាគទី ៣)',
    explanationEn: ARTICLES_PLURALS_DEMO_LESSONS_BY_ID['lesson-articles-plurals-part-3'].summaryEn,
    explanationKh: ARTICLES_PLURALS_DEMO_LESSONS_BY_ID['lesson-articles-plurals-part-3'].summaryKh,
    formula: '-is→-es (diagnoses, analyses, crises, axes) | ox→oxen | -on→-a (phenomena) | syllabi/indices/appendices',
    examples: [
      {
        en: 'an accurate diagnosis → these diagnoses  |  an analysis → the analyses',
        kh: 'ប្តូរ -is ជា -es ហើយផ្គូផ្គងជាមួយ these / the និងកិរិយាសព្ទពហុវចនៈ។',
      },
      {
        en: 'This phenomenon is rare. vs. These phenomena are rare.',
        kh: 'phenomenon (ឯកវចនៈ) ទល់នឹង phenomena (ពហុវចនៈ)។',
      },
    ],
  },
};

export const BEGINNER_ARTICLES_PLURALS_QUIZ: QuizQuestion[] = buildApdQuizForArena(
  ARTICLES_PLURALS_DEMO_LESSONS_BY_ID['lesson-articles-plurals-part-1']
);

export const INTERMEDIATE_ARTICLES_PLURALS_QUIZ: QuizQuestion[] = buildApdQuizForArena(
  ARTICLES_PLURALS_DEMO_LESSONS_BY_ID['lesson-articles-plurals-part-2']
);

export const ADVANCED_ARTICLES_PLURALS_QUIZ: QuizQuestion[] = buildApdQuizForArena(
  ARTICLES_PLURALS_DEMO_LESSONS_BY_ID['lesson-articles-plurals-part-3']
);
