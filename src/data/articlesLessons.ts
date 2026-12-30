import { DifficultyLevel, Lesson, QuizQuestion } from '../types';

export type ArticleBlockTone =
  | 'amber'     // rules & placement
  | 'sky'       // specific / only-one cases / species / geography
  | 'pink'      // a/an vs the comparisons
  | 'red'       // zero-article warnings
  | 'lavender'  // the + adjective groups
  | 'mint';     // examples & correct feedback

export type ArticleBlockIcon =
  | 'pin'
  | 'sparkles'
  | 'compare'
  | 'ban'
  | 'users'
  | 'globe'
  | 'award'
  | 'music'
  | 'scale'
  | 'check'
  | 'recap';

export interface ArticleSubCard {
  labelEn: string;
  labelKh: string;
  formula?: string;
  detailEn: string;
  detailKh: string;
  exampleEn: string;
  exampleKh: string;
  highlights?: string[];
  tone?: ArticleBlockTone;
}

export interface ArticleSectionBlock {
  id: string;
  number: number;
  titleEn: string;
  titleKh: string;
  introEn: string;
  introKh: string;
  tone: ArticleBlockTone;
  icon: ArticleBlockIcon;
  subCards: ArticleSubCard[];
  exampleSummary?: {
    labelEn: string;
    labelKh: string;
    lines: { en: string; kh: string; highlights?: string[]; badge?: string }[];
  };
}

export interface ArticleMcQuizItem {
  id: string;
  promptEn: string;
  promptKh: string;
  options: { key: 'A' | 'B' | 'C' | 'D'; en: string; kh: string }[];
  correctKey: 'A' | 'B' | 'C' | 'D';
  explanationEn: string;
  explanationKh: string;
}

export interface ArticleFillQuizItem {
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
}

export interface ArticleLessonPartData {
  id: 'lesson-articles-part-1' | 'lesson-articles-part-2' | 'lesson-articles-part-3';
  part: 1 | 2 | 3;
  level: DifficultyLevel;
  levelLabelEn: string;
  titleEn: string;
  titleKh: string;
  highlightTerm: string;
  summaryEn: string;
  summaryKh: string;
  recap?: {
    titleEn: string;
    titleKh: string;
    bullets: { en: string; kh: string }[];
    links: { lessonId: string; labelEn: string; labelKh: string }[];
  };
  sections: ArticleSectionBlock[];
  mcQuiz: ArticleMcQuizItem[];
  fillQuiz: ArticleFillQuizItem[];
}

