import { Lesson, VocabItem } from '../types';

export type AppLevel = 'beginner' | 'intermediate' | 'advanced';

export interface AlphabetSoundItem {
  letter: string;       // "Aa"
  khSound: string;      // សំឡេងខ្មែរមូលដ្ឋាន ឧ. "អ / អេ"
  word: string;         // "Apple"
  khMeaning: string;    // "ផ្លែប៉ោម"
  icon: string;         // "🍎"
  ipa: string;          // "/ˈæpl/"
  exampleEn?: string;
  exampleKh?: string;
}

export const ALPHABET_KHMER_SOUNDS: AlphabetSoundItem[] = [
  { letter: 'Aa', khSound: 'អ / អេ', word: 'Apple', khMeaning: 'ផ្លែប៉ោម', icon: '🍎', ipa: '/ˈæpl/', exampleEn: 'A is for Apple — I eat a fresh red apple.', exampleKh: 'អក្សរ A សម្រាប់ Apple — ខ្ញុំញ៉ាំផ្លែប៉ោមក្រហមស្រស់មួយ។' },
  { letter: 'Bb', khSound: 'ប', word: 'Book', khMeaning: 'សៀវភៅ', icon: '📘', ipa: '/bʊk/', exampleEn: 'B is for Book — Open your English book.', exampleKh: 'អក្សរ B សម្រាប់ Book — បើកសៀវភៅភាសាអង់គ្លេសរបស់អ្នក។' },
  { letter: 'Cc', khSound: 'ខ / ស', word: 'Cat', khMeaning: 'ឆ្មា', icon: '🐱', ipa: '/kæt/', exampleEn: 'C is for Cat — The little cat sleeps peacefully.', exampleKh: 'អក្សរ C សម្រាប់ Cat — កូនឆ្មាតូចកំពុងគេងយ៉ាងស្ងប់ស្ងាត់។' },
  { letter: 'Dd', khSound: 'ដ', word: 'Dog', khMeaning: 'ឆ្កែ', icon: '🐶', ipa: '/dɒɡ/', exampleEn: 'D is for Dog — The friendly dog runs in the yard.', exampleKh: 'អក្សរ D សម្រាប់ Dog — ឆ្កែរួសរាយកំពុងរត់ក្នុងទីធ្លា។' },
  { letter: 'Ee', khSound: 'អេ / អ៊ី', word: 'Egg', khMeaning: 'ពងមាន់/ទា', icon: '🥚', ipa: '/eɡ/', exampleEn: 'E is for Egg — We cook a boiled egg for breakfast.', exampleKh: 'អក្សរ E សម្រាប់ Egg — ពួកយើងស្ងោរពងមាន់សម្រាប់អាហារពេលព្រឹក។' },
  { letter: 'Ff', khSound: 'ហ្វ', word: 'Fish', khMeaning: 'ត្រី', icon: '🐟', ipa: '/fɪʃ/', exampleEn: 'F is for Fish — The blue fish swims in the river.', exampleKh: 'អក្សរ F សម្រាប់ Fish — ត្រីពណ៌ខៀវហែលនៅក្នុងទន្លេ។' },
  { letter: 'Gg', khSound: 'ហ្គ / ជ', word: 'Girl', khMeaning: 'ក្មេងស្រី', icon: '👧', ipa: '/ɡɜːl/', exampleEn: 'G is for Girl — The young girl loves reading.', exampleKh: 'អក្សរ G សម្រាប់ Girl — ក្មេងស្រីតូចចូលចិត្តអានសៀវភៅ។' },
  { letter: 'Hh', khSound: 'ហ', word: 'House', khMeaning: 'ផ្ទះ', icon: '🏠', ipa: '/haʊs/', exampleEn: 'H is for House — Our house has a small garden.', exampleKh: 'អក្សរ H សម្រាប់ House — ផ្ទះរបស់ពួកយើងមានសួនតូចមួយ។' },
  { letter: 'Ii', khSound: 'អ៊ិ / អាយ', word: 'Ice', khMeaning: 'ទឹកកក', icon: '🧊', ipa: '/aɪs/', exampleEn: 'I is for Ice — Please add cold ice to my water.', exampleKh: 'អក្សរ I សម្រាប់ Ice — សូមដាក់ទឹកកកត្រជាក់ក្នុងទឹករបស់ខ្ញុំ។' },
  { letter: 'Jj', khSound: 'ជ', word: 'Juice', khMeaning: 'ទឹកផ្លែឈើ', icon: '🧃', ipa: '/dʒuːs/', exampleEn: 'J is for Juice — Fresh mango juice tastes sweet.', exampleKh: 'អក្សរ J សម្រាប់ Juice — ទឹកស្វាយស្រស់មានរសជាតិផ្អែម។' },
  { letter: 'Kk', khSound: 'ខ', word: 'Key', khMeaning: 'កូនសោ', icon: '🔑', ipa: '/kiː/', exampleEn: 'K is for Key — Keep your house key safe.', exampleKh: 'អក្សរ K សម្រាប់ Key — ទុកកូនសោផ្ទះរបស់អ្នកឱ្យបានល្អ។' },
  { letter: 'Ll', khSound: 'ល', word: 'Lion', khMeaning: 'សត្វតោ', icon: '🦁', ipa: '/ˈlaɪən/', exampleEn: 'L is for Lion — The strong lion rests under a tree.', exampleKh: 'អក្សរ L សម្រាប់ Lion — សត្វតោដ៏ខ្លាំងកំពុងសម្រាកក្រោមដើមឈើ។' },
  { letter: 'Mm', khSound: 'ម', word: 'Moon', khMeaning: 'ព្រះចន្ទ', icon: '🌙', ipa: '/muːn/', exampleEn: 'M is for Moon — The bright moon shines at night.', exampleKh: 'អក្សរ M សម្រាប់ Moon — ព្រះចន្ទភ្លឺចែងចាំងនៅពេលយប់។' },
  { letter: 'Nn', khSound: 'ន', word: 'Nose', khMeaning: 'ច្រមុះ', icon: '👃', ipa: '/nəʊz/', exampleEn: 'N is for Nose — We smell sweet flowers with our nose.', exampleKh: 'អក្សរ N សម្រាប់ Nose — ពួកយើងហិតក្លិនផ្កាដោយច្រមុះ។' },
  { letter: 'Oo', khSound: 'អ / អូ', word: 'Orange', khMeaning: 'ផ្លែក្រូច', icon: '🍊', ipa: '/ˈɒrɪndʒ/', exampleEn: 'O is for Orange — This sweet orange is full of vitamin C.', exampleKh: 'អក្សរ O សម្រាប់ Orange — ផ្លែក្រូចផ្អែមនេះសម្បូរវីតាមីន C។' },
  { letter: 'Pp', khSound: 'ផ', word: 'Pen', khMeaning: 'ប៊ិក', icon: '🖊️', ipa: '/pen/', exampleEn: 'P is for Pen — I write new English words with a blue pen.', exampleKh: 'អក្សរ P សម្រាប់ Pen — ខ្ញុំសរសេរពាក្យអង់គ្លេសថ្មីៗដោយប៊ិកខៀវ។' },
  { letter: 'Qq', khSound: 'ខ្វ', word: 'Queen', khMeaning: 'ម្ចាស់ក្សត្រី', icon: '👑', ipa: '/kwiːn/', exampleEn: 'Q is for Queen — The kind queen wears a golden crown.', exampleKh: 'អក្សរ Q សម្រាប់ Queen — ម្ចាស់ក្សត្រីដ៏សប្បុរសពាក់មកុដមាស។' },
  { letter: 'Rr', khSound: 'រ', word: 'Rain', khMeaning: 'ភ្លៀង', icon: '🌧️', ipa: '/reɪn/', exampleEn: 'R is for Rain — Cool rain falls in the afternoon.', exampleKh: 'អក្សរ R សម្រាប់ Rain — ភ្លៀងត្រជាក់ធ្លាក់នៅពេលរសៀល។' },
  { letter: 'Ss', khSound: 'ស', word: 'Sun', khMeaning: 'ព្រះអាទិត្យ', icon: '☀️', ipa: '/sʌn/', exampleEn: 'S is for Sun — The warm sun rises early in the morning.', exampleKh: 'អក្សរ S សម្រាប់ Sun — ព្រះអាទិត្យកក់ក្តៅរះឡើងពីព្រលឹម។' },
  { letter: 'Tt', khSound: 'ថ', word: 'Tree', khMeaning: 'ដើមឈើ', icon: '🌳', ipa: '/triː/', exampleEn: 'T is for Tree — A tall green tree gives cool shade.', exampleKh: 'អក្សរ T សម្រាប់ Tree — ដើមឈើបៃតងខ្ពស់ផ្តល់ម្លប់ត្រជាក់។' },
  { letter: 'Uu', khSound: 'អាក់ / អ៊ូ', word: 'Umbrella', khMeaning: 'ឆត្រ', icon: '☂️', ipa: '/ʌmˈbrelə/', exampleEn: 'U is for Umbrella — Take an umbrella when it rains.', exampleKh: 'អក្សរ U សម្រាប់ Umbrella — យកឆត្រតាមខ្លួនពេលមានភ្លៀងធ្លាក់។' },
  { letter: 'Vv', khSound: 'វ', word: 'Van', khMeaning: 'ឡានដឹកទំនិញ', icon: '🚐', ipa: '/væn/', exampleEn: 'V is for Van — The white van delivers fresh fruit.', exampleKh: 'អក្សរ V សម្រាប់ Van — ឡានដឹកទំនិញពណ៌សដឹកផ្លែឈើស្រស់។' },
  { letter: 'Ww', khSound: 'វ (មាត់មូល)', word: 'Water', khMeaning: 'ទឹក', icon: '💧', ipa: '/ˈwɔːtə/', exampleEn: 'W is for Water — Drink clean water every day.', exampleKh: 'អក្សរ W សម្រាប់ Water — ផឹកទឹកស្អាតជារៀងរាល់ថ្ងៃ។' },
  { letter: 'Xx', khSound: 'ក្ស', word: 'Box', khMeaning: 'ប្រអប់', icon: '📦', ipa: '/bɒks/', exampleEn: 'X is in Box — Put the pencils inside the brown box.', exampleKh: 'អក្សរ X ក្នុងពាក្យ Box — ដាក់ខ្មៅដៃចូលក្នុងប្រអប់ពណ៌ត្នោត។' },
  { letter: 'Yy', khSound: 'យ', word: 'Yellow', khMeaning: 'ពណ៌លឿង', icon: '💛', ipa: '/ˈjeləʊ/', exampleEn: 'Y is for Yellow — Sunflowers are bright yellow.', exampleKh: 'អក្សរ Y សម្រាប់ Yellow — ផ្កាឈូករ័ត្នមានពណ៌លឿងភ្លឺស្រស់។' },
  { letter: 'Zz', khSound: 'ហ្ស', word: 'Zebra', khMeaning: 'សេះបង្កង់', icon: '🦓', ipa: '/ˈzebrə/', exampleEn: 'Z is for Zebra — The zebra has black and white stripes.', exampleKh: 'អក្សរ Z សម្រាប់ Zebra — សេះបង្កង់មានឆ្នូតពណ៌ខ្មៅ និងស។' },
];

