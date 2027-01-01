import React, { useState, useRef, useEffect } from 'react';
import { 
  HelpCircle, 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  Trophy, 
  Zap, 
  Crown, 
  ArrowRight,
  ShieldCheck,
  GraduationCap,
  Sprout,
  PlaneTakeoff,
  Lock,
  ChevronDown,
  Check,
  Hash,
  Calendar,
  CloudSun,
  Award,
  TrendingUp,
  Volume2,
  Type,
  BookOpen
} from 'lucide-react';
import { DifficultyLevel, Lesson, UserProgress } from '../types';
import { LESSONS } from '../data/curriculum';
import { calculateLevelProgress, isLevelUnlocked, isUnrestrictedAdminOrDev, getLessonLockStatus } from '../utils/progression';
import { isDeveloperTelegramIdentity } from '../utils/memberStorage';
import { HandWaveSvg, ClockSvg, UtensilsSvg, FruitLeafSvg } from './LessonView';
import { RedCloseCircleButton } from './RedCloseCircleButton';
import { 
  loadLevelCardCustomizations, 
  getThemeById, 
  getEffectiveImageUrl, 
  DEFAULT_CUSTOMIZATIONS 
} from '../utils/levelCardThemes';
import imgRuralStudentVector from '../assets/images/rural_students_1789311218866.jpg';
import imgAirportTravelVector from '../assets/images/airport_students_1789311231202.jpg';
import imgBusinessDealVector from '../assets/images/business_deal_vector_1789309731051.jpg';

// Explicit dynamic banner artwork mapping based strictly on level id:
// Level 1 (Beginner): Elementary school kids theme
// Level 2 (Intermediate): Airport terminal, professional workplace, and travel illustration
// Level 3 (Advanced): International corporate conference and critical debate theme
const LEVEL_DEFAULT_BANNERS: Record<DifficultyLevel, string> = {
  beginner: imgRuralStudentVector,
  intermediate: imgAirportTravelVector,
  advanced: imgBusinessDealVector,
};

interface LevelLessonSelectModalProps {
  isOpen: boolean;
  level: DifficultyLevel | null;
  progress: UserProgress;
  onClose: () => void;
  onSelectLesson: (lesson: Lesson) => void;
  onStartQuizForLesson: (lessonId: string) => void;
}

