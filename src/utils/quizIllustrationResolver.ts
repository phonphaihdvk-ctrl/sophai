import { QuizQuestion } from '../types';
import {
  VERIFIED_ANIMAL_IMAGE_MAP,
  hasExactWord,
  resolveStrictAnimalSubject,
} from './verifiedLessonVisuals';

// Clean Portrait Isolated Fruit & Vegetable Graphics (100% Isolated Pure White Background)
import imgFruitCoconut from '../assets/images/green_coconut_fruit_1790667794692.jpg';
import imgFruitMango from '../assets/images/fruit_mango_isolated_1790525344672.jpg';
import imgFruitDragonFruit from '../assets/images/fruit_dragonfruit_isolated_1790525356406.jpg';
import imgFruitApple from '../assets/images/fruit_apple_isolated_1790525368629.jpg';
import imgFruitBanana from '../assets/images/fruit_banana_isolated_1790525378776.jpg';
import imgFruitOrange from '../assets/images/fruit_orange_isolated_1790525389034.jpg';
import imgFruitCarrot from '../assets/images/fruit_carrot_isolated_1790526335693.jpg';
import imgFruitTomato from '../assets/images/fruit_tomato_isolated_1790526352694.jpg';
import imgFruitCabbage from '../assets/images/fruit_cabbage_isolated_1790526408606.jpg';
import imgFruitBroccoli from '../assets/images/fruit_broccoli_isolated_1790526424236.jpg';

// 2D Flat Vector Educational Illustration Imports (100% Flat 2D Vector Art, Zero 3D)
import imgGreetingVector from '../assets/images/greeting_vector_1789321409379.jpg';
import imgStudyVector from '../assets/images/study_vector_1789321423120.jpg';
import imgDiningVector from '../assets/images/dining_vector_1789321437986.jpg';
import imgAirportTravelVector from '../assets/images/airport_travel_vector_1789309716644.jpg';
import imgBusinessDealVector from '../assets/images/business_deal_vector_1789309731051.jpg';
import imgRuralStudentVector from '../assets/images/rural_student_vector_1789309701604.jpg';
import imgLibraryStudyVector from '../assets/images/lesson_library_study_1789409371632.jpg';
import imgPresentationVector from '../assets/images/lesson_presentation_1789409384440.jpg';
import imgMarketShopVector from '../assets/images/lesson_market_shop_1789409398657.jpg';
import imgHospitalCareVector from '../assets/images/lesson_hospital_care_1789409410918.jpg';
import imgClockAlarmVector from '../assets/images/lesson_clock_alarm_1789409423941.jpg';
import imgGraduationVector from '../assets/images/lesson_graduation_1789409437903.jpg';

// Newly Generated Clean 2D Flat Vector Educational Illustrations (Replacing 3D Graphics)
import imgConversationVector from '../assets/images/conversation_vector_1789410142218.jpg';
import imgGratitudeVector from '../assets/images/gratitude_vector_1789410154666.jpg';
import imgCareerVector from '../assets/images/career_vector_1789410168168.jpg';
import imgRoutineVector from '../assets/images/routine_vector_1789410180428.jpg';
import imgRuralStudents from '../assets/images/rural_students_1789311218866.jpg';
import imgAirportStudents from '../assets/images/airport_students_1789311231202.jpg';

export interface EducationalVisualItem {
  id: string;
  url: string;
  alt: string;
  taglineEn: string;
  taglineKh: string;
  tags: string[];
}

