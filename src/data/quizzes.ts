import { QuizQuestion } from '../types';
import {
  BEGINNER_LESSON_1_QUIZ,
  BEGINNER_LESSON_2_QUIZ,
  BEGINNER_LESSON_3_QUIZ,
  BEGINNER_LESSON_4_QUIZ,
  BEGINNER_LESSON_5_QUIZ,
} from './quiz/beginnerQuizzes';
import {
  BEGINNER_LESSON_6_QUIZ,
  BEGINNER_LESSON_7_QUIZ,
} from './quiz/foundationProgressionQuizzes';
import {
  INTERMEDIATE_LESSON_1_QUIZ,
  INTERMEDIATE_LESSON_2_QUIZ,
  INTERMEDIATE_LESSON_3_QUIZ,
  INTERMEDIATE_LESSON_4_QUIZ,
} from './quiz/intermediateQuizzes';
import {
  INTERMEDIATE_LESSON_5_QUIZ,
  INTERMEDIATE_LESSON_6_QUIZ,
  INTERMEDIATE_LESSON_7_QUIZ,
  INTERMEDIATE_LESSON_8_QUIZ,
} from './quiz/intermediateProgressionQuizzes';
import {
  ADVANCED_LESSON_1_QUIZ,
  ADVANCED_LESSON_2_QUIZ,
} from './quiz/advancedQuizzes';
import {
  ADVANCED_LESSON_3_QUIZ,
  ADVANCED_LESSON_4_QUIZ,
} from './quiz/advancedProgressionQuizzes';
import {
  BEGINNER_TIME_09_QUIZ,
  INTERMEDIATE_TIME_09_QUIZ,
  ADVANCED_TIME_09_QUIZ,
} from './quiz/timeProgressionQuizzes';
import {
  BEGINNER_PHONETICS_01_QUIZ,
  INTERMEDIATE_PHONETICS_01_QUIZ,
  ADVANCED_PHONETICS_01_QUIZ,
} from './quiz/phoneticsQuizzes';
import { BEGINNER_ALPHABET_QUIZ } from './quiz/alphabetFoundationQuiz';
import { BEGINNER_OBJECT_QUIZ } from './whatIsAnObjectLesson';
import { BEGINNER_PRONOUN_QUIZ } from './pronounLesson';
import {
  BEGINNER_ARTICLES_QUIZ,
  INTERMEDIATE_ARTICLES_QUIZ,
  ADVANCED_ARTICLES_QUIZ,
} from './articlesLessons';
import {
  BEGINNER_ARTICLES_PLURALS_QUIZ,
  INTERMEDIATE_ARTICLES_PLURALS_QUIZ,
  ADVANCED_ARTICLES_PLURALS_QUIZ,
} from './articlesPluralsDemoLessons';
import { GENERAL_STANDARDIZED_QUESTIONS } from './generalStandardizedQuizzes';

export { GENERAL_STANDARDIZED_QUESTIONS };

// Aggregated full comprehensive question bank across all curriculum units and general exams
// Each unit contains 20 rigorously handcrafted questions strictly matched to that lesson's studied content:
// - Q1 to Q14: Core vocabulary, translation (EN->KH, KH->EN), fill-in-the-blank, and grammar
// - Q15 to Q17: Reading comprehension passage with 3 follow-up comprehension questions
// - Q18 to Q20: Audio listening comprehension, dialogue response, and interactive speaking prompt
const ALL_RAW_QUESTIONS: QuizQuestion[] = [
  ...GENERAL_STANDARDIZED_QUESTIONS,
  ...BEGINNER_ALPHABET_QUIZ,
  ...BEGINNER_PHONETICS_01_QUIZ,
  ...BEGINNER_LESSON_1_QUIZ,
  ...BEGINNER_LESSON_2_QUIZ,
  ...BEGINNER_LESSON_3_QUIZ,
  ...BEGINNER_LESSON_4_QUIZ,
  ...BEGINNER_LESSON_5_QUIZ,
  ...BEGINNER_LESSON_6_QUIZ,
  ...BEGINNER_LESSON_7_QUIZ,
  ...BEGINNER_TIME_09_QUIZ,
  ...BEGINNER_OBJECT_QUIZ,
  ...BEGINNER_PRONOUN_QUIZ,
  ...BEGINNER_ARTICLES_QUIZ,
  ...BEGINNER_ARTICLES_PLURALS_QUIZ,
  ...INTERMEDIATE_PHONETICS_01_QUIZ,
  ...INTERMEDIATE_LESSON_1_QUIZ,
  ...INTERMEDIATE_LESSON_2_QUIZ,
  ...INTERMEDIATE_LESSON_3_QUIZ,
  ...INTERMEDIATE_LESSON_4_QUIZ,
  ...INTERMEDIATE_LESSON_5_QUIZ,
  ...INTERMEDIATE_LESSON_6_QUIZ,
  ...INTERMEDIATE_LESSON_7_QUIZ,
  ...INTERMEDIATE_LESSON_8_QUIZ,
  ...INTERMEDIATE_TIME_09_QUIZ,
  ...INTERMEDIATE_ARTICLES_QUIZ,
  ...INTERMEDIATE_ARTICLES_PLURALS_QUIZ,
  ...ADVANCED_PHONETICS_01_QUIZ,
  ...ADVANCED_LESSON_1_QUIZ,
  ...ADVANCED_LESSON_2_QUIZ,
  ...ADVANCED_LESSON_3_QUIZ,
  ...ADVANCED_LESSON_4_QUIZ,
  ...ADVANCED_TIME_09_QUIZ,
  ...ADVANCED_ARTICLES_QUIZ,
  ...ADVANCED_ARTICLES_PLURALS_QUIZ,
];