export const LevelLessonSelectModal: React.FC<LevelLessonSelectModalProps> = ({
  isOpen,
  level,
  progress,
  onClose,
  onSelectLesson,
  onStartQuizForLesson,
}) => {
  const userRole = progress.activeViewRole || progress.role || 'Student';
  const canBypassLock =
    isUnrestrictedAdminOrDev(progress) ||
    isDeveloperTelegramIdentity({
      username: progress.userName,
      identifier: progress.userIdentifier || progress.email,
    }) ||
    ['admin', 'teacher', 'developer', 'creator'].includes(userRole?.toLowerCase());
  const isUnlockedLevel = canBypassLock || (level ? isLevelUnlocked(level, progress) : false);

  const [studyFirstToast, setStudyFirstToast] = React.useState<string | null>(null);
  const [reviewedLessonIds, setReviewedLessonIds] = React.useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('angkor_reviewed_lessons_v1');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.from(new Set([...parsed, ...(progress.completedLessonIds || [])]));
    } catch {
      return progress.completedLessonIds || [];
    }
  });

  const [modalCategoryFilter, setModalCategoryFilter] = useState<'all' | 'pronunciation' | 'vocabulary' | 'grammar' | 'conversation'>('all');
  const [isModalMobileCategoryOpen, setIsModalMobileCategoryOpen] = useState(false);
  const modalMobileCategoryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (modalMobileCategoryRef.current && !modalMobileCategoryRef.current.contains(e.target as Node)) {
        setIsModalMobileCategoryOpen(false);
      }
    };
    if (isModalMobileCategoryOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isModalMobileCategoryOpen]);

  const handleOpenLesson = (lesson: Lesson) => {
    setReviewedLessonIds((prev) => {
      if (prev.includes(lesson.id)) return prev;
      const next = [...prev, lesson.id];
      try {
        localStorage.setItem('angkor_reviewed_lessons_v1', JSON.stringify(next));
      } catch {}
      return next;
    });
    onClose();
    onSelectLesson(lesson);
  };

  if (!isOpen || !level || !isUnlockedLevel) return null;

  // Filter lessons for selected level
  const lessons = LESSONS.filter((l) => l.level === level).sort((a, b) => a.order - b.order);
  const stats = calculateLevelProgress(level, progress);
  const isEn = progress.appLanguage === 'en';

  const modalCategoryTabs = [
    {
      id: 'all' as const,
      label: 'All Lessons',
      labelKh: 'មេរៀនទាំងអស់',
      fullLabel: isEn ? 'All Lessons' : 'មេរៀនទាំងអស់ (All Lessons)',
      emoji: '🌟',
      count: lessons.length,
      pastelBadge: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
      pastelHover: 'hover:bg-amber-50/70 dark:hover:bg-amber-950/30',
      pastelActive: 'bg-amber-50/90 text-amber-800 border-amber-300 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-700',
    },
    {
      id: 'pronunciation' as const,
      label: 'Pronunciation',
      labelKh: 'ការបញ្ចេញសំឡេង',
      fullLabel: isEn ? 'Pronunciation' : 'ការបញ្ចេញសំឡេង (Pronunciation)',
      emoji: '🗣️',
      count: lessons.filter((l) => l.category === 'pronunciation').length,
      pastelBadge: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800',
      pastelHover: 'hover:bg-rose-50/70 dark:hover:bg-rose-950/30',
      pastelActive: 'bg-rose-50/90 text-rose-800 border-rose-300 dark:bg-rose-900/40 dark:text-rose-200 dark:border-rose-700',
    },
    {
      id: 'vocabulary' as const,
      label: 'Vocabulary',
      labelKh: 'វាក្យសព្ទ',
      fullLabel: isEn ? 'Vocabulary' : 'វាក្យសព្ទ (Vocabulary)',
      emoji: '📚',
      count: lessons.filter((l) => l.category === 'vocabulary').length,
      pastelBadge: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800',
      pastelHover: 'hover:bg-sky-50/70 dark:hover:bg-sky-950/30',
      pastelActive: 'bg-sky-50/90 text-sky-800 border-sky-300 dark:bg-sky-900/40 dark:text-sky-200 dark:border-sky-700',
    },
    {
      id: 'grammar' as const,
      label: 'Grammar',
      labelKh: 'វេយ្យាករណ៍',
      fullLabel: isEn ? 'Grammar' : 'វេយ្យាករណ៍ (Grammar)',
      emoji: '📝',
      count: lessons.filter((l) => l.category === 'grammar').length,
      pastelBadge: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800',
      pastelHover: 'hover:bg-purple-50/70 dark:hover:bg-purple-950/30',
      pastelActive: 'bg-purple-50/90 text-purple-800 border-purple-300 dark:bg-purple-900/40 dark:text-purple-200 dark:border-purple-700',
    },
    {
      id: 'conversation' as const,
      label: 'Conversation',
      labelKh: 'ការសន្ទនា',
      fullLabel: isEn ? 'Conversation' : 'ការសន្ទនា (Conversation)',
      emoji: '💬',
      count: lessons.filter((l) => l.category === 'conversation').length,
      pastelBadge: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
      pastelHover: 'hover:bg-emerald-50/70 dark:hover:bg-emerald-950/30',
      pastelActive: 'bg-emerald-50/90 text-emerald-800 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-200 dark:border-emerald-700',
    },
  ];

  const activeModalCategoryObj = modalCategoryTabs.find((t) => t.id === modalCategoryFilter) || modalCategoryTabs[0];

  const filteredModalLessons = lessons.filter((l) => modalCategoryFilter === 'all' || l.category === modalCategoryFilter);

  const LESSON_EN_DESCRIPTIONS: Record<string, string> = {
    'foundation-az-level-1': 'English letters A–Z and basic letter sounds.',
    'beg-phonetics-01': 'Core English vowel and diphthong sounds.',
    'beg-1': 'Daily greetings and simple introductions.',
    'beg-2': 'Common household and everyday objects.',
    'beg-3': 'Ordering food, dining, and daily routines.',
    'beg-4': 'Common fruits and vegetables vocabulary.',
    'beg-5': 'Land animals, water animals, and reptiles.',
    'beg-6': 'Counting numbers 0 to 40 and pronunciation.',
    'beg-7': 'Days of the week and everyday time words.',
    'beg-time-09': 'Telling exact hours, AM/PM, and half past.',
    'lesson-what-is-an-object': 'Understand objects, compare nouns vs. objects, and complements.',
    'lesson-what-is-a-pronoun': 'Learn pronouns, avoid repeating nouns, master all 7 types, and practice.',
    'lesson-articles-part-1': 'Master where to place "the", unique/second-mention uses, and a/an vs the.',
    'lesson-articles-plurals-part-1': 'a/an by sound (university, hour, honor), basic plurals, and this/that/these/those.',
    'int-phonetics-01': 'Key English consonant sounds and pairs.',
    'int-1': 'Airport check-in, boarding, and travel.',
    'int-2': 'Workplace communication and team meetings.',
    'int-3': 'Passive voice and formal news questions.',
    'int-4': 'Second conditional for hypothetical ideas.',
    'int-5': 'Numbers 41 to 100 and everyday prices.',
    'int-6': 'Months of the year and date prepositions.',
    'int-7': 'Global and Cambodian seasons vocabulary.',
    'int-8': 'Sequence words for step-by-step order.',
    'int-time-09': 'Quarter past/to and 12h/24h timetables.',
    'lesson-articles-part-2': 'Superlatives, rivers/oceans, places, instruments, and Zero Article rules.',
    'lesson-articles-plurals-part-2': 'Quick recap, -f/-fe → -ves, paired nouns (glasses, headphones), and contrast with "the".',
    'adv-phonetics-01': 'Silent letters, word endings, and stress.',
    'adv-1': 'Business negotiations and formal agreements.',
    'adv-2': 'Executive presentations and data reports.',
    'adv-3': 'Large numbers, years, and financial figures.',
    'adv-4': 'Ordinal numbers and formal rankings.',
    'adv-time-09': 'Exact seconds, 24-hour speech, and UTC+7.',
    'lesson-articles-part-3': 'The + adjective groups, species, and specific vs. general nouns.',
    'lesson-articles-plurals-part-3': 'Quick recap, academic Latin–Greek plurals (diagnoses, analyses, phenomena, indices, appendices).',
  };

  const LESSON_KH_DESCRIPTIONS: Record<string, string> = {
    'foundation-az-level-1': 'អក្សរ A–Z និងសំឡេងមូលដ្ឋាន។',
    'beg-phonetics-01': 'សំឡេងស្រៈ និងស្រៈផ្សំអង់គ្លេស។',
    'beg-1': 'ការស្វាគមន៍ និងការណែនាំខ្លួនប្រចាំថ្ងៃ។',
    'beg-2': 'វត្ថុប្រើប្រាស់ទូទៅក្នុងផ្ទះ និងប្រចាំថ្ងៃ។',
    'beg-3': 'ការកុម្ម៉ង់អាហារ និងទម្លាប់ប្រចាំថ្ងៃ។',
    'beg-4': 'វាក្យសព្ទផ្លែឈើ និងបន្លែទូទៅ។',
    'beg-5': 'សត្វលើគោក សត្វក្នុងទឹក និងសត្វល្មូន។',
    'beg-6': 'ការរាប់លេខ ០ ដល់ ៤០ និងការបញ្ចេញសំឡេង។',
    'beg-7': 'ថ្ងៃទាំង ៧ ក្នុងសប្ដាហ៍ និងពាក្យពេលវេលា។',
    'beg-time-09': 'ការប្រាប់ម៉ោងគត់ AM/PM និងម៉ោងកន្លះ។',
    'lesson-what-is-an-object': 'ស្វែងយល់ពី Object (កម្មបទ), Noun vs. Object និង Complement (C)។',
    'lesson-what-is-a-pronoun': 'ស្វែងយល់ពី Pronoun (សព្វនាម), ប្រភេទទាំង ៧ និងលំហាត់ Quiz ឆ្លើយតបភ្លាមៗ។',
    'lesson-articles-part-1': 'ទីតាំងដាក់ "the", ពេលប្រើ the (មានតែមួយ/លើកទី២), a/an + adj + noun និង a/an vs the។',
    'lesson-articles-plurals-part-1': 'a/an តាមសំឡេង (university, hour, honor), ពហុវចនៈមូលដ្ឋាន និង this/that/these/those។',
    'int-phonetics-01': 'សំឡេងព្យញ្ជនៈអង់គ្លេសសំខាន់ៗ។',
    'int-1': 'ការធ្វើដំណើរ និងការឆ្លងកាត់ព្រលានយន្តហោះ។',
    'int-2': 'ការប្រាស្រ័យទាក់ទង និងកិច្ចប្រជុំការងារ។',
    'int-3': 'ទម្រង់ Passive Voice និងសំណួរផ្លូវការ។',
    'int-4': 'Second Conditional សម្រាប់ស្ថានភាពសន្មត។',
    'int-5': 'ចំនួនលេខ ៤១ ដល់ ១០០ និងតម្លៃទំនិញ។',
    'int-6': 'ខែទាំង ១២ ក្នុងឆ្នាំ និងធ្នាក់ពេលវេលា។',
    'int-7': 'វាក្យសព្ទរដូវកាលសកល និងកម្ពុជា។',
    'int-8': 'ពាក្យភ្ជាប់បង្ហាញលំដាប់ហេតុការណ៍។',
    'int-time-09': 'Quarter past/to និងកាលវិភាគ ១២/២៤ ម៉ោង។',
    'lesson-articles-part-2': 'Superlatives, ទន្លេ/មហាសមុទ្រ/កោះ, ឧបករណ៍ភ្លេង និងករណី Zero Article (∅)។',
    'lesson-articles-plurals-part-2': 'រំលឹកភាគ ១, -f/-fe → -ves, នាមជាគូ (glasses, headphones) និងប្រៀបធៀបជាមួយ "the"។',
    'adv-phonetics-01': 'អក្សរស្ងៀម ព្យាង្គចុង និងការសង្កត់សំឡេង។',
    'adv-1': 'ការចរចាពាណិជ្ជកម្ម និងកិច្ចព្រមព្រៀងផ្លូវការ។',
    'adv-2': 'ការធ្វើបទបង្ហាញ និងរបាយការណ៍ទិន្នន័យ។',
    'adv-3': 'ចំនួនលេខធំ ឆ្នាំ និងតួលេខហិរញ្ញវត្ថុ។',
    'adv-4': 'លេខរៀងផ្លូវការ និងការប្រើប្រាស់។',
    'adv-time-09': 'វិនាទី ការអាន ២៤ ម៉ោង និងម៉ោង ICT (UTC+7)។',
    'lesson-articles-part-3': 'the + adjective សម្រាប់ក្រុមមនុស្ស, the + noun សម្រាប់ប្រភេទសត្វ និងនាមជាក់លាក់ទល់នឹងទូទៅ។',
    'lesson-articles-plurals-part-3': 'រំលឹកភាគ ១–២ និងពហុវចនៈសិក្សា ឡាតាំង-ក្រិក (diagnoses, analyses, phenomena, indices, appendices)។',
  };

  const getLessonCefrFocusText = (lessonItem: Lesson): string | null => {
    const mapEn: Record<string, string> = {
      'foundation-az-level-1': 'Key Focus: Letters A–Z & Basic English Sounds',
      'beg-phonetics-01': 'Key Focus: Short & Long Vowels + Easy Sound Practice',
      'beg-1': 'Key Focus: Verb "To Be" (am / is / are) & Friendly Greetings',
      'beg-2': 'Key Focus: Present Simple vs. Continuous (Daily Habits vs. Now)',
      'beg-3': 'Key Focus: Articles (a / an / the), Ordering Food & Daily Routine',
      'beg-4': 'Key Focus: Singular & Plural Words (-s / -es) + Polite Requests',
      'beg-5': 'Key Focus: Place Prepositions (in / on / under / at) & Animals',
      'beg-6': 'Key Focus: Counting 0–40 & Clear "-teen" vs. "-ty" Word Stress',
      'beg-7': 'Key Focus: All 7 Days (Mon–Sun) & Using "on" with Days',
      'beg-time-09': 'Key Focus: Exact Hours (o\'clock), Half Past & AM / PM',
      'lesson-what-is-an-object': 'Key Focus: Subject + Verb + Object & Simple Sentence Order',
      'lesson-what-is-a-pronoun': 'Key Focus: Replacing Nouns & All 7 Pronoun Types',
      'lesson-articles-part-1': 'Key Focus: Placement of "the", Unique/2nd Mention & a/an vs. the',
      'lesson-articles-plurals-part-1': 'Key Focus: a/an by Sound, Basic Plurals & Demonstratives (Adj vs. Pronoun)',
      'int-phonetics-01': 'Key Focus: Clear Consonant Sounds (ch, sh, th, p, j)',
      'int-1': 'Key Focus: Polite Travel Requests with "Can" & "Could"',
      'int-2': 'Key Focus: Present Perfect (have / has + V3) at Work',
      'int-3': 'Key Focus: Passive Voice (be + V3) & Formal Questions',
      'int-4': 'Key Focus: Second Conditional ("If I had..., I would...")',
      'int-5': 'Key Focus: Numbers 41–100 & Everyday Shopping Prices',
      'int-6': 'Key Focus: All 12 Months & Using "in" (Months) vs. "on" (Dates)',
      'int-7': 'Key Focus: Cambodian & Global Seasons + Weather Phrases',
      'int-8': 'Key Focus: Step-by-Step Words (First → Next → Then → Finally)',
      'int-time-09': 'Key Focus: Quarter Past / Quarter To & 12h / 24h Schedules',
      'lesson-articles-part-2': 'Key Focus: Superlatives, Geography, Instruments & Zero Article (∅)',
      'lesson-articles-plurals-part-2': 'Key Focus: -f/-fe → -ves, Paired Nouns & Contrast with "the"',
      'adv-phonetics-01': 'Key Focus: Silent Letters, Word Endings & Natural Stress',
      'adv-1': 'Key Focus: Business Negotiation Phrases & Polite Agreements',
      'adv-2': 'Key Focus: Presenting Reports, Charts & Complex Sentences',
      'adv-3': 'Key Focus: Large Numbers (100–1,000,000) & Financial Figures',
      'adv-4': 'Key Focus: Ordinal Numbers (1st, 2nd, 3rd–100th) & Rankings',
      'adv-time-09': 'Key Focus: Exact Seconds, 24-Hour Official Time & UTC+7',
      'lesson-articles-part-3': 'Key Focus: "the + adj" Groups, Species & Specific vs. General Nouns',
      'lesson-articles-plurals-part-3': 'Key Focus: Academic & Latin–Greek Plurals (diagnoses, analyses, phenomena...)',
    };
    const mapKh: Record<string, string> = {
      'foundation-az-level-1': 'គោលដៅងាយយល់៖ Letters A–Z (អក្សរ A ដល់ Z) • ស្គាល់តួអក្សរ និងសំឡេងមូលដ្ឋាន',
      'beg-phonetics-01': 'គោលដៅងាយយល់៖ Vowels (ស្រៈអង់គ្លេស) • បែងចែកសំឡេងស្រៈខ្លី និងស្រៈវែង',
      'beg-1': 'គោលដៅងាយយល់៖ Verb "To Be" (am/is/are = ជា/គឺ/នៅ) • ស្វាគមន៍ និងណែនាំខ្លួន',
      'beg-2': 'គោលដៅងាយយល់៖ Present Simple vs. Continuous • ទម្លាប់ប្រចាំថ្ងៃ និងសកម្មភាពកំពុងធ្វើ',
      'beg-3': 'គោលដៅងាយយល់៖ Articles (a / an / the) • ការហៅម្ហូប និងប្រាប់ទម្លាប់ប្រចាំថ្ងៃ',
      'beg-4': 'គោលដៅងាយយល់៖ Singular & Plural (-s/-es) • ហៅឈ្មោះផ្លែឈើ បន្លែ និងសំណើគួរសម',
      'beg-5': 'គោលដៅងាយយល់៖ Prepositions (in / on / under = ក្នុង/លើ/ក្រោម) • ឈ្មោះសត្វ និងទីកន្លែង',
      'beg-6': 'គោលដៅងាយយល់៖ Numbers 0–40 (លេខ ០ ដល់ ៤០) • បញ្ចេញសំឡេងចុង -teen និង -ty ឱ្យច្បាស់',
      'beg-7': 'គោលដៅងាយយល់៖ Days of the Week (ថ្ងៃទាំង ៧ ចន្ទ–អាទិត្យ) • ប្រើ "on" នៅមុខឈ្មោះថ្ងៃ',
      'beg-time-09': "គោលដៅងាយយល់៖ Telling Time (o'clock = ម៉ោងគត់, half past = កន្លះ) & AM/PM",
      'lesson-what-is-an-object': 'គោលដៅងាយយល់៖ Subject + Verb + Object (ប្រធាន + កិរិយាសព្ទ + កម្មបទ)',
      'lesson-what-is-a-pronoun': 'គោលដៅងាយយល់៖ Pronoun (សព្វនាមជំនួសនាម) និងប្រភេទទាំង ៧',
      'lesson-articles-part-1': 'គោលដៅងាយយល់៖ ការប្រើ "the" (ភាគទី ១) និង a / an vs. the',
      'lesson-articles-plurals-part-1': 'គោលដៅងាយយល់៖ a/an តាមសំឡេង, ពហុវចនៈមូលដ្ឋាន និង this/that/these/those',
      'int-phonetics-01': 'គោលដៅងាយយល់៖ Consonants (សំឡេងព្យញ្ជនៈ ch, sh, th) • ហាត់បញ្ចេញសំឡេងឱ្យត្រឹមត្រូវ',
      'int-1': 'គោលដៅងាយយល់៖ Can / Could (សំណើគួរសម) • ឃ្លាសន្ទនានៅព្រលានយន្តហោះ និងការធ្វើដំណើរ',
      'int-2': 'គោលដៅងាយយល់៖ Present Perfect (have/has + V3 = បាន...រួចហើយ) • សន្ទនាកន្លែងធ្វើការ',
      'int-3': 'គោលដៅងាយយល់៖ Passive Voice (be + V3 = ត្រូវបាន...) • ព័ត៌មាន និងរបាយការណ៍ផ្លូវការ',
      'int-4': 'គោលដៅងាយយល់៖ Second Conditional (If + V2, would = ប្រសិនបើ...) • និយាយពីការស្រមៃ',
      'int-5': 'គោលដៅងាយយល់៖ Numbers 41–100 (លេខ ៤១ ដល់ ១០០) • ការប្រាប់តម្លៃទំនិញប្រចាំថ្ងៃ',
      'int-6': 'គោលដៅងាយយល់៖ 12 Months (ខែទាំង ១២) • ប្រើ "in" សម្រាប់ខែ និង "on" សម្រាប់ថ្ងៃទី',
      'int-7': 'គោលដៅងាយយល់៖ Seasons (រដូវកាលនៅកម្ពុជា និងសកល) • ការប្រើធ្នាក់ "in" ជាមួយរដូវ',
      'int-8': 'គោលដៅងាយយល់៖ Sequence Words (First = ដំបូង, Next, Then, Finally = ចុងក្រោយ)',
      'int-time-09': 'គោលដៅងាយយល់៖ Quarter past / to (លើស/ខ្វះ ១៥ នាទី) • ម៉ោង ១២ ម៉ោង និង ២៤ ម៉ោង',
      'lesson-articles-part-2': 'គោលដៅងាយយល់៖ ក្បួនប្រើ "the" (ភាគទី ២) និងករណីមិនប្រើ Article (∅)',
      'lesson-articles-plurals-part-2': 'គោលដៅងាយយល់៖ -f/-fe → -ves, នាមជាគូ (glasses, headphones) & ប្រៀបធៀប "the"',
      'adv-phonetics-01': 'គោលដៅងាយយល់៖ Silent Letters (អក្សរស្ងៀមមិនបញ្ចេញសំឡេង) & Word Stress (ការសង្កត់សំឡេង)',
      'adv-1': 'គោលដៅងាយយល់៖ Negotiation (ការចរចាការងារ/អាជីវកម្ម) • ឃ្លាបញ្ចេញមតិបែបផ្លូវការ',
      'adv-2': 'គោលដៅងាយយល់៖ Presentations (ការធ្វើបទបង្ហាញ) • ការពន្យល់ទិន្នន័យ និងប្រយោគភ្ជាប់',
      'adv-3': 'គោលដៅងាយយល់៖ Large Numbers (ពាន់ thousand, លាន million) • តួលេខហិរញ្ញវត្ថុ និងឆ្នាំ',
      'adv-4': 'គោលដៅងាយយល់៖ Ordinal Numbers (1st = ទី១, 2nd = ទី២, 3rd = ទី៣ ដល់ 100th)',
      'adv-time-09': 'គោលដៅងាយយល់៖ Official 24h Time & Seconds (ម៉ោងផ្លូវការ វិនាទី និងម៉ោងអន្តរជាតិ UTC+7)',
      'lesson-articles-part-3': 'គោលដៅងាយយល់៖ កម្រិតស៊ីជម្រៅនៃ "the" (ភាគទី ៣) • the + adj & នាមជាក់លាក់/ទូទៅ',
      'lesson-articles-plurals-part-3': 'គោលដៅងាយយល់៖ ពហុវចនៈសិក្សា (diagnoses, analyses, phenomena, indices, appendices)',
    };
    return (isEn ? mapEn[lessonItem.id] : mapKh[lessonItem.id]) || null;
  };

  const levelMeta = {
    beginner: {
      nameEn: 'Beginner Foundation',
      nameKh: isEn ? 'Beginner Foundation' : 'កម្រិតដំបូង (Beginner)',
      cefr: 'CEFR A1 - A2',
      vipBadge: 'VIP Tier 1',
      emoji: '🌱',
      accentColor: 'emerald',
      bgGradient: 'from-emerald-600 via-teal-600 to-emerald-700',
      lightBg: 'bg-emerald-50',
      borderClass: 'border-emerald-200',
      textAccent: 'text-emerald-700',
      buttonClass: 'bg-emerald-600 hover:bg-emerald-700 text-white',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      descriptionKh: 'ការស្វាគមន៍ ការណែនាំខ្លួន ទម្លាប់ប្រចាំថ្ងៃ ម្ហូបអាហារ និងការបញ្ជាទិញទូទៅ',
      descriptionEn: 'Greetings, personal introductions, daily routines, food, and everyday dining conversations',
    },
    intermediate: {
      nameEn: 'Intermediate Fluency',
      nameKh: isEn ? 'Intermediate Fluency' : 'កម្រិតមធ្យម (Intermediate)',
      cefr: 'CEFR B1 - B2',
      vipBadge: 'VIP Tier 2',
      emoji: '⚡',
      accentColor: 'blue',
      bgGradient: 'from-blue-600 via-indigo-600 to-sky-600',
      lightBg: 'bg-blue-50',
      borderClass: 'border-blue-200',
      textAccent: 'text-blue-700',
      buttonClass: 'bg-blue-600 hover:bg-blue-700 text-white',
      badgeClass: 'bg-blue-100 text-blue-800 border-blue-300',
      descriptionKh: 'ការធ្វើដំណើរ ព្រលានយន្តហោះ កន្លែងធ្វើការ ការចរចា និងការបញ្ចេញមតិយោបល់',
      descriptionEn: 'Travel logistics, airports, workplace discussions, professional negotiations, and opinion sharing',
    },
    advanced: {
      nameEn: 'Advanced Mastery',
      nameKh: isEn ? 'Advanced Mastery' : 'កម្រិតខ្ពស់ (Advanced)',
      cefr: 'CEFR C1 - C2',
      vipBadge: 'VIP Tier 3',
      emoji: '👑',
      accentColor: 'rose',
      bgGradient: 'from-rose-600 via-red-600 to-amber-600',
      lightBg: 'bg-rose-50',
      borderClass: 'border-rose-200',
      textAccent: 'text-rose-700',
      buttonClass: 'bg-rose-600 hover:bg-rose-700 text-white',
      badgeClass: 'bg-rose-100 text-rose-800 border-rose-300',
      descriptionKh: 'ការចរចាពាណិជ្ជកម្មកម្រិតខ្ពស់ ការវិភាគស្រាវជ្រាវ និងសំនួនវោហារសាស្រ្ត',
      descriptionEn: 'High-stakes executive negotiations, academic research analysis, and advanced idiomatic nuances',
    },
  }[level];

  const allCustomizations = loadLevelCardCustomizations();
  const levelCustom = allCustomizations[level] || DEFAULT_CUSTOMIZATIONS[level];
  const dynamicTheme = getThemeById(levelCustom.themeId);
  const coverImageUrl = (levelCustom?.customUrl && levelCustom.customUrl.trim().length > 0)
    ? levelCustom.customUrl.trim()
    : (levelCustom?.imageId && levelCustom.imageId !== 'default')
    ? getEffectiveImageUrl(levelCustom, level)
    : LEVEL_DEFAULT_BANNERS[level];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in duration-200">
      <div 
        className={`relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-auto max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200 ${isEn ? 'font-sans' : 'font-khmer'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Ribbon with Dynamic Gradient & Cover Image */}
        <div className={`relative px-5 py-4 sm:px-6 sm:py-5 bg-gradient-to-r ${dynamicTheme.gradient} text-white shrink-0 overflow-hidden`}>
          {/* Cover Image Underlay */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <img 
              src={coverImageUrl} 
              alt={isEn ? levelMeta.nameEn : levelMeta.nameKh} 
              className="w-full h-full object-cover object-center opacity-30 filter"
            />
            <div className={`absolute inset-0 bg-gradient-to-r ${dynamicTheme.gradient} opacity-80`} />
          </div>

          <div className="relative z-10 flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-13 h-13 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center shadow-lg shadow-black/15 shrink-0">
                {level === 'beginner' ? (
                  <Sprout className="w-7 h-7 text-emerald-100 drop-shadow-xs" />
                ) : level === 'intermediate' ? (
                  <PlaneTakeoff className="w-7 h-7 text-sky-100 drop-shadow-xs" />
                ) : (
                  <Crown className="w-7 h-7 text-amber-100 drop-shadow-xs" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-white/90">
                    {levelMeta.nameEn}
                  </span>
                  <span className="text-[9px] sm:text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/25 border border-white/30 text-white font-mono">
                    {levelMeta.cefr}
                  </span>
                  <span className="text-[9px] sm:text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-400 text-slate-900 shadow-xs">
                    {levelMeta.vipBadge}
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold tracking-tight">
                  {isEn ? levelMeta.nameEn : levelMeta.nameKh}
                </h2>
                <p className="text-xs text-white/85 mt-0.5">
                  {isEn ? levelMeta.descriptionEn : levelMeta.descriptionKh}
                </p>
              </div>
            </div>

            <RedCloseCircleButton
              onClick={onClose}
              label={isEn ? 'Close' : 'បិទ (Close)'}
            />
          </div>

          {/* Progress Bar inside Header */}
          <div className="mt-3.5 pt-3 border-t border-white/20 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-white/90">{isEn ? 'Study Progress:' : 'ដំណើរការរៀន៖'}</span>
              <strong className="text-amber-300 font-bold">
                {stats.completedLessons} / {stats.totalLessons} {isEn ? 'Lessons' : 'មេរៀន'} ({stats.percentage}%)
              </strong>
            </div>
            <div className="w-36 sm:w-48 h-2.5 bg-black/25 rounded-full overflow-hidden border border-white/20">
              <div 
                className="h-full bg-gradient-to-r from-amber-300 to-amber-400 transition-all duration-500 rounded-full"
                style={{ width: `${stats.percentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Study First Guiding Toast Banner */}
        {studyFirstToast && (
          <div className="px-5 py-2.5 bg-gradient-to-r from-amber-400 to-amber-300 text-slate-950 font-bold text-xs flex items-center justify-between shadow-xs border-b border-amber-500/50 animate-in slide-in-from-top-1 shrink-0">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0 text-slate-950" />
              <span>{studyFirstToast}</span>
            </div>
            <RedCloseCircleButton
              size="sm"
              onClick={() => setStudyFirstToast(null)}
              label={isEn ? 'Close' : 'បិទ'}
            />
          </div>
        )}

        {/* Structure Notice Banner (Requirement 5: 1 Lesson includes 1 Quiz) */}
        <div className="px-5 py-2.5 sm:px-6 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs shrink-0">
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
            <Sparkles className="w-4 h-4 text-indigo-500 shrink-0" />
            <span>
              <strong>{isEn ? 'Study Structure:' : 'រចនាសម្ព័ន្ធសិក្សា៖'}</strong>{' '}
              {isEn 
                ? '1 Lesson includes 1 Quiz • Click "Open Lesson" or "Take Quiz"' 
                : 'មេរៀន ១ មាន Quiz ១ • សូមចុច «បើកមើលមេរៀន» ឬ «ធ្វើ Quiz»'}
            </span>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:inline">
            {isEn ? `Showing ${filteredModalLessons.length} / ${lessons.length} Lessons` : `បង្ហាញ ${filteredModalLessons.length} / ${lessons.length} មេរៀន`}
          </span>
        </div>

        {/* Category Filter: Mobile Dropdown Select (< md) - Soft Theme-Harmonious Trigger (No White Glare) */}
        <div ref={modalMobileCategoryRef} className={`block md:hidden px-4 py-2.5 bg-slate-50/90 dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 shrink-0 relative z-30 ${isEn ? 'font-sans' : 'font-khmer'}`}>
          <button
            type="button"
            id="modal-mobile-lesson-category-trigger"
            aria-label={isEn ? "Select Lesson Category" : "ជ្រើសរើសប្រភេទមេរៀន"}
            aria-haspopup="listbox"
            aria-expanded={isModalMobileCategoryOpen}
            onClick={() => setIsModalMobileCategoryOpen((prev) => !prev)}
            className={`w-full px-4 py-3 rounded-2xl border font-semibold text-sm flex items-center justify-between transition-colors cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/40 ${
              isModalMobileCategoryOpen
                ? 'border-indigo-300 dark:border-indigo-400/50 bg-indigo-50/70 dark:bg-slate-800/95 text-slate-900 dark:text-slate-100'
                : 'border-slate-200/90 dark:border-slate-700/75 bg-slate-100/80 hover:bg-slate-200/60 dark:bg-slate-800/75 dark:hover:bg-slate-800/95 text-slate-800 dark:text-slate-100'
            }`}
          >
            <div className="flex items-center gap-2.5 truncate">
              <span className="text-base shrink-0">{activeModalCategoryObj.emoji}</span>
              <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                {isEn ? activeModalCategoryObj.label : `${activeModalCategoryObj.labelKh} (${activeModalCategoryObj.label})`}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full border shadow-2xs ${activeModalCategoryObj.pastelBadge}`}>
                {activeModalCategoryObj.count}
              </span>
              <ChevronDown className={`w-4 h-4 text-slate-500 dark:text-slate-400 transition-transform duration-200 ${isModalMobileCategoryOpen ? 'rotate-180 text-indigo-600 dark:text-indigo-300' : ''}`} />
            </div>
          </button>

          {/* Soft Theme-Harmonious Popover Menu */}
          {isModalMobileCategoryOpen && (
            <div 
              id="modal-mobile-lesson-category-menu"
              role="listbox"
              className="absolute left-4 right-4 top-full mt-1.5 z-50 bg-slate-50 dark:bg-slate-900/95 text-slate-800 dark:text-slate-100 border border-slate-200/90 dark:border-slate-700/80 rounded-2xl shadow-lg p-1.5 space-y-1 overflow-hidden"
            >
              {modalCategoryTabs.map((tab) => {
                const isSelected = modalCategoryFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      setModalCategoryFilter(tab.id);
                      setIsModalMobileCategoryOpen(false);
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-left transition-colors duration-150 flex items-center justify-between cursor-pointer select-none ${
                      isSelected 
                        ? `${tab.pastelActive} shadow-2xs font-bold ring-1 ring-inset ring-slate-300/80 dark:ring-slate-600/80` 
                        : `hover:bg-slate-200/60 dark:hover:bg-slate-800/80 ${tab.pastelHover} text-slate-700 dark:text-slate-200 font-medium`
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-base shrink-0">{tab.emoji}</span>
                      <div className="flex flex-col text-left">
                        <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {tab.label}
                        </span>
                        {!isEn && (
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-khmer">
                            {tab.labelKh}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] sm:text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full border shadow-2xs ${tab.pastelBadge}`}>
                        {tab.count}
                      </span>
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 text-slate-700 dark:text-slate-200 stroke-[3]" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Category Filter: Desktop Tabs (>= md) - Soft Theme-Harmonious Bar */}
        <div className={`hidden md:flex px-4 sm:px-6 py-2.5 bg-slate-50/90 dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 items-center gap-2 overflow-x-auto scrollbar-none shrink-0 ${isEn ? 'font-sans' : 'font-khmer'}`}>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 shrink-0">
            {isEn ? 'Category:' : 'ប្រភេទ៖'}
          </span>
          {modalCategoryTabs.map((tab) => {
            const isActive = modalCategoryFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                id={`btn-modal-category-${tab.id}`}
                onClick={() => setModalCategoryFilter(tab.id)}
                className={`group px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors duration-200 flex items-center gap-1.5 shrink-0 cursor-pointer select-none ${
                  isActive
                    ? 'bg-indigo-50/90 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-indigo-300/80 dark:border-indigo-400/50 shadow-2xs'
                    : `bg-slate-100/80 hover:bg-slate-200/60 dark:bg-slate-800/60 dark:hover:bg-slate-800 ${tab.pastelHover} text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700/80 hover:border-slate-300 dark:hover:border-slate-600`
                }`}
              >
                <span className="text-sm shrink-0">{tab.emoji}</span>
                <span className="whitespace-nowrap">{isEn ? tab.label : `${tab.labelKh} (${tab.label})`}</span>
                <span
                  className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full transition-colors border ${tab.pastelBadge}`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Lessons List Body with Buttery-Smooth Touch & Trackpad Scrolling */}
        <div className="p-4 sm:p-6 max-h-[80vh] overflow-y-auto overscroll-contain scroll-smooth [-webkit-overflow-scrolling:touch] flex-1 space-y-3.5 divide-y-0">

          {filteredModalLessons.length === 0 ? (
            <div className="p-8 text-center text-slate-400 dark:text-slate-500 font-khmer text-xs space-y-2">
              <p>{isEn ? 'No lessons in this category for this level.' : 'មិនមានមេរៀនក្នុងប្រភេទនេះសម្រាប់កម្រិតនេះឡើយ។'}</p>
              <button
                type="button"
                onClick={() => setModalCategoryFilter('all')}
                className="px-3 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-xs font-bold hover:underline cursor-pointer"
              >
                🌟 {isEn ? 'Show All' : 'បង្ហាញទាំងអស់'}
              </button>
            </div>
          ) : (
            (() => {
              return filteredModalLessons.map((lesson, idx) => {
              const isCompleted = progress.completedLessonIds.includes(lesson.id);
              const lockStatus = getLessonLockStatus(lesson, lessons, progress);
              const prevLesson = lockStatus.prevLesson;
              const isUnlocked = lockStatus.isUnlocked;
              const isReviewed = (reviewedLessonIds || []).includes(lesson.id) || isCompleted || canBypassLock;
              const needsStudyFirst = isUnlocked && !isReviewed;
              const seq = (typeof lesson.order === 'number' && lesson.order > 0 ? lesson.order - 1 : idx) % 4;
              const paddedOrder = String(lesson.order).padStart(2, '0');

              // Individual themes by sequence
              let borderClass = 'border-sky-300 dark:border-sky-800';
              let badgeBg = 'border-sky-300 text-sky-700 bg-sky-50 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-800';
              let textAccent = 'text-sky-700 dark:text-sky-400';
              let cardBg = 'bg-sky-50/30 dark:bg-slate-800/90';
              let iconNode: React.ReactNode = <HandWaveSvg className="w-4 h-4 text-sky-600 dark:text-sky-400" />;
              let quizGradientClass = 'bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-700 text-white shadow-md shadow-blue-500/25';
              let openLessonGradientClass = 'border-2 border-transparent bg-gradient-to-r from-cyan-500/15 via-blue-500/15 to-indigo-500/20 text-blue-700 dark:text-blue-300 hover:from-cyan-500 hover:via-blue-600 hover:to-indigo-600 hover:text-white dark:hover:text-white transition-all duration-300';

              if (seq === 0) {
                borderClass = 'border-sky-300 dark:border-sky-800';
                badgeBg = 'border-sky-300 text-sky-700 bg-sky-50 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-800';
                textAccent = 'text-sky-700 dark:text-sky-400';
                cardBg = 'bg-sky-50/30 dark:bg-slate-800/90';
                iconNode = <HandWaveSvg className="w-4 h-4 text-sky-600 dark:text-sky-400" />;
                quizGradientClass = 'bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-700 text-white shadow-md shadow-blue-500/25';
                openLessonGradientClass = 'border-2 border-transparent bg-gradient-to-r from-cyan-500/15 via-blue-500/15 to-indigo-500/20 text-blue-700 dark:text-blue-300 hover:from-cyan-500 hover:via-blue-600 hover:to-indigo-600 hover:text-white dark:hover:text-white transition-all duration-300';
              } else if (seq === 1) {
                borderClass = 'border-amber-300 dark:border-amber-800';
                badgeBg = 'border-amber-300 text-amber-700 bg-amber-50 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800';
                textAccent = 'text-amber-700 dark:text-amber-400';
                cardBg = 'bg-amber-50/30 dark:bg-slate-800/90';
                iconNode = <ClockSvg className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
                quizGradientClass = 'bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 text-white shadow-md shadow-rose-500/25';
                openLessonGradientClass = 'border-2 border-transparent bg-gradient-to-r from-amber-500/15 via-rose-500/15 to-purple-500/20 text-rose-700 dark:text-rose-300 hover:from-amber-500 hover:via-rose-500 hover:to-purple-600 hover:text-white dark:hover:text-white transition-all duration-300';
              } else if (seq === 2) {
                borderClass = 'border-purple-300 dark:border-purple-800';
                badgeBg = 'border-purple-300 text-purple-700 bg-purple-50 dark:bg-purple-950/70 dark:text-purple-300 dark:border-purple-800';
                textAccent = 'text-purple-700 dark:text-purple-400';
                cardBg = 'bg-purple-50/30 dark:bg-slate-800/90';
                iconNode = <UtensilsSvg className="w-4 h-4 text-purple-600 dark:text-purple-400" />;
                quizGradientClass = 'bg-gradient-to-r from-fuchsia-500 via-purple-600 to-slate-900 text-white shadow-md shadow-purple-500/25';
                openLessonGradientClass = 'border-2 border-transparent bg-gradient-to-r from-fuchsia-500/15 via-purple-500/15 to-indigo-500/20 text-purple-700 dark:text-purple-300 hover:from-fuchsia-500 hover:via-purple-600 hover:to-indigo-600 hover:text-white dark:hover:text-white transition-all duration-300';
              } else {
                borderClass = 'border-emerald-300 dark:border-emerald-800';
                badgeBg = 'border-emerald-300 text-emerald-700 bg-emerald-50 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800';
                textAccent = 'text-emerald-700 dark:text-emerald-400';
                cardBg = 'bg-emerald-50/30 dark:bg-slate-800/90';
                iconNode = <FruitLeafSvg className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
                quizGradientClass = 'bg-gradient-to-r from-emerald-500 via-teal-600 to-cyan-700 text-white shadow-md shadow-teal-500/25';
                openLessonGradientClass = 'border-2 border-transparent bg-gradient-to-r from-emerald-500/15 via-teal-500/15 to-cyan-500/20 text-teal-700 dark:text-teal-300 hover:from-emerald-500 hover:via-teal-600 hover:to-cyan-600 hover:text-white dark:hover:text-white transition-all duration-300';
              }

              // Domain-specific crisp icons for progression lessons across Levels 1, 2, 3
              if (lesson.id === 'beg-6' || lesson.id === 'int-5') {
                iconNode = <Hash className={`w-4 h-4 ${textAccent}`} />;
              } else if (lesson.id === 'beg-7' || lesson.id === 'int-6') {
                iconNode = <Calendar className={`w-4 h-4 ${textAccent}`} />;
              } else if (lesson.id === 'int-7') {
                iconNode = <CloudSun className={`w-4 h-4 ${textAccent}`} />;
              } else if (lesson.id === 'int-8') {
                iconNode = <ArrowRight className={`w-4 h-4 ${textAccent}`} />;
              } else if (lesson.id === 'adv-3') {
                iconNode = <TrendingUp className={`w-4 h-4 ${textAccent}`} />;
              } else if (lesson.id === 'adv-4') {
                iconNode = <Award className={`w-4 h-4 ${textAccent}`} />;
              } else if (lesson.id.includes('-time-')) {
                iconNode = <Clock className={`w-4 h-4 ${textAccent}`} />;
              } else if (lesson.id === 'foundation-az-level-1') {
                iconNode = <Type className={`w-4 h-4 ${textAccent}`} />;
              } else if (lesson.id.includes('-phonetics-')) {
                iconNode = <Volume2 className={`w-4 h-4 ${textAccent}`} />;
              } else if (
                lesson.id === 'lesson-what-is-an-object' ||
                lesson.id === 'lesson-what-is-a-pronoun' ||
                lesson.id.startsWith('lesson-articles-part-') ||
                lesson.id.startsWith('lesson-articles-plurals-part-')
              ) {
                iconNode = <BookOpen className={`w-4 h-4 ${textAccent}`} />;
              }

              const activeOpenLessonGradientClass = needsStudyFirst
                ? `${openLessonGradientClass} shadow-md shadow-cyan-500/20 ring-2 ring-cyan-400/40`
                : openLessonGradientClass;

              return (
                <div 
                  key={lesson.id}
                  className={`group rounded-2xl p-4 sm:p-5 border transition-all duration-200 font-khmer-lesson ${
                    !isUnlocked
                      ? 'bg-slate-50/70 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 opacity-65'
                      : isCompleted 
                      ? `${borderClass} bg-emerald-50/20 dark:bg-emerald-950/20 shadow-xs` 
                      : `${cardBg} ${borderClass} hover:shadow-md`
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    {/* Left: Info & Title with Distinct Tier Glassmorphic Vector Badge */}
                    <div className="flex items-start gap-3.5 flex-1 min-w-0">
                      <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm border transition-transform duration-200 group-hover:scale-105 backdrop-blur-md ${
                        isUnlocked 
                          ? `bg-gradient-to-br ${dynamicTheme.gradient} text-white border-white/40 ring-1 ring-white/30 shadow-xs` 
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border-slate-300 dark:border-slate-700'
                      }`}>
                        {isUnlocked ? (
                          lesson.id === 'beg-6' || lesson.id === 'int-5' ? (
                            <Hash className="w-6 h-6 text-white drop-shadow-xs" />
                          ) : lesson.id === 'beg-7' || lesson.id === 'int-6' ? (
                            <Calendar className="w-6 h-6 text-white drop-shadow-xs" />
                          ) : lesson.id === 'int-7' ? (
                            <CloudSun className="w-6 h-6 text-white drop-shadow-xs" />
                          ) : lesson.id === 'int-8' ? (
                            <ArrowRight className="w-6 h-6 text-white drop-shadow-xs" />
                          ) : lesson.id === 'adv-3' ? (
                            <TrendingUp className="w-6 h-6 text-white drop-shadow-xs" />
                          ) : lesson.id === 'adv-4' ? (
                            <Award className="w-6 h-6 text-white drop-shadow-xs" />
                          ) : lesson.id.includes('-time-') ? (
                            <Clock className="w-6 h-6 text-white drop-shadow-xs" />
                          ) : lesson.id === 'foundation-az-level-1' ? (
                            <Type className="w-6 h-6 text-white drop-shadow-xs" />
                          ) : lesson.id.includes('-phonetics-') ? (
                            <Volume2 className="w-6 h-6 text-white drop-shadow-xs" />
                          ) : lesson.id === 'lesson-what-is-an-object' ||
                            lesson.id === 'lesson-what-is-a-pronoun' ||
                            lesson.id.startsWith('lesson-articles-part-') ||
                            lesson.id.startsWith('lesson-articles-plurals-part-') ? (
                            <BookOpen className="w-6 h-6 text-white drop-shadow-xs" />
                          ) : level === 'beginner' ? (
                            <Sprout className="w-6 h-6 text-emerald-100 drop-shadow-xs" />
                          ) : level === 'intermediate' ? (
                            <PlaneTakeoff className="w-6 h-6 text-sky-100 drop-shadow-xs" />
                          ) : (
                            <Crown className="w-6 h-6 text-amber-200 drop-shadow-xs" />
                          )
                        ) : (
                          <Lock className="w-5 h-5 text-slate-400" />
                        )}
                      </div>

                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`px-2.5 py-0.5 rounded-lg border text-[11px] font-bold tabular-nums ${isUnlocked ? badgeBg : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'}`}>
                            {isEn ? `Lesson ${paddedOrder}` : `មេរៀនទី ${lesson.order}`}
                          </span>
                          {/* Clean Category Badge */}
                          <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border flex items-center gap-1 ${
                            lesson.category === 'pronunciation'
                              ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                              : lesson.category === 'vocabulary'
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                              : lesson.category === 'grammar'
                              ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800'
                              : 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800'
                          }`}>
                            <span>{lesson.category === 'pronunciation' ? '🗣️' : lesson.category === 'vocabulary' ? '📚' : lesson.category === 'grammar' ? '📝' : '💬'}</span>
                            <span>{lesson.category === 'pronunciation' ? (isEn ? 'Pronunciation' : 'ការបញ្ចេញសំឡេង') : lesson.category === 'vocabulary' ? (isEn ? 'Vocab' : 'ពាក្យ') : lesson.category === 'grammar' ? (isEn ? 'Grammar' : 'វេយ្យាករណ៍') : (isEn ? 'Conversation' : 'ការសន្ទនា')}</span>
                          </span>
                          <span className="px-2 py-0.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold flex items-center gap-1 tabular-nums">
                            <Zap className="w-3 h-3 text-amber-500" />
                            <span>+{lesson.xpReward} XP</span>
                          </span>
                          <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[10px] font-medium flex items-center gap-1 tabular-nums">
                            <Clock className="w-3 h-3 text-slate-400" />
                            <span>{lesson.durationMinutes || 15} {isEn ? 'min' : 'នាទី'}</span>
                          </span>
                          <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[10px] font-medium tabular-nums">
                            {lesson.vocabulary.length} {isEn ? 'Key Vocab' : 'ពាក្យគន្លឹះ'}
                          </span>

                          {isCompleted ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-[11px] font-bold">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>{isEn ? 'Completed' : 'បានរៀនចប់'}</span>
                            </span>
                          ) : null}
                        </div>

                        <div className="space-y-0.5">
                          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                            <span>{lesson.titleEn}</span>
                          </h3>
                          {!isEn && (
                            <p className={`text-xs sm:text-sm font-bold ${textAccent} font-khmer-lesson leading-snug`}>
                              {lesson.titleKh}
                            </p>
                          )}
                        </div>

                        <div className="p-2 rounded-xl bg-white/85 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/80 space-y-0.5">
                          <p className={`text-xs text-slate-700 dark:text-slate-200 font-medium leading-relaxed ${isEn ? 'font-sans' : 'font-khmer-lesson'}`}>
                            {isEn
                              ? (LESSON_EN_DESCRIPTIONS[lesson.id] || lesson.descriptionEn || lesson.titleEn)
                              : (LESSON_KH_DESCRIPTIONS[lesson.id] || lesson.descriptionKh)}
                          </p>
                          {getLessonCefrFocusText(lesson) && (
                            <p className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 leading-relaxed">
                              💡 {getLessonCefrFocusText(lesson)}
                            </p>
                          )}
                        </div>

                        {!isUnlocked && (lockStatus.reasonEn || prevLesson) && (
                          <p className="text-[11px] text-amber-700 dark:text-amber-300 font-khmer-lesson flex items-center gap-1.5 mt-1">
                            <span>🔒</span>
                            <span>
                              {isEn
                                ? (lockStatus.reasonEn || `Locked - Complete Lesson ${String(prevLesson?.order || 1).padStart(2, '0')} first to unlock.`)
                                : (lockStatus.reasonKh || `បានចាក់សោ - ត្រូវរៀនបញ្ចប់មេរៀនទី ${prevLesson?.order || 1} ជាមុនសិន។`)}
                            </span>
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Right: Actions Flow (Open Lesson + Dedicated Lesson Quiz) */}
                    <div className="flex flex-col items-stretch sm:items-end gap-1.5 shrink-0 self-stretch sm:self-auto pt-2 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800">
                      {isUnlocked ? (
                        <>
                          {/* Pedagogical Hint above the flow */}
                          <div className="flex items-center justify-center sm:justify-end gap-1 px-1 text-[10px] font-extrabold font-khmer-lesson select-none">
                            {needsStudyFirst ? (
                              <span 
                                className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/70 border border-amber-300 dark:border-amber-700/80 px-2.5 py-0.5 rounded-full shadow-2xs"
                                title={isEn ? 'Pedagogical order: Study lesson slides first, then take the Quiz' : 'លំដាប់សិក្សា ៖ រៀនសិន ចាំទៅតេស្ត'}
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" />
                                <span>{isEn ? 'Study first ➔ then take Quiz' : 'រៀនសិន ចាំទៅតេស្ត'}</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700/70 px-2 py-0.5 rounded-full shadow-2xs text-[9px] font-semibold">
                                <span>✓</span>
                                <span>{isEn ? 'Lesson reviewed • Quiz ready' : 'បានរៀនរួច • អាចធ្វើ Quiz'}</span>
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 sm:gap-2">
                            {/* Action 1: Open Lesson */}
                            <button
                              id={`btn-open-lesson-${lesson.id}`}
                              onClick={() => {
                                handleOpenLesson(lesson);
                              }}
                              className={`group/btn flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer font-khmer-lesson ${activeOpenLessonGradientClass}`}
                              title={isEn ? 'Study first, then take Quiz (Open lesson)' : 'រៀនសិន ចាំទៅតេស្ត (បើកមើលមេរៀន)'}
                            >
                              {level === 'beginner' ? (
                                <Sprout className="w-4 h-4 shrink-0 transition-colors text-current group-hover/btn:text-white" />
                              ) : level === 'intermediate' ? (
                                <PlaneTakeoff className="w-4 h-4 shrink-0 transition-colors text-current group-hover/btn:text-white" />
                              ) : (
                                <Crown className="w-4 h-4 shrink-0 transition-colors text-current group-hover/btn:text-white" />
                              )}
                              <span>{isEn ? 'Open Lesson' : 'បើកមើលមេរៀន'}</span>
                              {needsStudyFirst && (
                                <span className="ml-0.5 px-1.5 py-0.5 rounded-md bg-cyan-600 text-white text-[9px] font-extrabold uppercase tracking-wider shadow-2xs">
                                  {isEn ? 'Step 1' : 'ជំហាន ១'}
                                </span>
                              )}
                            </button>

                            <span 
                              className="text-slate-400 dark:text-slate-500 text-sm font-bold flex items-center select-none shrink-0 px-0.5"
                              title={isEn ? 'Study first -> then take Quiz' : 'រៀនសិន ចាំទៅតេស្ត'}
                            >
                              ➔
                            </span>

                            {/* Action 2: Dedicated Lesson Quiz */}
                            {needsStudyFirst ? (
                              <button
                                id={`btn-quiz-${lesson.id}`}
                                onClick={() => {
                                  setStudyFirstToast(
                                    isEn 
                                      ? `💡 Please open and study Lesson ${paddedOrder} slides first before taking Quiz!` 
                                      : `💡 សូមចុច «បើកមើលមេរៀន» ទី ${lesson.order} ជាមុនសិន មុននឹងធ្វើ Quiz (រៀនសិន ចាំទៅតេស្ត)!`
                                  );
                                  const targetBtn = document.getElementById(`btn-open-lesson-${lesson.id}`);
                                  if (targetBtn) {
                                    targetBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                                  }
                                }}
                                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2.5 rounded-xl text-xs font-bold transition-all border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer font-khmer-lesson opacity-85 shadow-none tabular-nums"
                                title={isEn ? `Study first, then take Quiz (Review Lesson ${paddedOrder} first)` : `រៀនសិន ចាំទៅតេស្ត (ត្រូវបើកមើលមេរៀនទី ${lesson.order} ជាមុនសិន)`}
                              >
                                <Lock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                                <span>{isEn ? `Quiz ${lesson.order} (Locked)` : `Quiz ទី ${lesson.order} (ជាប់សោ)`}</span>
                              </button>
                            ) : (
                              <button
                                id={`btn-quiz-${lesson.id}`}
                                onClick={() => {
                                  onClose();
                                  onStartQuizForLesson(lesson.id);
                                }}
                                className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer font-khmer-lesson tabular-nums ${quizGradientClass}`}
                                title={isEn ? `Take Quiz for Lesson ${lesson.order}` : `ធ្វើ Quiz មេរៀនទី ${lesson.order}`}
                              >
                                <HelpCircle className="w-4 h-4 text-white/95 shrink-0" />
                                <span>{isEn ? `Quiz ${lesson.order}` : `Quiz ទី ${lesson.order}`}</span>
                              </button>
                            )}
                          </div>
                        </>
                      ) : (
                        <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-300 opacity-75 text-xs font-semibold select-none cursor-not-allowed font-khmer-lesson tabular-nums">
                          <Lock className="w-3.5 h-3.5 shrink-0" />
                          <span>{isEn ? `Quiz ${lesson.order} (Locked)` : `Quiz ទី ${lesson.order} (បានចាក់សោ)`}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            });
          })())}
        </div>

        {/* Footer info */}
        <div className="p-3 sm:p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 shrink-0">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
            <span>
              {isEn 
                ? 'Complete all lessons and pass all quizzes to advance to the next level!' 
                : 'រៀនចប់មេរៀន និងប្រឡងជាប់ Quiz ទាំងអស់ដើម្បីឡើងទៅកម្រិតបន្ទាប់!'}
            </span>
          </div>

          <button
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer transition"
          >
            {isEn ? 'Close' : 'បិទ'}
          </button>
        </div>
      </div>
    </div>
  );
};