export const EDUCATIONAL_ILLUSTRATION_POOL: EducationalVisualItem[] = [
  {
    id: 'greeting-vector',
    url: imgGreetingVector,
    alt: '2D flat vector educational illustration of cheerful students waving hello warmly in bright classroom',
    taglineEn: 'Friendly Smile & Greeting',
    taglineKh: 'ស្នាមញញឹមរាក់ទាក់ និងការស្វាគមន៍ដោយភាពកក់ក្តៅ',
    tags: ['hello', 'hi', 'greeting', 'morning', 'afternoon', 'welcome', 'smile', 'wave', 'say'],
  },
  {
    id: 'handshake-vector',
    url: imgBusinessDealVector,
    alt: '2D flat vector educational illustration of partners shaking hands warmly in modern setting',
    taglineEn: 'Warm Handshake & Greeting',
    taglineKh: 'ការចាប់ដៃស្វាគមន៍ដោយភាពកក់ក្តៅ និងរាក់ទាក់',
    tags: ['nice to meet', 'meet you', 'pleased', 'handshake', 'partner', 'friend', 'introduce', 'name', 'nice to meet you too'],
  },
  {
    id: 'clock-alarm-vector',
    url: imgClockAlarmVector,
    alt: '2D flat vector educational illustration of a student waking up cheerfully in bed with ringing alarm clock at 6:30 AM',
    taglineEn: 'Morning Routine & Early Wake-Up',
    taglineKh: 'ទម្លាប់ភ្ញាក់ពីគេងពេលព្រឹកព្រលឹមប្រកបដោយថាមពល',
    tags: ['wake up', 'alarm', 'clock', 'time', 'early', 'schedule', 'morning', '6:00', '6:30', 'get up', 'hour', 'bed'],
  },
  {
    id: 'dining-vector',
    url: imgDiningVector,
    alt: '2D flat vector educational illustration of friends enjoying food and drinks at a cafe table',
    taglineEn: 'Delicious Dining & Cafe',
    taglineKh: 'អាហារដ៏ឈ្ងុយឆ្ងាញ់ក្នុងបរិយាកាសកាហ្វេដ៏កក់ក្តៅ',
    tags: ['food', 'eat', 'drink', 'coffee', 'restaurant', 'delicious', 'breakfast', 'lunch', 'dinner', 'tea', 'meal', 'bread', 'menu'],
  },
  {
    id: 'airport-travel-vector',
    url: imgAirportTravelVector,
    alt: '2D flat vector educational illustration of international travel and cultural exploration',
    taglineEn: 'Travel Exploration & Culture',
    taglineKh: 'ការធ្វើដំណើរទស្សនា និងស្វែងយល់ពីវប្បធម៌ពិភពលោក',
    tags: ['travel', 'where are you from', 'cambodia', 'country', 'airport', 'plane', 'from', 'visit', 'city', 'phnom penh', 'destination'],
  },
  {
    id: 'library-study-vector',
    url: imgLibraryStudyVector,
    alt: '2D flat vector educational illustration of student studying with books and laptop in modern library',
    taglineEn: 'Deep Focus & Academic Research',
    taglineKh: 'ការស្រាវជ្រាវ និងសិក្សាភាសាអង់គ្លេសស៊ីជម្រៅ',
    tags: ['library', 'laptop', 'research', 'read', 'grammar', 'textbook', 'focus', 'learn', 'vocabulary', 'english', 'test', 'exam'],
  },
  {
    id: 'presentation-vector',
    url: imgPresentationVector,
    alt: '2D flat vector educational illustration of confident student giving English presentation in classroom',
    taglineEn: 'Confident Speech & Presentation',
    taglineKh: 'ការធ្វើបទបង្ហាញ និងការនិយាយភាសាអង់គ្លេសដោយទំនុកចិត្ត',
    tags: ['presentation', 'whiteboard', 'speak', 'classroom', 'explain', 'speech', 'confidence', 'teacher', 'ask'],
  },
  {
    id: 'market-shop-vector',
    url: imgMarketShopVector,
    alt: '2D flat vector educational illustration of customer shopping at modern market grocery counter',
    taglineEn: 'Daily Market Shopping & Transactions',
    taglineKh: 'ការទិញទំនិញនៅទីផ្សារ និងការសាកសួរតម្លៃ',
    tags: ['shop', 'market', 'buy', 'price', 'cashier', 'store', 'customer', 'grocery', 'dollar', 'cost', 'how much'],
  },
  {
    id: 'hospital-care-vector',
    url: imgHospitalCareVector,
    alt: '2D flat vector educational illustration of caring doctor consulting patient in clinic',
    taglineEn: 'Healthcare & Medical Consultation',
    taglineKh: 'ការពិគ្រោះសុខភាព និងការថែទាំវេជ្ជសាស្ត្រ',
    tags: ['hospital', 'doctor', 'clinic', 'health', 'medicine', 'sick', 'help', 'headache', 'fever', 'care'],
  },
  {
    id: 'graduation-vector',
    url: imgGraduationVector,
    alt: '2D flat vector educational illustration of proud student holding diploma certificate celebrating success',
    taglineEn: 'Academic Achievement & Certificate',
    taglineKh: 'សមិទ្ធផលសិក្សា និងវិញ្ញាបនបត្រជោគជ័យ',
    tags: ['graduation', 'certificate', 'diploma', 'success', 'degree', 'pass', 'complete', 'achievement', 'score'],
  },
  {
    id: 'gratitude-vector',
    url: imgGratitudeVector,
    alt: '2D flat vector educational illustration of polite student expressing gratitude with respectful Sampeah gesture',
    taglineEn: 'Heartfelt Gratitude & Courtesy',
    taglineKh: 'ការថ្លែងអំណរគុណចេញពីចិត្ត និងសុជីវធម៌ល្អ',
    tags: ['thank you', 'thanks', 'gratitude', 'please', 'kind', 'polite', 'appreciate', 'heart'],
  },
  {
    id: 'conversation-dialogue-vector',
    url: imgConversationVector,
    alt: '2D flat vector educational illustration of two students having a friendly English conversation dialogue with speech bubbles',
    taglineEn: 'Interactive English Dialogue',
    taglineKh: 'ការសន្ទនាភាសាអង់គ្លេសឆ្លើយឆ្លងយ៉ាងរស់រវើក',
    tags: ['how are you', 'conversation', 'chat', 'dialogue', 'fine', 'reply', 'talk', 'discuss', 'speak', 'goodbye', 'bye', 'see you'],
  },
  {
    id: 'routine-schedule-vector',
    url: imgRoutineVector,
    alt: '2D flat vector educational illustration of student daily morning routine getting ready for school with calendar checklist',
    taglineEn: 'Structured Habits & Daily Planner',
    taglineKh: 'ទម្លាប់ប្រចាំថ្ងៃ និងកាលវិភាគការងាររៀបរយ',
    tags: ['go to work', 'schedule', 'daily', 'calendar', 'habits', 'routine', 'every day', 'usually', 'always', 'brush teeth'],
  },
  {
    id: 'career-workplace-vector',
    url: imgCareerVector,
    alt: '2D flat vector educational illustration of professional working at modern desk with computer and charts',
    taglineEn: 'Professional Career Advancement',
    taglineKh: 'ការរីកចម្រើនក្នុងអាជីពការងារ និងបច្ចេកវិទ្យា',
    tags: ['work', 'office', 'job', 'career', 'profession', 'business', 'company', 'developer', 'engineer', 'project', 'computer'],
  },
  {
    id: 'rural-student-vector',
    url: imgRuralStudentVector,
    alt: '2D flat vector educational illustration of diligent student learning English at sunrise',
    taglineEn: 'Diligent Study & Personal Dedication',
    taglineKh: 'ការខិតខំរៀនសូត្រប្រកបដោយការប្តេជ្ញាចិត្តខ្ពស់',
    tags: ['student', 'rural', 'dedication', 'study hard', 'homework', 'pencil', 'morning light', 'book'],
  },
  {
    id: 'rural-students-group',
    url: imgRuralStudents,
    alt: '2D flat vector educational illustration of Cambodian students collaborating happily',
    taglineEn: 'Collaborative Group Study & Friendship',
    taglineKh: 'ការសិក្សាជាក្រុមដោយសាមគ្គីភាព និងមិត្តភាព',
    tags: ['group study', 'friends', 'collaborate', 'together', 'schoolyard', 'peers', 'community'],
  },
  {
    id: 'airport-students-group',
    url: imgAirportStudents,
    alt: '2D flat vector educational illustration of international students arriving at terminal',
    taglineEn: 'Global Student Exchange & Welcome',
    taglineKh: 'ការផ្លាស់ប្តូរការសិក្សាអន្តរជាតិ និងការស្វាគមន៍និស្សិត',
    tags: ['foreign students', 'welcome to cambodia', 'arrival', 'international exchange', 'terminal', 'tourist'],
  },
  {
    id: 'study-vector-core',
    url: imgStudyVector,
    alt: '2D flat vector educational illustration of modern language learning tools',
    taglineEn: 'Core Language Fundamentals',
    taglineKh: 'មូលដ្ឋានគ្រឹះភាសាអង់គ្លេសដ៏រឹងមាំ',
    tags: ['vocabulary', 'lesson', 'fundamentals', 'unit', 'curriculum', 'exercise', 'practice'],
  },
];