export const ARTICLES_LESSONS_BY_ID: Record<ArticleLessonPartData['id'], ArticleLessonPartData> = {
  // =========================================================================
  // PART 1 — BEGINNER: "THE" & A / AN BASICS
  // =========================================================================
  'lesson-articles-part-1': {
    id: 'lesson-articles-part-1',
    part: 1,
    level: 'beginner',
    levelLabelEn: 'Part 1 · Beginner Basics',
    titleEn: 'Using "The" & A / An (Part 1: Basics)',
    titleKh: 'ការប្រើប្រាស់ "The" និង A / An (ភាគទី ១៖ មូលដ្ឋាន)',
    highlightTerm: 'the',
    summaryEn:
      'Master where to place "the", when to use it (known, only one, second mention), "a/an + adj + noun", and "a/an vs the".',
    summaryKh:
      'រៀនទីតាំងដាក់ពាក្យ "the" ពេលណាត្រូវប្រើវា (ដឹងដូចគ្នា មានតែមួយ លើកទីពីរ) ទម្រង់ a/an + adj + noun និងការប្រៀបធៀប a/an ទល់នឹង the។',
    sections: [
      {
        id: 'p1-placement',
        number: 1,
        titleEn: 'Where to Place "the"',
        titleKh: 'ទីតាំងដាក់ពាក្យ "the" ក្នុងប្រយោគ',
        introEn:
          'Place "the" right before a noun (or before an adjective + noun), often right after a verb or a preposition.',
        introKh:
          'ដាក់ពាក្យ «the» នៅខាងមុខនាម (ឬខាងមុខ គុណនាម + នាម) ដែលជាញឹកញាប់ស្ថិតនៅពីក្រោយកិរិយាសព្ទ ឬធ្នាក់។',
        tone: 'amber',
        icon: 'pin',
        subCards: [
          {
            labelEn: 'After a Verb',
            labelKh: 'នៅពីក្រោយកិរិយាសព្ទ (Verb + the + Noun)',
            formula: 'Verb + the + Noun',
            detailEn: 'Put "the" directly after an action verb before the specific object.',
            detailKh: 'ដាក់ «the» នៅពីក្រោយកិរិយាសព្ទមុនកម្មបទជាក់លាក់។',
            exampleEn: 'She opened the door and read the book.',
            exampleKh: 'នាងបានបើកទ្វារ ហើយអានសៀវភៅនោះ។',
            highlights: ['the'],
          },
          {
            labelEn: 'After a Preposition',
            labelKh: 'នៅពីក្រោយធ្នាក់ (Prep + the + Noun)',
            formula: 'in / on / at / to + the + Noun',
            detailEn: 'Place "the" after prepositions like in, on, at, under, or to.',
            detailKh: 'ដាក់ «the» នៅពីក្រោយធ្នាក់ដូចជា in, on, at, under ឬ to។',
            exampleEn: 'The keys are on the table in the kitchen.',
            exampleKh: 'កូនសោនៅលើតុក្នុងផ្ទះបាយ។',
            highlights: ['The', 'the'],
          },
          {
            labelEn: 'Before a Noun',
            labelKh: 'នៅខាងមុខនាម (the + Noun)',
            formula: 'the + Noun',
            detailEn: '"the" works before singular, plural, and uncountable nouns.',
            detailKh: '«the» អាចដាក់មុននាមឯកវចនៈ ពហុវចនៈ និងនាមរាប់មិនបាន។',
            exampleEn: 'The teacher helped the students.',
            exampleKh: 'គ្រូបានជួយសិស្សទាំងនោះ។',
            highlights: ['The', 'the'],
          },
          {
            labelEn: 'Before Adjective + Noun',
            labelKh: 'នៅខាងមុខ គុណនាម + នាម (the + Adj + Noun)',
            formula: 'the + Adjective + Noun',
            detailEn: 'When a noun has an adjective, put "the" BEFORE the adjective.',
            detailKh: 'ពេលនាមមានគុណនាម ត្រូវដាក់ «the» នៅខាងមុខគុណនាម។',
            exampleEn: 'I like the red car and the small bag.',
            exampleKh: 'ខ្ញុំចូលចិត្តឡានពណ៌ក្រហម និងកាបូបតូចនោះ។',
            highlights: ['the'],
          },
        ],
      },
      {
        id: 'p1-when-to-use',
        number: 2,
        titleEn: 'When to Use "the" (3 Core Rules)',
        titleKh: 'ពេលណាត្រូវប្រើ "the" (ក្បួនស្នូលទាំង ៣)',
        introEn:
          'Use "the" whenever both the speaker and listener know the exact person, thing, or place being talked about.',
        introKh:
          'ប្រើ «the» នៅពេលដែលទាំងអ្នកនិយាយ និងអ្នកស្តាប់ដឹងច្បាស់អំពីមនុស្ស វត្ថុ ឬទីកន្លែងជាក់លាក់នោះ។',
        tone: 'sky',
        icon: 'sparkles',
        subCards: [
          {
            labelEn: '1. Known to Both',
            labelKh: 'អ្នកនិយាយ និងអ្នកស្តាប់ដឹងដូចគ្នា',
            detailEn: 'Both people can see or already know which specific item is meant.',
            detailKh: 'ទាំងពីរនាក់ដឹងច្បាស់ថាកំពុងនិយាយពីវត្ថុមួយណា។',
            exampleEn: 'Please close the window. It is raining.',
            exampleKh: 'សូមជួយបិទបង្អួចនោះផង។ មេឃកំពុងភ្លៀងហើយ។',
            highlights: ['the'],
          },
          {
            labelEn: '2. Only One (Unique)',
            labelKh: 'មានតែមួយគត់ (Unique)',
            detailEn: 'Use "the" for unique things in our world or sky.',
            detailKh: 'ប្រើ «the» សម្រាប់វត្ថុដែលមានតែមួយគត់ក្នុងធម្មជាតិ ឬពិភពលោក។',
            exampleEn: 'The sun rises in the east, and the moon shines at night.',
            exampleKh: 'ព្រះអាទិត្យរះនៅទិសខាងកើត ហើយព្រះចន្ទភ្លឺនៅពេលយប់។',
            highlights: ['The', 'the'],
          },
          {
            labelEn: '3. Second Mention',
            labelKh: 'និយាយលើកទីពីរ (Second Mention)',
            detailEn: 'Use "a/an" the first time you mention something, then "the" the second time.',
            detailKh: 'ប្រើ «a/an» ពេលនិយាយលើកដំបូង រួចប្រើ «the» ពេលនិយាយម្តងទៀត។',
            exampleEn: 'I saw a dog. The dog was very friendly.',
            exampleKh: 'ខ្ញុំបានឃើញឆ្កែមួយក្បាល។ ឆ្កែនោះរួសរាយណាស់។',
            highlights: ['a', 'The'],
          },
        ],
      },
      {
        id: 'p1-a-an-adj-noun',
        number: 3,
        titleEn: 'a / an + Adjective + Noun',
        titleKh: 'ទម្រង់ a / an + គុណនាម + នាម',
        introEn:
          'Choose "a" or "an" by the FIRST SOUND of the word right after it (the adjective, not the noun!).',
        introKh:
          'ជ្រើសរើស «a» ឬ «an» ដោយផ្អែកលើសំឡេងដំបូងនៃពាក្យដែលនៅជាប់វា (គឺសំឡេងរបស់គុណនាម មិនមែននាមទេ)។',
        tone: 'amber',
        icon: 'check',
        subCards: [
          {
            labelEn: 'a + Consonant Sound',
            labelKh: 'a + សំឡេងព្យញ្ជនៈ',
            formula: 'a + [consonant sound] adj + noun',
            detailEn: 'Use "a" before consonant sounds (including "u" sounding like /juː/).',
            detailKh: 'ប្រើ «a» នៅមុខសំឡេងព្យញ្ជនៈ (រួមទាំង u អានជា /យូ/)។',
            exampleEn: 'She carries a small bag and wears a uniform.',
            exampleKh: 'នាងយួរកាបូបតូចមួយ ហើយពាក់ឯកសណ្ឋានមួយ។',
            highlights: ['a'],
          },
          {
            labelEn: 'an + Vowel Sound (a, e, i, o, u / silent h)',
            labelKh: 'an + សំឡេងស្រៈ (ឬ h មិនបញ្ចេញសំឡេង)',
            formula: 'an + [vowel sound] adj + noun',
            detailEn: 'Use "an" before vowel sounds—even when "h" is silent like "honest" or "hour"!',
            detailKh: 'ប្រើ «an» នៅមុខសំឡេងស្រៈ រួមទាំងពាក្យ h ស្ងៀមដូចជា honest និង hour!',
            exampleEn: 'He is an honest man who waited an hour.',
            exampleKh: 'គាត់គឺជាបុរសស្មោះត្រង់ម្នាក់ ដែលបានរង់ចាំអស់មួយម៉ោង។',
            highlights: ['an'],
          },
        ],
      },
      {
        id: 'p1-a-an-vs-the',
        number: 4,
        titleEn: 'a / an vs. the (Quick Comparison)',
        titleKh: 'ប្រៀបធៀប a / an ទល់នឹង the',
        introEn:
          'Compare general/first-time singular nouns ("a/an") against specific/known nouns ("the").',
        introKh:
          'ប្រៀបធៀបនាមទូទៅ ឬលើកដំបូង («a/an») ជាមួយនាមជាក់លាក់ ឬដឹងរួចហើយ («the»)។',
        tone: 'pink',
        icon: 'compare',
        subCards: [
          {
            labelEn: 'Use a / an (Not Specific · Singular Only)',
            labelKh: 'ប្រើ a / an (មិនជាក់លាក់ · ឯកវចនៈប៉ុណ្ណោះ)',
            detailEn: 'Any one of many; listener does not know which exact one yet.',
            detailKh: 'មួយណាក៏បានក្នុងចំណោមច្រើន; អ្នកស្តាប់មិនទាន់ដឹងថាមួយណាជាក់លាក់ទេ។',
            exampleEn: 'I want to buy a new book. / I saw a dog.',
            exampleKh: 'ខ្ញុំចង់ទិញសៀវភៅថ្មីមួយក្បាល។ / ខ្ញុំបានឃើញឆ្កែមួយក្បាល។',
            highlights: ['a'],
          },
          {
            labelEn: 'Use the (Specific · Known · Unique)',
            labelKh: 'ប្រើ the (ជាក់លាក់ · ដឹងដូចគ្នា · មានតែមួយ)',
            detailEn: 'One clear specific thing already known, unique, or mentioned before.',
            detailKh: 'វត្ថុជាក់លាក់មួយដែលដឹងដូចគ្នា មានតែមួយ ឬបាននិយាយពីមុនរួចហើយ។',
            exampleEn: 'I bought the blue book on the top shelf. / The dog ran fast.',
            exampleKh: 'ខ្ញុំបានទិញសៀវភៅពណ៌ខៀវលើធ្នើរខាងលើនោះ។ / ឆ្កែនោះរត់លឿនណាស់។',
            highlights: ['the', 'The'],
          },
        ],
        exampleSummary: {
          labelEn: 'Mint Example Check: First Mention → Second Mention',
          labelKh: 'ឧទាហរណ៍ច្បាស់លាស់៖ លើកទី ១ → លើកទី ២',
          lines: [
            {
              badge: 'Story 1',
              en: 'I saw a dog outside. The dog followed me home.',
              kh: 'ខ្ញុំបានឃើញឆ្កែមួយក្បាលនៅខាងក្រៅ។ ឆ្កែនោះបានដើរតាមខ្ញុំមកផ្ទះ។',
              highlights: ['a', 'The'],
            },
            {
              badge: 'Story 2',
              en: 'Dara bought a small bag. The bag is bright blue.',
              kh: 'តារាបានទិញកាបូបតូចមួយ។ កាបូបនោះមានពណ៌ខៀវស្រស់។',
              highlights: ['a', 'The'],
            },
          ],
        },
      },
    ],
    mcQuiz: [
      {
        id: 'art1-q1',
        promptEn: 'Where do we place "the" when there is an adjective before a noun?',
        promptKh: 'តើយើងដាក់ពាក្យ "the" នៅត្រង់ណាពេលមានគុណនាមនៅមុខនាម?',
        options: [
          { key: 'A', en: 'Before the adjective (the + adj + noun)', kh: 'នៅខាងមុខគុណនាម (the + adj + noun)' },
          { key: 'B', en: 'After the noun (adj + noun + the)', kh: 'នៅខាងក្រោយនាម' },
          { key: 'C', en: 'Between the adjective and noun (adj + the + noun)', kh: 'នៅចន្លោះគុណនាម និងនាម' },
          { key: 'D', en: 'At the end of the sentence', kh: 'នៅចុងបញ្ចប់នៃប្រយោគ' },
        ],
        correctKey: 'A',
        explanationEn: 'Always place "the" before the adjective + noun: "the small bag", "the red car".',
        explanationKh: 'ត្រូវដាក់ «the» នៅខាងមុខគុណនាមជានិច្ច៖ «the small bag», «the red car»។',
      },
      {
        id: 'art1-q2',
        promptEn: 'Choose the correct sentence: "___ sun is very bright today."',
        promptKh: 'ជ្រើសរើសប្រយោគត្រឹមត្រូវ៖ "___ sun is very bright today."',
        options: [
          { key: 'A', en: 'A sun is very bright today.', kh: 'A sun (ខុស)' },
          { key: 'B', en: 'An sun is very bright today.', kh: 'An sun (ខុស)' },
          { key: 'C', en: 'The sun is very bright today.', kh: 'The sun (ត្រឹមត្រូវ ព្រោះមានតែមួយ)' },
          { key: 'D', en: 'Sun is very bright today.', kh: 'គ្មាន article (ខុស)' },
        ],
        correctKey: 'C',
        explanationEn: 'There is only one sun in our sky, so we always say "the sun".',
        explanationKh: 'ព្រះអាទិត្យមានតែមួយគត់ ដូច្នេះត្រូវប្រើ «The sun»។',
      },
      {
        id: 'art1-q3',
        promptEn: '"I saw a dog in the park. ___ dog was barking."',
        promptKh: 'ជ្រើសរើសពាក្យត្រឹមត្រូវសម្រាប់ការនិយាយលើកទីពីរ៖',
        options: [
          { key: 'A', en: 'A', kh: 'A (លើកទី១)' },
          { key: 'B', en: 'An', kh: 'An (មុនសំឡេងស្រៈ)' },
          { key: 'C', en: 'The', kh: 'The (លើកទី២ - Second Mention)' },
          { key: 'D', en: 'No article', kh: 'មិនបាច់ដាក់' },
        ],
        correctKey: 'C',
        explanationEn: 'Second mention rule: "a dog" (first time) → "The dog" (second time).',
        explanationKh: 'តាមក្បួននិយាយលើកទីពីរ៖ «a dog» (លើកទី១) → «The dog» (លើកទី២)។',
      },
      {
        id: 'art1-q4',
        promptEn: 'Which phrase is grammatically correct?',
        promptKh: 'តើឃ្លាណាមួយត្រឹមត្រូវតាមវេយ្យាករណ៍?',
        options: [
          { key: 'A', en: 'a honest man', kh: 'a honest man' },
          { key: 'B', en: 'an honest man', kh: 'an honest man (h ស្ងៀម -> សំឡេងស្រៈ)' },
          { key: 'C', en: 'an small bag', kh: 'an small bag' },
          { key: 'D', en: 'a orange apple', kh: 'a orange apple' },
        ],
        correctKey: 'B',
        explanationEn: 'The "h" in "honest" is silent, so it starts with a vowel sound (/ɒ/) and takes "an".',
        explanationKh: 'អក្សរ h ក្នុង «honest» មិនបញ្ចេញសំឡេងទេ ដូច្នេះចាប់ផ្តើមដោយសំឡេងស្រៈ ត្រូវប្រើ «an honest man»។',
      },
      {
        id: 'art1-q5',
        promptEn: 'Choose the right article: "She bought ___ small bag at the shop."',
        promptKh: 'ជ្រើសរើស article ត្រឹមត្រូវ៖ "She bought ___ small bag at the shop."',
        options: [
          { key: 'A', en: 'a', kh: 'a (small ចាប់ផ្តើមដោយសំឡេងព្យញ្ជនៈ)' },
          { key: 'B', en: 'an', kh: 'an' },
          { key: 'C', en: 'the an', kh: 'the an' },
          { key: 'D', en: 'a the', kh: 'a the' },
        ],
        correctKey: 'A',
        explanationEn: '"small" begins with the consonant sound /s/, so we say "a small bag".',
        explanationKh: '«small» ចាប់ផ្តើមដោយសំឡេងព្យញ្ជនៈ /s/ ដូច្នេះប្រើ «a small bag»។',
      },
      {
        id: 'art1-q6',
        promptEn: 'In "Put the cup on the table", where is "the" placed?',
        promptKh: 'ក្នុង «Put the cup on the table» តើ «the» ស្ថិតនៅទីតាំងណាខ្លះ?',
        options: [
          { key: 'A', en: 'After the verb "Put" and after the preposition "on"', kh: 'ក្រោយកិរិយាសព្ទ "Put" និងក្រោយធ្នាក់ "on"' },
          { key: 'B', en: 'Before the verb "Put" only', kh: 'មុនកិរិយាសព្ទតែប៉ុណ្ណោះ' },
          { key: 'C', en: 'After the nouns "cup" and "table"', kh: 'ក្រោយនាម cup និង table' },
          { key: 'D', en: 'Only before adjectives', kh: 'តែមុនគុណនាមប៉ុណ្ណោះ' },
        ],
        correctKey: 'A',
        explanationEn: '"the cup" comes after the verb "Put", and "the table" comes after the preposition "on".',
        explanationKh: '«the cup» នៅក្រោយកិរិយាសព្ទ «Put» ហើយ «the table» នៅក្រោយធ្នាក់ «on»។',
      },
      {
        id: 'art1-q7',
        promptEn: 'Both you and your friend are in the same room. What do you say?',
        promptKh: 'អ្នក និងមិត្តភក្តិនៅក្នុងបន្ទប់តែមួយ។ តើអ្នកគួរនិយាយយ៉ាងដូចម្តេច?',
        options: [
          { key: 'A', en: 'Please turn off the light.', kh: 'Please turn off the light. (ដឹងដូចគ្នាថាភ្លើងមួយណា)' },
          { key: 'B', en: 'Please turn off a light.', kh: 'Please turn off a light.' },
          { key: 'C', en: 'Please turn off an light.', kh: 'Please turn off an light.' },
          { key: 'D', en: 'Please turn off light the.', kh: 'Please turn off light the.' },
        ],
        correctKey: 'A',
        explanationEn: 'When both speaker and listener know the exact item in the room, use "the".',
        explanationKh: 'ពេលទាំងអ្នកនិយាយ និងអ្នកស្តាប់ដឹងច្បាស់ថាភ្លើងមួយណា ត្រូវប្រើ «the light»។',
      },
      {
        id: 'art1-q8',
        promptEn: 'Which phrase correctly uses "a" before a /juː/ consonant sound?',
        promptKh: 'តើឃ្លាណាប្រើ "a" ត្រឹមត្រូវនៅមុខសំឡេង /juː/?',
        options: [
          { key: 'A', en: 'an university', kh: 'an university (ខុស)' },
          { key: 'B', en: 'a university', kh: 'a university (សំឡេង /យូ/ ជាព្យញ្ជនៈ)' },
          { key: 'C', en: 'an useful book', kh: 'an useful book (ខុស)' },
          { key: 'D', en: 'a umbrella', kh: 'a umbrella (ខុស)' },
        ],
        correctKey: 'B',
        explanationEn: '"university" starts with the consonant sound /juː/, so we say "a university".',
        explanationKh: '«university» អានផ្តើមដោយសំឡេង /យូ/ (ព្យញ្ជនៈ) ដូច្នេះប្រើ «a university»។',
      },
      {
        id: 'art1-q9',
        promptEn: 'Which sentence compares "a/an" vs "the" correctly?',
        promptKh: 'តើប្រយោគណាប្រើ a/an ទល់នឹង the បានត្រឹមត្រូវ?',
        options: [
          { key: 'A', en: 'I need a pen. Can I borrow the blue pen on your desk?', kh: 'I need a pen (មួយណាក៏បាន). Can I borrow the blue pen (ជាក់លាក់)?' },
          { key: 'B', en: 'I need the pen. Can I borrow a blue pen on your desk?', kh: 'បញ្ច្រាសអត្ថន័យ' },
          { key: 'C', en: 'I need an pen. Can I borrow the blue pen?', kh: 'an pen ខុស' },
          { key: 'D', en: 'I need a pen. Can I borrow an blue pen?', kh: 'an blue pen ខុស' },
        ],
        correctKey: 'A',
        explanationEn: '"a pen" means any pen; "the blue pen on your desk" points to one specific pen.',
        explanationKh: '«a pen» មានន័យថាប៊ិចណាក៏បាន រីឯ «the blue pen on your desk» ជាប៊ិចជាក់លាក់មួយដើម។',
      },
      {
        id: 'art1-q10',
        promptEn: 'Choose the correct article: "Look at ___ moon tonight!"',
        promptKh: 'ជ្រើសរើស article៖ "Look at ___ moon tonight!"',
        options: [
          { key: 'A', en: 'a', kh: 'a' },
          { key: 'B', en: 'an', kh: 'an' },
          { key: 'C', en: 'the', kh: 'the (ព្រះចន្ទមានតែមួយ)' },
          { key: 'D', en: 'some', kh: 'some' },
        ],
        correctKey: 'C',
        explanationEn: 'Because there is only one moon in our sky, we use "the moon".',
        explanationKh: 'ព្រោះព្រះចន្ទមានតែមួយគត់ ត្រូវប្រើ «the moon»។',
      },
      {
        id: 'art1-q11',
        promptEn: 'Complete the sentence: "He waited for ___ hour before the bus arrived."',
        promptKh: 'បំពេញប្រយោគ៖ "He waited for ___ hour before the bus arrived."',
        options: [
          { key: 'A', en: 'a', kh: 'a' },
          { key: 'B', en: 'an', kh: 'an (hour មាន h ស្ងៀម -> សំឡេងស្រៈ)' },
          { key: 'C', en: 'the a', kh: 'the a' },
          { key: 'D', en: 'two', kh: 'two' },
        ],
        correctKey: 'B',
        explanationEn: '"hour" has a silent "h" (/aʊər/), so it takes "an hour".',
        explanationKh: '«hour» មានអក្សរ h ស្ងៀម ចាប់ផ្តើមដោយសំឡេងស្រៈ ដូច្នេះប្រើ «an hour»។',
      },
    ],
    fillQuiz: [
      {
        id: 'art1-f1',
        beforeBlank: 'I saw a dog. ',
        afterBlank: ' dog was very cute.',
        hintEn: 'Second mention of the same dog (a / an / the)',
        hintKh: 'និយាយលើកទីពីរអំពីឆ្កែដដែល (a / an / the)',
        acceptedAnswers: ['the'],
        displayAnswer: 'The',
        ruleTag: 'Second Mention',
        explanationEn: 'Use "The" on the second mention of a noun introduced with "a".',
        explanationKh: 'ប្រើ «The» នៅពេលនិយាយលើកទីពីរអំពីនាមដែលបានណែនាំដោយ «a»។',
      },
      {
        id: 'art1-f2',
        beforeBlank: 'He is ',
        afterBlank: ' honest man.',
        hintEn: 'Silent "h" → vowel sound (a / an / the)',
        hintKh: 'អក្សរ h ស្ងៀម → សំឡេងស្រៈ (a / an / the)',
        acceptedAnswers: ['an'],
        displayAnswer: 'an',
        ruleTag: 'a/an + Adj + Noun',
        explanationEn: '"honest" starts with a vowel sound, so we write "an honest man".',
        explanationKh: '«honest» ចាប់ផ្តើមដោយសំឡេងស្រៈ ដូច្នេះត្រូវសរសេរ «an honest man»។',
      },
      {
        id: 'art1-f3',
        beforeBlank: 'Look up! ',
        afterBlank: ' sun is shining.',
        hintEn: 'Only one in the sky (a / an / the)',
        hintKh: 'មានតែមួយគត់លើមេឃ (a / an / the)',
        acceptedAnswers: ['the'],
        displayAnswer: 'The',
        ruleTag: 'Only One (Unique)',
        explanationEn: 'Unique things like the sun, the moon, and the sky always take "the".',
        explanationKh: 'វត្ថុមានតែមួយគត់ដូចជា the sun, the moon តែងតែប្រើ «the»។',
      },
      {
        id: 'art1-f4',
        beforeBlank: 'Dara bought ',
        afterBlank: ' small bag yesterday.',
        hintEn: 'First mention + consonant sound "small" (a / an / the)',
        hintKh: 'លើកដំបូង + សំឡេងព្យញ្ជនៈ "small" (a / an / the)',
        acceptedAnswers: ['a'],
        displayAnswer: 'a',
        ruleTag: 'a/an + Adj + Noun',
        explanationEn: 'First mention + consonant sound /s/ in "small" → "a small bag".',
        explanationKh: 'និយាយលើកដំបូង + សំឡេងព្យញ្ជនៈ /s/ ក្នុង «small» → «a small bag»។',
      },
      {
        id: 'art1-f5',
        beforeBlank: 'Please put your notebook on ',
        afterBlank: ' desk in front of you.',
        hintEn: 'Specific desk known to both, after preposition "on" (a / an / the)',
        hintKh: 'តុជាក់លាក់នៅខាងមុខអ្នក ក្រោយធ្នាក់ "on" (a / an / the)',
        acceptedAnswers: ['the'],
        displayAnswer: 'the',
        ruleTag: 'Placement & Known to Both',
        explanationEn: 'After preposition "on" + specific desk known to both → "the desk".',
        explanationKh: 'នៅក្រោយធ្នាក់ «on» និងជាតុជាក់លាក់ដែលដឹងដូចគ្នា → «the desk»។',
      },
    ],
  },

  // =========================================================================
  // PART 2 — INTERMEDIATE: "THE" RULES & ZERO ARTICLE
  // =========================================================================
  'lesson-articles-part-2': {
    id: 'lesson-articles-part-2',
    part: 2,
    level: 'intermediate',
    levelLabelEn: 'Part 2 · Intermediate Rules & Zero Article',
    titleEn: '"The" Rules & Zero Article (Part 2)',
    titleKh: 'ក្បួនប្រើ "The" និងករណីមិនប្រើ Article (ភាគទី ២)',
    highlightTerm: 'the',
    summaryEn:
      'Use "the" with superlatives, rivers/oceans/island groups, public places, instruments & tech—and know when to use Zero Article (∅).',
    summaryKh:
      'ប្រើ "the" ជាមួយ Superlatives, ទន្លេ/មហាសមុទ្រ/កោះ, ទីកន្លែងសាធារណៈ, ឧបករណ៍ភ្លេង/បច្ចេកវិទ្យា និងករណីមិនប្រើ Article (∅)។',
    recap: {
      titleEn: 'Quick Recap of Part 1 (Basics)',
      titleKh: 'រំលឹកខ្លីៗពីភាគទី ១ (មូលដ្ឋាន)',
      bullets: [
        {
          en: 'Place "the" before a noun or adj + noun (after verbs or prepositions).',
          kh: 'ដាក់ «the» មុននាម ឬ គុណនាម + នាម (ក្រោយកិរិយាសព្ទ ឬធ្នាក់)។',
        },
        {
          en: 'Use "the" when known to both, unique ("the sun"), or 2nd mention ("I saw a dog. The dog...").',
          kh: 'ប្រើ «the» ពេលដឹងដូចគ្នា មានតែមួយ («the sun») ឬនិយាយលើកទីពីរ។',
        },
        {
          en: 'Use "a/an" for general singular nouns by sound ("a small bag", "an honest man").',
          kh: 'ប្រើ «a/an» សម្រាប់នាមឯកវចនៈទូទៅតាមសំឡេង («a small bag», «an honest man»)។',
        },
      ],
      links: [
        {
          lessonId: 'lesson-articles-part-1',
          labelEn: 'Review Part 1 (Basics)',
          labelKh: 'មើលភាគទី ១ ឡើងវិញ',
        },
      ],
    },
    sections: [
      {
        id: 'p2-superlatives',
        number: 1,
        titleEn: 'Superlatives & Rankings',
        titleKh: 'កម្រិតខ្ពស់បំផុត (Superlatives)',
        introEn:
          'Because only one thing or person can be #1, superlative adjectives ALWAYS take "the".',
        introKh:
          'ព្រោះមានតែមួយគត់ដែលខ្ពស់បំផុត ឬល្អបំផុត គុណនាមកម្រិត Superlative តែងតែប្រើ «the» ជានិច្ច។',
        tone: 'amber',
        icon: 'award',
        subCards: [
          {
            labelEn: 'the + -est / the most + adj',
            labelKh: 'the + -est / the most + គុណនាម',
            formula: 'the best · the tallest · the most useful',
            detailEn: 'Always pair superlatives and ordinals (the first, the last) with "the".',
            detailKh: 'តែងតែប្រើ «the» ជាមួយពាក្យដូចជា the best, the tallest, the first។',
            exampleEn: 'Angkor Wat is the most famous temple and the best place to visit.',
            exampleKh: 'អង្គរវត្តគឺជាប្រាសាទដ៏ល្បីល្បាញបំផុត និងជាកន្លែងល្អបំផុតសម្រាប់ទស្សនា។',
            highlights: ['the'],
          },
        ],
      },
      {
        id: 'p2-geography',
        number: 2,
        titleEn: 'Rivers, Oceans & Island Groups',
        titleKh: 'ទន្លេ មហាសមុទ្រ និងប្រជុំកោះ',
        introEn:
          'Use "the" with rivers, oceans, seas, and plural island groups or united republics.',
        introKh:
          'ប្រើ «the» នៅមុខឈ្មោះទន្លេ មហាសមុទ្រ សមុទ្រ និងប្រជុំកោះ ឬឈ្មោះប្រទេសពហុវចនៈ។',
        tone: 'sky',
        icon: 'globe',
        subCards: [
          {
            labelEn: 'Rivers & Oceans',
            labelKh: 'ទន្លេ និងមហាសមុទ្រ',
            detailEn: 'All river names and ocean/sea names take "the".',
            detailKh: 'ឈ្មោះទន្លេ និងមហាសមុទ្រទាំងអស់ត្រូវប្រើ «the»។',
            exampleEn: 'The Mekong River flows into the Pacific Ocean.',
            exampleKh: 'ទន្លេមេគង្គហូរចាក់ទៅមហាសមុទ្រប៉ាស៊ីហ្វិក។',
            highlights: ['The', 'the'],
          },
          {
            labelEn: 'Island Groups & Plural Countries',
            labelKh: 'ប្រជុំកោះ និងប្រទេសឈ្មោះពហុវចនៈ',
            detailEn: 'Use "the" for groups of islands or countries with "United / Republic".',
            detailKh: 'ប្រើ «the» សម្រាប់ប្រជុំកោះ ឬប្រទេសមានពាក្យពហុវចនៈ ដូចជា the Philippines។',
            exampleEn: 'She traveled to the Philippines and the United States.',
            exampleKh: 'នាងបានធ្វើដំណើរទៅប្រទេសហ្វីលីពីន និងសហរដ្ឋអាមេរិក។',
            highlights: ['the'],
          },
        ],
      },
      {
        id: 'p2-places-tech',
        number: 3,
        titleEn: 'Public Places, Instruments & Technology',
        titleKh: 'ទីកន្លែងសាធារណៈ ឧបករណ៍ភ្លេង និងបច្ចេកវិទ្យា',
        introEn:
          'Use "the" for everyday town places, playing musical instruments, and shared media/tech systems.',
        introKh:
          'ប្រើ «the» សម្រាប់ទីកន្លែងប្រចាំថ្ងៃក្នុងទីក្រុង ការលេងឧបករណ៍ភ្លេង និងបណ្តាញបច្ចេកវិទ្យា។',
        tone: 'mint',
        icon: 'music',
        subCards: [
          {
            labelEn: 'Public Places',
            labelKh: 'ទីកន្លែងសាធារណៈ',
            formula: 'the bank · the market · the library · the post office',
            detailEn: 'Common local places we visit in town take "the".',
            detailKh: 'ទីកន្លែងសាធារណៈដែលយើងឧស្សាហ៍ទៅក្នុងទីក្រុងប្រើ «the»។',
            exampleEn: 'My mother went to the bank and then to the market.',
            exampleKh: 'ម្តាយរបស់ខ្ញុំបានទៅធនាគារ រួចបន្តទៅផ្សារ។',
            highlights: ['the'],
          },
          {
            labelEn: 'Musical Instruments & Tech',
            labelKh: 'ឧបករណ៍ភ្លេង និងបច្ចេកវិទ្យា',
            formula: 'play the piano / guitar · on the internet / radio',
            detailEn: 'Say "play the + instrument" and "on the internet / radio".',
            detailKh: 'និយាយថា «play the + ឧបករណ៍ភ្លេង» និង «on the internet / radio»។',
            exampleEn: 'He plays the piano and learns English on the internet.',
            exampleKh: 'គាត់លេងព្យ៉ាណូ ហើយរៀនភាសាអង់គ្លេសតាមអ៊ីនធឺណិត។',
            highlights: ['the'],
          },
        ],
      },
      {
        id: 'p2-zero-article',
        number: 4,
        titleEn: 'Zero Article Warning: When NOT to Use "the / a / an"',
        titleKh: 'ការព្រមាន Zero Article (∅)៖ ករណីមិនត្រូវប្រើ the / a / an',
        introEn:
          'Do NOT add "the", "a", or "an" in these 6 common categories—leave them clean (∅)!',
        introKh:
          'ហាមដាក់ «the», «a» ឬ «an» នៅក្នុងករណីសំខាន់ៗទាំង ៦ ខាងក្រោមនេះ!',
        tone: 'red',
        icon: 'ban',
        subCards: [
          {
            labelEn: '1. Proper Nouns (Countries, Cities, People)',
            labelKh: 'នាមអសាធារណៈ (ប្រទេស ទីក្រុង ឈ្មោះមនុស្ស)',
            detailEn: 'No article before single countries, cities, or personal names.',
            detailKh: 'មិនប្រើ article នៅមុខឈ្មោះប្រទេសទោល ទីក្រុង ឬឈ្មោះមនុស្សទេ។',
            exampleEn: 'John lives in Cambodia and wants to visit Paris. (NOT the Cambodia)',
            exampleKh: 'John រស់នៅកម្ពុជា ហើយចង់ទៅលេងប៉ារីស។ (ហាមថា the Cambodia)',
          },
          {
            labelEn: '2. General Plural Nouns',
            labelKh: 'នាមពហុវចនៈទូទៅ',
            detailEn: 'When talking about all things in general, use NO article.',
            detailKh: 'ពេលនិយាយអំពីនាមពហុវចនៈជាទូទៅ មិនប្រើ article ទេ។',
            exampleEn: 'Dogs are loyal animals. Books help us grow.',
            exampleKh: 'សត្វឆ្កែជាសត្វស្មោះត្រង់។ សៀវភៅជួយយើងឱ្យរីកចម្រើន។',
          },
          {
            labelEn: '3. Meals',
            labelKh: 'អាហារប្រចាំថ្ងៃ (Meals)',
            detailEn: 'No article before breakfast, lunch, or dinner in general.',
            detailKh: 'មិនប្រើ article នៅមុខ breakfast, lunch, dinner ជាទូទៅទេ។',
            exampleEn: 'We eat breakfast at 7 AM and dinner at 6 PM.',
            exampleKh: 'យើងញ៉ាំអាហារពេលព្រឹកម៉ោង ៧ និងអាហារពេលល្ងាចម៉ោង ៦។',
          },
          {
            labelEn: '4. Languages',
            labelKh: 'ភាសា (Languages)',
            detailEn: 'No article before language names (unless followed by the word "language").',
            detailKh: 'មិនប្រើ article នៅមុខឈ្មោះភាសាទេ (លើកលែងតែមានពាក្យ language នៅខាងក្រោយ)។',
            exampleEn: 'She speaks Khmer and English fluently.',
            exampleKh: 'នាងនិយាយភាសាខ្មែរ និងអង់គ្លេសបានយ៉ាងស្ទាត់ជំនាញ។',
          },
          {
            labelEn: '5. Sports',
            labelKh: 'កីឡា (Sports)',
            detailEn: 'Unlike musical instruments, sports NEVER take "the"!',
            detailKh: 'ខុសពីឧបករណ៍ភ្លេង ឈ្មោះកីឡាមិនដែលប្រើ «the» ឡើយ!',
            exampleEn: 'They play football and volleyball every afternoon.',
            exampleKh: 'ពួកគេលេងបាល់ទាត់ និងបាល់ទះរៀងរាល់រសៀល។',
          },
          {
            labelEn: '6. School Subjects',
            labelKh: 'មុខវិជ្ជាសិក្សា (Subjects)',
            detailEn: 'No article before math, science, history, or geography.',
            detailKh: 'មិនប្រើ article នៅមុខមុខវិជ្ជាសិក្សាដូចជា math, science, history ទេ។',
            exampleEn: 'My favorite subjects are math and history.',
            exampleKh: 'មុខវិជ្ជាដែលខ្ញុំចូលចិត្តគឺគណិតវិទ្យា និងប្រវត្តិសាស្ត្រ។',
          },
        ],
      },
    ],
    mcQuiz: [
      {
        id: 'art2-q1',
        promptEn: 'Choose the correct sentence with a superlative:',
        promptKh: 'ជ្រើសរើសប្រយោគត្រឹមត្រូវជាមួយ Superlative៖',
        options: [
          { key: 'A', en: 'She is best student in class.', kh: 'ខ្វះ the' },
          { key: 'B', en: 'She is the best student in class.', kh: 'the best (ត្រឹមត្រូវ)' },
          { key: 'C', en: 'She is a best student in class.', kh: 'a best (ខុស)' },
          { key: 'D', en: 'She is an best student in class.', kh: 'an best (ខុស)' },
        ],
        correctKey: 'B',
        explanationEn: 'Superlatives ("the best", "the tallest", "the most...") always take "the".',
        explanationKh: 'គុណនាមកម្រិត Superlative តែងតែប្រើ «the» ជានិច្ច៖ «the best»។',
      },
      {
        id: 'art2-q2',
        promptEn: 'Which geography phrase is correct?',
        promptKh: 'តើឃ្លាភូមិសាស្ត្រណាត្រឹមត្រូវ?',
        options: [
          { key: 'A', en: 'Mekong River and Pacific Ocean', kh: 'ខ្វះ the' },
          { key: 'B', en: 'the Mekong River and the Pacific Ocean', kh: 'ទន្លេ និងមហាសមុទ្រប្រើ the' },
          { key: 'C', en: 'a Mekong River and a Pacific Ocean', kh: 'a (ខុស)' },
          { key: 'D', en: 'the Cambodia and the Paris', kh: 'the Cambodia / the Paris (ខុស)' },
        ],
        correctKey: 'B',
        explanationEn: 'Rivers and oceans always take "the": "the Mekong River", "the Pacific Ocean".',
        explanationKh: 'ឈ្មោះទន្លេ និងមហាសមុទ្រតែងតែប្រើ «the»៖ «the Mekong River», «the Pacific Ocean»។',
      },
      {
        id: 'art2-q3',
        promptEn: 'Which country name requires "the" because it is an island group?',
        promptKh: 'តើឈ្មោះប្រទេសណាដែលត្រូវប្រើ "the" ព្រោះជាប្រជុំកោះ?',
        options: [
          { key: 'A', en: 'Cambodia', kh: 'Cambodia (មិនប្រើ the)' },
          { key: 'B', en: 'Japan', kh: 'Japan (មិនប្រើ the)' },
          { key: 'C', en: 'the Philippines', kh: 'the Philippines (ប្រជុំកោះ)' },
          { key: 'D', en: 'Thailand', kh: 'Thailand (មិនប្រើ the)' },
        ],
        correctKey: 'C',
        explanationEn: 'Island groups like "the Philippines" and "the Maldives" take "the".',
        explanationKh: 'ប្រជុំកោះដូចជា «the Philippines» តែងតែប្រើ «the»។',
      },
      {
        id: 'art2-q4',
        promptEn: 'Choose the correct sentence for a public place:',
        promptKh: 'ជ្រើសរើសប្រយោគត្រឹមត្រូវសម្រាប់ទីកន្លែងសាធារណៈ៖',
        options: [
          { key: 'A', en: 'I am going to the bank and the market.', kh: 'the bank and the market (ត្រឹមត្រូវ)' },
          { key: 'B', en: 'I am going to bank and market.', kh: 'ខ្វះ the' },
          { key: 'C', en: 'I am going to an bank.', kh: 'an bank (ខុស)' },
          { key: 'D', en: 'I am going to a internet.', kh: 'a internet (ខុស)' },
        ],
        correctKey: 'A',
        explanationEn: 'Everyday public places like "the bank" and "the market" use "the".',
        explanationKh: 'ទីកន្លែងសាធារណៈដូចជា «the bank» និង «the market» ប្រើ «the»។',
      },
      {
        id: 'art2-q5',
        promptEn: 'Compare musical instruments vs. sports:',
        promptKh: 'ប្រៀបធៀបឧបករណ៍ភ្លេង ទល់នឹង កីឡា៖',
        options: [
          { key: 'A', en: 'He plays piano and the football.', kh: 'បញ្ច្រាសក្បួន' },
          { key: 'B', en: 'He plays the piano and football.', kh: 'ឧបករណ៍ភ្លេងប្រើ the; កីឡាមិនប្រើ the' },
          { key: 'C', en: 'He plays the piano and the football.', kh: 'the football (ខុស)' },
          { key: 'D', en: 'He plays a piano and a football.', kh: 'ខុសទម្រង់' },
        ],
        correctKey: 'B',
        explanationEn: 'Musical instruments take "the" ("play the piano"), while sports take NO article ("play football").',
        explanationKh: 'ឧបករណ៍ភ្លេងប្រើ «the» («play the piano») ឯកីឡាមិនប្រើ article ទេ («play football»)។',
      },
      {
        id: 'art2-q6',
        promptEn: 'Complete the sentence: "We read news on ___ internet every day."',
        promptKh: 'បំពេញប្រយោគ៖ "We read news on ___ internet every day."',
        options: [
          { key: 'A', en: 'a', kh: 'a' },
          { key: 'B', en: 'an', kh: 'an' },
          { key: 'C', en: 'the', kh: 'the (on the internet)' },
          { key: 'D', en: 'no article', kh: 'គ្មាន article' },
        ],
        correctKey: 'C',
        explanationEn: 'Shared technology systems like "the internet" and "the radio" take "the".',
        explanationKh: 'ប្រព័ន្ធបច្ចេកវិទ្យារួមដូចជា «the internet» និង «the radio» ប្រើ «the»។',
      },
      {
        id: 'art2-q7',
        promptEn: 'Which sentence uses Zero Article (∅) correctly for proper nouns?',
        promptKh: 'តើប្រយោគណាប្រើ Zero Article (∅) ត្រឹមត្រូវសម្រាប់នាមអសាធារណៈ?',
        options: [
          { key: 'A', en: 'The John flew from the Cambodia to the Paris.', kh: 'ដាក់ the លើសទាំងអស់' },
          { key: 'B', en: 'John flew from Cambodia to Paris.', kh: 'ត្រឹមត្រូវ (គ្មាន the មុនឈ្មោះមនុស្ស ប្រទេសទោល ទីក្រុង)' },
          { key: 'C', en: 'A John flew from Cambodia to the Paris.', kh: 'ខុស' },
          { key: 'D', en: 'John flew from the Cambodia to Paris.', kh: 'the Cambodia ខុស' },
        ],
        correctKey: 'B',
        explanationEn: 'Personal names (John), single countries (Cambodia), and cities (Paris) take NO article.',
        explanationKh: 'ឈ្មោះមនុស្ស (John) ប្រទេសទោល (Cambodia) និងទីក្រុង (Paris) មិនប្រើ article ទេ។',
      },
      {
        id: 'art2-q8',
        promptEn: 'Choose the correct meal sentence:',
        promptKh: 'ជ្រើសរើសប្រយោគត្រឹមត្រូវសម្រាប់អាហារប្រចាំថ្ងៃ៖',
        options: [
          { key: 'A', en: 'What time do you eat breakfast?', kh: 'ត្រឹមត្រូវ (គ្មាន article មុន meals)' },
          { key: 'B', en: 'What time do you eat the breakfast?', kh: 'the breakfast (ខុសសម្រាប់ទូទៅ)' },
          { key: 'C', en: 'What time do you eat a breakfast?', kh: 'a breakfast (ខុស)' },
          { key: 'D', en: 'What time do you eat an breakfast?', kh: 'an breakfast (ខុស)' },
        ],
        correctKey: 'A',
        explanationEn: 'Meals (breakfast, lunch, dinner) in general take Zero Article (∅).',
        explanationKh: 'អាហារប្រចាំថ្ងៃ (breakfast, lunch, dinner) ជាទូទៅមិនប្រើ article ទេ។',
      },
      {
        id: 'art2-q9',
        promptEn: 'Choose the correct sentence for languages & school subjects:',
        promptKh: 'ជ្រើសរើសប្រយោគត្រឹមត្រូវសម្រាប់ភាសា និងមុខវិជ្ជា៖',
        options: [
          { key: 'A', en: 'She speaks the English and studies the math.', kh: 'ដាក់ the លើស' },
          { key: 'B', en: 'She speaks English and studies math.', kh: 'ត្រឹមត្រូវ (Zero Article)' },
          { key: 'C', en: 'She speaks an English and studies a math.', kh: 'ខុស' },
          { key: 'D', en: 'She speaks the English and studies math.', kh: 'the English ខុស' },
        ],
        correctKey: 'B',
        explanationEn: 'Both languages (English, Khmer) and school subjects (math, science) use Zero Article.',
        explanationKh: 'ទាំងភាសា (English, Khmer) និងមុខវិជ្ជា (math, science) មិនប្រើ article ទេ។',
      },
      {
        id: 'art2-q10',
        promptEn: 'Which sentence correctly talks about general plural nouns?',
        promptKh: 'តើប្រយោគណានិយាយអំពីនាមពហុវចនៈទូទៅបានត្រឹមត្រូវ?',
        options: [
          { key: 'A', en: 'The cats like milk in general.', kh: 'ដាក់ the ខុសសម្រាប់ន័យទូទៅ' },
          { key: 'B', en: 'Cats are independent animals.', kh: 'ត្រឹមត្រូវ (នាមពហុវចនៈទូទៅគ្មាន article)' },
          { key: 'C', en: 'A cats are independent animals.', kh: 'a មិនប្រើជាមួយពហុវចនៈទេ' },
          { key: 'D', en: 'An cats are independent animals.', kh: 'ខុស' },
        ],
        correctKey: 'B',
        explanationEn: 'General plural nouns ("Cats", "Books", "Teachers") take NO article.',
        explanationKh: 'នាមពហុវចនៈនិយាយជាទូទៅ (Cats, Books) មិនប្រើ article ទេ។',
      },
      {
        id: 'art2-q11',
        promptEn: 'Spot the error: "John plays the tennis and studies history in Cambodia."',
        promptKh: 'រកកំហុសក្នុងប្រយោគ៖ "John plays the tennis and studies history in Cambodia."',
        options: [
          { key: 'A', en: 'Remove "the" before "tennis" (sports take zero article)', kh: 'លុប "the" នៅមុខ "tennis" (កីឡាមិនប្រើ the)' },
          { key: 'B', en: 'Add "the" before "Cambodia"', kh: 'ថែម the មុន Cambodia' },
          { key: 'C', en: 'Add "the" before "history"', kh: 'ថែម the មុន history' },
          { key: 'D', en: 'Add "the" before "John"', kh: 'ថែម the មុន John' },
        ],
        correctKey: 'A',
        explanationEn: 'Sports ("tennis", "football") never take "the". Say "John plays tennis".',
        explanationKh: 'ឈ្មោះកីឡាដូចជា «tennis» មិនប្រើ «the» ទេ ត្រូវនិយាយថា «John plays tennis»។',
      },
    ],
    fillQuiz: [
      {
        id: 'art2-f1',
        beforeBlank: 'This is ',
        afterBlank: ' best coffee shop in Phnom Penh.',
        hintEn: 'Superlative rule (the / a / -)',
        hintKh: 'ក្បួន Superlative (the / a / -)',
        acceptedAnswers: ['the'],
        displayAnswer: 'the',
        ruleTag: 'Superlative',
        explanationEn: 'Superlatives always take "the" → "the best coffee shop".',
        explanationKh: 'Superlative តែងតែប្រើ «the» → «the best coffee shop»។',
      },
      {
        id: 'art2-f2',
        beforeBlank: 'Boats sail along ',
        afterBlank: ' Mekong River every morning.',
        hintEn: 'River name (the / a / -)',
        hintKh: 'ឈ្មោះទន្លេ (the / a / -)',
        acceptedAnswers: ['the'],
        displayAnswer: 'the',
        ruleTag: 'Rivers & Oceans',
        explanationEn: 'River names always take "the" → "the Mekong River".',
        explanationKh: 'ឈ្មោះទន្លេតែងតែប្រើ «the» → «the Mekong River»។',
      },
      {
        id: 'art2-f3',
        beforeBlank: 'My sister can play ',
        afterBlank: ' piano very well.',
        hintEn: 'Musical instrument (the / a / -)',
        hintKh: 'ឧបករណ៍ភ្លេង (the / a / -)',
        acceptedAnswers: ['the'],
        displayAnswer: 'the',
        ruleTag: 'Instruments',
        explanationEn: 'Use "the" with musical instruments → "play the piano".',
        explanationKh: 'ប្រើ «the» ជាមួយឧបករណ៍ភ្លេង → «play the piano»។',
      },
      {
        id: 'art2-f4',
        beforeBlank: 'We usually have ',
        afterBlank: ' lunch together at noon. (type "-" or "none" for zero article)',
        hintEn: 'Meal name in general (type - or none)',
        hintKh: 'ឈ្មោះអាហារទូទៅ (វាយ - ឬ none)',
        acceptedAnswers: ['-', 'none', 'no', '0', '∅', 'zero'],
        displayAnswer: '∅ (no article)',
        ruleTag: 'Zero Article · Meals',
        explanationEn: 'Meals in general take Zero Article → "have lunch".',
        explanationKh: 'ឈ្មោះអាហារជាទូទៅមិនប្រើ article ទេ → «have lunch»។',
      },
      {
        id: 'art2-f5',
        beforeBlank: 'He searches for lessons on ',
        afterBlank: ' internet.',
        hintEn: 'Shared tech system (the / a / -)',
        hintKh: 'ប្រព័ន្ធបច្ចេកវិទ្យា (the / a / -)',
        acceptedAnswers: ['the'],
        displayAnswer: 'the',
        ruleTag: 'Technology',
        explanationEn: 'Always say "on the internet" (with "the").',
        explanationKh: 'តែងតែនិយាយថា «on the internet» (មាន «the»)។',
      },
    ],
  },

  // =========================================================================
  // PART 3 — ADVANCED: NUANCES OF "THE"
  // =========================================================================
  'lesson-articles-part-3': {
    id: 'lesson-articles-part-3',
    part: 3,
    level: 'advanced',
    levelLabelEn: 'Part 3 · Advanced Nuances',
    titleEn: 'Advanced Nuances of "The" (Part 3)',
    titleKh: 'កម្រិតស៊ីជម្រៅនៃ "The" (ភាគទី ៣)',
    highlightTerm: 'the',
    summaryEn:
      'Master "the + adjective" for social groups, "the + singular noun" for species/classes, and specific vs. general countable/uncountable nouns.',
    summaryKh:
      'ស្ទាត់ជំនាញទម្រង់ the + adjective សម្រាប់ក្រុមមនុស្ស, the + noun សម្រាប់ប្រភេទសត្វ/ទូទៅ និងនាមរាប់បាន/រាប់មិនបានជាក់លាក់ទល់នឹងទូទៅ។',
    recap: {
      titleEn: 'Quick Recap of Parts 1 & 2',
      titleKh: 'រំលឹកខ្លីៗពីភាគទី ១ និងភាគទី ២',
      bullets: [
        {
          en: 'Part 1: Use "the" for known, unique ("the sun"), or 2nd-mention nouns; use "a/an" for 1st-mention singulars.',
          kh: 'ភាគទី ១៖ ប្រើ «the» ពេលដឹងដូចគ្នា មានតែមួយ ឬនិយាយលើកទីពីរ; ប្រើ «a/an» សម្រាប់ឯកវចនៈលើកដំបូង។',
        },
        {
          en: 'Part 2: Use "the" with superlatives, rivers/oceans/islands, public places, instruments, & tech; use Zero Article (∅) with proper nouns, meals, languages, sports, & subjects.',
          kh: 'ភាគទី ២៖ ប្រើ «the» ជាមួយ Superlatives, ទន្លេ/មហាសមុទ្រ, ទីកន្លែងសាធារណៈ, ឧបករណ៍ភ្លេង; មិនប្រើ article ជាមួយឈ្មោះប្រទេសទោល អាហារ ភាសា កីឡា និងមុខវិជ្ជា។',
        },
      ],
      links: [
        {
          lessonId: 'lesson-articles-part-1',
          labelEn: 'Part 1 (Basics)',
          labelKh: 'ភាគទី ១',
        },
        {
          lessonId: 'lesson-articles-part-2',
          labelEn: 'Part 2 (Rules & Zero)',
          labelKh: 'ភាគទី ២',
        },
      ],
    },
    sections: [
      {
        id: 'p3-the-adj-groups',
        number: 1,
        titleEn: 'the + Adjective = Whole Group of People',
        titleKh: 'the + គុណនាម = ក្រុមមនុស្សទាំងមូល',
        introEn:
          'Put "the" before certain adjectives to mean all people in that group. Do NOT add "-s", and always use a PLURAL verb!',
        introKh:
          'ដាក់ «the» នៅមុខគុណនាមមួយចំនួនដើម្បីសំដៅលើក្រុមមនុស្សទាំងមូល។ ហាមថែម -s ហើយតែងតែប្រើកិរិយាសព្ទពហុវចនៈ (are / need / have)!',
        tone: 'lavender',
        icon: 'users',
        subCards: [
          {
            labelEn: 'the poor / the rich',
            labelKh: 'អ្នកក្រ / អ្នកមាន (ទាំងមូល)',
            formula: 'the + adj + plural verb (are / need)',
            detailEn: '"the poor" = poor people in general; "the rich" = rich people in general.',
            detailKh: '«the poor» = ប្រជាជនក្រីក្រទូទៅ; «the rich» = អ្នកមានទូទៅ។',
            exampleEn: 'The rich have more resources, and society should support the poor.',
            exampleKh: 'អ្នកមានមានធនធានច្រើន ហើយសង្គមគួរជួយគាំទ្រអ្នកក្រីក្រ។',
            highlights: ['The', 'the'],
          },
          {
            labelEn: 'the young / the elderly / the unemployed',
            labelKh: 'យុវជន / មនុស្សចាស់ / អ្នកគ្មានការងារធ្វើ',
            formula: 'NEVER add "-s" (NOT "the poors")',
            detailEn: 'Always plural in meaning: say "The young are..." (not "The young is...").',
            detailKh: 'មានន័យជាពហុវចនៈជានិច្ច៖ «The young are...» (ហាមថា the youngs ឬ is)។',
            exampleEn: 'The young are eager to learn, and the elderly share wise advice.',
            exampleKh: 'យុវជនចូលចិត្តរៀនសូត្រ ហើយមនុស្សចាស់ចែករំលែកដំបូន្មានល្អៗ។',
            highlights: ['The', 'the'],
          },
        ],
      },
      {
        id: 'p3-the-species',
        number: 2,
        titleEn: 'the + Singular Noun (Species & General Class)',
        titleKh: 'the + នាមឯកវចនៈ (ប្រភេទសត្វ ឬរបស់របរទូទៅ)',
        introEn:
          'In formal or academic English, "the + singular countable noun" represents an entire species or invention—and takes a SINGULAR verb.',
        introKh:
          'ក្នុងភាសាអង់គ្លេសផ្លូវការ ឬសិក្សា «the + នាមឯកវចនៈ» តំណាងឱ្យប្រភេទសត្វ ឬឧបករណ៍ទាំងមូល ហើយប្រើកិរិយាសព្ទឯកវចនៈ (is / has)។',
        tone: 'sky',
        icon: 'sparkles',
        subCards: [
          {
            labelEn: 'Animal Species',
            labelKh: 'ប្រភេទសត្វទាំងមូល',
            formula: 'The + singular animal + singular verb',
            detailEn: 'Refers to the whole species, not just one individual animal.',
            detailKh: 'សំដៅលើប្រភេទសត្វទាំងមូល មិនមែនសត្វតែមួយក្បាលនោះទេ។',
            exampleEn: 'The tiger is a powerful predator, and the dolphin is very intelligent.',
            exampleKh: 'សត្វខ្លាគឺជាសត្វស៊ីសាច់ដ៏ខ្លាំង ហើយផ្សោតគឺឆ្លាតណាស់។',
            highlights: ['The', 'the'],
          },
          {
            labelEn: 'Inventions & Machines',
            labelKh: 'ការបង្កើតថ្មី និងម៉ាស៊ីន',
            formula: 'The + invention + singular verb',
            detailEn: 'Used for inventions as a general technology category.',
            detailKh: 'ប្រើសម្រាប់ឧបករណ៍បច្ចេកវិទ្យាដែលត្រូវបានបង្កើតឡើងជាទូទៅ។',
            exampleEn: 'The smartphone has transformed modern communication.',
            exampleKh: 'ទូរស័ព្ទឆ្លាតវៃបានផ្លាស់ប្តូរការទំនាក់ទំនងសម័យទំនើប។',
            highlights: ['The'],
          },
        ],
      },
      {
        id: 'p3-specific-vs-general',
        number: 3,
        titleEn: 'Specific vs. General (Countable & Uncountable Nouns)',
        titleKh: 'នាមជាក់លាក់ ទល់នឹង នាមទូទៅ (រាប់បាន និងរាប់មិនបាន)',
        introEn:
          'General uncountable & plural nouns take Zero Article (∅). Add "the" ONLY when a phrase or clause defines a SPECIFIC portion!',
        introKh:
          'នាមរាប់មិនបាន និងនាមពហុវចនៈទូទៅមិនប្រើ article (∅) ទេ។ ដាក់ «the» លុះត្រាតែមានឃ្លាបញ្ជាក់ច្បាស់លាស់!',
        tone: 'pink',
        icon: 'scale',
        subCards: [
          {
            labelEn: 'General Uncountable (Zero Article ∅)',
            labelKh: 'នាមរាប់មិនបានទូទៅ (មិនប្រើ the)',
            formula: '∅ Water · ∅ Money · ∅ Time · ∅ Music',
            detailEn: 'Talking about the substance or concept in general across the world.',
            detailKh: 'និយាយអំពីវត្ថុ ឬគំនិតជាទូទៅ មិនកំណត់ចំនួន ឬទីតាំងជាក់លាក់។',
            exampleEn: 'Water is important for life. Money cannot buy happiness.',
            exampleKh: 'ទឹកមានសារៈសំខាន់សម្រាប់ជីវិត។ លុយមិនអាចទិញសុភមង្គលបានទេ។',
            tone: 'red',
          },
          {
            labelEn: 'Specific Uncountable (Use "the")',
            labelKh: 'នាមរាប់មិនបានជាក់លាក់ (ត្រូវប្រើ "the")',
            formula: 'the + uncountable + [defining phrase]',
            detailEn: 'Defined by "in the bottle", "you gave me", "of this city", etc.',
            detailKh: 'មានឃ្លាបញ្ជាក់ជាក់លាក់ដូចជា «in the bottle» ឬ «you gave me»។',
            exampleEn: 'The water in the bottle is cold. The money you gave me helped a lot.',
            exampleKh: 'ទឹកនៅក្នុងដបនោះត្រជាក់ណាស់។ លុយដែលអ្នកឱ្យខ្ញុំបានជួយច្រើនណាស់។',
            highlights: ['The', 'the'],
            tone: 'mint',
          },
          {
            labelEn: 'General Plural vs. Specific Plural',
            labelKh: 'នាមពហុវចនៈទូទៅ ទល់នឹង ជាក់លាក់',
            detailEn: '"Students need rest." (all students) vs. "The students in Room 4 passed." (specific group).',
            detailKh: '«Students need rest.» (សិស្សទូទៅ) ទល់នឹង «The students in Room 4 passed.» (សិស្សជាក់លាក់)។',
            exampleEn: 'Teachers inspire learners, and the teachers at our school work hard.',
            exampleKh: 'គ្រូបង្រៀនជំរុញទឹកចិត្តសិស្ស ហើយគ្រូនៅសាលារបស់យើងខិតខំធ្វើការណាស់។',
            highlights: ['the'],
          },
        ],
        exampleSummary: {
          labelEn: 'Side-by-Side Nuance Check',
          labelKh: 'ការប្រៀបធៀបន័យទូទៅ និងន័យជាក់លាក់',
          lines: [
            {
              badge: 'General (∅)',
              en: 'Water is important. / Money cannot buy happiness.',
              kh: 'ទឹកសំខាន់ណាស់។ / លុយមិនអាចទិញសុភមង្គលបានទេ។',
            },
            {
              badge: 'Specific (the)',
              en: 'The water in the bottle is clean. / The money you gave me is safe.',
              kh: 'ទឹកក្នុងដបនោះស្អាត។ / លុយដែលអ្នកឱ្យខ្ញុំមានសុវត្ថិភាព។',
              highlights: ['The', 'the'],
            },
          ],
        },
      },
    ],
    mcQuiz: [
      {
        id: 'art3-q1',
        promptEn: 'What does "the poor" mean in "Programs should help the poor"?',
        promptKh: 'តើ "the poor" មានន័យយ៉ាងដូចម្តេច?',
        options: [
          { key: 'A', en: 'One single poor person', kh: 'មនុស្សក្រតែម្នាក់' },
          { key: 'B', en: 'Poor people as a whole group', kh: 'ក្រុមមនុស្សក្រីក្រទាំងមូល' },
          { key: 'C', en: 'A poor country', kh: 'ប្រទេសក្រមួយ' },
          { key: 'D', en: 'Being poor yesterday', kh: 'ភាពក្រកាលពីម្សិលមិញ' },
        ],
        correctKey: 'B',
        explanationEn: '"the + adjective" ("the poor", "the rich", "the young") refers to the whole group of people.',
        explanationKh: '«the + adjective» («the poor», «the rich», «the young») សំដៅលើក្រុមមនុស្សទាំងមូល។',
      },
      {
        id: 'art3-q2',
        promptEn: 'Choose the grammatically correct sentence with "the + adjective":',
        promptKh: 'ជ្រើសរើសប្រយោគត្រឹមត្រូវជាមួយ "the + adjective"៖',
        options: [
          { key: 'A', en: 'The young is very creative.', kh: 'is (ខុស — ត្រូវប្រើពហុវចនៈ)' },
          { key: 'B', en: 'The youngs are very creative.', kh: 'youngs (ខុស — ហាមថែម -s)' },
          { key: 'C', en: 'The young are very creative.', kh: 'ត្រឹមត្រូវ (the + adj + កិរិយាសព្ទពហុវចនៈ)' },
          { key: 'D', en: 'Young are very creative.', kh: 'ខ្វះ the' },
        ],
        correctKey: 'C',
        explanationEn: 'Never add "-s" to the adjective, and always use a plural verb: "The young are...".',
        explanationKh: 'ហាមថែម -s លើគុណនាម ហើយតែងតែប្រើកិរិយាសព្ទពហុវចនៈ៖ «The young are...»។',
      },
      {
        id: 'art3-q3',
        promptEn: 'Choose the correct academic sentence for an animal species:',
        promptKh: 'ជ្រើសរើសប្រយោគសិក្សាត្រឹមត្រូវសម្រាប់ប្រភេទសត្វទាំងមូល៖',
        options: [
          { key: 'A', en: 'The tiger is an endangered species.', kh: 'ត្រឹមត្រូវ (the + singular noun + singular verb)' },
          { key: 'B', en: 'The tiger are an endangered species.', kh: 'are ខុសជាមួយ singular noun' },
          { key: 'C', en: 'Tiger is an endangered species.', kh: 'ខ្វះ the' },
          { key: 'D', en: 'An tiger is an endangered species.', kh: 'an tiger ខុស' },
        ],
        correctKey: 'A',
        explanationEn: '"The tiger is..." uses "the + singular noun" with a singular verb to refer to the whole species.',
        explanationKh: '«The tiger is...» ប្រើ «the + នាមឯកវចនៈ» ជាមួយកិរិយាសព្ទឯកវចនៈសម្រាប់ប្រភេទសត្វទាំងមូល។',
      },
      {
        id: 'art3-q4',
        promptEn: 'Complete the general statement: "___ water is essential for all living things."',
        promptKh: 'បំពេញប្រយោគន័យទូទៅ៖ "___ water is essential for all living things."',
        options: [
          { key: 'A', en: 'The', kh: 'The (ខុសសម្រាប់ន័យទូទៅ)' },
          { key: 'B', en: 'A', kh: 'A (មិនប្រើជាមួយនាមរាប់មិនបាន)' },
          { key: 'C', en: 'An', kh: 'An' },
          { key: 'D', en: 'No article (∅)', kh: 'គ្មាន article (ន័យទូទៅ)' },
        ],
        correctKey: 'D',
        explanationEn: 'Uncountable nouns used in a general sense ("Water is essential") take Zero Article.',
        explanationKh: 'នាមរាប់មិនបានប្រើក្នុងន័យទូទៅ («Water is essential») មិនប្រើ article ទេ។',
      },
      {
        id: 'art3-q5',
        promptEn: 'Complete the specific statement: "___ water in this bottle tastes fresh."',
        promptKh: 'បំពេញប្រយោគន័យជាក់លាក់៖ "___ water in this bottle tastes fresh."',
        options: [
          { key: 'A', en: 'The', kh: 'The (មានឃ្លាបញ្ជាក់ "in this bottle")' },
          { key: 'B', en: 'A', kh: 'A' },
          { key: 'C', en: 'An', kh: 'An' },
          { key: 'D', en: 'No article (∅)', kh: 'គ្មាន article' },
        ],
        correctKey: 'A',
        explanationEn: 'Because "in this bottle" specifies which water, we must use "The water".',
        explanationKh: 'ព្រោះ «in this bottle» បញ្ជាក់ថាទឹកមួយណា ដូច្នេះត្រូវប្រើ «The water»។',
      },
      {
        id: 'art3-q6',
        promptEn: 'Choose the right pair: "___ money cannot buy happiness, but ___ money you gave me saved the project."',
        promptKh: 'ជ្រើសរើសគូត្រឹមត្រូវ៖ លុយទូទៅ ទល់នឹង លុយជាក់លាក់',
        options: [
          { key: 'A', en: 'The / ∅', kh: 'បញ្ច្រាសគ្នា' },
          { key: 'B', en: '∅ / the', kh: 'ទូទៅ (∅) / ជាក់លាក់ (the)' },
          { key: 'C', en: 'A / the', kh: 'A money ខុស' },
          { key: 'D', en: 'The / the', kh: 'The money ទូទៅខុស' },
        ],
        correctKey: 'B',
        explanationEn: 'General: "Money cannot buy happiness." Specific: "the money you gave me".',
        explanationKh: 'ន័យទូទៅ៖ «Money cannot buy happiness.» ន័យជាក់លាក់៖ «the money you gave me»។',
      },
      {
        id: 'art3-q7',
        promptEn: 'Which sentence correctly uses "the + adjective" with a plural verb?',
        promptKh: 'តើប្រយោគណាប្រើ "the + adjective" ជាមួយកិរិយាសព្ទពហុវចនៈបានត្រឹមត្រូវ?',
        options: [
          { key: 'A', en: 'The elderly deserves respect.', kh: 'deserves (ឯកវចនៈខុស)' },
          { key: 'B', en: 'The elderly deserve respect and care.', kh: 'ត្រឹមត្រូវ (deserve ពហុវចនៈ)' },
          { key: 'C', en: 'The elderlies deserve respect.', kh: 'elderlies (ថែម -s ខុស)' },
          { key: 'D', en: 'An elderly deserve respect.', kh: 'An elderly deserve (ខុស)' },
        ],
        correctKey: 'B',
        explanationEn: '"The elderly" means elderly people as a group and takes the plural verb "deserve".',
        explanationKh: '«The elderly» មានន័យថាមនុស្សចាស់ទូទៅ ដូច្នេះប្រើកិរិយាសព្ទពហុវចនៈ «deserve»។',
      },
      {
        id: 'art3-q8',
        promptEn: 'Choose the correct sentence about an invention in general:',
        promptKh: 'ជ្រើសរើសប្រយោគត្រឹមត្រូវអំពីឧបករណ៍បច្ចេកវិទ្យាទូទៅ៖',
        options: [
          { key: 'A', en: 'The compass helped sailors cross oceans.', kh: 'ត្រឹមត្រូវ (the + invention)' },
          { key: 'B', en: 'Compass helped sailors cross oceans.', kh: 'ខ្វះ article' },
          { key: 'C', en: 'The compasses is useful.', kh: 'compasses + is ខុស' },
          { key: 'D', en: 'An compass helped sailors.', kh: 'an compass ខុស' },
        ],
        correctKey: 'A',
        explanationEn: '"The + singular invention" ("The compass", "The telephone") refers to the invention as a class.',
        explanationKh: '«The + ឈ្មោះឧបករណ៍ឯកវចនៈ» («The compass») សំដៅលើប្រភេទឧបករណ៍នោះទាំងមូល។',
      },
      {
        id: 'art3-q9',
        promptEn: 'Compare general vs. specific plural countable nouns:',
        promptKh: 'ប្រៀបធៀបនាមពហុវចនៈទូទៅ ទល់នឹង ជាក់លាក់៖',
        options: [
          { key: 'A', en: 'Students need sleep, and the students in my class sleep early.', kh: 'ត្រឹមត្រូវ (Students ទូទៅ / the students ជាក់លាក់)' },
          { key: 'B', en: 'The students need sleep, and students in my class sleep early.', kh: 'បញ្ច្រាសគ្នា' },
          { key: 'C', en: 'A students need sleep.', kh: 'A students ខុស' },
          { key: 'D', en: 'Students needs sleep.', kh: 'Students needs ខុស' },
        ],
        correctKey: 'A',
        explanationEn: '"Students" (all students in general) takes no article; "the students in my class" (specific) takes "the".',
        explanationKh: '«Students» (ទូទៅ) គ្មាន article; «the students in my class» (ជាក់លាក់) ប្រើ «the»។',
      },
      {
        id: 'art3-q10',
        promptEn: 'Why does "The advice you gave me was helpful" use "The" before uncountable "advice"?',
        promptKh: 'ហេតុអ្វីបានជា "The advice you gave me was helpful" ប្រើ "The" នៅមុខនាមរាប់មិនបាន "advice"?',
        options: [
          { key: 'A', en: 'Because "advice" is plural', kh: 'ព្រោះ advice ជាពហុវចនៈ (ខុស)' },
          { key: 'B', en: 'Because "you gave me" defines a specific piece of advice', kh: 'ព្រោះ "you gave me" បញ្ជាក់ដំបូន្មានជាក់លាក់' },
          { key: 'C', en: 'Because all uncountable nouns always take "the"', kh: 'ខុស — ន័យទូទៅមិនប្រើ the' },
          { key: 'D', en: 'Because it is a superlative', kh: 'មិនមែន Superlative ទេ' },
        ],
        correctKey: 'B',
        explanationEn: 'Uncountable nouns take "the" when made specific by a defining clause ("you gave me").',
        explanationKh: 'នាមរាប់មិនបានប្រើ «the» នៅពេលមានឃ្លាបញ្ជាក់ជាក់លាក់ («you gave me»)។',
      },
      {
        id: 'art3-q11',
        promptEn: 'Which sentence is INCORRECT?',
        promptKh: 'តើប្រយោគមួយណាខុសវេយ្យាករណ៍?',
        options: [
          { key: 'A', en: 'The rich and the poor both want peace.', kh: 'ត្រឹមត្រូវ' },
          { key: 'B', en: 'The whale is the largest animal on Earth.', kh: 'ត្រឹមត្រូវ' },
          { key: 'C', en: 'The happiness is more valuable than the money.', kh: 'ខុស — នាមអរូបីទូទៅមិនប្រើ the' },
          { key: 'D', en: 'The music at that concert was unforgettable.', kh: 'ត្រឹមត្រូវ (ជាក់លាក់)' },
        ],
        correctKey: 'C',
        explanationEn: 'Abstract uncountable nouns in general ("Happiness is more valuable than money") take Zero Article.',
        explanationKh: 'នាមអរូបីក្នុងន័យទូទៅ («Happiness is more valuable than money») មិនប្រើ «the» ទេ។',
      },
    ],
    fillQuiz: [
      {
        id: 'art3-f1',
        beforeBlank: 'Charities work hard to support ',
        afterBlank: ' poor.',
        hintEn: '"the + adjective" for a whole group (the / a / -)',
        hintKh: 'ទម្រង់ the + adjective សម្រាប់ក្រុមមនុស្ស (the / a / -)',
        acceptedAnswers: ['the'],
        displayAnswer: 'the',
        ruleTag: 'the + Adjective Group',
        explanationEn: 'Use "the + adjective" ("the poor") to refer to poor people as a group.',
        explanationKh: 'ប្រើ «the + adjective» («the poor») ដើម្បីសំដៅលើក្រុមអ្នកក្រីក្រទាំងមូល។',
      },
      {
        id: 'art3-f2',
        beforeBlank: '',
        afterBlank: ' tiger is a fast and powerful hunter.',
        hintEn: 'Academic species statement (the / a / -)',
        hintKh: 'ប្រយោគសិក្សាអំពីប្រភេទសត្វទាំងមូល (the / a / -)',
        acceptedAnswers: ['the'],
        displayAnswer: 'The',
        ruleTag: 'the + Singular Species',
        explanationEn: '"The tiger is..." represents the entire tiger species.',
        explanationKh: '«The tiger is...» តំណាងឱ្យប្រភេទសត្វខ្លាទាំងមូល។',
      },
      {
        id: 'art3-f3',
        beforeBlank: '',
        afterBlank: ' water in the bottle is ice cold.',
        hintEn: 'Specific water defined by "in the bottle" (the / -)',
        hintKh: 'ទឹកជាក់លាក់ក្នុងដប (the / -)',
        acceptedAnswers: ['the'],
        displayAnswer: 'The',
        ruleTag: 'Specific Uncountable',
        explanationEn: '"in the bottle" makes the water specific, so use "The water".',
        explanationKh: 'ឃ្លា «in the bottle» បញ្ជាក់ទឹកជាក់លាក់ ដូច្នេះត្រូវប្រើ «The water»។',
      },
      {
        id: 'art3-f4',
        beforeBlank: '',
        afterBlank: ' money cannot buy true happiness. (type "-" or "none" for zero article)',
        hintEn: 'General uncountable noun (type - or none)',
        hintKh: 'នាមរាប់មិនបានន័យទូទៅ (វាយ - ឬ none)',
        acceptedAnswers: ['-', 'none', 'no', '0', '∅', 'zero'],
        displayAnswer: '∅ (no article)',
        ruleTag: 'General Uncountable (∅)',
        explanationEn: 'When talking about money in general, use Zero Article → "Money cannot buy true happiness."',
        explanationKh: 'ពេលនិយាយអំពីលុយជាទូទៅ មិនប្រើ article ទេ → «Money cannot buy true happiness.»។',
      },
      {
        id: 'art3-f5',
        beforeBlank: 'Thank you for ',
        afterBlank: ' money you gave me last week.',
        hintEn: 'Specific money defined by "you gave me" (the / -)',
        hintKh: 'លុយជាក់លាក់ដែលអ្នកបានឱ្យខ្ញុំ (the / -)',
        acceptedAnswers: ['the'],
        displayAnswer: 'the',
        ruleTag: 'Specific Uncountable',
        explanationEn: '"you gave me" defines the exact money, so we use "the money".',
        explanationKh: 'ឃ្លា «you gave me» បញ្ជាក់លុយជាក់លាក់ ដូច្នេះប្រើ «the money»។',
      },
    ],
  },
};