export interface FoundationalAlphabetLesson {
  id: 'foundation-az-level-1';
  targetLevel: 'beginner';
  extendToUpperLevels: false;
  title: 'Alphabet & Basic Letter Sounds (A–Z)';
  khTitle: 'អក្សរ A–Z និងសំឡេងមូលដ្ឋាន';
  items: typeof ALPHABET_KHMER_SOUNDS;
}

export const LEVEL_1_ONLY_ALPHABET_LESSON: FoundationalAlphabetLesson = {
  id: 'foundation-az-level-1',
  targetLevel: 'beginner',
  extendToUpperLevels: false,
  title: 'Alphabet & Basic Letter Sounds (A–Z)',
  khTitle: 'អក្សរ A–Z និងសំឡេងមូលដ្ឋាន',
  items: ALPHABET_KHMER_SOUNDS,
};

export function getLessonsForLevel(level: AppLevel) {
  if (level === 'beginner') {
    return [LEVEL_1_ONLY_ALPHABET_LESSON];
  }
  return [];
}

export const ALPHABET_SOUND_BY_VOCAB_ID: Record<string, AlphabetSoundItem> = {};

const ALPHABET_VOCAB_ITEMS: VocabItem[] = ALPHABET_KHMER_SOUNDS.map((entry, idx) => {
  const id = `v-az-${entry.letter[0].toLowerCase()}-${idx + 1}`;
  ALPHABET_SOUND_BY_VOCAB_ID[id] = entry;
  return {
    id,
    english: entry.word,
    phonetic: entry.ipa,
    khmerPhonetic: `${entry.letter[0]} = ${entry.khSound}`,
    khmerMeaning: entry.khMeaning,
    partOfSpeech: 'noun',
    partOfSpeechKhmer: `អក្សរ ${entry.letter} (${entry.khSound})`,
    exampleEn: entry.exampleEn || `${entry.letter[0]} is for ${entry.word}.`,
    exampleKh: entry.exampleKh || `អក្សរ ${entry.letter[0]} សម្រាប់ ${entry.word} (${entry.khMeaning})។`,
    level: 'beginner',
    topicId: 'alphabet-az',
    notes: `${entry.letter} = ${entry.khSound} · ${entry.word} (${entry.ipa})`,
  };
});