export function resolveFruitAndVegIllustration(question: QuizQuestion): string | undefined {
  const correctOpt = question.options.find(o => o.id === question.correctOptionId);
  const correctText = ((correctOpt?.text || '') + ' ' + (correctOpt?.subtext || '')).toLowerCase();
  const promptText = [
    question.promptEn || '',
    question.promptKh || '',
    question.audioText || '',
  ].join(' ').toLowerCase();

  const matchesTerm = (enWord: string, khWord: string) =>
    hasExactWord(correctText, enWord) ||
    correctText.includes(khWord) ||
    hasExactWord(promptText, enWord) ||
    promptText.includes(khWord);

  // 1. Coconut
  if (matchesTerm('coconut', 'ដូង')) return imgFruitCoconut;
  // 2. Dragon fruit
  if (
    correctText.includes('dragon fruit') ||
    hasExactWord(correctText, 'dragonfruit') ||
    correctText.includes('ស្រកានាគ') ||
    promptText.includes('dragon fruit') ||
    hasExactWord(promptText, 'dragonfruit') ||
    promptText.includes('ស្រកានាគ')
  ) {
    return imgFruitDragonFruit;
  }
  // 3. Mango
  if (matchesTerm('mango', 'ស្វាយ')) return imgFruitMango;
  // 4. Apple
  if (matchesTerm('apple', 'ប៉ោម')) return imgFruitApple;
  // 5. Banana
  if (matchesTerm('banana', 'ចេក')) return imgFruitBanana;
  // 6. Orange
  if (matchesTerm('orange', 'ក្រូច')) return imgFruitOrange;
  // 7. Carrot
  if (matchesTerm('carrot', 'ការ៉ុត')) return imgFruitCarrot;
  // 8. Tomato
  if (matchesTerm('tomato', 'ប៉េងប៉ោះ')) return imgFruitTomato;
  // 9. Cabbage
  if (matchesTerm('cabbage', 'ស្ពៃក្តោប')) return imgFruitCabbage;
  // 10. Broccoli
  if (matchesTerm('broccoli', 'ផ្កាខាត់ណាខៀវ')) return imgFruitBroccoli;

  // Strict topic match: never return a mismatched placeholder fruit if none matched
  return undefined;
}