function buildArticleQuizForArena(data: ArticleLessonPartData): QuizQuestion[] {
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
    const isZero = f.acceptedAnswers.includes('-');
    const correctAnswerText = isZero ? '∅ (No article)' : f.displayAnswer;
    const promptSentence = `${f.beforeBlank}___${f.afterBlank.replace(/\s*\(type.*?\)/i, '')}`;
    const rawOptions = [
      { text: 'the', kh: 'the (ជាក់លាក់ / ពិសេស)' },
      { text: 'a', kh: 'a (ឯកវចនៈ មុនសំឡេងព្យញ្ជនៈ)' },
      { text: 'an', kh: 'an (ឯកវចនៈ មុនសំឡេងស្រៈ)' },
      { text: '∅ (No article)', kh: 'គ្មាន article (Zero Article)' },
    ];
    const keys: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];
    const options = rawOptions.map((o, idx) => ({
      id: keys[idx],
      text: o.text,
      subtext: o.kh,
    }));
    const correctIdx = rawOptions.findIndex(
      (o) => o.text.toLowerCase() === correctAnswerText.toLowerCase()
    );
    return {
      id: `${f.id}-arena`,
      level: data.level,
      lessonId: data.id,
      type: 'grammar',
      promptEn: `Fill in the blank: "${promptSentence}"`,
      promptKh: `បំពេញចន្លោះ៖ "${promptSentence}" (${f.hintKh})`,
      audioText: `${f.beforeBlank}${isZero ? '' : f.displayAnswer}${f.afterBlank.replace(/\s*\(type.*?\)/i, '')}`,
      options,
      correctOptionId: keys[correctIdx >= 0 ? correctIdx : 0],
      explanationEn: f.explanationEn,
      explanationKh: f.explanationKh,
    };
  });

  return [...mcMapped, ...fillMapped];
}