// Strictly remove any duplicate questions across lessons/quizzes by ID and prompt
function deduplicateQuestions(questions: QuizQuestion[]): QuizQuestion[] {
  const seenIds = new Set<string>();
  const seenPrompts = new Set<string>();
  const unique: QuizQuestion[] = [];

  for (const q of questions) {
    const promptKey = `${q.lessonId || ''}_${q.promptEn.toLowerCase().trim()}`;
    if (!seenIds.has(q.id) && !seenPrompts.has(promptKey)) {
      seenIds.add(q.id);
      seenPrompts.add(promptKey);
      unique.push(q);
    }
  }
  return unique;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = deduplicateQuestions(ALL_RAW_QUESTIONS);

// Helper to get structured questions by lesson
export const STRUCTURED_LESSON_QUIZZES: Record<string, QuizQuestion[]> = {
  'foundation-az-level-1': BEGINNER_ALPHABET_QUIZ,
  'beg-phonetics-01': BEGINNER_PHONETICS_01_QUIZ,
  'beg-1': BEGINNER_LESSON_1_QUIZ,
  'beg-2': BEGINNER_LESSON_2_QUIZ,
  'beg-3': BEGINNER_LESSON_3_QUIZ,
  'beg-4': BEGINNER_LESSON_4_QUIZ,
  'beg-5': BEGINNER_LESSON_5_QUIZ,
  'beg-6': BEGINNER_LESSON_6_QUIZ,
  'beg-7': BEGINNER_LESSON_7_QUIZ,
  'beg-time-09': BEGINNER_TIME_09_QUIZ,
  'lesson-what-is-an-object': BEGINNER_OBJECT_QUIZ,
  'lesson-what-is-a-pronoun': BEGINNER_PRONOUN_QUIZ,
  'lesson-articles-part-1': BEGINNER_ARTICLES_QUIZ,
  'lesson-articles-plurals-part-1': BEGINNER_ARTICLES_PLURALS_QUIZ,
  'int-phonetics-01': INTERMEDIATE_PHONETICS_01_QUIZ,
  'int-1': INTERMEDIATE_LESSON_1_QUIZ,
  'int-2': INTERMEDIATE_LESSON_2_QUIZ,
  'int-3': INTERMEDIATE_LESSON_3_QUIZ,
  'int-4': INTERMEDIATE_LESSON_4_QUIZ,
  'int-5': INTERMEDIATE_LESSON_5_QUIZ,
  'int-6': INTERMEDIATE_LESSON_6_QUIZ,
  'int-7': INTERMEDIATE_LESSON_7_QUIZ,
  'int-8': INTERMEDIATE_LESSON_8_QUIZ,
  'int-time-09': INTERMEDIATE_TIME_09_QUIZ,
  'lesson-articles-part-2': INTERMEDIATE_ARTICLES_QUIZ,
  'lesson-articles-plurals-part-2': INTERMEDIATE_ARTICLES_PLURALS_QUIZ,
  'adv-phonetics-01': ADVANCED_PHONETICS_01_QUIZ,
  'adv-1': ADVANCED_LESSON_1_QUIZ,
  'adv-2': ADVANCED_LESSON_2_QUIZ,
  'adv-3': ADVANCED_LESSON_3_QUIZ,
  'adv-4': ADVANCED_LESSON_4_QUIZ,
  'adv-time-09': ADVANCED_TIME_09_QUIZ,
  'lesson-articles-part-3': ADVANCED_ARTICLES_QUIZ,
  'lesson-articles-plurals-part-3': ADVANCED_ARTICLES_PLURALS_QUIZ,
};