export const ANIMAL_IMAGE_MAP: Record<string, string> = {
  dog: VERIFIED_ANIMAL_IMAGE_MAP.dog,
  cat: VERIFIED_ANIMAL_IMAGE_MAP.cat,
  cow: VERIFIED_ANIMAL_IMAGE_MAP.cow,
  fish: VERIFIED_ANIMAL_IMAGE_MAP.fish,
  dolphin: VERIFIED_ANIMAL_IMAGE_MAP.dolphin,
  elephant: VERIFIED_ANIMAL_IMAGE_MAP.elephant,
  turtle: VERIFIED_ANIMAL_IMAGE_MAP.turtle,
  crab: VERIFIED_ANIMAL_IMAGE_MAP.crab,
  crocodile: VERIFIED_ANIMAL_IMAGE_MAP.crocodile,
  snake: VERIFIED_ANIMAL_IMAGE_MAP.snake,
  squid: VERIFIED_ANIMAL_IMAGE_MAP.squid,
  octopus: VERIFIED_ANIMAL_IMAGE_MAP.squid,
};

export const PURE_ANIMAL_MAP: Record<string, string> = {
  dog: 'ឆ្កែ',
  cat: 'ឆ្មា',
  cow: 'គោ',
  fish: 'ត្រី',
  elephant: 'ដំរី',
  turtle: 'អណ្តើក',
  crab: 'ក្តាម',
};