export const BEGINNER_ARTICLES_LESSON: Lesson = {
  id: 'lesson-articles-part-1',
  level: 'beginner',
  levelNumber: 1,
  order: 13,
  titleEn: ARTICLES_LESSONS_BY_ID['lesson-articles-part-1'].titleEn,
  titleKh: ARTICLES_LESSONS_BY_ID['lesson-articles-part-1'].titleKh,
  category: 'grammar',
  descriptionEn: ARTICLES_LESSONS_BY_ID['lesson-articles-part-1'].summaryEn,
  descriptionKh: ARTICLES_LESSONS_BY_ID['lesson-articles-part-1'].summaryKh,
  iconName: 'BookOpen',
  xpReward: 65,
  durationMinutes: 15,
  vocabulary: [
    {
      id: 'v-art1-1',
      english: 'the sun',
      phonetic: '/ðə sʌn/',
      khmerPhonetic: 'ឌឹ សាន់',
      khmerMeaning: 'ព្រះអាទិត្យ (មានតែមួយគត់)',
      partOfSpeech: 'phrase',
      partOfSpeechKhmer: 'កន្សោមនាម',
      exampleEn: 'The sun rises in the east.',
      exampleKh: 'ព្រះអាទិត្យរះនៅទិសខាងកើត។',
      level: 'beginner',
      topicId: 'grammar-articles-1',
    },
    {
      id: 'v-art1-2',
      english: 'a small bag',
      phonetic: '/ə smɔːl bæɡ/',
      khmerPhonetic: 'អឹ ស្មល ប៊ែក',
      khmerMeaning: 'កាបូបតូចមួយ (a + adj + noun)',
      partOfSpeech: 'phrase',
      partOfSpeechKhmer: 'កន្សោមនាម',
      exampleEn: 'She carries a small bag to school.',
      exampleKh: 'នាងយួរកាបូបតូចមួយទៅសាលា។',
      level: 'beginner',
      topicId: 'grammar-articles-1',
    },
    {
      id: 'v-art1-3',
      english: 'an honest man',
      phonetic: '/æn ˈɒnɪst mæn/',
      khmerPhonetic: 'អែន អន់នីស្ត មែន',
      khmerMeaning: 'បុរសស្មោះត្រង់ម្នាក់ (silent h)',
      partOfSpeech: 'phrase',
      partOfSpeechKhmer: 'កន្សោមនាម',
      exampleEn: 'He is an honest man.',
      exampleKh: 'គាត់ជាបុរសស្មោះត្រង់ម្នាក់។',
      level: 'beginner',
      topicId: 'grammar-articles-1',
    },
  ],
  grammar: {
    titleEn: 'Using "The" & A / An (Part 1: Basics)',
    titleKh: 'ការប្រើ "The" និង A / An (ភាគទី ១)',
    explanationEn: ARTICLES_LESSONS_BY_ID['lesson-articles-part-1'].summaryEn,
    explanationKh: ARTICLES_LESSONS_BY_ID['lesson-articles-part-1'].summaryKh,
    formula: 'Verb/Prep + the + (Adj) + Noun  |  a/an + Adj + Singular Noun',
    examples: [
      {
        en: 'I saw a dog. The dog was friendly.',
        kh: 'ខ្ញុំបានឃើញឆ្កែមួយក្បាល។ ឆ្កែនោះរួសរាយណាស់។',
      },
      {
        en: 'a small bag / an honest man',
        kh: 'កាបូបតូចមួយ / បុរសស្មោះត្រង់ម្នាក់',
      },
    ],
  },
};