export const BEGINNER_ALPHABET_LESSON: Lesson = {
  id: 'foundation-az-level-1',
  level: 'beginner',
  levelNumber: 1,
  order: 1,
  titleEn: 'English Alphabet & Basic Sounds (A–Z)',
  titleKh: 'អក្សរ A–Z និងសំឡេងមូលដ្ឋាន',
  category: 'pronunciation',
  descriptionEn:
    'Learn all 26 English letters A–Z with Khmer phonetic sounds, icons, example words, and audio.',
  descriptionKh:
    'រៀនអក្សរអង់គ្លេសទាំង ២៦ តួ (A–Z) ភ្ជាប់ជាមួយសំឡេងខ្មែរ រូបភាព ពាក្យឧទាហរណ៍ និងសំឡេងអាន។',
  iconName: 'Type',
  xpReward: 60,
  durationMinutes: 15,
  vocabulary: ALPHABET_VOCAB_ITEMS,
  dialogue: [
    {
      id: 'd-az-1',
      speaker: 'Teacher',
      speakerKh: 'គ្រូបង្រៀន',
      avatarColor: 'bg-emerald-600',
      english: 'Let us start from A to Z: A for Apple, B for Book, and P for Pen.',
      khmer: 'តោះចាប់ផ្តើមពី A ដល់ Z៖ A សម្រាប់ Apple (ផ្លែប៉ោម), B សម្រាប់ Book (សៀវភៅ) និង P សម្រាប់ Pen (ប៊ិក)។',
      audioText: 'Let us start from A to Z: A for Apple, B for Book, and P for Pen.',
    },
    {
      id: 'd-az-2',
      speaker: 'Student',
      speakerKh: 'សិស្ស',
      avatarColor: 'bg-sky-600',
      english: 'Great! Notice how P puffs soft air like "ផ", while B is voiced like "ប".',
      khmer: 'ល្អណាស់! សូមសង្កេតថា P បញ្ចេញខ្យល់ដូច «ផ» ចំណែក B បញ្ចេញសំឡេងដូច «ប»។',
      audioText: 'Great! Notice how P puffs soft air, while B is voiced clearly.',
    },
  ],
  grammar: {
    titleEn: 'English Alphabet: 5 Vowels & 21 Consonants',
    titleKh: 'អក្សរអង់គ្លេសទាំង ២៦ តួ៖ ស្រៈ ៥ និងព្យញ្ជនៈ ២១',
    explanationEn:
      'The English alphabet has 26 letters: 5 vowels (A, E, I, O, U) and 21 consonants. Mastering each basic letter sound with its Khmer equivalent prepares you smoothly for IPA phonetics and full words.',
    explanationKh:
      'អក្សរអង់គ្លេសមាន ២៦ តួ៖ ស្រៈ ៥ តួ (A, E, I, O, U) និងព្យញ្ជនៈ ២១ តួ។ ការស្ទាត់សំឡេងអក្សរនីមួយៗភ្ជាប់នឹងសំឡេងខ្មែរជួយឱ្យអ្នកអានពាក្យអង់គ្លេស និងសិក្សា IPA បានលឿន។',
    formula: '5 Vowels (A, E, I, O, U)  +  21 Consonants  =  26 English Letters',
    examples: [
      {
        en: 'A (អ / អេ) -> Apple, E (អេ / អ៊ី) -> Egg, O (អ / អូ) -> Orange',
        kh: 'ស្រៈទាំង ៥ មានសំឡេងខ្លី និងសំឡេងវែងតាមពាក្យនីមួយៗ។',
        tip: 'ចាំស្រៈទាំង ៥៖ A, E, I, O, U។',
      },
      {
        en: 'B (ប) -> Book  vs.  P (ផ) -> Pen',
        kh: 'B បញ្ចេញសំឡេង «ប» ចំណែក P ផ្លុំខ្យល់ស្រាលដូច «ផ»។',
        tip: 'សាកល្បងដាក់ដៃមុខមាត់ពេលថា "Pen" អ្នកនឹងមានអារម្មណ៍មានខ្យល់ចេញ។',
      },
      {
        en: 'V (វ — bite lip gently) -> Van  vs.  W (វ — round lips) -> Water',
        kh: 'V ខាំបបូរមាត់ក្រោមស្រាលៗ ចំណែក W មូលបបូរមាត់ឱ្យមូល។',
        tip: 'W ក្នុងពាក្យ "Water" ត្រូវមូលបបូរមាត់ជានិច្ច។',
      },
    ],
  },
  reading: {
    titleEn: 'From A to Z in Everyday Life',
    titleKh: 'ពីអក្សរ A ដល់ Z ក្នុងជីវិតប្រចាំថ្ងៃ',
    textEn:
      'Every English word starts with simple letter sounds from A to Z. In the morning you might eat an Apple, cook an Egg, and drink clean Water or sweet Juice. At school you open a Book and write with a Pen. Outside you see the warm Sun, a green Tree, a friendly Dog, and at night the bright Moon.',
    textKh:
      'ពាក្យអង់គ្លេសគ្រប់ពាក្យចាប់ផ្តើមពីសំឡេងអក្សរមូលដ្ឋានពី A ដល់ Z។ ពេលព្រឹកអ្នកអាចញ៉ាំផ្លែប៉ោម (Apple) ស្ងោរពងមាន់ (Egg) និងផឹកទឹកស្អាត (Water) ឬទឹកផ្លែឈើ (Juice)។ នៅសាលាអ្នកបើកសៀវភៅ (Book) ហើយសរសេរដោយប៊ិក (Pen)។ នៅខាងក្រៅអ្នកឃើញព្រះអាទិត្យ (Sun) ដើមឈើ (Tree) ឆ្កែ (Dog) និងព្រះចន្ទ (Moon) នៅពេលយប់។',
    comprehensionQuestions: [
      {
        id: 'rq-az-1',
        questionEn: 'How many letters are in the English alphabet?',
        questionKh: 'តើអក្សរអង់គ្លេសមានចំនួនប៉ុន្មានតួ?',
        options: [
          { id: 'a', text: '26 letters (5 vowels + 21 consonants)' },
          { id: 'b', text: '20 letters' },
          { id: 'c', text: '33 letters' },
          { id: 'd', text: '12 letters' },
        ],
        correctOptionId: 'a',
        explanationEn: 'The English alphabet has 26 letters: 5 vowels (A, E, I, O, U) and 21 consonants.',
        explanationKh: 'អក្សរអង់គ្លេសមាន ២៦ តួ គឺស្រៈ ៥ តួ និងព្យញ្ជនៈ ២១ តួ។',
      },
      {
        id: 'rq-az-2',
        questionEn: 'Which Khmer sound matches the English letter P as in "Pen"?',
        questionKh: 'តើសំឡេងខ្មែរណាមួយត្រូវនឹងអក្សរ P ដូចក្នុងពាក្យ "Pen"?',
        options: [
          { id: 'a', text: 'ផ' },
          { id: 'b', text: 'ប' },
          { id: 'c', text: 'ដ' },
          { id: 'd', text: 'ម' },
        ],
        correctOptionId: 'a',
        explanationEn: 'P produces an aspirated puff sound matching Khmer "ផ" (Pen).',
        explanationKh: 'អក្សរ P បញ្ចេញសំឡេងផ្លុំខ្យល់ដូចសំឡេង «ផ» ក្នុងពាក្យ Pen។',
      },
      {
        id: 'rq-az-3',
        questionEn: 'How should your lips move when saying W as in "Water"?',
        questionKh: 'តើបបូរមាត់ត្រូវធ្វើដូចម្តេចពេលបញ្ចេញសំឡេង W ក្នុងពាក្យ "Water"?',
        options: [
          { id: 'a', text: 'Round your lips cleanly ("វ មាត់មូល")' },
          { id: 'b', text: 'Keep teeth tightly shut' },
          { id: 'c', text: 'Stay silent' },
          { id: 'd', text: 'Pronounce it like "ស"' },
        ],
        correctOptionId: 'a',
        explanationEn: 'For W ("Water"), round your lips cleanly before releasing the vowel.',
        explanationKh: 'សម្រាប់អក្សរ W (Water) ត្រូវមូលបបូរមាត់ឱ្យមូលស្អាត (វ មាត់មូល)។',
      },
    ],
  },
  listeningExercises: [
    {
      id: 'le-az-1',
      titleEn: 'Letters A to M Sounds',
      titleKh: 'សំឡេងអក្សរ A ដល់ M',
      audioText: 'Apple, Book, Cat, Dog, Egg, Fish, Girl, House, Ice, Juice, Key, Lion, Moon.',
      phonetic: '/ˈæpl · bʊk · kæt · dɒɡ · eɡ · fɪʃ · ɡɜːl · haʊs · aɪs · dʒuːs · kiː · ˈlaɪən · muːn/',
      khmerPhonetic: 'ស្តាប់សំឡេងដើមពាក្យពីអក្សរ A ដល់ M',
      khmerMeaning: 'ផ្លែប៉ោម សៀវភៅ ឆ្មា ឆ្កែ ពង ត្រី ក្មេងស្រី ផ្ទះ ទឹកកក ទឹកផ្លែឈើ កូនសោ តោ ព្រះចន្ទ។',
      tipKh: 'ផ្ទៀងផ្ទាត់សំឡេងដើមពាក្យនីមួយៗដូចជា F (ហ្វ) និង J (ជ)។',
    },
    {
      id: 'le-az-2',
      titleEn: 'Letters N to Z Sounds',
      titleKh: 'សំឡេងអក្សរ N ដល់ Z',
      audioText: 'Nose, Orange, Pen, Queen, Rain, Sun, Tree, Umbrella, Van, Water, Box, Yellow, Zebra.',
      phonetic: '/nəʊz · ˈɒrɪndʒ · pen · kwiːn · reɪn · sʌn · triː · ʌmˈbrelə · væn · ˈwɔːtə · bɒks · ˈjeləʊ · ˈzebrə/',
      khmerPhonetic: 'ស្តាប់សំឡេងដើមពាក្យពីអក្សរ N ដល់ Z',
      khmerMeaning: 'ច្រមុះ ក្រូច ប៊ិក ម្ចាស់ក្សត្រី ភ្លៀង ព្រះអាទិត្យ ដើមឈើ ឆត្រ ឡានដឹកទំនិញ ទឹក ប្រអប់ ពណ៌លឿង សេះបង្កង់។',
      tipKh: 'សង្កេតភាពខុសគ្នារវាង P (ផ), Q (ខ្វ), V (វ), W (វ មាត់មូល) និង Z (ហ្ស)។',
    },
  ],
};