export function cleanAnimalKhmer(text: string, englishWord?: string): string {
  if (englishWord) {
    const key = englishWord.trim().toLowerCase();
    if (PURE_ANIMAL_MAP[key]) return PURE_ANIMAL_MAP[key];
  }
  if (!text) return '';
  let str = text.trim();
  // Completely remove habitat notes like (សត្វលើគោក), (សត្វក្នុងទឹក), or (សត្វល្មូន)
  str = str.replace(/\s*\((?:សត្វលើគោក|សត្វក្នុងទឹក|សត្វល្មូន|ថនិកសត្វលើគោក|សត្វលើគោកធំជាងគេ)[^)]*\)/g, '').trim();

  // Pure single-word replacement
  if (str === 'សត្វឆ្កែ' || str === 'ឆ្កែ') return 'ឆ្កែ';
  if (str === 'សត្វឆ្មា' || str === 'ឆ្មា') return 'ឆ្មា';
  if (str === 'សត្វគោ' || str === 'គោ') return 'គោ';
  if (str === 'សត្វត្រី' || str === 'ត្រី') return 'ត្រី';
  if (str === 'សត្វដំរី' || str === 'ដំរី') return 'ដំរី';
  if (str === 'សត្វអណ្តើក' || str === 'អណ្តើក') return 'អណ្តើក';
  if (str === 'សត្វក្តាម' || str === 'ក្តាម') return 'ក្តាម';
  return str;
}

export function resolveAnimalIllustration(question: QuizQuestion): string | undefined {
  const correctOpt = question.options.find(o => o.id === question.correctOptionId);
  const correctText = ((correctOpt?.text || '') + ' ' + (correctOpt?.subtext || '')).trim();
  const promptText = [
    question.audioText || '',
    question.promptEn || '',
    question.promptKh || '',
  ].join(' ').trim();

  // Match the exact subject from the correct answer first, then the question prompt/audioText
  const fromCorrect = resolveStrictAnimalSubject(correctText);
  if (fromCorrect) return ANIMAL_IMAGE_MAP[fromCorrect];

  const fromPrompt = resolveStrictAnimalSubject(promptText);
  if (fromPrompt) return ANIMAL_IMAGE_MAP[fromPrompt];

  // Strict topic match: never fall back to a random animal (such as fish) when no exact match exists
  return undefined;
}

/**
 * Assigns verified, strictly subject-matched illustrations to visual quiz questions.
 * STRICT TOPIC MATCHING:
 * - Fruit/Vegetable visual questions receive their exact matching isolated fruit/vegetable illustration.
 * - Animal visual questions receive their exact matching gentle Studio Ghibli storybook animal illustration.
 * - Non-visual or unmatched questions NEVER receive random or decorative fallback images.
 */
export function assignUniqueQuizIllustrations(questions: QuizQuestion[]): QuizQuestion[] {
  return questions.map((question) => {
    const isVisualQuestion =
      question.type === 'visual-identify' ||
      question.lessonId === 'beg-4' ||
      question.lessonId === 'beg-5';

    if (isVisualQuestion) {
      // Priority 1: Exact Animal Match (Ghibli storybook illustrations, never Unsplash)
      const animalImg = resolveAnimalIllustration(question);
      if (animalImg) {
        return {
          ...question,
          imageUrl: animalImg,
        };
      }

      // Priority 2: Exact Fruit / Vegetable Match
      const fruitVegImg = resolveFruitAndVegIllustration(question);
      if (fruitVegImg) {
        return {
          ...question,
          imageUrl: fruitVegImg,
        };
      }
    }

    // Strip any legacy Unsplash or unrelated stock imageUrl if it doesn't strictly match
    if (question.imageUrl && question.imageUrl.includes('unsplash.com')) {
      const { imageUrl: _removed, ...rest } = question;
      return rest;
    }

    return question;
  });
}