export const INTERMEDIATE_ARTICLES_LESSON: Lesson = {
  id: 'lesson-articles-part-2',
  level: 'intermediate',
  levelNumber: 2,
  order: 11,
  titleEn: ARTICLES_LESSONS_BY_ID['lesson-articles-part-2'].titleEn,
  titleKh: ARTICLES_LESSONS_BY_ID['lesson-articles-part-2'].titleKh,
  category: 'grammar',
  descriptionEn: ARTICLES_LESSONS_BY_ID['lesson-articles-part-2'].summaryEn,
  descriptionKh: ARTICLES_LESSONS_BY_ID['lesson-articles-part-2'].summaryKh,
  iconName: 'BookOpen',
  xpReward: 75,
  durationMinutes: 16,
  vocabulary: [
    {
      id: 'v-art2-1',
      english: 'the Mekong River',
      phonetic: '/ðə ˈmeɪkɒŋ ˈrɪvər/',
      khmerPhonetic: 'ឌឹ មេគង្គ រីវើ',
      khmerMeaning: 'ទន្លេមេគង្គ',
      partOfSpeech: 'phrase',
      partOfSpeechKhmer: 'កន្សោមនាម',
      exampleEn: 'The Mekong River flows through Cambodia.',
      exampleKh: 'ទន្លេមេគង្គហូរកាត់ប្រទេសកម្ពុជា។',
      level: 'intermediate',
      topicId: 'grammar-articles-2',
    },
    {
      id: 'v-art2-2',
      english: 'play the piano',
      phonetic: '/pleɪ ðə piˈænoʊ/',
      khmerPhonetic: 'ភ្លេ ឌឹ ព្យ៉ាណូ',
      khmerMeaning: 'លេងព្យ៉ាណូ (ឧបករណ៍ភ្លេងប្រើ the)',
      partOfSpeech: 'phrase',
      partOfSpeechKhmer: 'កន្សោមពាក្យ',
      exampleEn: 'She plays the piano on weekends.',
      exampleKh: 'នាងលេងព្យ៉ាណូនៅថ្ងៃចុងសប្ដាហ៍។',
      level: 'intermediate',
      topicId: 'grammar-articles-2',
    },
    {
      id: 'v-art2-3',
      english: 'Zero Article (∅)',
      phonetic: '/ˈzɪəroʊ ˈɑːrtɪkl/',
      khmerPhonetic: 'ហ្ស៊ីរ៉ូ អាធីខល',
      khmerMeaning: 'ករណីមិនប្រើ the / a / an',
      partOfSpeech: 'noun',
      partOfSpeechKhmer: 'កន្សោមនាម',
      exampleEn: 'John lives in Cambodia and speaks English.',
      exampleKh: 'John រស់នៅកម្ពុជា ហើយនិយាយភាសាអង់គ្លេស។',
      level: 'intermediate',
      topicId: 'grammar-articles-2',
    },
  ],
  grammar: {
    titleEn: '"The" Rules & Zero Article (Part 2)',
    titleKh: 'ក្បួនប្រើ "The" និង Zero Article (ភាគទី ២)',
    explanationEn: ARTICLES_LESSONS_BY_ID['lesson-articles-part-2'].summaryEn,
    explanationKh: ARTICLES_LESSONS_BY_ID['lesson-articles-part-2'].summaryKh,
    formula: 'the + Superlative / River / Ocean / Place / Instrument  |  ∅ Proper Noun / Meal / Sport / Subject',
    examples: [
      {
        en: 'the best, the Mekong River, the Philippines, the bank, the piano, the internet',
        kh: 'ប្រើ the ជាមួយកម្រិតខ្ពស់បំផុត ទន្លេ ប្រជុំកោះ ទីកន្លែងសាធារណៈ ឧបករណ៍ភ្លេង និងអ៊ីនធឺណិត។',
      },
      {
        en: '∅ Cambodia, ∅ John, ∅ breakfast, ∅ English, ∅ football, ∅ math',
        kh: 'មិនប្រើ article ជាមួយឈ្មោះប្រទេសទោល ឈ្មោះមនុស្ស អាហារ ភាសា កីឡា និងមុខវិជ្ជា។',
      },
    ],
  },
};

export const ADVANCED_ARTICLES_LESSON: Lesson = {
  id: 'lesson-articles-part-3',
  level: 'advanced',
  levelNumber: 3,
  order: 7,
  titleEn: ARTICLES_LESSONS_BY_ID['lesson-articles-part-3'].titleEn,
  titleKh: ARTICLES_LESSONS_BY_ID['lesson-articles-part-3'].titleKh,
  category: 'grammar',
  descriptionEn: ARTICLES_LESSONS_BY_ID['lesson-articles-part-3'].summaryEn,
  descriptionKh: ARTICLES_LESSONS_BY_ID['lesson-articles-part-3'].summaryKh,
  iconName: 'BookOpen',
  xpReward: 85,
  durationMinutes: 18,
  vocabulary: [
    {
      id: 'v-art3-1',
      english: 'the poor / the rich / the young',
      phonetic: '/ðə pʊər/',
      khmerPhonetic: 'ឌឹ ភួ / ឌឹ រីច / ឌឹ យ៉ាំង',
      khmerMeaning: 'អ្នកក្រ / អ្នកមាន / យុវជន (ក្រុមមនុស្ស + កិរិយាសព្ទពហុវចនៈ)',
      partOfSpeech: 'phrase',
      partOfSpeechKhmer: 'កន្សោមនាម',
      exampleEn: 'The young are ready to build the future.',
      exampleKh: 'យុវជនត្រៀមខ្លួនរួចជាស្រេចដើម្បីកសាងអនាគត។',
      level: 'advanced',
      topicId: 'grammar-articles-3',
    },
    {
      id: 'v-art3-2',
      english: 'The tiger (species)',
      phonetic: '/ðə ˈtaɪɡər/',
      khmerPhonetic: 'ឌឹ ថៃហ្គឺ',
      khmerMeaning: 'ប្រភេទសត្វខ្លាទាំងមូល (the + singular noun)',
      partOfSpeech: 'phrase',
      partOfSpeechKhmer: 'កន្សោមនាម',
      exampleEn: 'The tiger is an endangered species.',
      exampleKh: 'សត្វខ្លាគឺជាប្រភេទសត្វជិតផុតពូជ។',
      level: 'advanced',
      topicId: 'grammar-articles-3',
    },
    {
      id: 'v-art3-3',
      english: 'the water in the bottle',
      phonetic: '/ðə ˈwɔːtər/',
      khmerPhonetic: 'ឌឹ វ៉ធើ អ៊ីន ឌឹ បថល',
      khmerMeaning: 'ទឹកក្នុងដបនោះ (នាមរាប់មិនបានជាក់លាក់)',
      partOfSpeech: 'phrase',
      partOfSpeechKhmer: 'កន្សោមនាម',
      exampleEn: 'Water is important, and the water in the bottle is cold.',
      exampleKh: 'ទឹកសំខាន់ណាស់ ហើយទឹកក្នុងដបនោះត្រជាក់។',
      level: 'advanced',
      topicId: 'grammar-articles-3',
    },
  ],
  grammar: {
    titleEn: 'Advanced Nuances of "The" (Part 3)',
    titleKh: 'កម្រិតស៊ីជម្រៅនៃ "The" (ភាគទី ៣)',
    explanationEn: ARTICLES_LESSONS_BY_ID['lesson-articles-part-3'].summaryEn,
    explanationKh: ARTICLES_LESSONS_BY_ID['lesson-articles-part-3'].summaryKh,
    formula: 'the + Adj (plural group)  |  the + Singular Noun (species)  |  ∅ General vs. the + Specific',
    examples: [
      {
        en: 'The rich should help the poor. / The tiger is endangered.',
        kh: 'អ្នកមានគួរជួយអ្នកក្រ។ / សត្វខ្លាជិតផុតពូជហើយ។',
      },
      {
        en: 'Water is important. vs. The water in the bottle is cold.',
        kh: 'ទឹកសំខាន់ណាស់ (ទូទៅ) ទល់នឹង ទឹកក្នុងដបនោះត្រជាក់ (ជាក់លាក់)។',
      },
    ],
  },
};

export const BEGINNER_ARTICLES_QUIZ: QuizQuestion[] = buildArticleQuizForArena(
  ARTICLES_LESSONS_BY_ID['lesson-articles-part-1']
);

export const INTERMEDIATE_ARTICLES_QUIZ: QuizQuestion[] = buildArticleQuizForArena(
  ARTICLES_LESSONS_BY_ID['lesson-articles-part-2']
);

export const ADVANCED_ARTICLES_QUIZ: QuizQuestion[] = buildArticleQuizForArena(
  ARTICLES_LESSONS_BY_ID['lesson-articles-part-3']
);
