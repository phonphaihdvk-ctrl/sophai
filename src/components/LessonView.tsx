import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  CheckCircle2, 
  Play, 
  BookOpen, 
  MessageSquare, 
  Sparkles, 
  HelpCircle, 
  X, 
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Bookmark,
  BookmarkCheck,
  Check,
  RotateCcw,
  Zap,
  Clock,
  Layers,
  Search,
  ArrowRight,
  AlertTriangle,
  Lightbulb,
  GraduationCap,
  Lock,
  ShieldCheck,
  Crown,
  QrCode,
  Headphones,
  Mic,
  Languages,
  Trophy,
  Flame,
  Award,
  Hand,
  Utensils,
  Apple,
  Leaf,
  Sprout,
  Compass,
  PlaneTakeoff,
  Hash,
  Calendar,
  CloudSun,
  TrendingUp,
  Volume2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Lesson, VocabItem, DifficultyLevel, UserProgress, EnglishTense, LessonCategory } from '../types';
import { getAllLessons } from '../utils/customContentStorage';
import { ENGLISH_TENSES } from '../data/tensesData';
import { GRAMMAR_FOUNDATIONS, GrammarFoundationItem } from '../data/grammarFoundations';
import {
  speakEnglish,
  stopSpeaking,
  subscribeAudioState,
  subscribeAudioPrefs,
  playFanfareSound,
  getVoiceType,
  setVoiceType as persistVoiceType,
  getSpeechRate,
  setSpeechRate as persistSpeechRate,
} from '../utils/audio';
import { AudioControlWithPopover, VoiceType } from './AudioControlWithPopover';
import { isLevelUnlocked, calculateLevelProgress, resolveLessonCategory, isUnrestrictedAdminOrDev, getLessonLockStatus } from '../utils/progression';
import { LearningHeader } from './LearningHeader';
import { IllustrationCard } from './IllustrationCard';
import { CuteAnimalIllustration, normalizeAnimalKey } from './CuteAnimalIllustration';
import { LevelLessonSelectModal } from './LevelLessonSelectModal';
import { LockedLevelModal } from './LockedLevelModal';
import { ErrorBoundary } from './ErrorBoundary';
import { ExitConfirmationModal } from './ExitConfirmationModal';
import { GrammarCefrLevel, GrammarLessonPlayer } from './GrammarLessonPlayer';
import { getTranslation } from '../utils/translations';
import { 
  loadLevelCardCustomizations, 
  saveLevelCardCustomizations, 
  DEFAULT_LEVEL_IMAGES,
  loadUploadedCoverImages,
  LevelCardCustomization,
  getCurrentLevelImageInfo,
  getLevelImagesList,
  cycleLevelImage
} from '../utils/levelCardThemes';
import { resolveDisplayPhonetic } from '../utils/phonetics';
import { cleanAnimalKhmer } from '../utils/quizIllustrationResolver';
import {
  isAlwaysKhmerDomain,
  isNumberDomain,
  shouldDisplayKhmer,
  formatNumberOptionWithoutKhmer,
} from '../utils/translationRules';
import {
  TIME_DAY_KH,
  MONTHS_12_MAP,
  getSeasonInfo,
} from '../utils/timeSeasonConstants';
import { SameTypeLessonModal, GroupedLesson } from './SameTypeLessonModal';
import {
  AlwaysKhCategoryBox,
  FRUIT_VEG_SUBCATEGORIES,
  FOOD_ROUTINE_SUBCATEGORIES,
  getTimeSubLessonCards,
  SubCategoryCardsModal,
} from './AlwaysKhCategoryBox';
import { TIME_VOCAB_ENGLISH_PHRASES, STRUCTURED_TIME_BY_LESSON_ID } from '../data/timeLessonsAfter08';
import { STANDARD_PHONETIC_BY_ID } from '../data/phoneticsLessons';
import { ALPHABET_SOUND_BY_VOCAB_ID } from '../data/alphabetFoundationLesson';
import { RedCloseCircleButton } from './RedCloseCircleButton';
import { VERIFIED_ANIMAL_IMAGE_MAP, TENSES_GUIDE_NEW_ICON } from '../utils/verifiedLessonVisuals';
import { WhatIsAnObjectLessonView } from './WhatIsAnObjectLessonView';
import { PronounLessonView } from './PronounLessonView';
import { ArticlesLessonView } from './ArticlesLessonView';
import { ArticlesPluralsDemoLessonView } from './ArticlesPluralsDemoLessonView';
import { isDeveloperTelegramIdentity } from '../utils/memberStorage';

const isCustomNotebookLesson = (lessonId?: string): boolean =>
  lessonId === 'lesson-what-is-an-object' ||
  lessonId === 'lesson-what-is-a-pronoun' ||
  lessonId === 'lesson-articles-part-1' ||
  lessonId === 'lesson-articles-part-2' ||
  lessonId === 'lesson-articles-part-3' ||
  lessonId === 'lesson-articles-plurals-part-1' ||
  lessonId === 'lesson-articles-plurals-part-2' ||
  lessonId === 'lesson-articles-plurals-part-3';
import {
  GeminiLiveSpeakingModal,
  GeminiSpeakingButton,
  GeminiSpeakingContext,
} from './GeminiLiveSpeakingModal';

interface LessonViewProps {
  progress: UserProgress;
  currentLevel: DifficultyLevel;
  onCompleteLesson: (lessonId: string, xpReward: number) => void;
  onStartQuizForLesson: (lessonId: string) => void;
  onToggleSaveVocab: (vocabId: string) => void;
  onToggleMasterVocab: (vocabId: string) => void;
  onStudyTimeTick?: (seconds: number) => void;
  onSelectTenseQuiz?: (tenseId: string) => void;
  onOpenCertificate?: () => void;
  onOpenPersonalQr?: () => void;
  requestedLevelModal?: DifficultyLevel | null;
  onClearRequestedLevelModal?: () => void;
  initialOpenAnimalModal?: boolean;
  onClearInitialOpenModals?: () => void;
  onNavigateToTab?: (tab: 'lessons' | 'quiz' | 'tenses' | 'flashcards' | 'dictionary' | 'achievements') => void;
  onActiveLessonChange?: (isActive: boolean) => void;
}

type HubCategory = 'all' | 'beginner' | 'intermediate' | 'advanced' | 'tenses' | 'grammar';
export type LessonCategoryFilter = 'all' | 'pronunciation' | 'vocabulary' | 'grammar' | 'conversation';

export interface LessonThemePalette {
  theme: string;
  icon: (className?: string) => React.ReactNode;
  badgeClass: string;
  borderClass: string;
  btnClass: string;
  quizBtnClass: string;
  accentHex: string;
  glowClass: string;
  textAccentClass: string;
}

// Embedded inline vector icons for lesson catalog
export const HandWaveSvg = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0" />
    <path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2" />
    <path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8" />
    <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
    <path d="M2.5 7a4 4 0 0 1 3-3" strokeWidth="1.8" />
    <path d="M1 11a7 7 0 0 1 5-5" strokeWidth="1.8" />
  </svg>
);

export const ClockSvg = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

export const UtensilsSvg = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <path d="M18 2v6a3 3 0 0 1-3 3 3 3 0 0 1-3-3V2" />
    <path d="M15 2v10" />
    <path d="M15 15v7" />
    <path d="M6 2v10a3 3 0 0 0 3 3v7" />
    <path d="M6 2c2 0 3 1.5 3 4s-1 3-3 3V2z" />
  </svg>
);

export const FruitLeafSvg = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    {/* Apple fruit with leaf & stem */}
    <path d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z" />
    <path d="M10 2c1 .5 2 2 2 5" />
  </svg>
);

export const getDynamicLessonMetadata = (lesson: Lesson, index: number) => {
  const seq = (typeof lesson.order === 'number' && lesson.order > 0 ? lesson.order - 1 : index) % 4;
  const domainIcon =
    lesson.id === 'beg-6' || lesson.id === 'int-5'
      ? (cls = 'w-4 h-4') => <Hash className={cls} />
      : lesson.id === 'beg-7' || lesson.id === 'int-6'
      ? (cls = 'w-4 h-4') => <Calendar className={cls} />
      : lesson.id === 'int-7'
      ? (cls = 'w-4 h-4') => <CloudSun className={cls} />
      : lesson.id === 'int-8'
      ? (cls = 'w-4 h-4') => <ArrowRight className={cls} />
      : lesson.id === 'adv-3'
      ? (cls = 'w-4 h-4') => <TrendingUp className={cls} />
      : lesson.id === 'adv-4'
      ? (cls = 'w-4 h-4') => <Award className={cls} />
      : lesson.id === 'foundation-az-level-1' || lesson.id.includes('-phonetics-')
      ? (cls = 'w-4 h-4') => <Volume2 className={cls} />
      : isCustomNotebookLesson(lesson.id)
      ? (cls = 'w-4 h-4') => <BookOpen className={cls} />
      : null;

  // 1. Item 01: Cyan/Sky theme
  if (seq === 0) {
    return {
      topicKh: lesson.titleKh,
      topicEn: lesson.titleEn,
      icon: domainIcon || ((cls = 'w-4 h-4') => <HandWaveSvg className={cls} />),
      badgeClass: 'border-sky-300 text-sky-700 bg-sky-50 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-800',
      borderClass: 'border-sky-300 dark:border-sky-800 hover:border-sky-400',
      cardBg: 'bg-sky-50/40 dark:bg-sky-950/20',
      glowClass: 'shadow-[0_0_12px_rgba(14,165,233,0.18)] dark:shadow-[0_0_16px_rgba(14,165,233,0.22)]',
      textAccentClass: 'text-sky-700 dark:text-sky-400',
      btnClass: 'bg-sky-600 hover:bg-sky-700 text-white shadow-sky-600/20',
      quizBtnClass: 'border-sky-300 dark:border-sky-800 bg-sky-50/40 dark:bg-sky-950/50 hover:bg-sky-100 text-sky-700 dark:text-sky-300',
      accentHex: '#0284c7',
    };
  }

  // 2. Item 02: Amber theme
  if (seq === 1) {
    return {
      topicKh: lesson.titleKh,
      topicEn: lesson.titleEn,
      icon: domainIcon || ((cls = 'w-4 h-4') => <ClockSvg className={cls} />),
      badgeClass: 'border-amber-300 text-amber-700 bg-amber-50 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800',
      borderClass: 'border-amber-300 dark:border-amber-800 hover:border-amber-400',
      cardBg: 'bg-amber-50/40 dark:bg-amber-950/20',
      glowClass: 'shadow-[0_0_12px_rgba(245,158,11,0.18)] dark:shadow-[0_0_16px_rgba(245,158,11,0.22)]',
      textAccentClass: 'text-amber-700 dark:text-amber-400',
      btnClass: 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/20',
      quizBtnClass: 'border-amber-300 dark:border-amber-800 bg-amber-50/40 dark:bg-amber-950/50 hover:bg-amber-100 text-amber-700 dark:text-amber-300',
      accentHex: '#d97706',
    };
  }

  // 3. Item 03: Purple theme
  if (seq === 2) {
    return {
      topicKh: lesson.titleKh,
      topicEn: lesson.titleEn,
      icon: domainIcon || ((cls = 'w-4 h-4') => <UtensilsSvg className={cls} />),
      badgeClass: 'border-purple-300 text-purple-700 bg-purple-50 dark:bg-purple-950/70 dark:text-purple-300 dark:border-purple-800',
      borderClass: 'border-purple-300 dark:border-purple-800 hover:border-purple-400',
      cardBg: 'bg-purple-50/40 dark:bg-purple-950/20',
      glowClass: 'shadow-[0_0_12px_rgba(168,85,247,0.18)] dark:shadow-[0_0_16px_rgba(168,85,247,0.22)]',
      textAccentClass: 'text-purple-700 dark:text-purple-400',
      btnClass: 'bg-purple-600 hover:bg-purple-700 text-white shadow-purple-600/20',
      quizBtnClass: 'border-purple-300 dark:border-purple-800 bg-purple-50/40 dark:bg-purple-950/50 hover:bg-purple-100 text-purple-700 dark:text-purple-300',
      accentHex: '#7e22ce',
    };
  }

  // 4. Item 04: Emerald theme
  return {
    topicKh: lesson.titleKh,
    topicEn: lesson.titleEn,
    icon: domainIcon || ((cls = 'w-4 h-4') => <FruitLeafSvg className={cls} />),
    badgeClass: 'border-emerald-300 text-emerald-700 bg-emerald-50 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800',
    borderClass: 'border-emerald-300 dark:border-emerald-800 hover:border-emerald-400',
    cardBg: 'bg-emerald-50/40 dark:bg-emerald-950/20',
    glowClass: 'shadow-[0_0_12px_rgba(16,185,129,0.18)] dark:shadow-[0_0_16px_rgba(16,185,129,0.22)]',
    textAccentClass: 'text-emerald-700 dark:text-emerald-400',
    btnClass: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20',
    quizBtnClass: 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/50 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-300',
    accentHex: '#047857',
  };
};

const TIME_WORD_STYLE_MAP: Record<string, { enTag: string; kh: string; badge: string }> = {
  Tomorrow: {
    enTag: 'Time Word • Future',
    kh: 'ថ្ងៃស្អែក',
    badge: 'bg-cyan-100 text-cyan-800 border-cyan-300 dark:bg-cyan-950/70 dark:text-cyan-200 dark:border-cyan-700',
  },
  Yesterday: {
    enTag: 'Time Word • Past',
    kh: 'ម្សិលមិញ',
    badge: 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-600',
  },
  Weekday: {
    enTag: 'Mon – Fri (5 Days)',
    kh: 'ថ្ងៃធ្វើការ / ថ្ងៃរៀន',
    badge: 'bg-teal-100 text-teal-800 border-teal-300 dark:bg-teal-950/70 dark:text-teal-200 dark:border-teal-700',
  },
  Weekend: {
    enTag: 'Sat – Sun (2 Days)',
    kh: 'ចុងសប្ដាហ៍',
    badge: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-400/50',
  },
};

const NUMBER_BADGE_COLORS = [
  'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/70 dark:text-sky-200 dark:border-sky-700',
  'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-700',
  'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-700',
  'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/70 dark:text-rose-200 dark:border-rose-700',
  'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/70 dark:text-purple-200 dark:border-purple-700',
  'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/70 dark:text-indigo-200 dark:border-indigo-700',
  'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/70 dark:text-teal-200 dark:border-teal-700',
  'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/70 dark:text-orange-200 dark:border-orange-700',
];

export const LessonView: React.FC<LessonViewProps> = ({
  progress,
  currentLevel,
  onCompleteLesson,
  onStartQuizForLesson,
  onToggleSaveVocab,
  onToggleMasterVocab,
  onStudyTimeTick,
  onSelectTenseQuiz,
  onOpenCertificate,
  onOpenPersonalQr,
  requestedLevelModal,
  onClearRequestedLevelModal,
  initialOpenAnimalModal,
  onClearInitialOpenModals,
  onNavigateToTab,
  onActiveLessonChange,
}) => {
  const [activeCategory, setActiveCategory] = useState<HubCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [selectedTense, setSelectedTense] = useState<EnglishTense | null>(null);
  const [selectedGrammar, setSelectedGrammar] = useState<GrammarFoundationItem | null>(null);
  const [isGrammarPlayerOpen, setIsGrammarPlayerOpen] = useState(false);
  const [activeGrammarCefrLevel, setActiveGrammarCefrLevel] = useState<GrammarCefrLevel>('A1');
  const [activeGrammarInitialCardId, setActiveGrammarInitialCardId] = useState<string | undefined>(undefined);
  const [selectedLevelForModal, setSelectedLevelForModal] = useState<DifficultyLevel | null>(null);
  const [speakingPracticeContext, setSpeakingPracticeContext] = useState<GeminiSpeakingContext | null>(null);

  const openGeminiSpeakingForLesson = (lesson: Lesson) => {
    setSpeakingPracticeContext({
      level: lesson.level,
      topic: lesson.titleEn,
      topicKh: lesson.titleKh,
      contextLabel: `Unit ${String(lesson.order).padStart(2, '0')} • ${lesson.level.toUpperCase()}`,
      sampleWords: (lesson.vocabulary || [])
        .slice(0, 8)
        .map((v) => v.english.replace(/\s*\([^)]*\)/g, '').trim())
        .filter(Boolean),
    });
  };

  const isInLesson = Boolean(selectedLesson || selectedTense || selectedGrammar || isGrammarPlayerOpen);

  useEffect(() => {
    onActiveLessonChange?.(isInLesson);
    return () => {
      onActiveLessonChange?.(false);
    };
  }, [isInLesson, onActiveLessonChange]);

  const resolveLessonGrammarMeta = (lesson: Lesson): { cefrLevel: GrammarCefrLevel; cardId: string } => {
    if (lesson.id === 'beg-1' || lesson.id === 'beg-2') {
      return { cefrLevel: 'A1', cardId: 'gram-present-simple' };
    }
    if (lesson.id === 'beg-3' || lesson.id === 'beg-4') {
      return { cefrLevel: 'A1', cardId: 'gram-articles' };
    }
    if (lesson.id === 'beg-5') {
      return { cefrLevel: 'A2', cardId: 'gram-prepositions' };
    }
    if (lesson.id === 'beg-6') {
      return { cefrLevel: 'A2', cardId: 'gram-present-continuous' };
    }
    if (lesson.level === 'beginner') {
      return { cefrLevel: 'A2', cardId: 'gram-past-simple' };
    }
    if (lesson.id === 'int-1' || lesson.id === 'int-5') {
      return { cefrLevel: 'B1', cardId: 'gram-modal-can' };
    }
    if (lesson.id === 'int-2' || lesson.id === 'int-6') {
      return { cefrLevel: 'B1', cardId: 'gram-present-perfect' };
    }
    if (lesson.id === 'int-3' || lesson.id === 'int-7' || lesson.id === 'int-8') {
      return { cefrLevel: 'B2', cardId: 'gram-passive-voice' };
    }
    return { cefrLevel: 'B2', cardId: 'gram-second-conditional' };
  };
  const [showAllLessonsCatalog, setShowAllLessonsCatalog] = useState(false);
  const [hasFinishedReading, setHasFinishedReading] = useState(false);
  const [lockedNotice, setLockedNotice] = useState<{ [key: string]: string | null }>({});
  const [completionChoiceModal, setCompletionChoiceModal] = useState<{
    lesson: Lesson;
    quizTargetId: string;
    subCategoryLabel?: string;
    nextSubTypeId?: string;
    nextSubTypeLabel?: string;
    hideQuiz?: boolean;
  } | null>(null);
  const [lessonSuccessToast, setLessonSuccessToast] = useState<{
    id: string;
    titleEn: string;
    titleKh?: string;
    xpReward: number;
  } | null>(null);

  useEffect(() => {
    if (!lessonSuccessToast) return;
    const timer = setTimeout(() => {
      setLessonSuccessToast(null);
    }, 4500);
    return () => clearTimeout(timer);
  }, [lessonSuccessToast]);

  // Automatically open Animal Category modal when returning from animal quiz or requested
  useEffect(() => {
    if (initialOpenAnimalModal) {
      try {
        const raw = localStorage.getItem('angkor_completed_subtypes_v1');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setCompletedSubTypeIds(parsed);
          }
        }
      } catch {}
      const animalLesson = LESSONS.find(l => l.id === 'beg-5') || null;
      if (animalLesson) {
        setSelectedLesson(animalLesson);
      }
      setShowAnimalCategoryModal(true);
      onClearInitialOpenModals?.();
    }
  }, [initialOpenAnimalModal, onClearInitialOpenModals]);
  
  const [lessonViewMode, setLessonViewMode] = useState<'interactive' | 'reference'>('interactive');
  const [activeVocabIndex, setActiveVocabIndex] = useState<number>(0);
  const [activeModalTab, setActiveModalTab] = useState<'vocab' | 'listening' | 'reading' | 'dialogue' | 'grammar'>('vocab');
  const [playingDialogueIndex, setPlayingDialogueIndex] = useState<number | null>(null);
  const [showExitConfirmation, setShowExitConfirmation] = useState<boolean>(false);
  const [showKhmerTranslation, setShowKhmerTranslation] = useState<boolean>(
    () => progress.appLanguage !== 'en'
  );
  const [showNumberKhmer, setShowNumberKhmer] = useState<boolean>(false);
  const prevAppLanguageRef = useRef(progress.appLanguage);
  const [speechRate, setSpeechRate] = useState<number>(() => getSpeechRate());
  const [voiceType, setVoiceType] = useState<VoiceType>(() => getVoiceType());
  const [comprehensionAnswers, setComprehensionAnswers] = useState<{ [qId: string]: string }>({});
  const [showKhmerReading, setShowKhmerReading] = useState<boolean>(false);
  const [speechFeedback, setSpeechFeedback] = useState<{ [key: string]: 'speaking' | 'success' }>({});
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [failedLessonImages, setFailedLessonImages] = useState<Record<string, boolean>>({});

  // Animal Lesson Sub-Category Selector (Land Animals, Water Animals, Reptiles)
  const [animalSubCategory, setAnimalSubCategory] = useState<'land' | 'water' | 'reptiles'>('land');
  const [showAnimalCategoryModal, setShowAnimalCategoryModal] = useState<boolean>(false);
  const [showFruitVegCategoryModal, setShowFruitVegCategoryModal] = useState<boolean>(false);
  const [fruitVegSelectedCardId, setFruitVegSelectedCardId] = useState<string>('beg-4-fruits');
  const [showFoodRoutineCategoryModal, setShowFoodRoutineCategoryModal] = useState<boolean>(false);
  const [foodRoutineSelectedCardId, setFoodRoutineSelectedCardId] = useState<string>('beg-3-food');
  const [timeModalSelectedCardId, setTimeModalSelectedCardId] = useState<string>('');
  const [activeTimeSubLessonId, setActiveTimeSubLessonId] = useState<string>('');

  // Grouped Sub-Type Modal state (e.g. Telling Time Part 1 -> Part 2 -> Quiz)
  const [selectedSubTypeFilter, setSelectedSubTypeFilter] = useState<string | null>(null);
  const [pendingGroupedLessonObj, setPendingGroupedLessonObj] = useState<Lesson | null>(null);
  const [completedSubTypeIds, setCompletedSubTypeIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('angkor_completed_subtypes_v1');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const markSubTypeCompleted = (subTypeId: string) => {
    setCompletedSubTypeIds((prev) => {
      if (prev.includes(subTypeId)) return prev;
      const next = [...prev, subTypeId];
      try {
        localStorage.setItem('angkor_completed_subtypes_v1', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const buildGroupedLessonConfig = (lesson: Lesson): GroupedLesson | null => {
    if (lesson.id === 'beg-4') {
      const lessonDone = progress.completedLessonIds.includes('beg-4');
      return {
        id: 'beg-4',
        title: lesson.titleEn,
        khTitle: lesson.titleKh,
        subTypes: [
          {
            id: 'beg-4-fruits',
            label: 'Fruits',
            khLabel: 'ផ្លែឈើស្រស់ៗ',
            countText: isEn ? '6 items' : '៦ ពាក្យ',
            done: lessonDone || completedSubTypeIds.includes('beg-4-fruits'),
          },
          {
            id: 'beg-4-vegetables',
            label: 'Vegetables',
            khLabel: 'បន្លែស្រស់ៗ',
            countText: isEn ? '4 items' : '៤ ពាក្យ',
            done: lessonDone || completedSubTypeIds.includes('beg-4-vegetables'),
          },
        ],
      };
    }

    const structuredTime = STRUCTURED_TIME_BY_LESSON_ID[lesson.id];
    if (structuredTime && structuredTime.subLessons.length >= 2) {
      const lessonDone = progress.completedLessonIds.includes(lesson.id);
      const part1 = structuredTime.subLessons[0];
      const part2 = structuredTime.subLessons[1];
      const part1Done = lessonDone || completedSubTypeIds.includes(part1.id);
      const part2Done = lessonDone || completedSubTypeIds.includes(part2.id);

      return {
        id: lesson.id,
        title: lesson.titleEn,
        khTitle: lesson.titleKh,
        enforceSequentialLock: true,
        subTypes: [
          {
            id: part1.id,
            label: part1.label,
            khLabel: part1.khLabel,
            countText: isEn
              ? `${part1.vocabIds.length} items`
              : `${toKhmerNumber(part1.vocabIds.length)} ពាក្យ`,
            done: part1Done,
          },
          {
            id: part2.id,
            label: part2.label,
            khLabel: part2.khLabel,
            countText: isEn
              ? `${part2.vocabIds.length} items`
              : `${toKhmerNumber(part2.vocabIds.length)} ពាក្យ`,
            done: part2Done,
          },
        ],
        quizStep: {
          label: 'Lesson Quiz',
          khLabel: 'តេស្តវាស់សមត្ថភាពមេរៀន (Quiz)',
          unlocked: part2Done,
        },
      };
    }

    return null;
  };

  // Filtered vocabulary list specifically for the selected animal group, sub-type group, or entire lesson
  const activeVocabularyList = useMemo(() => {
    if (!selectedLesson || !selectedLesson.vocabulary) return [];
    if (selectedLesson.id === 'beg-5' || selectedLesson.titleEn.toLowerCase().includes('animal')) {
      if (animalSubCategory === 'land') {
        return selectedLesson.vocabulary.filter(v => 
          ['dog', 'cat', 'cow', 'elephant'].includes(v.english.toLowerCase()) ||
          ['ឆ្កែ', 'ឆ្មា', 'គោ', 'ដំរី'].some(k => (v.khmerMeaning || '').includes(k))
        );
      }
      if (animalSubCategory === 'water') {
        return selectedLesson.vocabulary.filter(v => 
          ['fish', 'dolphin', 'crab', 'squid', 'octopus'].includes(v.english.toLowerCase()) ||
          ['ត្រី', 'ផ្សោត', 'ក្តាម', 'មឹក'].some(k => (v.khmerMeaning || '').includes(k))
        );
      }
      if (animalSubCategory === 'reptiles') {
        return selectedLesson.vocabulary.filter(v => 
          ['snake', 'crocodile', 'turtle'].includes(v.english.toLowerCase()) ||
          ['ពស់', 'ក្រពើ', 'អណ្តើក'].some(k => (v.khmerMeaning || '').includes(k))
        );
      }
    }
    if (selectedLesson.id === 'beg-3' && selectedSubTypeFilter) {
      if (selectedSubTypeFilter === 'sub-lesson-03-routine-time') {
        const routineVocab = selectedLesson.vocabulary.filter((v) => v.topicId === 'routine');
        if (routineVocab.length > 0) return routineVocab;
      }
      if (selectedSubTypeFilter === 'beg-3-food') {
        const foodVocab = selectedLesson.vocabulary.filter((v) => v.topicId !== 'routine');
        if (foodVocab.length > 0) return foodVocab;
      }
    }
    if (selectedLesson.id === 'beg-4' && selectedSubTypeFilter) {
      if (selectedSubTypeFilter === 'beg-4-fruits') {
        return selectedLesson.vocabulary.filter((v) =>
          ['coconut', 'mango', 'dragon fruit', 'apple', 'banana', 'orange'].includes(v.english.toLowerCase())
        );
      }
      if (selectedSubTypeFilter === 'beg-4-vegetables') {
        return selectedLesson.vocabulary.filter((v) =>
          ['carrot', 'tomato', 'cabbage', 'broccoli'].includes(v.english.toLowerCase())
        );
      }
    }
    const structuredTime = STRUCTURED_TIME_BY_LESSON_ID[selectedLesson.id];
    if (structuredTime) {
      const activeSub =
        structuredTime.subLessons.find((sub) => sub.id === activeTimeSubLessonId) ||
        structuredTime.subLessons[0];
      if (activeSub) {
        const allowedIds = new Set(activeSub.vocabIds);
        const filteredTimeVocab = selectedLesson.vocabulary.filter((v) => allowedIds.has(v.id));
        if (filteredTimeVocab.length > 0) {
          return filteredTimeVocab;
        }
      }
    }
    return selectedLesson.vocabulary;
  }, [selectedLesson, animalSubCategory, selectedSubTypeFilter, activeTimeSubLessonId]);

  // Level Card Cover Image Customization State & Image Cycling
  const [cardCustomizations, setCardCustomizations] = useState<Record<DifficultyLevel, LevelCardCustomization>>(() => loadLevelCardCustomizations());

  useEffect(() => {
    const syncCustomizations = () => {
      setCardCustomizations(loadLevelCardCustomizations());
    };
    window.addEventListener('storage', syncCustomizations);
    window.addEventListener('levelCardCustomizationsUpdated', syncCustomizations);
    return () => {
      window.removeEventListener('storage', syncCustomizations);
      window.removeEventListener('levelCardCustomizationsUpdated', syncCustomizations);
    };
  }, []);

  const getImagesList = (level: DifficultyLevel) => {
    return getLevelImagesList(level, cardCustomizations);
  };

  const getCurrentImageInfo = (level: DifficultyLevel) => {
    return getCurrentLevelImageInfo(level, cardCustomizations);
  };

  const handleCycleImage = (level: DifficultyLevel, direction: 'prev' | 'next') => {
    // If a level card is LOCKED, disable image toggle buttons (◀ ▶) and prevent changing cover images
    if (!isLevelUnlocked(level, progress)) {
      return;
    }
    const updated = cycleLevelImage(level, direction);
    setCardCustomizations(updated);
  };

  useEffect(() => {
    const unsubState = subscribeAudioState((isSpeaking) => {
      if (!isSpeaking) {
        setPlayingAudioId(null);
      }
    });
    const unsubPrefs = subscribeAudioPrefs((prefs) => {
      setSpeechRate(prefs.rate);
      setVoiceType(prefs.voice);
    });
    return () => {
      unsubState();
      unsubPrefs();
      stopSpeaking();
    };
  }, []);

  const handleChangeSpeechRate = (rate: number) => {
    setSpeechRate(rate);
    persistSpeechRate(rate);
  };

  const handleChangeVoiceType = (nextVoice: VoiceType) => {
    setVoiceType(nextVoice);
    persistVoiceType(nextVoice);
  };

  useEffect(() => {
    if (prevAppLanguageRef.current !== progress.appLanguage) {
      prevAppLanguageRef.current = progress.appLanguage;
      const khOn = progress.appLanguage !== 'en';
      setShowKhmerTranslation(khOn);
      setShowNumberKhmer(khOn);
    }
  }, [progress.appLanguage]);

  const handleToggleAudio = async (audioId: string, text: string, rate?: number, voice?: VoiceType) => {
    if (playingAudioId === audioId) {
      stopSpeaking();
      setPlayingAudioId(null);
      return;
    }
    stopSpeaking();
    setPlayingAudioId(audioId);
    await speakEnglish(text, rate ?? speechRate ?? progress.speechRate, voice ?? voiceType);
    setPlayingAudioId(null);
  };

  const toKhmerNumber = (num: number | string): string => {
    const khmerDigits = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩'];
    return String(num).replace(/[0-9]/g, (d) => khmerDigits[parseInt(d, 10)]);
  };

  const t = getTranslation(progress.appLanguage);
  const isEn = progress.appLanguage === 'en';

  useEffect(() => {
    if (requestedLevelModal) {
      setSelectedLevelForModal(requestedLevelModal);
      onClearRequestedLevelModal?.();
    }
  }, [requestedLevelModal, onClearRequestedLevelModal]);

  const handleOpenLesson = (
    lesson: Lesson,
    defaultAnimalGroup?: 'land' | 'water' | 'reptiles',
    defaultSubTypeId?: string
  ) => {
    try {
      if (!lesson || !lesson.id) {
        console.warn('Attempted to open null or invalid lesson');
        return;
      }

      if (lesson.id === 'beg-3' && !defaultSubTypeId) {
        setFoodRoutineSelectedCardId('beg-3-food');
        setShowFoodRoutineCategoryModal(true);
        return;
      }

      if (lesson.id === 'beg-4' && !defaultSubTypeId) {
        setFruitVegSelectedCardId('beg-4-fruits');
        setShowFruitVegCategoryModal(true);
        return;
      }

      const hasStructuredTime = Boolean(STRUCTURED_TIME_BY_LESSON_ID[lesson.id]);
      if (hasStructuredTime && !defaultSubTypeId) {
        setTimeModalSelectedCardId(STRUCTURED_TIME_BY_LESSON_ID[lesson.id]?.subLessons[0]?.id || '');
        setPendingGroupedLessonObj(lesson);
        return;
      }

      setPendingGroupedLessonObj(null);
      setShowFruitVegCategoryModal(false);
      setShowFoodRoutineCategoryModal(false);
      setSelectedSubTypeFilter(defaultSubTypeId || null);
      const initialTimeSubId = hasStructuredTime
        ? defaultSubTypeId || STRUCTURED_TIME_BY_LESSON_ID[lesson.id]?.subLessons[0]?.id || ''
        : '';
      setActiveTimeSubLessonId(initialTimeSubId);
      const isPhonetics = lesson.category === 'pronunciation' || lesson.id.includes('-phonetics-');
      setSelectedLesson(lesson);
      setActiveVocabIndex(0);
      setLessonViewMode('interactive');
      setActiveModalTab('vocab');
      setHasFinishedReading(false);
      setComprehensionAnswers({});
      setShowKhmerReading(false);
      setShowNumberKhmer(false);
      setShowKhmerTranslation(isPhonetics ? false : !isEn);
      setShowExitConfirmation(false);

      if (lesson.id === 'beg-5' || lesson.titleEn.toLowerCase().includes('animal')) {
        try {
          const raw = localStorage.getItem('angkor_completed_subtypes_v1');
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              setCompletedSubTypeIds(parsed);
            }
          }
        } catch {}
        const inferredGroup: 'land' | 'water' | 'reptiles' | undefined =
          defaultAnimalGroup ||
          (defaultSubTypeId === 'beg-5-land'
            ? 'land'
            : defaultSubTypeId === 'beg-5-water'
            ? 'water'
            : defaultSubTypeId === 'beg-5-reptiles'
            ? 'reptiles'
            : undefined);
        if (inferredGroup) {
          setAnimalSubCategory(inferredGroup);
          setShowAnimalCategoryModal(false);
        } else {
          setAnimalSubCategory('land');
          setShowAnimalCategoryModal(true);
        }
      }
    } catch (err) {
      console.error('Error opening lesson:', err);
    }
  };

  const [lessonsList, setLessonsList] = useState<Lesson[]>(() => {
    try {
      return getAllLessons();
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      setLessonsList(getAllLessons());
    } catch (err) {
      console.warn('Lesson list mount warning:', err);
    }
  }, []);

  const LESSONS = lessonsList;
  const beginnerLessons = LESSONS.filter((l) => l.level === 'beginner');
  const intermediateLessons = LESSONS.filter((l) => l.level === 'intermediate');
  const advancedLessons = LESSONS.filter((l) => l.level === 'advanced');

  const searchLower = searchQuery.trim().toLowerCase();

  // Search filter without category restriction
  const matchSearchOnly = (l: Lesson) => {
    if (!searchLower) return true;
    return (
      (l.titleEn && l.titleEn.toLowerCase().includes(searchLower)) ||
      (l.titleKh && l.titleKh.toLowerCase().includes(searchLower)) ||
      (l.descriptionKh && l.descriptionKh.toLowerCase().includes(searchLower)) ||
      (l.vocabulary &&
        l.vocabulary.some(
          (v) =>
            (v.english && v.english.toLowerCase().includes(searchLower)) ||
            (v.khmerMeaning && v.khmerMeaning.toLowerCase().includes(searchLower))
        )) ||
      (l.dialogue &&
        l.dialogue.some(
          (d) =>
            (d.english && d.english.toLowerCase().includes(searchLower)) ||
            (d.khmer && d.khmer.toLowerCase().includes(searchLower))
        )) ||
      (l.grammar &&
        ((l.grammar.titleEn && l.grammar.titleEn.toLowerCase().includes(searchLower)) ||
          (l.grammar.titleKh && l.grammar.titleKh.toLowerCase().includes(searchLower)) ||
          (l.grammar.explanationKh && l.grammar.explanationKh.toLowerCase().includes(searchLower))))
    );
  };

  const filteredBeginner = beginnerLessons.filter(matchSearchOnly);
  const filteredIntermediate = intermediateLessons.filter(matchSearchOnly);
  const filteredAdvanced = advancedLessons.filter(matchSearchOnly);

  const filteredTenses = ENGLISH_TENSES.filter(
    (t) =>
      !searchQuery ||
      t.tenseNameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.tenseNameKh.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.formulaPositive.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredGrammar = GRAMMAR_FOUNDATIONS.filter(
    (g) =>
      !searchQuery ||
      g.titleEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.titleKh.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.summaryKh.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const userRole = progress.activeViewRole || progress.role || 'Student';
  const isDeveloperQuizBypass =
    userRole.toLowerCase() === 'developer' ||
    isDeveloperTelegramIdentity({
      username: progress.userName,
      identifier: progress.userIdentifier || progress.email,
    });
  const canBypassLock =
    isUnrestrictedAdminOrDev(progress) ||
    isDeveloperQuizBypass ||
    ['admin', 'teacher', 'developer', 'creator'].includes(userRole?.toLowerCase());
  const lessonStudyScrollRef = useRef<HTMLDivElement>(null);

  const begUnlocked = canBypassLock || isLevelUnlocked('beginner', progress);
  const begStats = calculateLevelProgress('beginner', progress);

  const intUnlocked = canBypassLock || isLevelUnlocked('intermediate', progress);
  const intStats = calculateLevelProgress('intermediate', progress);

  const advUnlocked = canBypassLock || isLevelUnlocked('advanced', progress);
  const advStats = calculateLevelProgress('advanced', progress);

  const getLevelProgressVisuals = (percentage: number) => {
    if (percentage >= 100) {
      return {
        bar: 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.7)] animate-pulse',
        badge: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border-emerald-300/40 dark:border-emerald-500/30',
      };
    }
    if (percentage >= 70) {
      return {
        bar: 'bg-gradient-to-r from-purple-500 to-pink-500',
        badge: 'bg-purple-500/10 text-purple-600 dark:text-purple-300 border-purple-300/40 dark:border-purple-500/30',
      };
    }
    if (percentage >= 30) {
      return {
        bar: 'bg-amber-500',
        badge: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-300/40 dark:border-amber-500/30',
      };
    }
    return {
      bar: 'bg-sky-500',
      badge: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-300/40 dark:border-sky-500/30',
    };
  };

  const begProgressVisuals = getLevelProgressVisuals(begStats.percentage);
  const intProgressVisuals = getLevelProgressVisuals(intStats.percentage);
  const advProgressVisuals = getLevelProgressVisuals(advStats.percentage);

  // Hide certificate reminder/banner completely until at least one level reaches 100% completion
  const hasLevelCompleted100 = (begStats.percentage >= 100) || (intStats.percentage >= 100) || (advStats.percentage >= 100);

  // Expandable dropdown state for the 3 Level Cards (Requirement 6)
  const [expandedLevels, setExpandedLevels] = useState<{
    beginner: boolean;
    intermediate: boolean;
    advanced: boolean;
  }>({
    beginner: false,
    intermediate: false,
    advanced: false,
  });

  const [lockedModalLevel, setLockedModalLevel] = useState<DifficultyLevel | null>(null);

  const handleShowLockedModal = (level: DifficultyLevel) => {
    if (canBypassLock) return;
    setLockedModalLevel(level);
  };

  const toggleLevelDropdown = (level: DifficultyLevel, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    if (!canBypassLock) {
      if (level === 'intermediate' && !intUnlocked) {
        handleShowLockedModal('intermediate');
        return;
      }
      if (level === 'advanced' && !advUnlocked) {
        handleShowLockedModal('advanced');
        return;
      }
    }
    setExpandedLevels((prev) => ({
      ...prev,
      [level]: !prev[level],
    }));
  };

  // Card click navigation logic (seamlessly opens lesson selection modal)
  const handleCardSelect = (level: DifficultyLevel) => {
    if (!canBypassLock) {
      if (level === 'intermediate' && !intUnlocked) {
        handleShowLockedModal('intermediate');
        return;
      }
      if (level === 'advanced' && !advUnlocked) {
        handleShowLockedModal('advanced');
        return;
      }
    }
    setSelectedLevelForModal(level);
  };

  const handlePlayAudio = async (text: string, rateOverride?: number, voiceOverride?: VoiceType) => {
    await speakEnglish(text, rateOverride ?? speechRate ?? progress.speechRate, voiceOverride ?? voiceType);
  };

  const handlePlayAllDialogue = async (lesson: Lesson, rateOverride?: number, voiceOverride?: VoiceType) => {
    if (!lesson.dialogue || lesson.dialogue.length === 0) return;
    for (let i = 0; i < lesson.dialogue.length; i++) {
      setPlayingDialogueIndex(i);
      await speakEnglish(
        lesson.dialogue[i].english,
        rateOverride ?? speechRate ?? progress.speechRate,
        voiceOverride ?? voiceType
      );
      await new Promise((res) => setTimeout(res, 600));
    }
    setPlayingDialogueIndex(null);
  };

  const totalLessonsCount = LESSONS.length + ENGLISH_TENSES.length + GRAMMAR_FOUNDATIONS.length;

  const isLessonUnlocked = (lesson: Lesson, levelLessons: Lesson[]): boolean => {
    const list = levelLessons && levelLessons.length > 0
      ? levelLessons
      : (lesson.level === 'intermediate' ? intermediateLessons : lesson.level === 'advanced' ? advancedLessons : beginnerLessons);
    return getLessonLockStatus(lesson, list, progress).isUnlocked;
  };

  const renderSubjectCard = (
    lesson: Lesson,
    indexOrTheme?: number | { badgeClass?: string; borderClass?: string; btnClass?: string; quizBtnClass?: string },
    levelLessons?: Lesson[]
  ) => {
    const defaultList = lesson.level === 'intermediate' ? intermediateLessons : lesson.level === 'advanced' ? advancedLessons : beginnerLessons;
    const list = levelLessons || defaultList;
    const index = typeof indexOrTheme === 'number' ? indexOrTheme : Math.max(0, list.findIndex((l) => l.id === lesson.id));
    const isCompleted = progress.completedLessonIds.includes(lesson.id);
    const lockStatus = getLessonLockStatus(lesson, list, progress);
    const isUnlocked = lockStatus.isUnlocked;
    const dynamicMeta = getDynamicLessonMetadata(lesson, index);
    const meta = typeof indexOrTheme === 'object' && indexOrTheme !== null
      ? { ...dynamicMeta, ...indexOrTheme }
      : dynamicMeta;
    const prevLesson = lockStatus.prevLesson;

    return (
      <motion.div
        key={lesson.id}
        whileHover={{ y: isUnlocked ? -2 : 0 }}
        transition={{ duration: 0.15 }}
        className={`bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl p-3 sm:p-4 border transition-all duration-200 flex flex-col justify-between shadow-xs ${
          isUnlocked
            ? `${meta.borderClass} ${meta.cardBg || ''} hover:shadow-md`
            : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 opacity-50 pointer-events-none'
        }`}
      >
        <div>
          {/* Top Bar: Topic Badge, Category Pill & XP Tag */}
          <div className="flex items-center justify-between gap-1.5 sm:gap-2 mb-2 sm:mb-2.5 flex-wrap">
            <div className="flex items-center gap-1.5 flex-wrap min-w-0">
              <span className={`inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-lg border ${isEn ? 'font-sans' : 'font-khmer'} ${isUnlocked ? meta.badgeClass : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'}`}>
                <span className="shrink-0">{meta.icon('w-3.5 h-3.5 ' + (isUnlocked ? meta.textAccentClass : 'text-slate-400'))}</span>
                <span className="line-clamp-1">{isEn ? meta.topicEn : meta.topicKh}</span>
              </span>

              {/* Clean Category Pill */}
              <span className={`inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${
                lesson.category === 'pronunciation'
                  ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-800'
                  : lesson.category === 'vocabulary'
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800'
                  : lesson.category === 'grammar'
                  ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200/80 dark:border-purple-800'
                  : 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border-sky-200/80 dark:border-sky-800'
              }`}>
                <span>{lesson.category === 'pronunciation' ? '🗣️' : lesson.category === 'vocabulary' ? '📚' : lesson.category === 'grammar' ? '📝' : '💬'}</span>
                <span>{lesson.category === 'pronunciation' ? (isEn ? 'Pronunciation' : 'ការបញ្ចេញសំឡេង') : lesson.category === 'vocabulary' ? (isEn ? 'Vocab' : 'ពាក្យ') : lesson.category === 'grammar' ? (isEn ? 'Grammar' : 'វេយ្យាករណ៍') : (isEn ? 'Dialogue' : 'សន្ទនា')}</span>
              </span>
            </div>

            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 ml-auto">
              <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 px-1.5 py-0.5 rounded-md">
                +{lesson.xpReward} XP
              </span>
              {isCompleted ? (
                <span className={`flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-800 px-1.5 py-0.5 rounded-md ${isEn ? 'font-sans' : 'font-khmer'}`}>
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>{isEn ? 'Completed' : 'បានរៀនចប់'}</span>
                </span>
              ) : null}
            </div>
          </div>

          {/* Lesson Order Index */}
          <div className={`text-[10px] font-bold uppercase tracking-wider mb-0.5 ${isUnlocked ? meta.textAccentClass : 'text-slate-400'} ${isEn ? 'font-sans' : 'font-khmer'}`}>
            {isEn ? `Unit ${String(lesson.order).padStart(2, '0')}` : `មេរៀនទី ${String(lesson.order).padStart(2, '0')} (Unit ${lesson.order})`}
          </div>

          {/* Title in English & Khmer */}
          <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base mb-0.5 leading-snug">
            <span className="line-clamp-1">{lesson.titleEn}</span>
          </h3>
          {!isEn && (
            <h4 className="font-khmer text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1 leading-relaxed line-clamp-1">
              {lesson.titleKh}
            </h4>
          )}

          <p className={`text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2 mb-2 ${isEn ? 'font-sans' : 'font-khmer'}`}>
            {isEn ? (lesson.descriptionEn || lesson.titleEn) : lesson.descriptionKh}
          </p>

          {!isUnlocked && (lockStatus.reasonEn || prevLesson) && (
            <div className="mb-2 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 text-[10px] text-slate-600 dark:text-slate-300 font-khmer-lesson">
              <span className="text-xs">🔒</span>
              <span className="line-clamp-2">
                {isEn
                  ? (lockStatus.reasonEn || `Locked - Complete Lesson ${String(prevLesson?.order || 1).padStart(2, '0')} first`)
                  : (lockStatus.reasonKh || `បានចាក់សោ - ត្រូវរៀនចប់មេរៀនទី ${prevLesson?.order || 1} ជាមុនសិន`)}
              </span>
            </div>
          )}

          {/* Content Breakdown Chips */}
          <div className={`flex flex-wrap gap-1 mb-2 text-[10px] text-slate-600 dark:text-slate-300 ${isEn ? 'font-sans' : 'font-khmer'}`}>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-slate-100/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700 font-medium">
              <BookOpen className="w-3 h-3 text-slate-500" />
              <span>{lesson.vocabulary.length} {isEn ? 'Vocab' : 'ពាក្យ'}</span>
            </span>
            {lesson.dialogue && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-slate-100/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700 font-medium">
                <MessageSquare className="w-3 h-3 text-slate-500" />
                <span>{isEn ? 'Dialogue' : 'សន្ទនា'}</span>
              </span>
            )}
            {lesson.grammar && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-slate-100/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700 font-medium">
                <Sparkles className="w-3 h-3 text-amber-500" />
                <span>{isEn ? 'Grammar' : 'វេយ្យាករណ៍'}</span>
              </span>
            )}
          </div>
        </div>

          {/* Dual Action Buttons (+ Gemini Speaking Button on Conversation/Pronunciation Lessons) */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
          {isUnlocked ? (
            <>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  id={`btn-open-lesson-${lesson.id}`}
                  onClick={() => handleOpenLesson(lesson)}
                  className={`w-full inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg ${meta.btnClass} text-xs font-bold transition-all cursor-pointer shadow-xs hover:shadow-md font-khmer`}
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.studyLesson}</span>
                </button>

                <button
                  id={`btn-quiz-lesson-${lesson.id}`}
                  onClick={() => {
                    if (lesson.id === 'beg-5' || lesson.titleEn.toLowerCase().includes('animal')) {
                      handleOpenLesson(lesson);
                      setShowAnimalCategoryModal(true);
                    } else {
                      onStartQuizForLesson(lesson.id);
                    }
                  }}
                  className={`w-full inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border ${meta.quizBtnClass} text-xs font-bold transition-all cursor-pointer hover:shadow-xs font-khmer`}
                >
                  <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.takeQuiz}</span>
                </button>
              </div>

              {(lesson.category === 'conversation' ||
                lesson.category === 'pronunciation' ||
                Boolean(lesson.dialogue && lesson.dialogue.length > 0)) && (
                <GeminiSpeakingButton
                  id={`btn-card-gemini-speaking-${lesson.id}`}
                  compact
                  isEn={isEn}
                  className="w-full"
                  onClick={(e) => {
                    e.stopPropagation();
                    openGeminiSpeakingForLesson(lesson);
                  }}
                />
              )}
            </>
          ) : (
            <div className="flex items-center justify-center w-full">
              <div className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700 text-xs font-semibold select-none cursor-not-allowed w-full">
                🔒 Locked
              </div>
            </div>
          )}
        </div>
      </motion.div>
    );
  };

  return (
    <section className="w-full min-h-screen bg-transparent space-y-4 sm:space-y-6">
      {/* Toast Notification on Lesson Completion (No Quiz Redirect, Clean Return to Catalog) */}
      {lessonSuccessToast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-60 max-w-md w-[92%] sm:w-auto px-4 py-3 rounded-2xl bg-emerald-600 dark:bg-emerald-700 text-white shadow-2xl flex items-center justify-between gap-3 border border-emerald-400 dark:border-emerald-500 animate-in slide-in-from-top-4 duration-300">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-lg shrink-0">
              🎉
            </div>
            <div>
              <p className="text-xs sm:text-sm font-black">
                {isEn ? 'Lesson Completed!' : 'មេរៀនត្រូវបានបញ្ចប់!'}
              </p>
              <p className="text-[11px] text-emerald-100 font-medium">
                {isEn ? lessonSuccessToast.titleEn : (lessonSuccessToast.titleKh || lessonSuccessToast.titleEn)} • +{lessonSuccessToast.xpReward} XP
              </p>
            </div>
          </div>
          <RedCloseCircleButton
            size="sm"
            onClick={() => setLessonSuccessToast(null)}
            label={isEn ? 'Close' : 'បិទ'}
          />
        </div>
      )}
      
      {/* Spacious Non-cramped Header: Search Bar & Total Completed Lessons Statistics */}
      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-700/80 p-4 sm:p-5 shadow-sm space-y-3.5 font-khmer">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200/80 dark:border-indigo-700/60 flex items-center justify-center text-2xl shrink-0 shadow-2xs">
              📚
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                {t.appTitle}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.appSubtitle}
              </p>
            </div>
          </div>

          {/* Clean Non-cramped Completed Lessons Statistics */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-700/60 flex items-center gap-2 shadow-2xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div className="text-xs">
                <span className="text-slate-500 dark:text-slate-300 font-normal">{t.completedLessonsCount}: </span>
                <span className="font-extrabold text-emerald-800 dark:text-emerald-300 font-mono tabular-nums">
                  {progress.completedLessonIds.length} / {LESSONS.length}
                </span>
                <span className="ml-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                  ({Math.round((progress.completedLessonIds.length / LESSONS.length) * 100)}%)
                </span>
              </div>
            </div>

            <div className="px-3.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-700/60 flex items-center gap-2 shadow-2xs">
              <Zap className="w-4 h-4 text-amber-500 dark:text-amber-400 shrink-0" />
              <div className="text-xs">
                <span className="text-slate-500 dark:text-slate-300 font-normal">{isEn ? 'Points' : 'ពិន្ទុសរុប'}: </span>
                <span className="font-extrabold text-indigo-900 dark:text-indigo-200 font-mono tabular-nums">{progress.xp || progress.totalPoints || 0} XP</span>
              </div>
            </div>
          </div>
        </div>

        {/* Clean, Fully Functional Search Bar with Clear (X) Button */}
        <div className="flex items-center gap-2 w-full">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 dark:text-sky-400/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="lesson-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-50/80 hover:bg-slate-100/80 focus:bg-white dark:bg-slate-900/90 dark:hover:bg-slate-900 dark:focus:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 backdrop-blur-md text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 dark:focus:ring-sky-500/40 dark:focus:border-sky-400/70 font-khmer shadow-2xs transition"
            />
            {searchQuery && (
              <button
                type="button"
                id="btn-search-clear-inline"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-200/80 hover:bg-rose-100 text-slate-600 hover:text-rose-600 dark:bg-slate-800/90 dark:hover:bg-rose-950/60 dark:text-slate-300 dark:hover:text-rose-300 border border-slate-300/60 dark:border-slate-700/80 flex items-center justify-center cursor-pointer transition shadow-2xs"
                title={t.searchClear}
                aria-label="Clear search input"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {searchQuery && (
            <button
              type="button"
              id="btn-search-clear-dedicated"
              onClick={() => setSearchQuery('')}
              className="px-3 py-2.5 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-100/90 hover:bg-rose-50 hover:border-rose-200 text-slate-700 hover:text-rose-600 dark:bg-slate-900/90 dark:hover:bg-rose-950/50 dark:text-slate-200 dark:hover:text-rose-300 dark:hover:border-rose-500/40 backdrop-blur-md text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs shrink-0"
              title={t.searchClear}
            >
              <X className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400" />
              <span>{t.searchClear}</span>
            </button>
          )}
        </div>

        {/* Search Results Summary Box */}
        {searchQuery.trim() !== '' && (
          <div className="p-3.5 sm:p-4 rounded-2xl bg-indigo-50/85 dark:bg-slate-900/90 backdrop-blur-md border border-indigo-200/90 dark:border-slate-700/80 shadow-xs dark:shadow-xl dark:shadow-slate-950/40 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-indigo-600 dark:text-sky-400 shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
                  {t.searchResultsFor} <span className="text-indigo-700 dark:text-sky-300">"{searchQuery}"</span>
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-200/80 dark:bg-sky-500/20 text-indigo-900 dark:text-sky-300 border border-indigo-300/60 dark:border-sky-400/30 font-mono font-bold">
                  {filteredBeginner.length + filteredIntermediate.length + filteredAdvanced.length + filteredTenses.length} {t.foundMatches}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-200/75 hover:bg-rose-100 text-slate-700 hover:text-rose-700 dark:bg-slate-800/90 dark:hover:bg-rose-950/60 dark:text-slate-300 dark:hover:text-rose-300 border border-slate-300/70 dark:border-slate-700/80 transition cursor-pointer"
              >
                <span>{t.searchClear} (✕)</span>
              </button>
            </div>

            {filteredBeginner.length + filteredIntermediate.length + filteredAdvanced.length + filteredTenses.length === 0 ? (
              <div className="text-center py-5 px-3 rounded-xl bg-white/70 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 text-slate-700 dark:text-sky-300 text-xs sm:text-sm font-medium font-khmer">
                {t.noResultsFound} <span className="font-bold text-slate-900 dark:text-slate-100">"{searchQuery}"</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {[...filteredBeginner, ...filteredIntermediate, ...filteredAdvanced].slice(0, 9).map((l) => {
                  const levelList = l.level === 'intermediate' ? intermediateLessons : l.level === 'advanced' ? advancedLessons : beginnerLessons;
                  const unlocked = isLevelUnlocked(l.level, progress) && isLessonUnlocked(l, levelList);
                  return (
                    <div
                      key={l.id}
                      className="p-2.5 rounded-xl border border-indigo-100 dark:border-slate-700/80 bg-white dark:bg-slate-800/90 hover:border-indigo-300 dark:hover:border-sky-500/60 hover:shadow-xs transition flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full uppercase ${
                            l.level === 'beginner' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border dark:border-emerald-700/50' :
                            l.level === 'intermediate' ? 'bg-blue-100 text-blue-800 dark:bg-sky-950/70 dark:text-sky-300 dark:border dark:border-sky-700/50' : 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 dark:border dark:border-rose-700/50'
                          }`}>
                            {l.level}
                          </span>
                          <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                            {l.titleEn}
                          </span>
                        </div>
                        {!isEn && (
                          <div className="text-[11px] text-slate-600 dark:text-slate-300 font-khmer truncate">
                            {l.titleKh}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={!unlocked}
                          onClick={() => {
                            if (unlocked) {
                              handleOpenLesson(l);
                            } else {
                              handleShowLockedModal(l.level as DifficultyLevel);
                            }
                          }}
                          className={`px-2.5 py-1 rounded-lg text-white text-xs font-bold transition shadow-2xs ${
                            unlocked ? 'bg-indigo-600 hover:bg-indigo-700 dark:bg-sky-600 dark:hover:bg-sky-500 cursor-pointer' : 'bg-slate-300 dark:bg-slate-700 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          {unlocked ? t.studyLesson : (isEn ? 'Locked' : 'ចាក់សោ')}
                        </button>
                        <button
                          type="button"
                          disabled={!unlocked}
                          onClick={() => {
                            if (unlocked) {
                              onStartQuizForLesson(l.id);
                            } else {
                              handleShowLockedModal(l.level as DifficultyLevel);
                            }
                          }}
                          className={`px-2 py-1 rounded-lg border text-xs font-bold transition ${
                            unlocked 
                              ? 'border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/80 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-100 cursor-pointer' 
                              : 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          {t.takeQuiz}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Graduation Certificate Notice - Hidden completely until at least one level reaches 100% */}
      {hasLevelCompleted100 && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-amber-50 via-amber-50/80 to-emerald-50/60 dark:from-slate-900 dark:via-indigo-950/80 dark:to-slate-900 border border-amber-300 dark:border-amber-500/40 sm:flex sm:items-center sm:justify-between gap-4 shadow-2xs font-khmer">
          <div className="flex items-center gap-3 mb-2.5 sm:mb-0">
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/80 border border-amber-200 dark:border-amber-600/50 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0 shadow-2xs text-xl">
              🎓
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-slate-100">
                  {t.certBannerTitle}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-200/80 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-600/50 font-mono">
                  100% Certificate
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                {t.certBannerDesc}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenCertificate?.()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold font-khmer shadow-xs hover:shadow-md transition-all cursor-pointer active:scale-95 shrink-0"
          >
            <GraduationCap className="w-4 h-4" />
            <span>{t.viewCertificate}</span>
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MAIN 3 LEVEL CARDS (កាតកម្រិតទាំង ៣ - Beginner, Intermediate, Advanced) */}
      {/* ========================================================================= */}
      <div className="space-y-4 sm:space-y-5">
        {/* 3 Level Modular Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4.5">
            {/* 1. Beginner Level Card */}
            <div 
              id="card-level-beginner"
              onClick={() => handleCardSelect('beginner')}
              className="rounded-2xl sm:rounded-3xl border-2 border-emerald-400 dark:border-emerald-600 bg-gradient-to-b from-emerald-50/40 via-white/95 to-white/95 dark:from-slate-900/95 dark:via-slate-900/95 dark:to-slate-900/95 shadow-sm flex flex-col justify-between hover:shadow-lg transition-all cursor-pointer group animate-card-glow-beginner overflow-hidden"
            >
              <div>
                {/* 2D Vector Illustration Header - Full width across the top of card */}
                <div className="relative w-full h-[180px] overflow-hidden bg-slate-900">
                  <img 
                    src={getCurrentImageInfo('beginner').url} 
                    alt="Beginner level cover" 
                    className="w-full h-[180px] object-cover rounded-t-2xl sm:rounded-t-3xl group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none" />
                  
                  {/* Top overlay: CEFR tag area with navigation arrows (◀ ▶) & Lessons Count */}
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none z-20">
                    <div className="flex items-center gap-1.5 pointer-events-auto">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-600/85 text-white text-[10px] font-semibold font-mono border border-emerald-300/30 backdrop-blur-sm shadow-sm">
                        CEFR A1 - A2
                      </span>

                      {/* Small, elegant left/right navigation arrows (◀ ▶) */}
                      <div 
                        className={`flex items-center gap-0.5 px-1 py-0.5 rounded-full border border-white/25 shadow-sm transition-all duration-200 ${
                          begUnlocked 
                            ? 'bg-black/50 hover:bg-black/70 backdrop-blur-md' 
                            : 'bg-black/30 backdrop-blur-xs opacity-40 cursor-not-allowed'
                        }`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          disabled={!begUnlocked}
                          aria-label="Previous Cover Image"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (begUnlocked) handleCycleImage('beginner', 'prev');
                          }}
                          className={`w-4.5 h-4.5 rounded-full flex items-center justify-center text-white/80 transition-all duration-150 ${
                            begUnlocked 
                              ? 'hover:text-white hover:bg-white/20 active:scale-90 hover:shadow-[0_0_8px_rgba(255,255,255,0.7)] cursor-pointer' 
                              : 'opacity-40 cursor-not-allowed'
                          }`}
                          title={begUnlocked ? (isEn ? 'Previous cover image' : 'រូបភាពមុន') : (isEn ? 'Beginner level is locked' : 'កម្រិតដំបូងត្រូវបានចាក់សោ')}
                        >
                          <ChevronLeft className="w-3 h-3 shrink-0" />
                        </button>
                        <span className="w-px h-2.5 bg-white/25" />
                        <button
                          type="button"
                          disabled={!begUnlocked}
                          aria-label="Next Cover Image"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (begUnlocked) handleCycleImage('beginner', 'next');
                          }}
                          className={`w-4.5 h-4.5 rounded-full flex items-center justify-center text-white/80 transition-all duration-150 ${
                            begUnlocked 
                              ? 'hover:text-white hover:bg-white/20 active:scale-90 hover:shadow-[0_0_8px_rgba(255,255,255,0.7)] cursor-pointer' 
                              : 'opacity-40 cursor-not-allowed'
                          }`}
                          title={begUnlocked ? (isEn ? 'Next cover image' : 'រូបភាពបន្ទាប់') : (isEn ? 'Beginner level is locked' : 'កម្រិតដំបូងត្រូវបានចាក់សោ')}
                        >
                          <ChevronRight className="w-3 h-3 shrink-0" />
                        </button>
                      </div>
                    </div>

                    <span className="text-[10px] font-medium text-white bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-500 animate-gradient-x shadow-md backdrop-blur-md border border-white/20 px-2 py-0.5 rounded-full font-khmer shrink-0 pointer-events-auto">
                      {begStats.completedLessons}/{begStats.totalLessons} {isEn ? 'Lessons' : 'មេរៀន'}
                    </span>
                  </div>

                  {/* Bottom overlay badge */}
                  <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-white text-[11px] pointer-events-none">
                    <span className="font-bold font-khmer text-white drop-shadow-md text-[11px] truncate max-w-[170px]">
                      {isEn ? getCurrentImageInfo('beginner').titleEn : getCurrentImageInfo('beginner').titleKh}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-teal-500 to-emerald-400 text-white text-[10px] font-medium shadow-sm animate-shimmer border border-teal-200/30 shrink-0">
                      VIP Tier 1
                    </span>
                  </div>
                </div>

                {/* Card Inner Body: Deep dark surface #1E293B / #0F172A in Dark Mode */}
                <div className="px-4 pt-4 pb-1 sm:px-5 sm:pt-5 sm:pb-1.5 bg-transparent">
                  {/* Green Theme Header */}
                  <div className="rounded-xl p-2.5 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white shadow-xs flex items-center justify-between mb-3 border border-emerald-400/40">
                    <span className="text-xs font-bold font-khmer text-white">
                      {isEn ? 'Beginner Level' : 'កម្រិតដំបូង'}
                    </span>
                    <span className="text-[10px] font-mono text-emerald-100 font-semibold">
                      {begStats.completedLessons}/{begStats.totalLessons} {isEn ? 'Lessons' : 'មេរៀន'}
                    </span>
                  </div>

                  {/* Animated Floating Study Icon + Title */}
                  <div className="flex items-center gap-3 mb-2.5">
                    <div className="relative shrink-0">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500/90 via-teal-500/80 to-emerald-400/90 backdrop-blur-md text-white flex items-center justify-center shadow-lg shadow-emerald-500/30 animate-float-study border border-white/35">
                        <Sprout className="w-6 h-6 text-emerald-100 drop-shadow-xs" />
                      </div>
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white text-base font-khmer group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                        <span>{isEn ? 'Green Card: Beginner Level' : 'កាតបៃតង ៖ កម្រិតដំបូង'}</span>
                      </h3>
                      <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 font-sans">
                        Beginner Foundation (VIP Tier 1)
                      </div>
                    </div>
                  </div>

                  <p className="font-khmer text-xs text-slate-600 dark:text-slate-200 line-clamp-2 mb-2.5">
                    {isEn ? 'Everyday vocabulary, essential daily expressions, and A1–A2 grammar foundations.' : 'វាក្យសព្ទប្រចាំថ្ងៃ ការសន្ទនាទូទៅ និងមូលដ្ឋានវេយ្យាករណ៍ A1–A2។'}
                  </p>

                  {/* Topic Tags */}
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/80">
                      Core Vocabulary
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/80">
                      Daily Conversations
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                      A1–A2 Grammar
                    </span>
                  </div>

                  {/* Dynamic Multi-Stage Progress Bar & Percentage Row */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] mb-1 font-medium">
                      <span className="text-slate-500 dark:text-slate-400 font-khmer">
                        {isEn ? 'Progress' : 'វឌ្ឍនភាព'}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full font-mono text-[11px] font-bold border transition-all duration-500 ease-out ${begProgressVisuals.badge}`}>
                        {begStats.percentage}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-200/80 dark:border-slate-700/80">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ease-out ${begProgressVisuals.bar}`}
                        style={{ width: `${begStats.percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Button: Single Unified Vibrant Gradient Button */}
              <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-0 mt-2.5 mb-1 bg-transparent font-khmer" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  id="btn-select-lessons-beginner"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedLevelForModal('beginner');
                  }}
                  className="w-full py-3 px-4 rounded-2xl text-sm font-semibold text-white shadow-lg flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 active:scale-[0.99] transition-all duration-300 shadow-emerald-500/25 cursor-pointer"
                  title={isEn ? 'Select lessons and quiz for Beginner level' : 'ជ្រើសរើសមេរៀន និង Quiz កម្រិតដំបូង'}
                >
                  <span>{isEn ? '🌱 Select Lessons & Quiz' : '🌱 ជ្រើសរើសមេរៀន និង Quiz'}</span>
                </button>
              </div>
            </div>

            {/* 2. Intermediate Level Card */}
            <div 
              id="card-level-intermediate"
              onClick={() => handleCardSelect('intermediate')}
              className={`rounded-2xl sm:rounded-3xl border-2 shadow-sm flex flex-col justify-between hover:shadow-lg transition-all group overflow-hidden ${
                intUnlocked 
                  ? 'border-blue-400 dark:border-blue-600 bg-gradient-to-b from-blue-50/40 via-white/95 to-white/95 dark:from-slate-900/95 dark:via-slate-900/95 dark:to-slate-900/95 hover:border-blue-500 dark:hover:border-blue-500 animate-card-glow-intermediate cursor-pointer' 
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/85 dark:bg-slate-900/85 opacity-85 cursor-not-allowed'
              }`}
            >
              <div>
                {/* 2D Vector Illustration Header - Full width across the top of card */}
                <div className="relative w-full h-[180px] overflow-hidden bg-slate-900">
                  <img 
                    src={getCurrentImageInfo('intermediate').url} 
                    alt="Intermediate level cover" 
                    className="w-full h-[180px] object-cover rounded-t-2xl sm:rounded-t-3xl group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none" />
                  
                  {/* Top overlay: CEFR tag area with navigation arrows (◀ ▶) & Lessons Count */}
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none z-20">
                    <div className="flex items-center gap-1.5 pointer-events-auto">
                      <span className="px-2 py-0.5 rounded-full bg-blue-600/85 text-white text-[10px] font-semibold font-mono border border-blue-300/30 backdrop-blur-sm shadow-sm">
                        CEFR B1 - B2
                      </span>

                      {/* Small, elegant left/right navigation arrows (◀ ▶) */}
                      <div 
                        className={`flex items-center gap-0.5 px-1 py-0.5 rounded-full border border-white/25 shadow-sm transition-all duration-200 ${
                          intUnlocked 
                            ? 'bg-black/50 hover:bg-black/70 backdrop-blur-md' 
                            : 'bg-black/30 backdrop-blur-xs opacity-40 cursor-not-allowed'
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!intUnlocked) {
                            handleShowLockedModal('intermediate');
                          }
                        }}
                      >
                        <button
                          type="button"
                          disabled={!intUnlocked}
                          aria-label="Previous Cover Image"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (intUnlocked) {
                              handleCycleImage('intermediate', 'prev');
                            } else {
                              handleShowLockedModal('intermediate');
                            }
                          }}
                          className={`w-4.5 h-4.5 rounded-full flex items-center justify-center text-white/80 transition-all duration-150 ${
                            intUnlocked 
                              ? 'hover:text-white hover:bg-white/20 active:scale-90 hover:shadow-[0_0_8px_rgba(255,255,255,0.7)] cursor-pointer' 
                              : 'opacity-40 cursor-not-allowed'
                          }`}
                          title={intUnlocked ? (isEn ? 'Previous cover image' : 'រូបភាពមុន') : (isEn ? 'Intermediate level is locked' : 'កម្រិតមធ្យមត្រូវបានចាក់សោ')}
                        >
                          <ChevronLeft className="w-3 h-3 shrink-0" />
                        </button>
                        <span className="w-px h-2.5 bg-white/25" />
                        <button
                          type="button"
                          disabled={!intUnlocked}
                          aria-label="Next Cover Image"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (intUnlocked) {
                              handleCycleImage('intermediate', 'next');
                            } else {
                              handleShowLockedModal('intermediate');
                            }
                          }}
                          className={`w-4.5 h-4.5 rounded-full flex items-center justify-center text-white/80 transition-all duration-150 ${
                            intUnlocked 
                              ? 'hover:text-white hover:bg-white/20 active:scale-90 hover:shadow-[0_0_8px_rgba(255,255,255,0.7)] cursor-pointer' 
                              : 'opacity-40 cursor-not-allowed'
                          }`}
                          title={intUnlocked ? (isEn ? 'Next cover image' : 'រូបភាពបន្ទាប់') : (isEn ? 'Intermediate level is locked' : 'កម្រិតមធ្យមត្រូវបានចាក់សោ')}
                        >
                          <ChevronRight className="w-3 h-3 shrink-0" />
                        </button>
                      </div>
                    </div>

                    <span className="text-[10px] font-medium text-white bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-500 animate-gradient-x shadow-md backdrop-blur-md border border-white/20 px-2 py-0.5 rounded-full font-khmer shrink-0 pointer-events-auto">
                      {intStats.completedLessons}/{intStats.totalLessons} {isEn ? 'Lessons' : 'មេរៀន'}
                    </span>
                  </div>

                  {/* Bottom overlay badge */}
                  <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-white text-[11px] pointer-events-none">
                    <span className="font-bold font-khmer text-white drop-shadow-md text-[11px] truncate max-w-[170px]">
                      {isEn ? getCurrentImageInfo('intermediate').titleEn : getCurrentImageInfo('intermediate').titleKh}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-[10px] font-medium shadow-sm animate-shimmer border border-blue-200/30 shrink-0">
                      VIP Tier 2
                    </span>
                  </div>
                </div>

                {/* Card Inner Body */}
                <div className="px-4 pt-4 pb-1 sm:px-5 sm:pt-5 sm:pb-1.5 bg-transparent">
                  {/* Blue Theme Header */}
                  <div className={`rounded-xl p-2.5 text-white shadow-xs flex items-center justify-between mb-3 border ${
                    intUnlocked ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 border-blue-400/40' : 'bg-slate-700 border-slate-600'
                  }`}>
                    <span className="text-xs font-bold font-khmer text-white">
                      {isEn ? 'Intermediate Level' : 'កម្រិតមធ្យម'}
                    </span>
                    <span className="text-[10px] font-mono text-blue-100 font-semibold">
                      {intStats.completedLessons}/{intStats.totalLessons} {isEn ? 'Lessons' : 'មេរៀន'}
                    </span>
                  </div>

                  {/* Animated Floating Study Icon + Title */}
                  <div className="flex items-center gap-3 mb-2.5">
                    <div className="relative shrink-0">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg border animate-float-study ${
                        intUnlocked 
                          ? 'bg-gradient-to-tr from-blue-600/90 via-indigo-600/80 to-sky-500/90 backdrop-blur-md text-white shadow-blue-500/30 border-white/35' 
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-300 dark:border-slate-700'
                      }`}>
                        {intUnlocked ? (
                          <PlaneTakeoff className="w-6 h-6 text-sky-100 drop-shadow-xs" />
                        ) : (
                          <Lock className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                        )}
                      </div>
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white text-base font-khmer group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors flex items-center gap-1.5">
                        <span>{isEn ? 'Blue Card: Intermediate Level' : 'កាតខៀវ ៖ កម្រិតមធ្យម'}</span>
                        {!intUnlocked && <Lock className="w-3.5 h-3.5 text-slate-400" />}
                      </h3>
                      <div className="text-[11px] font-medium text-blue-700 dark:text-blue-400 font-sans">
                        Intermediate Fluency (VIP Tier 2)
                      </div>
                    </div>
                  </div>

                  <p className="font-khmer text-xs text-slate-600 dark:text-slate-200 line-clamp-2 mb-2.5">
                    {isEn ? 'Travel, workplace communication, practical fluency, and B1–B2 grammar.' : 'ការធ្វើដំណើរ ការងារ ការសន្ទនាស្ទាត់ជំនាញ និងវេយ្យាករណ៍ B1–B2។'}
                  </p>

                  {/* Topic Tags */}
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800/80">
                      Travel & Workplace
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800/80">
                      Practical Fluency
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                      B1–B2 Grammar
                    </span>
                  </div>

                  {/* Dynamic Multi-Stage Progress Bar & Percentage Row */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] mb-1 font-medium">
                      <span className="text-slate-500 dark:text-slate-400 font-khmer">
                        {isEn ? 'Progress' : 'វឌ្ឍនភាព'}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full font-mono text-[11px] font-bold border transition-all duration-500 ease-out ${intProgressVisuals.badge}`}>
                        {intStats.percentage}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-200/80 dark:border-slate-700/80">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ease-out ${intProgressVisuals.bar}`}
                        style={{ width: `${intStats.percentage}%` }}
                      />
                    </div>
                  </div>

                  {/* Inline Locked Notice for Intermediate */}
                  {lockedNotice.intermediate && (
                    <div className="mt-2.5 p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-900 dark:text-amber-200 font-khmer flex items-start gap-1.5 animate-in fade-in" onClick={(e) => e.stopPropagation()}>
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                      <span>{lockedNotice.intermediate}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Button: Single Unified Vibrant Gradient Button */}
              <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-0 mt-2.5 mb-1 bg-transparent font-khmer" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  id="btn-select-lessons-intermediate"
                  disabled={!intUnlocked}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!intUnlocked) {
                      handleShowLockedModal('intermediate');
                      return;
                    }
                    setSelectedLevelForModal('intermediate');
                  }}
                  className={`w-full py-3 px-4 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-300 ${
                    intUnlocked
                      ? 'bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg shadow-indigo-500/25 active:scale-[0.99] cursor-pointer'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700 cursor-not-allowed shadow-none'
                  }`}
                  title={intUnlocked ? (isEn ? 'Select lessons and quiz for Intermediate level' : 'ជ្រើសរើសមេរៀន និង Quiz កម្រិតមធ្យម') : (isEn ? 'Intermediate level is locked' : 'កម្រិតមធ្យមត្រូវបានចាក់សោ')}
                >
                  {!intUnlocked ? (
                    <>
                      <Lock className="w-4 h-4 shrink-0 text-slate-400" />
                      <span>{isEn ? 'Intermediate Locked' : 'កម្រិតមធ្យមជាប់សោ'}</span>
                    </>
                  ) : (
                    <span>{isEn ? '🧭 Select Lessons & Quiz' : '🧭 ជ្រើសរើសមេរៀន និង Quiz'}</span>
                  )}
                </button>
              </div>
            </div>

            {/* 3. Advanced Level Card */}
            <div 
              id="card-level-advanced"
              onClick={() => handleCardSelect('advanced')}
              className={`rounded-2xl sm:rounded-3xl border-2 shadow-sm flex flex-col justify-between hover:shadow-lg transition-all group overflow-hidden ${
                advUnlocked 
                  ? 'border-rose-400 dark:border-rose-600 bg-gradient-to-b from-rose-50/40 via-white/95 to-white/95 dark:from-slate-900/95 dark:via-slate-900/95 dark:to-slate-900/95 hover:border-rose-500 dark:hover:border-rose-500 animate-card-glow-advanced cursor-pointer' 
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/85 dark:bg-slate-900/85 opacity-85 cursor-not-allowed'
              }`}
            >
              <div>
                {/* 2D Vector Illustration Header - Full width across the top of card */}
                <div className="relative w-full h-[180px] overflow-hidden bg-slate-900">
                  <img 
                    src={getCurrentImageInfo('advanced').url} 
                    alt="Advanced level cover" 
                    className="w-full h-[180px] object-cover rounded-t-2xl sm:rounded-t-3xl group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none" />
                  
                  {/* Top overlay: CEFR tag area with navigation arrows (◀ ▶) & Lessons Count */}
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none z-20">
                    <div className="flex items-center gap-1.5 pointer-events-auto">
                      <span className="px-2 py-0.5 rounded-full bg-rose-600/85 text-white text-[10px] font-semibold font-mono border border-rose-300/30 backdrop-blur-sm shadow-sm">
                        CEFR C1 - C2
                      </span>

                      {/* Small, elegant left/right navigation arrows (◀ ▶) */}
                      <div 
                        className={`flex items-center gap-0.5 px-1 py-0.5 rounded-full border border-white/25 shadow-sm transition-all duration-200 ${
                          advUnlocked 
                            ? 'bg-black/50 hover:bg-black/70 backdrop-blur-md' 
                            : 'bg-black/30 backdrop-blur-xs opacity-40 cursor-not-allowed'
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!advUnlocked) {
                            handleShowLockedModal('advanced');
                          }
                        }}
                      >
                        <button
                          type="button"
                          disabled={!advUnlocked}
                          aria-label="Previous Cover Image"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (advUnlocked) {
                              handleCycleImage('advanced', 'prev');
                            } else {
                              handleShowLockedModal('advanced');
                            }
                          }}
                          className={`w-4.5 h-4.5 rounded-full flex items-center justify-center text-white/80 transition-all duration-150 ${
                            advUnlocked 
                              ? 'hover:text-white hover:bg-white/20 active:scale-90 hover:shadow-[0_0_8px_rgba(255,255,255,0.7)] cursor-pointer' 
                              : 'opacity-40 cursor-not-allowed'
                          }`}
                          title={advUnlocked ? (isEn ? 'Previous cover image' : 'រូបភាពមុន') : (isEn ? 'Advanced level is locked' : 'កម្រិតខ្ពស់ត្រូវបានចាក់សោ')}
                        >
                          <ChevronLeft className="w-3 h-3 shrink-0" />
                        </button>
                        <span className="w-px h-2.5 bg-white/25" />
                        <button
                          type="button"
                          disabled={!advUnlocked}
                          aria-label="Next Cover Image"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (advUnlocked) {
                              handleCycleImage('advanced', 'next');
                            } else {
                              handleShowLockedModal('advanced');
                            }
                          }}
                          className={`w-4.5 h-4.5 rounded-full flex items-center justify-center text-white/80 transition-all duration-150 ${
                            advUnlocked 
                              ? 'hover:text-white hover:bg-white/20 active:scale-90 hover:shadow-[0_0_8px_rgba(255,255,255,0.7)] cursor-pointer' 
                              : 'opacity-40 cursor-not-allowed'
                          }`}
                          title={advUnlocked ? (isEn ? 'Next cover image' : 'រូបភាពបន្ទាប់') : (isEn ? 'Advanced level is locked' : 'កម្រិតខ្ពស់ត្រូវបានចាក់សោ')}
                        >
                          <ChevronRight className="w-3 h-3 shrink-0" />
                        </button>
                      </div>
                    </div>

                    <span className="text-[10px] font-medium text-white bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-500 animate-gradient-x shadow-md backdrop-blur-md border border-white/20 px-2 py-0.5 rounded-full font-khmer shrink-0 pointer-events-auto">
                      {advStats.completedLessons}/{advStats.totalLessons} {isEn ? 'Lessons' : 'មេរៀន'}
                    </span>
                  </div>

                  {/* Bottom overlay badge */}
                  <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-white text-[11px] pointer-events-none">
                    <span className="font-bold font-khmer text-white drop-shadow-md text-[11px] truncate max-w-[170px]">
                      {isEn ? getCurrentImageInfo('advanced').titleEn : getCurrentImageInfo('advanced').titleKh}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-rose-500 to-amber-500 text-white text-[10px] font-medium shadow-sm animate-shimmer border border-rose-200/30 shrink-0">
                      VIP Tier 3
                    </span>
                  </div>
                </div>

                {/* Card Inner Body */}
                <div className="px-4 pt-4 pb-1 sm:px-5 sm:pt-5 sm:pb-1.5 bg-transparent">
                  {/* Red Theme Header */}
                  <div className={`rounded-xl p-2.5 text-white shadow-xs flex items-center justify-between mb-3 border ${
                    advUnlocked ? 'bg-gradient-to-r from-rose-600 via-red-600 to-amber-600 border-rose-400/40' : 'bg-slate-700 border-slate-600'
                  }`}>
                    <span className="text-xs font-bold font-khmer text-white">
                      {isEn ? 'Advanced Level' : 'កម្រិតខ្ពស់'}
                    </span>
                    <span className="text-[10px] font-mono text-rose-100 font-semibold">
                      {advStats.completedLessons}/{advStats.totalLessons} {isEn ? 'Lessons' : 'មេរៀន'}
                    </span>
                  </div>

                  {/* Animated Floating Study Icon + Title */}
                  <div className="flex items-center gap-3 mb-2.5">
                    <div className="relative shrink-0">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg border animate-float-study ${
                        advUnlocked 
                          ? 'bg-gradient-to-tr from-rose-600/90 via-purple-600/80 to-amber-500/90 backdrop-blur-md text-white shadow-rose-500/30 border-white/35' 
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-300 dark:border-slate-700'
                      }`}>
                        {advUnlocked ? (
                          <Crown className="w-6 h-6 text-amber-100 drop-shadow-xs" />
                        ) : (
                          <Lock className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                        )}
                      </div>
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white text-base font-khmer group-hover:text-rose-700 dark:group-hover:text-rose-400 transition-colors flex items-center gap-1.5">
                        <span>{isEn ? 'Red Card: Advanced Level' : 'កាតក្រហម ៖ កម្រិតខ្ពស់'}</span>
                        {!advUnlocked && <Lock className="w-3.5 h-3.5 text-slate-400" />}
                      </h3>
                      <div className="text-[11px] font-medium text-rose-700 dark:text-rose-400 font-sans">
                        Advanced Mastery (VIP Tier 3)
                      </div>
                    </div>
                  </div>

                  <p className="font-khmer text-xs text-slate-600 dark:text-slate-200 line-clamp-2 mb-2.5">
                    {isEn ? 'Business negotiations, academic discourse, and professional C1–C2 mastery.' : 'ការចរចាពាណិជ្ជកម្ម ការស្រាវជ្រាវសិក្សា និងភាពស្ទាត់ជំនាញកម្រិត C1–C2។'}
                  </p>

                  {/* Topic Tags */}
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800/80">
                      Business Negotiations
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800/80">
                      Academic Discourse
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                      C1–C2 Mastery
                    </span>
                  </div>

                  {/* Dynamic Multi-Stage Progress Bar & Percentage Row */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] mb-1 font-medium">
                      <span className="text-slate-500 dark:text-slate-400 font-khmer">
                        {isEn ? 'Progress' : 'វឌ្ឍនភាព'}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full font-mono text-[11px] font-bold border transition-all duration-500 ease-out ${advProgressVisuals.badge}`}>
                        {advStats.percentage}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-200/80 dark:border-slate-700/80">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ease-out ${advProgressVisuals.bar}`}
                        style={{ width: `${advStats.percentage}%` }}
                      />
                    </div>
                  </div>

                  {/* Inline Locked Notice for Advanced */}
                  {lockedNotice.advanced && (
                    <div className="mt-2.5 p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-900 dark:text-amber-200 font-khmer flex items-start gap-1.5 animate-in fade-in" onClick={(e) => e.stopPropagation()}>
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                      <span>{lockedNotice.advanced}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Button: Single Unified Vibrant Gradient Button */}
              <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-0 mt-2.5 mb-1 bg-transparent font-khmer" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  id="btn-select-lessons-advanced"
                  disabled={!advUnlocked}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!advUnlocked) {
                      handleShowLockedModal('advanced');
                      return;
                    }
                    setSelectedLevelForModal('advanced');
                  }}
                  className={`w-full py-3 px-4 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-300 ${
                    advUnlocked
                      ? 'bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white shadow-lg shadow-rose-500/25 active:scale-[0.99] cursor-pointer'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700 cursor-not-allowed shadow-none'
                  }`}
                  title={advUnlocked ? (isEn ? 'Select lessons and quiz for Advanced level' : 'ជ្រើសរើសមេរៀន និង Quiz កម្រិតខ្ពស់') : (isEn ? 'Advanced level is locked' : 'កម្រិតខ្ពស់ត្រូវបានចាក់សោ')}
                >
                  {!advUnlocked ? (
                    <>
                      <Lock className="w-4 h-4 shrink-0 text-slate-400" />
                      <span>{isEn ? 'Advanced Locked' : 'កម្រិតខ្ពស់ជាប់សោ'}</span>
                    </>
                  ) : (
                    <span>{isEn ? '👑 Select Lessons & Quiz' : '👑 ជ្រើសរើសមេរៀន និង Quiz'}</span>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Quick Shortcut: 12 English Tenses Master Guide */}
          <div
            id="btn-lesson-12-tenses-bar"
            onClick={() => {
              if (onNavigateToTab) {
                onNavigateToTab('tenses');
              } else {
                setActiveCategory('tenses');
              }
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (onNavigateToTab) {
                  onNavigateToTab('tenses');
                } else {
                  setActiveCategory('tenses');
                }
              }
            }}
            style={{ borderColor: 'var(--primary)' }}
            className="w-full cursor-pointer rounded-2xl border-2 bg-white dark:bg-slate-900 p-4 shadow-xs hover:shadow-md active:scale-[0.99] transition-all flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border text-xl shadow-2xs"
                style={{
                  backgroundColor: 'var(--primary-light)',
                  borderColor: 'var(--primary-border)',
                }}
                aria-hidden="true"
              >
                {TENSES_GUIDE_NEW_ICON}
              </span>
              <div className="min-w-0">
                <div className="font-bold text-slate-900 dark:text-white leading-snug">
                  {isEn ? '12 English Tenses Master Guide' : '12 English Tenses Master Guide (វេយ្យាករណ៍កាលទាំង ១២)'}
                </div>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {isEn
                    ? 'Master all 12 tenses with clear rules and examples.'
                    : 'សិក្សាកាលទាំង ១២ ជាមួយរូបមន្ត ឧទាហរណ៍ និងលំហាត់អនុវត្ត។'}
                </p>
              </div>
            </div>
            <span className="font-bold text-base shrink-0" style={{ color: 'var(--primary)' }} aria-hidden="true">→</span>
          </div>
        </div>

      {/* MODAL 1: TENSE STUDY DETAIL STUDIO */}
      {selectedTense && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-2 sm:p-4 md:p-6 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 w-full max-w-3xl rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col max-h-[95vh]">
            {/* Header */}
            <div className="p-4 sm:p-6 bg-gradient-to-r from-blue-900 to-indigo-900 text-white flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-400/20 text-blue-300 text-xs font-bold uppercase">
                    Tense #{selectedTense.number} • {selectedTense.category}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold">{selectedTense.tenseNameEn}</h2>
                {!isEn && <p className="font-khmer text-sm text-blue-200">{selectedTense.tenseNameKh}</p>}
              </div>
              <RedCloseCircleButton
                onClick={() => setSelectedTense(null)}
                label={isEn ? 'Close' : 'បិទ'}
              />
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
              {/* Formula Table */}
              <div className="bg-slate-900 text-white p-4 rounded-2xl space-y-3">
                <div className="text-xs uppercase tracking-wider text-slate-400 font-bold">
                  {isEn ? 'Grammar Formulas' : 'Grammar Formulas (រូបមន្តកាលទាំង ៣ ទម្រង់)'}
                </div>
                <div className="grid grid-cols-1 gap-2 text-xs sm:text-sm font-mono">
                  <div className="p-2.5 bg-slate-800 rounded-xl flex items-center justify-between">
                    <span className="text-emerald-400 font-bold">Positive (+):</span>
                    <span className="text-slate-100 font-bold">{selectedTense.formulaPositive}</span>
                  </div>
                  <div className="p-2.5 bg-slate-800 rounded-xl flex items-center justify-between">
                    <span className="text-rose-400 font-bold">Negative (-):</span>
                    <span className="text-slate-100 font-bold">{selectedTense.formulaNegative}</span>
                  </div>
                  <div className="p-2.5 bg-slate-800 rounded-xl flex items-center justify-between">
                    <span className="text-blue-400 font-bold">Question (?):</span>
                    <span className="text-slate-100 font-bold">{selectedTense.formulaQuestion}</span>
                  </div>
                </div>
              </div>

              {/* Explanation */}
              <div className="p-4 rounded-2xl bg-blue-50/80 dark:bg-slate-900/90 border border-blue-200/80 dark:border-blue-800/60 space-y-1.5">
                <h4 className={`text-xs font-bold uppercase tracking-wider text-blue-900 dark:text-sky-300 ${isEn ? 'font-sans' : 'font-khmer'}`}>
                  {isEn ? 'Explanation & Usage:' : 'ការពន្យល់ និងរបៀបប្រើប្រាស់ (Khmer Explanation):'}
                </h4>
                <p className={`${isEn ? 'font-sans' : 'font-khmer'} text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed`}>
                  {isEn ? selectedTense.explanationEn : selectedTense.explanationKh}
                </p>
              </div>

              {/* Signal Words */}
              <div className="space-y-1.5">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  {isEn ? 'Signal Words:' : 'Signal Words / ពាក្យសម្គាល់កាល:'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedTense.signalWords.map((word, idx) => (
                    <span key={idx} className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium font-mono">
                      {word}
                    </span>
                  ))}
                </div>
              </div>

              {/* Examples with Audio */}
              <div className="space-y-2">
                <div className={`text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 ${isEn ? 'font-sans' : 'font-khmer'}`}>
                  {isEn ? 'Audio Examples:' : 'ឧទាហរណ៍ជាក់ស្តែង (Audio Examples):'}
                </div>
                {selectedTense.examples.map((ex, idx) => (
                  <div key={idx} className="p-3 bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/80 rounded-xl flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-sm font-bold text-slate-900 dark:text-white">{ex.en}</div>
                      {!isEn && <div className="font-khmer text-xs text-slate-600 dark:text-slate-300">{ex.kh}</div>}
                      {!isEn && ex.note && (
                        <div className="text-[11px] text-blue-700 dark:text-sky-300 bg-blue-50 dark:bg-sky-950/70 border border-blue-200/60 dark:border-sky-800/60 px-2 py-0.5 rounded inline-block font-khmer">
                          {ex.note}
                        </div>
                      )}
                    </div>
                    <AudioControlWithPopover
                      compact
                      speakerOnly
                      align="right"
                      speed={speechRate}
                      onChangeSpeed={handleChangeSpeechRate}
                      voice={voiceType}
                      onChangeVoice={handleChangeVoiceType}
                      onPlay={({ rate, voice }) => handlePlayAudio(ex.en, rate, voice)}
                      title={isEn ? 'Listen to example' : 'ស្តាប់ឧទាហរណ៍'}
                    />
                  </div>
                ))}
              </div>

              {/* Common Mistake Alert */}
              {selectedTense.commonMistake && (
                <div className="p-4 rounded-2xl bg-amber-50 dark:bg-slate-900/90 border border-amber-200 dark:border-amber-700/60 space-y-2">
                  <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300 font-bold text-xs uppercase">
                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>{isEn ? 'Common Mistakes' : 'កំហុសទូទៅដែលគួរជៀសវាង (Common Mistakes)'}</span>
                  </div>
                  <div className="space-y-1 text-xs">
                    <div className="text-rose-700 dark:text-rose-300 font-medium">
                      ❌ {isEn ? 'Wrong' : 'ខុស'}: {selectedTense.commonMistake.wrong}
                    </div>
                    <div className="text-emerald-800 dark:text-emerald-300 font-bold">
                      ✅ {isEn ? 'Right' : 'ត្រូវ'}: {selectedTense.commonMistake.right}
                    </div>
                    {!isEn && (
                      <div className="font-khmer text-slate-700 dark:text-slate-200 pt-1">
                        {selectedTense.commonMistake.explanationKh}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <button
                onClick={() => setSelectedTense(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {isEn ? 'Close' : 'Close (បិទ)'}
              </button>
              <button
                onClick={() => {
                  setSelectedTense(null);
                  if (onSelectTenseQuiz) {
                    onSelectTenseQuiz(selectedTense.id);
                  } else {
                    onStartQuizForLesson(beginnerLessons[0]?.id || 'beg-1');
                  }
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <HelpCircle className="w-4 h-4" />
                <span>Take Practice Quiz for this Tense</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: GRAMMAR FOUNDATION DETAIL STUDIO */}
      {selectedGrammar && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-2 sm:p-4 md:p-6 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 w-full max-w-3xl rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col max-h-[95vh]">
            <div className="p-4 sm:p-6 bg-gradient-to-r from-purple-900 to-indigo-950 text-white flex items-center justify-between">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-purple-400/20 text-purple-300 text-xs font-bold uppercase">
                  Grammar #{selectedGrammar.number} • {selectedGrammar.level}
                </span>
                <h2 className="text-xl sm:text-2xl font-bold mt-1">{selectedGrammar.titleEn}</h2>
                {!isEn && selectedGrammar.titleKh && <p className="font-khmer text-sm text-purple-200">{selectedGrammar.titleKh}</p>}
              </div>
              <RedCloseCircleButton
                onClick={() => setSelectedGrammar(null)}
                label={isEn ? 'Close' : 'បិទ'}
              />
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
              {/* Summary (Only show Khmer summary when Khmer language is active) */}
              {!isEn && selectedGrammar.summaryKh && (
                <div className="p-4 rounded-2xl bg-purple-50 dark:bg-slate-900/90 border border-purple-200 dark:border-purple-700/60">
                  <p className="font-khmer text-xs sm:text-sm text-purple-950 dark:text-slate-100 leading-relaxed font-medium">
                    {selectedGrammar.summaryKh}
                  </p>
                </div>
              )}

              {/* Rule formula */}
              {selectedGrammar.ruleFormula && (
                <div className="p-4 bg-slate-900 dark:bg-slate-950 text-white rounded-2xl border border-slate-800">
                  <div className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-1">
                    {isEn ? 'Key Pattern:' : 'Key Pattern / ទម្រង់ក្បួន:'}
                  </div>
                  <div className="font-mono text-sm sm:text-base text-purple-400 font-bold">
                    {selectedGrammar.ruleFormula}
                  </div>
                </div>
              )}

              {/* Key points */}
              <div className="space-y-2">
                <div className={`text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 ${isEn ? 'font-sans' : 'font-khmer'}`}>
                  {isEn ? 'Key Points:' : 'ចំណុចសំខាន់ៗដែលត្រូវដឹង (Key Points):'}
                </div>
                <div className="grid grid-cols-1 gap-2.5">
                  {selectedGrammar.keyPoints.map((pt, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/80 space-y-0.5">
                      <div className="font-bold text-slate-900 dark:text-white text-xs">
                        {pt.title}
                      </div>
                      {!isEn && pt.descriptionKh && <div className="font-khmer text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{pt.descriptionKh}</div>}
                    </div>
                  ))}
                </div>
              </div>

              {/* Examples */}
              <div className="space-y-2">
                <div className={`text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 ${isEn ? 'font-sans' : 'font-khmer'}`}>
                  {isEn ? 'Practical Examples:' : 'ឧទាហរណ៍ជាក់ស្តែង (Practical Examples):'}
                </div>
                {selectedGrammar.examples.map((ex, idx) => (
                  <div key={idx} className="p-3 bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/80 rounded-xl flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-sm font-bold text-slate-900 dark:text-white">{ex.en}</div>
                      {!isEn && ex.kh && <div className="font-khmer text-xs text-slate-600 dark:text-slate-300">{ex.kh}</div>}
                      {ex.breakdown && (
                        <div className="text-[11px] text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/70 border border-purple-200/60 dark:border-purple-800/60 px-2 py-0.5 rounded inline-block font-mono">
                          {ex.breakdown}
                        </div>
                      )}
                    </div>
                    <AudioControlWithPopover
                      compact
                      speakerOnly
                      align="right"
                      speed={speechRate}
                      onChangeSpeed={handleChangeSpeechRate}
                      voice={voiceType}
                      onChangeVoice={handleChangeVoiceType}
                      onPlay={({ rate, voice }) => handlePlayAudio(ex.en, rate, voice)}
                      title={isEn ? 'Listen to example' : 'ស្តាប់ឧទាហរណ៍'}
                    />
                  </div>
                ))}
              </div>

              {/* Common Mistakes */}
              {selectedGrammar.commonMistakeKh && (
                <div className="p-4 rounded-2xl bg-rose-50 dark:bg-slate-900/90 border border-rose-200 dark:border-rose-800/60 space-y-1.5 text-xs">
                  <div className="font-bold text-rose-900 dark:text-rose-300 uppercase flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                    <span>{isEn ? 'Common Mistake:' : 'កំហុសទូទៅ (Common Mistake):'}</span>
                  </div>
                  <div className="text-rose-700 dark:text-rose-300 font-semibold">❌ {selectedGrammar.commonMistakeKh.wrong}</div>
                  <div className="text-emerald-800 dark:text-emerald-300 font-bold">✅ {selectedGrammar.commonMistakeKh.right}</div>
                  {!isEn && selectedGrammar.commonMistakeKh.reasonKh && (
                    <div className="font-khmer text-slate-700 dark:text-slate-200 pt-1 leading-relaxed">
                      {selectedGrammar.commonMistakeKh.reasonKh}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 flex justify-end">
              <button
                onClick={() => setSelectedGrammar(null)}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer"
              >
                {isEn ? 'Close Guide' : 'Close Guide (បិទ)'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Interactive Lesson Detail Modal / Dedicated Fullscreen Study Studio */}
      {selectedLesson && (
        <ErrorBoundary fallbackTitle="Lesson Viewer Error" onReset={() => setSelectedLesson(null)}>
          <div className="fixed inset-0 z-50 min-h-screen w-full bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 h-[100dvh] overflow-hidden flex flex-col animate-in fade-in duration-200">
            <div className="relative z-10 w-full max-w-3xl mx-auto flex-1 flex flex-col min-h-0 overflow-hidden bg-transparent">
              
              {/* Top Bar: Close (X) with confirmation, Horizontal Progress Bar, Counter, Translation Toggle Flag, Count-Up Timer */}
              {(() => {
                const currentVocabItem = activeModalTab === 'vocab' ? activeVocabularyList[activeVocabIndex] : undefined;
                const currentItemInput = currentVocabItem
                  ? {
                      lessonId: selectedLesson.id,
                      topicId: currentVocabItem.topicId,
                      english: currentVocabItem.english,
                      partOfSpeechKhmer: currentVocabItem.partOfSpeechKhmer,
                      itemId: currentVocabItem.id,
                    }
                  : { lessonId: selectedLesson.id };
                const isLessonNumberContext = isNumberDomain(currentItemInput);
                const headerKhmerActive = isLessonNumberContext
                  ? showNumberKhmer
                  : showKhmerTranslation;

                return (
                  <>
                    <div className="shrink-0">
                      <LearningHeader
                        key={selectedLesson.id}
                        onClose={() => {
                          const targetLevel = selectedLesson?.level || 'beginner';
                          setSelectedLesson(null);
                          setShowExitConfirmation(false);
                          setSelectedLevelForModal(targetLevel);
                        }}
                        currentIndex={isCustomNotebookLesson(selectedLesson.id) ? 0 : activeVocabIndex}
                        totalCount={isCustomNotebookLesson(selectedLesson.id) ? 1 : activeVocabularyList.length}
                        userIdentifier={progress.userIdentifier}
                        questionId="246635"
                        timerMode="count-up"
                        initialSeconds={0}
                        onStudyTimeTick={onStudyTimeTick}
                        onTimerTick={onStudyTimeTick}
                        title={selectedLesson.titleEn}
                        streakDays={progress.streakDays}
                        dailyGoalMinutes={progress.dailyGoalMinutes}
                        minimalist={true}
                        isEn={!headerKhmerActive}
                        showKhmerTranslation={headerKhmerActive}
                        onToggleTranslation={() => {
                          if (isLessonNumberContext) {
                            setShowNumberKhmer((prev) => !prev);
                          } else {
                            setShowKhmerTranslation((prev) => !prev);
                          }
                        }}
                      />
                    </div>

                    {/* Highlighted Unit Chapter Header */}
                    <div
                      id="lesson-horizontal-badge-bar"
                      className="shrink-0 mx-3 sm:mx-5 mt-2.5 flex items-center justify-between gap-3 p-3 rounded-2xl bg-gradient-to-r from-indigo-600/10 via-sky-500/10 to-emerald-500/10 border border-indigo-200/70 dark:border-indigo-500/30 shadow-2xs"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-wrap">
                        <span className="px-3 py-1 rounded-xl text-xs font-extrabold tracking-wide text-white bg-gradient-to-r from-indigo-600 to-blue-600 shadow-sm shrink-0">
                          UNIT {String(selectedLesson.order).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          <h2 className="text-base sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-snug">
                            {selectedLesson.titleEn}
                          </h2>
                          {selectedLesson.titleKh && headerKhmerActive && !selectedLesson.id.includes('-time-') && (
                            <p className="text-slate-600 dark:text-slate-300 font-khmer text-xs font-medium mt-0.5">
                              {selectedLesson.titleKh}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Switch Category button for Animals Lesson */}
                      {(selectedLesson.id === 'beg-5' || selectedLesson.titleEn.toLowerCase().includes('animal')) && (
                        <button
                          type="button"
                          onClick={() => setShowAnimalCategoryModal(true)}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 transition-colors flex items-center gap-1 cursor-pointer shrink-0"
                          title={isEn ? "Switch Animal Category" : "ប្តូរប្រភេទសត្វ"}
                        >
                          <span>🔄 {isEn ? 'Categories' : 'ប្រភេទសត្វ'}</span>
                        </button>
                      )}

                      {/* Switch Sub-Lesson button for Food, Dining & Ordering + Daily Routine & Time */}
                      {selectedLesson.id === 'beg-3' && (
                        <button
                          type="button"
                          onClick={() => {
                            setFoodRoutineSelectedCardId(selectedSubTypeFilter || 'beg-3-food');
                            setShowFoodRoutineCategoryModal(true);
                          }}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 transition-colors flex items-center gap-1 cursor-pointer shrink-0"
                          title={isEn ? 'Switch Food / Daily Routine' : 'ប្តូរផ្នែកមេរៀន'}
                        >
                          <span>
                            🔄{' '}
                            {selectedSubTypeFilter === 'sub-lesson-03-routine-time'
                              ? isEn
                                ? 'Daily Routine'
                                : 'ទម្លាប់ប្រចាំថ្ងៃ'
                              : isEn
                              ? 'Food & Dining'
                              : 'ម្ហូបអាហារ'}
                          </span>
                        </button>
                      )}

                      {/* Switch Sub-Type button for Fruits / Vegetables */}
                      {selectedLesson.id === 'beg-4' && (
                        <button
                          type="button"
                          onClick={() => {
                            setFruitVegSelectedCardId(selectedSubTypeFilter || 'beg-4-fruits');
                            setShowFruitVegCategoryModal(true);
                          }}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 transition-colors flex items-center gap-1 cursor-pointer shrink-0"
                          title={isEn ? 'Switch Fruits / Vegetables' : 'ប្តូរផ្លែឈើ / បន្លែ'}
                        >
                          <span>
                            🔄{' '}
                            {selectedSubTypeFilter === 'beg-4-fruits'
                              ? isEn
                                ? 'Fruits'
                                : 'ផ្លែឈើ'
                              : selectedSubTypeFilter === 'beg-4-vegetables'
                              ? isEn
                                ? 'Vegetables'
                                : 'បន្លែ'
                              : isEn
                              ? 'Categories'
                              : 'ប្រភេទ'}
                          </span>
                        </button>
                      )}

                      {/* Switch Part button for Telling Time lessons (Part 1 -> Part 2 -> Quiz flow) */}
                      {STRUCTURED_TIME_BY_LESSON_ID[selectedLesson.id] && (
                        <button
                          type="button"
                          onClick={() => setPendingGroupedLessonObj(selectedLesson)}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold bg-sky-50 dark:bg-sky-950/60 hover:bg-sky-100 dark:hover:bg-sky-900/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800 transition-colors flex items-center gap-1 cursor-pointer shrink-0"
                          title={isEn ? 'Lesson parts & quiz' : 'ផ្នែកមេរៀន និងតេស្ត'}
                        >
                          <span>
                            🔄{' '}
                            {activeTimeSubLessonId === STRUCTURED_TIME_BY_LESSON_ID[selectedLesson.id].subLessons[1]?.id
                              ? isEn
                                ? 'Part 2'
                                : 'ផ្នែកទី ២'
                              : isEn
                              ? 'Part 1'
                              : 'ផ្នែកទី ១'}
                          </span>
                        </button>
                      )}
                    </div>

                    {/* Clean Study Section Tabs & Direct Gemini Speaking Action Bar */}
                    {!isCustomNotebookLesson(selectedLesson.id) && (
                      <div className="shrink-0 mx-3 sm:mx-5 mt-2 flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <button
                            type="button"
                            onClick={() => setActiveModalTab('vocab')}
                            className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center gap-1 ${
                              activeModalTab === 'vocab'
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                                : 'bg-slate-100/90 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-200/70'
                            }`}
                          >
                            <span>📚</span>
                            <span>{isEn ? 'Words' : 'ពាក្យគន្លឹះ (Words)'}</span>
                          </button>

                          {selectedLesson.dialogue && selectedLesson.dialogue.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setActiveModalTab('dialogue')}
                              className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center gap-1 ${
                                activeModalTab === 'dialogue'
                                  ? 'bg-sky-600 text-white border-sky-600 shadow-2xs'
                                  : 'bg-slate-100/90 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-200/70'
                              }`}
                            >
                              <span>💬</span>
                              <span>{isEn ? 'Dialogue' : 'សន្ទនា (Dialogue)'}</span>
                            </button>
                          )}

                          {selectedLesson.grammar && (
                            <button
                              type="button"
                              onClick={() => setActiveModalTab('grammar')}
                              className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center gap-1 ${
                                activeModalTab === 'grammar'
                                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                                  : 'bg-slate-100/90 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-200/70'
                              }`}
                            >
                              <span>📝</span>
                              <span>{isEn ? 'Grammar' : 'វេយ្យាករណ៍ (Grammar)'}</span>
                            </button>
                          )}

                          {selectedLesson.reading && (
                            <button
                              type="button"
                              onClick={() => setActiveModalTab('reading')}
                              className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center gap-1 ${
                                activeModalTab === 'reading'
                                  ? 'bg-amber-600 text-white border-amber-600 shadow-2xs'
                                  : 'bg-slate-100/90 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-200/70'
                              }`}
                            >
                              <span>📑</span>
                              <span>{isEn ? 'Reading' : 'អំណាន (Reading)'}</span>
                            </button>
                          )}
                        </div>

                        {(selectedLesson.category === 'conversation' ||
                          selectedLesson.category === 'pronunciation' ||
                          activeModalTab === 'dialogue' ||
                          Boolean(selectedLesson.dialogue && selectedLesson.dialogue.length > 0)) && (
                          <GeminiSpeakingButton
                            id="btn-studio-gemini-speaking"
                            compact
                            isEn={isEn}
                            onClick={() => openGeminiSpeakingForLesson(selectedLesson)}
                          />
                        )}
                      </div>
                    )}
                  </>
                );
              })()}

              {/* Scrollable Lesson Study Body (Transparent wrapper; inner lesson card carries bg-white/95 dark:bg-slate-900/95) */}
              <div ref={lessonStudyScrollRef} className="flex-1 overflow-y-auto min-h-0 flex flex-col bg-transparent">
              {selectedLesson.id === 'lesson-what-is-an-object' && (
                <WhatIsAnObjectLessonView
                  isKh={showKhmerTranslation}
                  speechRate={speechRate}
                  isCompleted={progress.completedLessonIds.includes(selectedLesson.id)}
                  isDeveloperBypass={isDeveloperQuizBypass}
                  scrollContainerRef={lessonStudyScrollRef}
                  onCompleteLesson={() => {
                    setHasFinishedReading(true);
                    playFanfareSound();
                    onCompleteLesson(selectedLesson.id, selectedLesson.xpReward);
                  }}
                  onStartTestQuiz={() => {
                    const id = selectedLesson.id;
                    setSelectedLesson(null);
                    onStartQuizForLesson(id);
                  }}
                />
              )}
              {selectedLesson.id === 'lesson-what-is-a-pronoun' && (
                <PronounLessonView
                  isKh={showKhmerTranslation}
                  speechRate={speechRate}
                  isCompleted={progress.completedLessonIds.includes(selectedLesson.id)}
                  isDeveloperBypass={isDeveloperQuizBypass}
                  scrollContainerRef={lessonStudyScrollRef}
                  onCompleteLesson={() => {
                    setHasFinishedReading(true);
                    playFanfareSound();
                    onCompleteLesson(selectedLesson.id, selectedLesson.xpReward);
                  }}
                  onStartTestQuiz={() => {
                    const id = selectedLesson.id;
                    setSelectedLesson(null);
                    onStartQuizForLesson(id);
                  }}
                />
              )}
              {(selectedLesson.id === 'lesson-articles-part-1' ||
                selectedLesson.id === 'lesson-articles-part-2' ||
                selectedLesson.id === 'lesson-articles-part-3') && (
                <ArticlesLessonView
                  lessonId={selectedLesson.id}
                  isKh={showKhmerTranslation}
                  speechRate={speechRate}
                  isCompleted={progress.completedLessonIds.includes(selectedLesson.id)}
                  isDeveloperBypass={isDeveloperQuizBypass}
                  scrollContainerRef={lessonStudyScrollRef}
                  onJumpToLessonId={(targetId) => {
                    const target = LESSONS.find((l) => l.id === targetId);
                    if (target) {
                      setSelectedLesson(target);
                      setHasFinishedReading(false);
                    }
                  }}
                  onCompleteLesson={() => {
                    setHasFinishedReading(true);
                    playFanfareSound();
                    onCompleteLesson(selectedLesson.id, selectedLesson.xpReward);
                  }}
                  onStartTestQuiz={() => {
                    const id = selectedLesson.id;
                    setSelectedLesson(null);
                    onStartQuizForLesson(id);
                  }}
                />
              )}
              {(selectedLesson.id === 'lesson-articles-plurals-part-1' ||
                selectedLesson.id === 'lesson-articles-plurals-part-2' ||
                selectedLesson.id === 'lesson-articles-plurals-part-3') && (
                <ArticlesPluralsDemoLessonView
                  lessonId={selectedLesson.id}
                  isKh={showKhmerTranslation}
                  speechRate={speechRate}
                  isCompleted={progress.completedLessonIds.includes(selectedLesson.id)}
                  isDeveloperBypass={isDeveloperQuizBypass}
                  scrollContainerRef={lessonStudyScrollRef}
                  onJumpToLessonId={(targetId) => {
                    const target = LESSONS.find((l) => l.id === targetId);
                    if (target) {
                      setSelectedLesson(target);
                      setHasFinishedReading(false);
                    }
                  }}
                  onCompleteLesson={() => {
                    setHasFinishedReading(true);
                    playFanfareSound();
                    onCompleteLesson(selectedLesson.id, selectedLesson.xpReward);
                  }}
                  onStartTestQuiz={() => {
                    const id = selectedLesson.id;
                    setSelectedLesson(null);
                    onStartQuizForLesson(id);
                  }}
                />
              )}
              {/* Modal Body: Active Tab Content (Based on Image 41) */}
              {!isCustomNotebookLesson(selectedLesson.id) && activeModalTab === 'vocab' && (
                <div className="p-3 sm:p-5 flex-1 flex flex-col items-center justify-start max-w-4xl mx-auto w-full space-y-3">
                  {activeVocabularyList && activeVocabularyList[activeVocabIndex] && (() => {
                    const item = activeVocabularyList[activeVocabIndex];
                    const isSaved = progress.savedVocabIds.includes(item.id);
                    const isMastered = progress.masteredVocabIds.includes(item.id);

                    const itemDomainInput = {
                      lessonId: selectedLesson.id,
                      topicId: item.topicId,
                      english: item.english,
                      partOfSpeechKhmer: item.partOfSpeechKhmer,
                      itemId: item.id,
                    };
                    const isTimeLesson = selectedLesson.id.includes('-time-');
                    const phoneticEntry = STANDARD_PHONETIC_BY_ID[item.id];
                    const alphabetEntry = ALPHABET_SOUND_BY_VOCAB_ID[item.id];
                    const isNumberItem = isNumberDomain(itemDomainInput);
                    const isAlwaysKhmer = isAlwaysKhmerDomain(itemDomainInput);
                    const displayItemKhmer = isTimeLesson
                      ? showKhmerTranslation
                      : shouldDisplayKhmer({
                          isNumberItem,
                          isAlwaysKhmer,
                          showNumberKhmer,
                          showGeneralKhmer: showKhmerTranslation,
                        });

                    return (
                      /* ========================================================================= */
                      /* UNIVERSAL 2-COLUMN SPLIT PRESENTATION FOR ALL LESSON VOCABULARY           */
                      /* LEFT COLUMN: Word title, prompt/audio, phonetics, example box & actions   */
                      /* RIGHT COLUMN: Visual illustration in uniform card                         */
                      /* ========================================================================= */
                      <div className="w-full rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800/80 shadow-sm p-4 sm:p-6 animate-in fade-in duration-200">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch w-full max-w-4xl mx-auto">
                          {/* LEFT COLUMN */}
                          <div className="space-y-4 w-full flex flex-col justify-center text-left">
                            {/* 1. Instruction with Audio Speaker */}
                            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                              <AudioControlWithPopover
                                compact
                                speakerOnly
                                playButtonId="btn-lesson-instruction-speaker"
                                speed={speechRate}
                                onChangeSpeed={handleChangeSpeechRate}
                                voice={voiceType}
                                onChangeVoice={handleChangeVoiceType}
                                onPlay={({ rate, voice }) => speakEnglish("Listen and repeat.", rate, voice)}
                                title={isEn ? "Listen to instruction" : "Listen to instruction / ស្តាប់ការណែនាំ"}
                              />
                              <span className={`text-xs sm:text-sm font-bold tracking-tight text-slate-800 dark:text-slate-200 ${displayItemKhmer && !isTimeLesson ? 'font-khmer' : 'font-sans'}`}>
                                {displayItemKhmer && !isTimeLesson ? "ស្តាប់ ហើយនិយាយតាម (Listen and repeat)" : "Listen and repeat."}
                              </span>
                            </div>

                            {/* 2. Compact Audio Speaker + Speed Controls in Front of Clean Word (No Parentheses) + Day / Number Badges */}
                            {(() => {
                              const cleanDisplayWord = item.english.replace(/\s*\([^)]*\)/g, '').trim() || item.english;
                              const parenTokenMatch = item.english.match(/\(([^)]+)\)/);
                              const numValue =
                                parenTokenMatch && /^\d+$/.test(parenTokenMatch[1].trim())
                                  ? Number(parenTokenMatch[1].trim())
                                  : null;
                              const timeDayBadge = TIME_DAY_KH[cleanDisplayWord];
                              const monthInfo = MONTHS_12_MAP[cleanDisplayWord];
                              const seasonInfo = getSeasonInfo(cleanDisplayWord);
                              const timeWordStyle = TIME_WORD_STYLE_MAP[cleanDisplayWord];
                              const cleanKhmerText = item.khmerMeaning
                                ? isTimeLesson
                                  ? item.khmerMeaning.trim()
                                  : cleanAnimalKhmer(item.khmerMeaning, cleanDisplayWord).replace(/\s*\([^)]*\)/g, '').trim()
                                : '';
                              const timePhraseInfo = isTimeLesson ? TIME_VOCAB_ENGLISH_PHRASES[item.id] : undefined;

                              return (
                                <div className="space-y-2.5">
                                  {alphabetEntry ? (
                                    <div className="flex flex-wrap items-start gap-2.5 font-sans">
                                      <AudioControlWithPopover
                                        playButtonId="btn-lesson-word-speaker"
                                        toggleButtonId="btn-lesson-speed-toggle"
                                        speed={speechRate}
                                        onChangeSpeed={handleChangeSpeechRate}
                                        voice={voiceType}
                                        onChangeVoice={handleChangeVoiceType}
                                        onPlay={({ rate, voice }) => handlePlayAudio(`${alphabetEntry.letter[0]}, ${alphabetEntry.word}`, rate, voice)}
                                        title={displayItemKhmer ? "Listen to letter and word / ស្តាប់ការបញ្ចេញសំឡេង" : "Listen to letter and word"}
                                      />

                                      <span className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-emerald-200 dark:border-emerald-700/60 bg-emerald-50 dark:bg-emerald-950/60 px-3 font-sans text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                                        <span>{alphabetEntry.letter}</span>
                                        <span className="text-emerald-400 dark:text-emerald-500 font-normal" aria-hidden="true">=</span>
                                        <span className="font-khmer text-sm font-semibold text-emerald-900 dark:text-emerald-100">
                                          {alphabetEntry.khSound}
                                        </span>
                                      </span>

                                      <div className="inline-flex flex-col items-start">
                                        <span className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-amber-200 dark:border-amber-700/60 bg-amber-50/75 dark:bg-amber-950/50 px-3 py-1.5 font-sans text-sm font-semibold text-slate-900 dark:text-amber-100">
                                          {displayItemKhmer && alphabetEntry.khMeaning && (
                                            <>
                                              <span className="font-khmer rounded-lg bg-amber-100/90 dark:bg-amber-900/60 px-2 py-0.5 text-xs font-semibold text-amber-900 dark:text-amber-200">
                                                {alphabetEntry.khMeaning}
                                              </span>
                                              <span className="text-slate-400 dark:text-slate-500" aria-hidden="true">·</span>
                                            </>
                                          )}
                                          <span className="font-semibold text-slate-900 dark:text-white">{alphabetEntry.word}</span>
                                        </span>
                                        <span className="mt-1 pl-1 font-mono text-xs font-medium text-indigo-700 dark:text-indigo-300">
                                          {alphabetEntry.ipa}
                                        </span>
                                      </div>
                                    </div>
                                  ) : phoneticEntry ? (
                                    <>
                                      <AlwaysKhCategoryBox
                                        item={{
                                          categoryEn: phoneticEntry.section,
                                          khLabel: phoneticEntry.khSection,
                                        }}
                                      />

                                      <div className="flex flex-wrap items-start gap-2.5">
                                        <AudioControlWithPopover
                                          playButtonId="btn-lesson-word-speaker"
                                          toggleButtonId="btn-lesson-speed-toggle"
                                          speed={speechRate}
                                          onChangeSpeed={handleChangeSpeechRate}
                                          voice={voiceType}
                                          onChangeVoice={handleChangeVoiceType}
                                          onPlay={({ rate, voice }) => handlePlayAudio(cleanDisplayWord, rate, voice)}
                                          title={displayItemKhmer ? "Listen to native pronunciation / ស្តាប់ការបញ្ចេញសំឡេង" : "Listen to pronunciation"}
                                        />

                                        <span className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-indigo-200 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/60 px-3 font-mono text-base font-bold text-indigo-700 dark:text-indigo-200">
                                          <span>{phoneticEntry.symbol}</span>
                                          {phoneticEntry.khSoundCue && (
                                            <span
                                              className={
                                                phoneticEntry.lengthType === 'short'
                                                  ? 'phonetic-mist-short inline-flex items-center rounded-full bg-gradient-to-r from-sky-100/85 via-sky-50/75 to-transparent dark:from-sky-900/70 dark:via-sky-950/55 dark:to-transparent px-2.5 py-0.5 text-xs sm:text-sm font-semibold font-khmer text-sky-900/90 dark:text-sky-200 shadow-[0_0_12px_rgba(125,211,252,0.55)]'
                                                  : 'phonetic-mist-long inline-flex items-center rounded-full bg-gradient-to-r from-indigo-100/85 via-violet-100/65 to-transparent dark:from-indigo-900/70 dark:via-violet-950/55 dark:to-transparent px-3.5 py-0.5 text-xs sm:text-sm font-semibold font-khmer tracking-widest text-indigo-900/90 dark:text-indigo-200 shadow-[0_0_18px_rgba(165,180,252,0.6)]'
                                              }
                                              title={phoneticEntry.lengthType === 'short' ? 'Short sound' : 'Long sound'}
                                            >
                                              ({phoneticEntry.khSoundCue})
                                            </span>
                                          )}
                                        </span>

                                        <div className="inline-flex flex-col items-start">
                                          <span className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-amber-200 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/50 px-3 py-1.5 text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
                                            {displayItemKhmer && phoneticEntry.khMeaning && (
                                              <>
                                                <span className="font-khmer rounded-lg bg-amber-100/90 dark:bg-amber-900/60 px-2 py-0.5 text-xs sm:text-sm font-semibold text-amber-900 dark:text-amber-200">
                                                  {phoneticEntry.khMeaning}
                                                </span>
                                                <span className="text-slate-400 dark:text-slate-500" aria-hidden="true">·</span>
                                              </>
                                            )}
                                            <span className="font-bold text-slate-900 dark:text-white">{phoneticEntry.word}</span>
                                          </span>
                                          <span className="mt-1 pl-1 font-mono text-xs sm:text-sm font-semibold text-indigo-700 dark:text-indigo-300">
                                            {phoneticEntry.ipa}
                                          </span>
                                        </div>
                                      </div>
                                    </>
                                  ) : (
                                    <>
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <AudioControlWithPopover
                                          playButtonId="btn-lesson-word-speaker"
                                          toggleButtonId="btn-lesson-speed-toggle"
                                          speed={speechRate}
                                          onChangeSpeed={handleChangeSpeechRate}
                                          voice={voiceType}
                                          onChangeVoice={handleChangeVoiceType}
                                          onPlay={({ rate, voice }) => handlePlayAudio(cleanDisplayWord, rate, voice)}
                                          title={isEn ? "Listen to pronunciation" : "Listen to native pronunciation / ស្តាប់ការបញ្ចេញសំឡេង"}
                                        />

                                        <h2 className="font-sans text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                                          {cleanDisplayWord}
                                        </h2>
                                      </div>

                                      {cleanDisplayWord === 'Weekend' && displayItemKhmer ? (
                                        <div className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-amber-300 dark:border-amber-400/50 bg-amber-50 dark:bg-amber-500/20 px-3 py-0.5 text-sm text-slate-800 dark:text-slate-100">
                                          <span>Weekend</span>
                                          <span aria-hidden="true">—</span>
                                          <span className="font-semibold font-khmer text-amber-800 dark:text-amber-300">ចុងសប្ដាហ៍</span>
                                        </div>
                                      ) : (timeDayBadge || monthInfo) && displayItemKhmer ? (
                                        <div>
                                          <span
                                            className={`mt-1.5 inline-block px-3 py-0.5 rounded-full border text-sm font-semibold font-khmer ${
                                              timeDayBadge?.badge || monthInfo?.badge
                                            }`}
                                          >
                                            {timeDayBadge?.kh || monthInfo?.kh}
                                          </span>
                                        </div>
                                      ) : seasonInfo && displayItemKhmer ? (
                                        <div>
                                          <span
                                            className={`mt-1.5 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full border text-sm font-semibold font-khmer ${seasonInfo.badge}`}
                                          >
                                            <span>{seasonInfo.icon}</span>
                                            <span>{seasonInfo.kh}</span>
                                          </span>
                                        </div>
                                      ) : timeWordStyle ? (
                                        displayItemKhmer ? (
                                          <div>
                                            <span className={`mt-1 inline-block px-3 py-0.5 rounded-full border text-sm font-semibold font-khmer ${timeWordStyle.badge}`}>
                                              {cleanKhmerText || timeWordStyle.kh}
                                            </span>
                                          </div>
                                        ) : (
                                          <div>
                                            <span className={`mt-1 inline-block px-3 py-0.5 rounded-full border text-xs font-semibold ${timeWordStyle.badge}`}>
                                              {timeWordStyle.enTag}
                                            </span>
                                          </div>
                                        )
                                      ) : typeof numValue === 'number' ? (
                                        <div className="flex items-center gap-2 flex-wrap">
                                          <span
                                            className={`mt-1 inline-block px-3 py-1 rounded-xl border text-base font-bold tabular-nums ${
                                              NUMBER_BADGE_COLORS[numValue % NUMBER_BADGE_COLORS.length]
                                            }`}
                                          >
                                            {numValue}
                                          </span>
                                          {displayItemKhmer && cleanKhmerText && (
                                            <span className="mt-1 text-base sm:text-lg font-semibold text-indigo-700 dark:text-indigo-300 font-khmer">
                                              {cleanKhmerText}
                                            </span>
                                          )}
                                        </div>
                                      ) : (
                                        displayItemKhmer && cleanKhmerText ? (
                                          <div className={isTimeLesson ? 'text-sm sm:text-base font-semibold text-indigo-700 dark:text-indigo-300 font-khmer' : 'text-base sm:text-lg font-semibold text-indigo-700 dark:text-indigo-300 font-khmer'}>
                                            {cleanKhmerText}
                                          </div>
                                        ) : null
                                      )}

                                      {timePhraseInfo && timePhraseInfo.englishPhrases.length > 0 && (
                                        <div className="pt-1.5 flex flex-wrap gap-1.5">
                                          {timePhraseInfo.englishPhrases.map((phrase, pIdx) => (
                                            <button
                                              key={pIdx}
                                              type="button"
                                              onClick={() => handlePlayAudio(phrase.replace(/\s*\([^)]*\)/g, ''), speechRate, voiceType)}
                                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-sky-200 bg-sky-50/90 hover:bg-sky-100 text-sky-900 dark:border-sky-700/60 dark:bg-sky-950/60 dark:hover:bg-sky-900/60 dark:text-sky-200 font-sans text-xs font-semibold transition cursor-pointer"
                                              title="Listen to phrase"
                                            >
                                              <span aria-hidden="true">🔊</span>
                                              <span>{phrase}</span>
                                            </button>
                                          ))}
                                        </div>
                                      )}
                                    </>
                                  )}
                                </div>
                              );
                            })()}

                            {/* 3. Phonetics Guide */}
                            {alphabetEntry ? (
                              <div className="space-y-1">
                                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                                  Letter <span className="font-bold text-slate-800 dark:text-slate-100">{alphabetEntry.letter}</span> pairs with the basic sound{' '}
                                  <span className="font-khmer font-semibold text-emerald-700 dark:text-emerald-300">{alphabetEntry.khSound}</span> as in{' '}
                                  <span className="font-bold text-slate-800 dark:text-slate-100">{alphabetEntry.word}</span>.
                                </p>
                              </div>
                            ) : phoneticEntry ? (
                              <div className="space-y-1.5">
                                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                                  {phoneticEntry.englishNote}
                                </p>
                              </div>
                            ) : (
                              <div className="flex flex-wrap items-center gap-2 font-mono text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                                <span className="font-bold text-slate-800 dark:text-slate-100">{item.phonetic}</span>
                                {displayItemKhmer && !isTimeLesson && (item.khmerPhonetic || item.english) && (
                                  <span className="font-khmer text-xs text-indigo-800 dark:text-indigo-200 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 rounded-lg font-medium border border-indigo-100 dark:border-indigo-800 leading-snug">
                                    {resolveDisplayPhonetic(item.english, item.khmerPhonetic, item.phonetic)}
                                  </span>
                                )}
                              </div>
                            )}

                            {/* 4. Example Sentence & Actions */}
                            <div className="vocab-example-box w-full p-3.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-200/80 dark:border-slate-800 rounded-2xl flex items-center justify-between gap-3 shadow-2xs">
                              <div className="min-w-0 flex-1">
                                {item.exampleEn ? (
                                  <div>
                                    <p className="vocab-example-en text-xs sm:text-sm font-semibold text-slate-800 dark:text-white">{item.exampleEn}</p>
                                    {displayItemKhmer && !isTimeLesson && item.exampleKh && (
                                      <p className="vocab-example-kh font-khmer text-xs text-slate-500 dark:text-[#CBD5E1] mt-0.5">{item.exampleKh}</p>
                                    )}
                                  </div>
                                ) : (
                                  <span className={`text-xs font-semibold text-slate-500 dark:text-slate-400 ${displayItemKhmer ? 'font-khmer' : 'font-sans'}`}>
                                    {displayItemKhmer ? (item.partOfSpeechKhmer || 'ពាក្យគន្លឹះក្នុងមេរៀន') : (item.partOfSpeech || 'Key Vocabulary')}
                                  </span>
                                )}
                              </div>
                              
                              <div className="flex items-center gap-1.5 shrink-0">
                                {item.exampleEn && (
                                  <AudioControlWithPopover
                                    compact
                                    speakerOnly
                                    align="right"
                                    speed={speechRate}
                                    onChangeSpeed={handleChangeSpeechRate}
                                    voice={voiceType}
                                    onChangeVoice={handleChangeVoiceType}
                                    onPlay={({ rate, voice }) => handlePlayAudio(item.exampleEn!, rate, voice)}
                                    title="Listen to example sentence"
                                  />
                                )}
                                <button
                                  type="button"
                                  onClick={() => onToggleSaveVocab(item.id)}
                                  className={`p-1.5 rounded-lg transition cursor-pointer ${
                                    isSaved
                                      ? 'bg-amber-100 text-amber-700'
                                      : 'bg-white dark:bg-slate-800 text-slate-400 hover:text-slate-600 border border-slate-200 dark:border-slate-700'
                                  }`}
                                  title={isEn ? "Save for Later" : "រក្សាទុកពាក្យ"}
                                >
                                  {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onToggleMasterVocab(item.id)}
                                  className={`p-1.5 rounded-lg transition cursor-pointer ${
                                    isMastered
                                      ? 'bg-emerald-100 text-emerald-700'
                                      : 'bg-white dark:bg-slate-800 text-slate-400 hover:text-slate-600 border border-slate-200 dark:border-slate-700'
                                  }`}
                                  title={isEn ? "Mark as Mastered" : "ចងចាំច្បាស់"}
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* RIGHT COLUMN: Visual illustration seamlessly filling uniform 1:1 square frame */}
                          <div className="flex items-center justify-center w-full h-full">
                            {normalizeAnimalKey(item.english) && (selectedLesson.id === 'beg-5' || selectedLesson.titleEn.toLowerCase().includes('animal') || item.topicId === 'animals-habitats') ? (
                              <CuteAnimalIllustration
                                animal={item.english}
                                showCardFrame={true}
                                className="my-3"
                              />
                            ) : item.imageUrl && !failedLessonImages[item.imageUrl] ? (
                              <div className="w-full aspect-square max-w-[280px] mx-auto rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 my-3 relative group shadow-xs">
                                <img
                                  src={item.imageUrl}
                                  alt={item.english}
                                  className="w-full h-full aspect-square object-cover rounded-2xl select-none transition-transform duration-300 group-hover:scale-105"
                                  referrerPolicy="no-referrer"
                                  loading="lazy"
                                  onError={() => {
                                    if (item.imageUrl) {
                                      setFailedLessonImages((prev) => ({ ...prev, [item.imageUrl!]: true }));
                                    }
                                  }}
                                />
                              </div>
                            ) : (
                              <IllustrationCard
                                topicId={item.topicId || selectedLesson.id}
                                englishWord={item.english}
                                khmerWord={displayItemKhmer ? cleanAnimalKhmer(item.khmerMeaning, item.english) : ''}
                                imageUrl={failedLessonImages[item.imageUrl || ''] ? undefined : item.imageUrl}
                                titleEn={selectedLesson.titleEn}
                                titleKh={displayItemKhmer ? selectedLesson.titleKh : ''}
                                showPhoneticsBanner={false}
                                appLanguage={progress.appLanguage}
                                phoneticEntry={phoneticEntry}
                                alphabetEntry={alphabetEntry}
                                className="w-full"
                                containerClassName="w-full aspect-square max-w-[280px] mx-auto rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 my-3 relative group shadow-xs"
                                imageClassName="w-full h-full aspect-square object-cover rounded-2xl select-none transition-transform duration-300 group-hover:scale-105"
                              />
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* Modal Body: Listening Tab */}
              {activeModalTab === 'listening' && (
                <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-6">
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-900 dark:to-slate-900 border border-blue-200/80 dark:border-slate-700/80 rounded-2xl p-4 sm:p-5 flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Headphones className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                        {isEn ? 'Listen & Repeat Audio Exercises' : 'ការអនុវត្តស្តាប់ និងបញ្ចេញសំឡេង (Listen & Repeat)'}
                      </h4>
                      <p className="font-khmer text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                        {isEn
                          ? 'Listen carefully to native speaker audio at normal or slow speed, check Khmer phonetics, and practice speaking aloud.'
                          : 'ស្តាប់ការបញ្ចេញសំឡេងតាមល្បឿនធម្មតា ឬយឺតៗ រៀនតាមការប្រកបអក្សរខ្មែរ និងហាត់និយាយតាមឱ្យបានច្បាស់លាស់។'}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {(!selectedLesson.listeningExercises || selectedLesson.listeningExercises.length === 0) ? (
                      <div className={`text-center py-8 text-slate-400 text-sm ${showKhmerTranslation ? 'font-khmer' : 'font-sans'}`}>
                        {showKhmerTranslation
                          ? 'មិនទាន់មានលំហាត់ស្តាប់បន្ថែមសម្រាប់មេរៀននេះនៅឡើយទេ'
                          : 'No listening exercises available for this lesson yet.'}
                      </div>
                    ) : (
                      selectedLesson.listeningExercises.map((ex, idx) => {
                        const isTimeLesson = selectedLesson.id.includes('-time-');
                        const isNumberExercise = isNumberDomain({
                          lessonId: selectedLesson.id,
                          english: `${ex.titleEn} ${ex.audioText}`,
                        });
                        const showListeningKhmer = isTimeLesson
                          ? false
                          : isNumberExercise
                          ? showNumberKhmer
                          : showKhmerTranslation;

                        return (
                        <div
                          key={ex.id || idx}
                          className="bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-700/80 hover:border-indigo-300 dark:hover:border-indigo-500 p-5 shadow-xs transition space-y-3"
                        >
                          <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
                            <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200/60 dark:border-indigo-800/60 px-2.5 py-1 rounded-lg">
                              Exercise {idx + 1}: {ex.titleEn}
                            </span>
                            {showListeningKhmer && (
                              <span className="text-xs font-khmer text-slate-500 dark:text-slate-400 font-medium">
                                {ex.titleKh}
                              </span>
                            )}
                          </div>

                          {/* Audio phrase text */}
                          <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                            "{ex.audioText}"
                          </div>

                          {/* Phonetics & Khmer pronunciation */}
                          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                            <span className="font-mono text-indigo-800 dark:text-indigo-200 bg-indigo-50/70 dark:bg-slate-800 border border-indigo-100 dark:border-slate-700 px-2.5 py-1 rounded-lg font-medium">
                              {ex.phonetic}
                            </span>
                            {showListeningKhmer && (
                              <span className="font-khmer text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 px-2.5 py-1 rounded-lg font-medium">
                                🗣️ សំឡេងអាន៖ {ex.khmerPhonetic}
                              </span>
                            )}
                          </div>

                          {/* Khmer Time Label (always shown for time lessons, or full Khmer meaning for other lessons) */}
                          {(showListeningKhmer || (isTimeLesson && ex.khmerMeaning)) && (
                            <div className="text-xs sm:text-sm font-khmer text-emerald-800 dark:text-emerald-200 font-semibold bg-emerald-50/70 dark:bg-emerald-950/50 border border-emerald-200/60 dark:border-emerald-800/60 p-2.5 rounded-xl">
                              {isTimeLesson ? ex.khmerMeaning : `🇰🇭 អត្ថន័យ៖ ${ex.khmerMeaning}`}
                            </div>
                          )}

                          {/* Pronunciation Tip */}
                          {showListeningKhmer && ex.tipKh && (
                            <div className="flex items-start gap-2 text-xs font-khmer text-amber-900 dark:text-amber-200 bg-amber-50/80 dark:bg-slate-800/90 border border-amber-200/70 dark:border-amber-700/60 p-2.5 rounded-xl">
                              <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                              <span>គន្លឹះបញ្ចេញសំឡេង៖ {ex.tipKh}</span>
                            </div>
                          )}

                          {/* Action Buttons: AudioControlWithPopover & Speak Practice */}
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <AudioControlWithPopover
                              isPlaying={playingAudioId === `ex-normal-${ex.id}`}
                              speed={speechRate}
                              onChangeSpeed={handleChangeSpeechRate}
                              voice={voiceType}
                              onChangeVoice={handleChangeVoiceType}
                              onPlay={({ rate, voice }) => handleToggleAudio(`ex-normal-${ex.id}`, ex.audioText, rate, voice)}
                              title={playingAudioId === `ex-normal-${ex.id}` ? 'Stop playback' : 'Listen'}
                            />

                            <button
                              type="button"
                              onClick={() => {
                                setSpeechFeedback(prev => ({ ...prev, [ex.id]: 'speaking' }));
                                speakEnglish(ex.audioText, 0.9);
                                setTimeout(() => {
                                  setSpeechFeedback(prev => ({ ...prev, [ex.id]: 'success' }));
                                }, 1800);
                              }}
                              className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border ${
                                speechFeedback[ex.id] === 'success'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                                  : speechFeedback[ex.id] === 'speaking'
                                  ? 'bg-amber-50 text-amber-700 border-amber-300 animate-pulse'
                                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                              }`}
                            >
                              <Mic className="w-4 h-4 text-rose-500" />
                              <span>
                                {speechFeedback[ex.id] === 'success'
                                  ? showKhmerTranslation ? '✅ បញ្ចេញសំឡេងបានល្អ!' : '✅ Great pronunciation!'
                                  : speechFeedback[ex.id] === 'speaking'
                                  ? showKhmerTranslation ? 'កំពុងស្តាប់ & ហាត់និយាយ...' : 'Listening & practicing...'
                                  : showKhmerTranslation ? 'ហាត់និយាយតាម (Speak & Check)' : 'Speak & Check'}
                              </span>
                            </button>
                          </div>
                        </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {/* Modal Body: Reading Tab */}
              {activeModalTab === 'reading' && (
                <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-6">
                  {(!selectedLesson.reading) ? (
                    <div className={`text-center py-8 text-slate-400 text-sm ${showKhmerTranslation ? 'font-khmer' : 'font-sans'}`}>
                      {showKhmerTranslation
                        ? 'មិនទាន់មានអត្ថបទអានសម្រាប់មេរៀននេះនៅឡើយទេ'
                        : 'No reading passage available for this lesson yet.'}
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {/* Reading Passage Card */}
                      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs overflow-hidden">
                        {/* Header */}
                        <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-50 via-teal-50 to-blue-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 border-b border-slate-200/80 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 mb-1">
                              <BookOpen className="w-4 h-4" />
                              <span>Reading Comprehension Passage</span>
                            </div>
                            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                              {selectedLesson.reading.titleEn}
                            </h3>
                            {showKhmerTranslation && !selectedLesson.id.includes('-time-') && (
                              <p className="font-khmer text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                                {selectedLesson.reading.titleKh}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xl bg-white/85 dark:bg-slate-800/90 border border-emerald-200/80 dark:border-slate-700">
                              <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                                {showKhmerTranslation && !selectedLesson.id.includes('-time-') ? 'ស្តាប់អត្ថបទ' : 'Listen'}
                              </span>
                              <AudioControlWithPopover
                                compact
                                align="right"
                                isPlaying={playingAudioId === 'reading-passage-all'}
                                speed={speechRate}
                                onChangeSpeed={handleChangeSpeechRate}
                                voice={voiceType}
                                onChangeVoice={handleChangeVoiceType}
                                onPlay={({ rate, voice }) => handleToggleAudio('reading-passage-all', selectedLesson.reading!.textEn, rate, voice)}
                                title={playingAudioId === 'reading-passage-all' ? 'Stop audio' : 'Listen to passage'}
                              />
                            </div>

                            {!selectedLesson.id.includes('-time-') && (
                              <button
                                type="button"
                                onClick={() => setShowKhmerReading(!showKhmerReading)}
                                className={`px-3 py-2 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                                  showKhmerReading
                                    ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-900 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700'
                                    : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                                }`}
                              >
                                <Languages className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                <span>
                                  {showKhmerReading
                                    ? showKhmerTranslation ? 'លាក់ការបកប្រែ' : 'Hide Translation'
                                    : showKhmerTranslation ? 'បង្ហាញការបកប្រែខ្មែរ' : 'Show Khmer Translation'}
                                </span>
                              </button>
                            )}
                          </div>
                        </div>

                        {/* English Passage */}
                        <div className="p-5 sm:p-6 text-sm sm:text-base leading-relaxed text-slate-800 dark:text-slate-100 font-serif">
                          {selectedLesson.reading.textEn}
                        </div>

                        {/* Khmer Translation (Collapsible) */}
                        {showKhmerReading && (
                          <div className="p-5 sm:p-6 bg-slate-50/90 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-700 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200 font-khmer">
                            <div className="font-bold text-emerald-800 dark:text-emerald-300 mb-2 flex items-center gap-1.5">
                              <span>🇰🇭 ការបកប្រែជាភាសាខ្មែរ៖</span>
                            </div>
                            {selectedLesson.reading.textKh}
                          </div>
                        )}
                      </div>

                      {/* Comprehension Questions */}
                      {selectedLesson.reading.comprehensionQuestions && selectedLesson.reading.comprehensionQuestions.length > 0 && (
                        <div className="space-y-4 pt-2">
                          <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                            <span>
                              {showKhmerTranslation
                                ? 'សំណួរវាស់ការយល់ដឹង (Comprehension Questions)'
                                : 'Comprehension Questions'}
                            </span>
                          </h4>

                          {selectedLesson.reading.comprehensionQuestions.map((q, qIdx) => {
                            const selectedOptId = comprehensionAnswers[q.id];
                            const isAnswered = Boolean(selectedOptId);
                            const isCorrect = selectedOptId === q.correctOptionId;
                            const isReadingNum = isNumberDomain({
                              lessonId: selectedLesson.id,
                              questionId: q.id,
                              promptEn: q.questionEn,
                            });
                            const showReadingItemKhmer = selectedLesson.id.includes('-time-')
                              ? false
                              : isReadingNum
                              ? showNumberKhmer
                              : showKhmerTranslation;

                            return (
                              <div
                                key={q.id}
                                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-700/80 p-5 shadow-xs space-y-3"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md inline-block mb-1">
                                      Question {qIdx + 1}
                                    </span>
                                    <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                                      {q.questionEn}
                                    </div>
                                    {showReadingItemKhmer && (
                                      <div className="text-xs sm:text-sm font-khmer text-slate-500 dark:text-slate-300 mt-0.5">
                                        {q.questionKh}
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {/* Options */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                                  {q.options.map((opt) => {
                                    const isThisSelected = selectedOptId === opt.id;
                                    const isThisCorrect = opt.id === q.correctOptionId;
                                    let btnStyle = 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-800 dark:text-slate-100';
                                    if (isAnswered) {
                                      if (isThisCorrect) {
                                        btnStyle = 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-100 ring-2 ring-emerald-500/20';
                                      } else if (isThisSelected) {
                                        btnStyle = 'bg-rose-50 dark:bg-rose-950/60 border-rose-400 text-rose-900 dark:text-rose-100';
                                      } else {
                                        btnStyle = 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 opacity-60';
                                      }
                                    } else if (isThisSelected) {
                                      btnStyle = 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-900 dark:text-indigo-100';
                                    }

                                    return (
                                      <button
                                        key={opt.id}
                                        type="button"
                                        disabled={isAnswered}
                                        onClick={() => {
                                          setComprehensionAnswers(prev => ({ ...prev, [q.id]: opt.id }));
                                          if (isThisCorrect) {
                                            playFanfareSound();
                                          }
                                        }}
                                        className={`p-3 rounded-xl border text-left transition flex flex-col justify-center cursor-pointer ${btnStyle}`}
                                      >
                                        <span className="text-xs sm:text-sm font-semibold">
                                          {isReadingNum && !showNumberKhmer
                                            ? formatNumberOptionWithoutKhmer(opt.text)
                                            : opt.text}
                                        </span>
                                        {opt.subtext && showReadingItemKhmer && (
                                          <span className="text-[11px] font-khmer text-slate-500 dark:text-slate-400 mt-0.5">{opt.subtext}</span>
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>

                                {/* Explanation feedback */}
                                {isAnswered && (
                                  <div className={`p-3 rounded-xl text-xs space-y-1 ${showReadingItemKhmer ? 'font-khmer' : 'font-sans'} ${
                                    isCorrect ? 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100' : 'bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-100'
                                  }`}>
                                    <div className="font-bold">
                                      {isCorrect
                                        ? showReadingItemKhmer ? '✅ ត្រឹមត្រូវ! (Correct!)' : '✅ Correct!'
                                        : showReadingItemKhmer ? '❌ មិនទាន់ត្រឹមត្រូវទេ (Incorrect)' : '❌ Incorrect'}
                                    </div>
                                    {showReadingItemKhmer && (
                                      <div>{q.explanationKh}</div>
                                    )}
                                    <div className="font-serif italic text-slate-600 dark:text-slate-300">{q.explanationEn}</div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Modal Body: Dialogue Tab */}
              {!isCustomNotebookLesson(selectedLesson.id) && activeModalTab === 'dialogue' && selectedLesson.dialogue && (
                <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4">
                  {/* Live AI Voice Practice Callout Card */}
                  <div className="p-3.5 rounded-2xl bg-gradient-to-r from-rose-50 via-indigo-50 to-sky-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 border border-indigo-200/80 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                        {isEn
                          ? '🎙️ Practice Live Speaking with Gemini AI'
                          : '🎙️ ហាត់និយាយឆ្លើយឆ្លងផ្ទាល់ជាមួយ Gemini AI'}
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 font-khmer">
                        {isEn
                          ? 'Ready to practice this conversation out loud? Launch Gemini Live voice mode with a prompt tailored to this lesson.'
                          : 'បន្ទាប់ពីស្តាប់ការសន្ទនាខាងក្រោម សូមចុចប៊ូតុងនេះដើម្បីហាត់និយាយសន្ទនាផ្ទាល់ជាសំឡេងជាមួយ Gemini!'}
                      </p>
                    </div>
                    <GeminiSpeakingButton
                      id="btn-dialogue-tab-gemini-speaking"
                      isEn={isEn}
                      className="shrink-0"
                      onClick={() => openGeminiSpeakingForLesson(selectedLesson)}
                    />
                  </div>

                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div className="font-khmer text-xs text-slate-500 dark:text-slate-400">
                      {isEn ? "Click each sentence to listen to audio, or click 'Listen All':" : 'ចុចលើប្រយោគនីមួយៗដើម្បីស្តាប់សំឡេង ឬចុចប៊ូតុង "ស្តាប់ទាំងអស់"'}
                    </div>
                    <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xl bg-indigo-50/90 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800/70 shrink-0">
                      <span className="text-xs font-semibold text-indigo-800 dark:text-indigo-200">
                        {isEn ? "Listen All" : "ស្តាប់ទាំងអស់"}
                      </span>
                      <AudioControlWithPopover
                        compact
                        align="right"
                        speed={speechRate}
                        onChangeSpeed={handleChangeSpeechRate}
                        voice={voiceType}
                        onChangeVoice={handleChangeVoiceType}
                        onPlay={({ rate, voice }) => handlePlayAllDialogue(selectedLesson, rate, voice)}
                        title={isEn ? "Listen All Dialogue" : "ស្តាប់ការសន្ទនាទាំងអស់"}
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    {selectedLesson.dialogue.map((line, idx) => (
                      <div
                        key={idx}
                        onClick={() => handlePlayAudio(line.english)}
                        className={`p-3.5 rounded-2xl border transition cursor-pointer ${
                          playingDialogueIndex === idx
                            ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/60 shadow-2xs'
                            : 'border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900/90 hover:border-slate-300 dark:hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 font-mono">
                            {line.speaker}:
                          </span>
                          <AudioControlWithPopover
                            compact
                            speakerOnly
                            align="right"
                            stopPropagation
                            speed={speechRate}
                            onChangeSpeed={handleChangeSpeechRate}
                            voice={voiceType}
                            onChangeVoice={handleChangeVoiceType}
                            onPlay={({ rate, voice }) => handlePlayAudio(line.english, rate, voice)}
                            title={isEn ? "Listen to line" : "ស្តាប់ប្រយោគ"}
                          />
                        </div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">{line.english}</p>
                        {showKhmerTranslation && !selectedLesson.id.includes('-time-') && line.khmer && (
                          <p className="font-khmer text-xs text-slate-500 dark:text-slate-300 mt-1">{line.khmer}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Modal Body: Grammar Tab */}
              {!isCustomNotebookLesson(selectedLesson.id) && activeModalTab === 'grammar' && selectedLesson.grammar && (
                <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4">
                  <div className="flex items-center justify-between gap-3 bg-sky-50 dark:bg-slate-900/90 border border-sky-200/80 dark:border-sky-800/70 rounded-2xl px-4 py-3">
                    <div className="text-xs text-sky-900 dark:text-sky-200 font-medium">
                      {isEn
                        ? 'Prefer step-by-step visual flashcards with audio?'
                        : 'ចង់រៀនវេយ្យាករណ៍តាមកាតរូបភាព 2D និងសំឡេងអានម្តងមួយៗ?'}
                    </div>
                    <button
                      type="button"
                      id="btn-lesson-modal-open-grammar-cards"
                      onClick={() => {
                        const meta = resolveLessonGrammarMeta(selectedLesson);
                        setActiveGrammarCefrLevel(meta.cefrLevel);
                        setActiveGrammarInitialCardId(meta.cardId);
                        setIsGrammarPlayerOpen(true);
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-slate-800 hover:bg-slate-900 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-xs font-bold transition shrink-0 cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-sky-300" />
                      <span>
                        {isEn
                          ? `Study ${resolveLessonGrammarMeta(selectedLesson).cefrLevel} Grammar Cards`
                          : `កាតវេយ្យាករណ៍ (${resolveLessonGrammarMeta(selectedLesson).cefrLevel})`}
                      </span>
                    </button>
                  </div>

                  <div className="bg-emerald-50 dark:bg-slate-900/90 border border-emerald-200/80 dark:border-emerald-700/70 rounded-2xl p-4 space-y-2">
                    <h4 className="font-bold text-emerald-950 dark:text-emerald-300 text-base">
                      {selectedLesson.grammar.titleEn || selectedLesson.grammar.formula || 'Grammar Point'}
                      {showKhmerTranslation && !selectedLesson.id.includes('-time-') && selectedLesson.grammar.titleKh && (
                        <span className="block font-khmer text-xs sm:text-sm font-semibold text-emerald-800 dark:text-emerald-200 mt-0.5">
                          {selectedLesson.grammar.titleKh}
                        </span>
                      )}
                    </h4>
                    {selectedLesson.grammar.explanationEn && (
                      <p className="text-xs sm:text-sm text-emerald-900 dark:text-slate-200 leading-relaxed font-sans">
                        {selectedLesson.grammar.explanationEn}
                      </p>
                    )}
                    {showKhmerTranslation && !selectedLesson.id.includes('-time-') && selectedLesson.grammar.explanationKh && (
                      <p className="text-xs sm:text-sm text-emerald-950 dark:text-slate-100 leading-relaxed font-khmer">
                        {selectedLesson.grammar.explanationKh}
                      </p>
                    )}
                  </div>

                  {selectedLesson.grammar.formula && (
                    <div className="bg-slate-900 dark:bg-slate-950 text-white rounded-2xl p-4 border border-slate-800">
                      <div className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-1">
                        {t.formula}:
                      </div>
                      <div className="font-mono text-sm sm:text-base text-emerald-400 font-bold">
                        {selectedLesson.grammar.formula}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <h4 className={`text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ${showKhmerTranslation ? 'font-khmer' : 'font-sans'}`}>
                      {showKhmerTranslation ? 'ឧទាហរណ៍ជាក់ស្តែង (Practical Examples)' : 'Practical Examples'}
                    </h4>
                    {selectedLesson.grammar.examples && selectedLesson.grammar.examples.map((ex, i) => (
                      <div key={i} className="p-3 bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/80 rounded-xl space-y-1">
                        <div className="flex items-center justify-between gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                          <span>{ex.en}</span>
                          <AudioControlWithPopover
                            compact
                            speakerOnly
                            align="right"
                            speed={speechRate}
                            onChangeSpeed={handleChangeSpeechRate}
                            voice={voiceType}
                            onChangeVoice={handleChangeVoiceType}
                            onPlay={({ rate, voice }) => handlePlayAudio(ex.en, rate, voice)}
                            title={isEn ? 'Listen to example' : 'ស្តាប់ឧទាហរណ៍'}
                          />
                        </div>
                        {showKhmerTranslation && ex.kh && <div className="font-khmer text-xs text-slate-600 dark:text-slate-300">{ex.kh}</div>}
                        {showKhmerTranslation && ex.tip && (
                          <div className="text-[11px] text-emerald-700 dark:text-emerald-300 font-medium bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200/60 dark:border-emerald-800/60 px-2 py-0.5 rounded inline-block mt-1 font-khmer">
                            គន្លឹះ៖ {ex.tip}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              </div>

              {/* PINNED FOOTER NAVIGATION: Always stays visible at the bottom of the screen */}
              {!isCustomNotebookLesson(selectedLesson.id) && (
              <div 
                id="lesson-exercise-footer"
                className="shrink-0 sticky bottom-0 z-30 px-4 sm:px-6 py-3 sm:py-3.5 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] text-slate-900 dark:text-slate-100"
              >
                {/* Left: Accent-synced '‹ Back' / '‹ បកក្រោយ' (or return to Words when viewing Dialogue/Grammar/Reading) */}
                {activeModalTab !== 'vocab' ? (
                  <button
                    type="button"
                    id="btn-lesson-nav-back-to-words"
                    onClick={() => setActiveModalTab('vocab')}
                    className={`btn-accent-back px-4 sm:px-5 py-2.5 rounded-xl border text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 ${showKhmerTranslation ? 'font-khmer' : 'font-sans'}`}
                  >
                    <span>{showKhmerTranslation ? '‹ ត្រឡប់ទៅពាក្យ' : '‹ Back to Words'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    id="btn-lesson-nav-back"
                    disabled={activeVocabIndex === 0}
                    onClick={() => setActiveVocabIndex((prev) => Math.max(0, prev - 1))}
                    className={`px-5 sm:px-6 py-2.5 rounded-xl border text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 ${showKhmerTranslation ? 'font-khmer' : 'font-sans'} ${
                      activeVocabIndex === 0
                        ? 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/50 text-slate-300 dark:text-slate-600 cursor-not-allowed'
                        : 'btn-accent-back cursor-pointer active:scale-95'
                    }`}
                  >
                    <span>{showKhmerTranslation ? '‹ បកក្រោយ' : '‹ Back'}</span>
                  </button>
                )}

                {/* Center clean slide counter indicator */}
                <div className="flex items-center justify-center text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300 font-mono tabular-nums px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 shadow-2xs">
                  <span>{activeVocabIndex + 1} / {activeVocabularyList.length}</span>
                </div>

                {/* Right: Accent-synced 'Next ›' or 'Complete Lesson ✓' */}
                {activeVocabIndex < (activeVocabularyList?.length || 1) - 1 ? (
                  <button
                    type="button"
                    id="btn-lesson-nav-next"
                    onClick={() => setActiveVocabIndex((prev) => prev + 1)}
                    className={`btn-accent-next px-6 sm:px-8 py-2.5 rounded-xl text-white font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 ${showKhmerTranslation ? 'font-khmer' : 'font-sans'}`}
                  >
                    <span>{showKhmerTranslation ? 'បន្ទាប់ ›' : 'Next ›'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    id="btn-lesson-nav-finish"
                    onClick={() => {
                      const finishedLesson = selectedLesson;
                      setHasFinishedReading(true);
                      playFanfareSound();

                      let quizTargetId = finishedLesson.id;
                      let subCategoryLabel = '';
                      let nextSubTypeId: string | undefined;
                      let nextSubTypeLabel: string | undefined;
                      let hideQuiz = false;

                      const structuredTime = STRUCTURED_TIME_BY_LESSON_ID[finishedLesson.id];

                      if (finishedLesson.id === 'beg-5' || finishedLesson.titleEn.toLowerCase().includes('animal')) {
                        const currentAnimalSubId = `beg-5-${animalSubCategory}`;
                        markSubTypeCompleted(currentAnimalSubId);
                        quizTargetId = currentAnimalSubId;
                        if (animalSubCategory === 'land') {
                          subCategoryLabel = isEn ? 'Land Animals' : 'សត្វលើគោក';
                          nextSubTypeId = 'beg-5-water';
                          nextSubTypeLabel = isEn ? 'Water Animals' : 'សត្វក្នុងទឹក';
                          if (progress.completedLessonIds.includes('beg-5') || completedSubTypeIds.includes('beg-5-reptiles')) {
                            onCompleteLesson(finishedLesson.id, finishedLesson.xpReward);
                          }
                        } else if (animalSubCategory === 'water') {
                          subCategoryLabel = isEn ? 'Water Animals' : 'សត្វក្នុងទឹក';
                          nextSubTypeId = 'beg-5-reptiles';
                          nextSubTypeLabel = isEn ? 'Reptiles' : 'សត្វល្មូន';
                          if (progress.completedLessonIds.includes('beg-5') || completedSubTypeIds.includes('beg-5-reptiles')) {
                            onCompleteLesson(finishedLesson.id, finishedLesson.xpReward);
                          }
                        } else {
                          subCategoryLabel = isEn ? 'Reptiles' : 'សត្វល្មូន';
                          onCompleteLesson(finishedLesson.id, finishedLesson.xpReward);
                        }
                      } else if (finishedLesson.id === 'beg-3' && selectedSubTypeFilter) {
                        markSubTypeCompleted(selectedSubTypeFilter);
                        if (selectedSubTypeFilter === 'beg-3-food') {
                          quizTargetId = 'beg-3';
                          subCategoryLabel = isEn ? '🍽️ Food, Dining & Ordering' : '🍽️ ម្ហូបអាហារ និងការកុម្ម៉ង់';
                          nextSubTypeId = 'sub-lesson-03-routine-time';
                          nextSubTypeLabel = isEn ? 'Daily Routine & Time' : 'ទម្លាប់ប្រចាំថ្ងៃ និងម៉ោង';
                          onCompleteLesson(finishedLesson.id, finishedLesson.xpReward);
                        } else {
                          quizTargetId = 'beg-2';
                          subCategoryLabel = isEn ? '⏰ Daily Routine & Time' : '⏰ ទម្លាប់ប្រចាំថ្ងៃ និងម៉ោង';
                          onCompleteLesson(finishedLesson.id, finishedLesson.xpReward);
                        }
                      } else if (finishedLesson.id === 'beg-4' && selectedSubTypeFilter) {
                        markSubTypeCompleted(selectedSubTypeFilter);
                        quizTargetId = selectedSubTypeFilter;
                        if (selectedSubTypeFilter === 'beg-4-fruits') {
                          subCategoryLabel = isEn ? '🍎 Fruits' : '🍎 ផ្លែឈើ';
                          nextSubTypeId = 'beg-4-vegetables';
                          nextSubTypeLabel = isEn ? 'Vegetables' : 'បន្លែ';
                          onCompleteLesson(finishedLesson.id, finishedLesson.xpReward);
                        } else {
                          subCategoryLabel = isEn ? '🥬 Vegetables' : '🥬 បន្លែ';
                          onCompleteLesson(finishedLesson.id, finishedLesson.xpReward);
                        }
                      } else if (structuredTime && structuredTime.subLessons.length >= 2) {
                        const part1 = structuredTime.subLessons[0];
                        const part2 = structuredTime.subLessons[1];
                        const currentTimeSubId = activeTimeSubLessonId || part1.id;
                        markSubTypeCompleted(currentTimeSubId);
                        if (currentTimeSubId === part1.id) {
                          subCategoryLabel = isEn ? 'Part 1' : 'ផ្នែកទី ១';
                          nextSubTypeId = part2.id;
                          nextSubTypeLabel = isEn ? 'Part 2' : 'ផ្នែកទី ២';
                          const part2AlreadyDone =
                            progress.completedLessonIds.includes(finishedLesson.id) ||
                            completedSubTypeIds.includes(part2.id);
                          hideQuiz = !part2AlreadyDone;
                          if (part2AlreadyDone) {
                            onCompleteLesson(finishedLesson.id, finishedLesson.xpReward);
                          }
                        } else {
                          subCategoryLabel = isEn ? 'Part 2' : 'ផ្នែកទី ២';
                          onCompleteLesson(finishedLesson.id, finishedLesson.xpReward);
                        }
                      } else {
                        onCompleteLesson(finishedLesson.id, finishedLesson.xpReward);
                      }

                      setCompletionChoiceModal({
                        lesson: finishedLesson,
                        quizTargetId,
                        subCategoryLabel,
                        nextSubTypeId,
                        nextSubTypeLabel,
                        hideQuiz,
                      });
                    }}
                    className="btn-accent-next px-6 sm:px-8 py-2.5 rounded-xl text-white font-bold text-xs sm:text-sm font-khmer transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
                  >
                    <span>
                      {(() => {
                        const structuredTime = STRUCTURED_TIME_BY_LESSON_ID[selectedLesson.id];
                        if (structuredTime && structuredTime.subLessons.length >= 2) {
                          const isPart1 = (activeTimeSubLessonId || structuredTime.subLessons[0].id) === structuredTime.subLessons[0].id;
                          return isPart1
                            ? isEn
                              ? 'Complete Part 1 ✓'
                              : 'បញ្ចប់ផ្នែកទី ១ ✓'
                            : isEn
                            ? 'Complete Part 2 ✓'
                            : 'បញ្ចប់ផ្នែកទី ២ ✓';
                        }
                        return isEn ? 'Complete Lesson ✓' : 'បញ្ចប់មេរៀន ✓';
                      })()}
                    </span>
                  </button>
                )}
              </div>
              )}

            </div>

            <ExitConfirmationModal
              isOpen={showExitConfirmation}
              isEn={isEn}
              appLanguage={progress.appLanguage}
              onConfirm={() => {
                const targetLevel = selectedLesson?.level;
                setSelectedLesson(null);
                setShowExitConfirmation(false);
                if (targetLevel) {
                  setSelectedLevelForModal(targetLevel);
                }
              }}
              onCancel={() => setShowExitConfirmation(false)}
            />
          </div>
        </ErrorBoundary>
      )}

      {/* Animal Lesson Sub-Category Selector Modal (Sequential Unlock + Verified Storybook Illustrations) */}
      {showAnimalCategoryModal && (() => {
        const lessonDone = progress.completedLessonIds.includes('beg-5');
        const landDone = lessonDone || completedSubTypeIds.includes('beg-5-land');
        const waterUnlocked = landDone;
        const waterDone = lessonDone || completedSubTypeIds.includes('beg-5-water');
        const reptilesUnlocked = waterDone;
        const reptilesDone = lessonDone || completedSubTypeIds.includes('beg-5-reptiles');

        return (
          <div 
            className="fixed inset-0 z-60 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200"
            onClick={() => {
              setShowAnimalCategoryModal(false);
              setSelectedLevelForModal('beginner');
            }}
          >
            <div 
              className={`w-full max-w-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200 my-auto max-h-[90vh] overflow-y-auto ${
                isEn ? 'font-sans' : 'font-khmer'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold border border-emerald-200 dark:border-emerald-800">
                      {isEn ? 'Beginner • Unit 05' : 'កម្រិតដំបូង • មេរៀនទី ០៥'}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">{isEn ? 'Animals & Habitats' : 'សត្វ និងទីជម្រក'}</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                    {isEn ? 'Select Animal Category to Start' : 'ជ្រើសរើសប្រភេទសត្វដើម្បីចាប់ផ្តើម'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {isEn 
                      ? 'Complete each category in order (Land → Water → Reptiles) to unlock the next stage:' 
                      : 'សូមរៀនបញ្ចប់តាមលំដាប់ (លើគោក → ក្នុងទឹក → ល្មូន) ដើម្បីដោះសោផ្នែកបន្ទាប់៖'}
                  </p>
                </div>
                <RedCloseCircleButton
                  onClick={() => {
                    setShowAnimalCategoryModal(false);
                    setSelectedLevelForModal('beginner');
                  }}
                  label={isEn ? 'Close' : 'បិទ'}
                />
              </div>

              {/* Category Selection Tabs */}
              <div className="grid grid-cols-3 gap-2 bg-slate-100 dark:bg-slate-800/80 p-1.5 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setAnimalSubCategory('land')}
                  className={`py-2 px-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex flex-col items-center justify-center cursor-pointer ${
                    animalSubCategory === 'land'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-700/60'
                  }`}
                >
                  <span className="flex items-center gap-1 font-bold">
                    {landDone ? '✓ ' : ''}1. Land Animals
                  </span>
                  {!isEn && <span className="text-[10px] opacity-80 font-khmer font-normal">សត្វលើគោក</span>}
                </button>
                <button
                  type="button"
                  disabled={!waterUnlocked}
                  onClick={() => {
                    if (waterUnlocked) setAnimalSubCategory('water');
                  }}
                  className={`py-2 px-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex flex-col items-center justify-center ${
                    !waterUnlocked
                      ? 'opacity-60 cursor-not-allowed text-slate-400 dark:text-slate-500'
                      : animalSubCategory === 'water'
                      ? 'bg-blue-600 text-white shadow-xs cursor-pointer'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-700/60 cursor-pointer'
                  }`}
                >
                  <span className="flex items-center gap-1 font-bold">
                    {!waterUnlocked ? '🔒 ' : waterDone ? '✓ ' : ''}2. Water Animals
                  </span>
                  {!isEn && <span className="text-[10px] opacity-80 font-khmer font-normal">សត្វក្នុងទឹក</span>}
                </button>
                <button
                  type="button"
                  disabled={!reptilesUnlocked}
                  onClick={() => {
                    if (reptilesUnlocked) setAnimalSubCategory('reptiles');
                  }}
                  className={`py-2 px-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex flex-col items-center justify-center ${
                    !reptilesUnlocked
                      ? 'opacity-60 cursor-not-allowed text-slate-400 dark:text-slate-500'
                      : animalSubCategory === 'reptiles'
                      ? 'bg-amber-600 text-white shadow-xs cursor-pointer'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-700/60 cursor-pointer'
                  }`}
                >
                  <span className="flex items-center gap-1 font-bold">
                    {!reptilesUnlocked ? '🔒 ' : reptilesDone ? '✓ ' : ''}3. Reptiles
                  </span>
                  {!isEn && <span className="text-[10px] opacity-80 font-khmer font-normal">សត្វល្មូន</span>}
                </button>
              </div>

              {/* 3 Sequential Categorized Storybook Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {/* 1. Land Animals Card */}
                <div 
                  className={`group rounded-2xl p-4 border transition-all flex flex-col justify-between space-y-3 cursor-pointer ${
                    animalSubCategory === 'land'
                      ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30 ring-2 ring-emerald-500/30 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                  onClick={() => setAnimalSubCategory('land')}
                >
                  <div className="w-full aspect-square max-w-[200px] mx-auto rounded-3xl p-3 flex flex-col items-center justify-between relative overflow-hidden bg-gradient-to-br from-emerald-100/80 via-teal-50 to-emerald-200/50 dark:from-emerald-950/60 dark:via-emerald-900/30 dark:to-teal-950/50 border border-emerald-200/80 dark:border-emerald-800/80 shadow-inner group-hover:scale-[1.02] transition-transform">
                    {landDone && (
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-emerald-600 text-white px-2 py-0.5 text-[10px] font-bold shadow-2xs z-10">
                        <span>✓</span>
                        <span>{isEn ? 'Done' : 'រួចរាល់'}</span>
                      </span>
                    )}
                    <div className="w-15 h-15 sm:w-16 sm:h-16 rounded-full overflow-hidden shadow-md ring-4 ring-emerald-100/90 dark:ring-emerald-900/60 shrink-0 bg-white dark:bg-slate-800">
                      <img
                        src={VERIFIED_ANIMAL_IMAGE_MAP.elephant}
                        alt="Land Animals"
                        className="w-full h-full object-cover select-none"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 w-full">
                      {[
                        { key: 'dog', label: 'Dog' },
                        { key: 'cat', label: 'Cat' },
                        { key: 'cow', label: 'Cow' },
                        { key: 'elephant', label: 'Elephant' },
                      ].map((item) => (
                        <div key={item.key} className="flex items-center gap-1.5 px-1.5 py-1 rounded-xl bg-white/95 dark:bg-slate-800/95 border border-emerald-200/80 dark:border-emerald-800/60 shadow-2xs">
                          <img
                            src={VERIFIED_ANIMAL_IMAGE_MAP[item.key]}
                            alt={item.label}
                            className="w-5 h-5 rounded-md object-cover shrink-0 select-none"
                            referrerPolicy="no-referrer"
                          />
                          <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 truncate">{item.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        const animalLesson = LESSONS.find(l => l.id === 'beg-5') || null;
                        if (animalLesson) setSelectedLesson(animalLesson);
                        setAnimalSubCategory('land');
                        setActiveVocabIndex(0);
                        setShowAnimalCategoryModal(false);
                      }}
                      className="w-full py-2 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Study Land Animals' : 'ចូលរៀនសត្វលើគោក'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setAnimalSubCategory('land');
                        setShowAnimalCategoryModal(false);
                        setSelectedLesson(null);
                        onStartQuizForLesson('beg-5-land');
                      }}
                      className="w-full py-1.5 px-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Take Land Quiz' : 'ធ្វើតេស្តសត្វលើគោក'}</span>
                    </button>
                  </div>
                </div>

                {/* 2. Water Animals Card */}
                <div 
                  className={`group rounded-2xl p-4 border transition-all flex flex-col justify-between space-y-3 ${
                    !waterUnlocked
                      ? 'opacity-75 border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 cursor-not-allowed'
                      : animalSubCategory === 'water'
                      ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 ring-2 ring-blue-500/30 shadow-sm cursor-pointer'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer'
                  }`}
                  onClick={() => {
                    if (waterUnlocked) setAnimalSubCategory('water');
                  }}
                >
                  <div className={`w-full aspect-square max-w-[200px] mx-auto rounded-3xl p-3 flex flex-col items-center justify-between relative overflow-hidden bg-gradient-to-br from-sky-100/80 via-blue-50 to-cyan-200/50 dark:from-sky-950/60 dark:via-blue-900/30 dark:to-cyan-950/50 border border-blue-200/80 dark:border-blue-800/80 shadow-inner transition-transform ${waterUnlocked ? 'group-hover:scale-[1.02]' : ''}`}>
                    {!waterUnlocked ? (
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300 shadow-2xs z-10">
                        <Lock className="w-3 h-3" />
                        <span>{isEn ? 'Locked' : 'ជាប់សោ'}</span>
                      </span>
                    ) : waterDone ? (
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-blue-600 text-white px-2 py-0.5 text-[10px] font-bold shadow-2xs z-10">
                        <span>✓</span>
                        <span>{isEn ? 'Done' : 'រួចរាល់'}</span>
                      </span>
                    ) : null}
                    <div className="w-15 h-15 sm:w-16 sm:h-16 rounded-full overflow-hidden shadow-md ring-4 ring-blue-100/90 dark:ring-blue-900/60 shrink-0 bg-white dark:bg-slate-800">
                      <img
                        src={VERIFIED_ANIMAL_IMAGE_MAP.dolphin}
                        alt="Water Animals"
                        className="w-full h-full object-cover select-none"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 w-full">
                      {[
                        { key: 'fish', label: 'Fish' },
                        { key: 'dolphin', label: 'Dolphin' },
                        { key: 'crab', label: 'Crab' },
                        { key: 'squid', label: 'Squid' },
                      ].map((item) => (
                        <div key={item.key} className="flex items-center gap-1.5 px-1.5 py-1 rounded-xl bg-white/95 dark:bg-slate-800/95 border border-blue-200/80 dark:border-blue-800/60 shadow-2xs">
                          <img
                            src={VERIFIED_ANIMAL_IMAGE_MAP[item.key]}
                            alt={item.label}
                            className="w-5 h-5 rounded-md object-cover shrink-0 select-none"
                            referrerPolicy="no-referrer"
                          />
                          <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 truncate">{item.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 pt-1">
                    {!waterUnlocked ? (
                      <div className="w-full py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 text-center">
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                        <span>{isEn ? 'Complete Land Animals to unlock' : 'បញ្ចប់សត្វលើគោកដើម្បីដោះសោ'}</span>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const animalLesson = LESSONS.find(l => l.id === 'beg-5') || null;
                            if (animalLesson) setSelectedLesson(animalLesson);
                            setAnimalSubCategory('water');
                            setActiveVocabIndex(0);
                            setShowAnimalCategoryModal(false);
                          }}
                          className="w-full py-2 px-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Study Water Animals' : 'ចូលរៀនសត្វក្នុងទឹក'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setAnimalSubCategory('water');
                            setShowAnimalCategoryModal(false);
                            setSelectedLesson(null);
                            onStartQuizForLesson('beg-5-water');
                          }}
                          className="w-full py-1.5 px-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-800 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <HelpCircle className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Take Water Quiz' : 'ធ្វើតេស្តសត្វក្នុងទឹក'}</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* 3. Reptiles Card */}
                <div 
                  className={`group rounded-2xl p-4 border transition-all flex flex-col justify-between space-y-3 ${
                    !reptilesUnlocked
                      ? 'opacity-75 border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 cursor-not-allowed'
                      : animalSubCategory === 'reptiles'
                      ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/30 ring-2 ring-amber-500/30 shadow-sm cursor-pointer'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer'
                  }`}
                  onClick={() => {
                    if (reptilesUnlocked) setAnimalSubCategory('reptiles');
                  }}
                >
                  <div className={`w-full aspect-square max-w-[200px] mx-auto rounded-3xl p-3 flex flex-col items-center justify-between relative overflow-hidden bg-gradient-to-br from-amber-100/80 via-lime-50 to-emerald-200/50 dark:from-amber-950/60 dark:via-lime-900/30 dark:to-emerald-950/50 border border-amber-200/80 dark:border-amber-800/80 shadow-inner transition-transform ${reptilesUnlocked ? 'group-hover:scale-[1.02]' : ''}`}>
                    {!reptilesUnlocked ? (
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300 shadow-2xs z-10">
                        <Lock className="w-3 h-3" />
                        <span>{isEn ? 'Locked' : 'ជាប់សោ'}</span>
                      </span>
                    ) : reptilesDone ? (
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-amber-600 text-white px-2 py-0.5 text-[10px] font-bold shadow-2xs z-10">
                        <span>✓</span>
                        <span>{isEn ? 'Done' : 'រួចរាល់'}</span>
                      </span>
                    ) : null}
                    <div className="w-15 h-15 sm:w-16 sm:h-16 rounded-full overflow-hidden shadow-md ring-4 ring-amber-100/90 dark:ring-amber-900/60 shrink-0 bg-white dark:bg-slate-800">
                      <img
                        src={VERIFIED_ANIMAL_IMAGE_MAP.turtle}
                        alt="Reptiles"
                        className="w-full h-full object-cover select-none"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 w-full">
                      {[
                        { key: 'snake', label: 'Snake' },
                        { key: 'crocodile', label: 'Croc' },
                        { key: 'turtle', label: 'Turtle' },
                      ].map((item) => (
                        <div key={item.key} className="flex flex-col items-center justify-center gap-0.5 px-1 py-1 rounded-xl bg-white/95 dark:bg-slate-800/95 border border-amber-200/80 dark:border-amber-800/60 shadow-2xs text-center">
                          <img
                            src={VERIFIED_ANIMAL_IMAGE_MAP[item.key]}
                            alt={item.label}
                            className="w-6 h-6 rounded-md object-cover shrink-0 select-none"
                            referrerPolicy="no-referrer"
                          />
                          <span className="text-[10px] sm:text-[11px] font-bold text-slate-800 dark:text-slate-200 truncate w-full">{item.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 pt-1">
                    {!reptilesUnlocked ? (
                      <div className="w-full py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 text-center">
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                        <span>{isEn ? 'Complete Water Animals to unlock' : 'បញ្ចប់សត្វក្នុងទឹកដើម្បីដោះសោ'}</span>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const animalLesson = LESSONS.find(l => l.id === 'beg-5') || null;
                            if (animalLesson) setSelectedLesson(animalLesson);
                            setAnimalSubCategory('reptiles');
                            setActiveVocabIndex(0);
                            setShowAnimalCategoryModal(false);
                          }}
                          className="w-full py-2 px-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Study Reptiles' : 'ចូលរៀនសត្វល្មូន'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setAnimalSubCategory('reptiles');
                            setShowAnimalCategoryModal(false);
                            setSelectedLesson(null);
                            onStartQuizForLesson('beg-5-reptiles');
                          }}
                          className="w-full py-1.5 px-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-800 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <HelpCircle className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Take Reptiles Quiz' : 'ធ្វើតេស្តសត្វល្មូន'}</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Level Lessons & Quiz Selection Modal (Requirement 4) */}
      {selectedLevelForModal && (
        <LevelLessonSelectModal
          isOpen={selectedLevelForModal !== null}
          level={selectedLevelForModal}
          progress={progress}
          onClose={() => setSelectedLevelForModal(null)}
          onSelectLesson={(lesson) => {
            setSelectedLevelForModal(null);
            handleOpenLesson(lesson);
          }}
          onStartQuizForLesson={(lessonId) => {
            setSelectedLevelForModal(null);
            onStartQuizForLesson(lessonId);
          }}
        />
      )}

      {/* Polite Locked Level Modal */}
      {lockedModalLevel && (
        <LockedLevelModal
          isOpen={Boolean(lockedModalLevel)}
          level={lockedModalLevel}
          appLanguage={progress.appLanguage}
          onClose={() => setLockedModalLevel(null)}
          onGoToPrerequisite={(prereq) => {
            setLockedModalLevel(null);
            setExpandedLevels((prev) => ({
              ...prev,
              [prereq]: true,
            }));
            setSelectedLevelForModal(prereq);
          }}
        />
      )}

      {/* Lesson Completion Choices Modal (Image / Req 3: Back to Lessons or Practice Quiz) */}
      {completionChoiceModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 text-center shadow-2xl space-y-5 animate-in zoom-in-95 duration-200 text-slate-900 dark:text-slate-100">
            {/* Fanfare icon */}
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center mx-auto shadow-md shadow-emerald-500/20 text-3xl">
              🎉
            </div>

            <div className="space-y-1.5">
              {completionChoiceModal.hideQuiz ? (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-bold text-xs border border-sky-200 dark:border-sky-800">
                  <span>🔓</span>
                  <span>{isEn ? 'Part 2 Unlocked!' : 'ផ្នែកទី ២ ត្រូវបានដោះសោ!'}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold text-xs border border-emerald-200 dark:border-emerald-800">
                  <span>+</span><span>{completionChoiceModal.lesson.xpReward} XP</span>
                </span>
              )}
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                {completionChoiceModal.hideQuiz
                  ? isEn
                    ? 'Part 1 Completed!'
                    : 'បញ្ចប់ផ្នែកទី ១ ដោយជោគជ័យ!'
                  : isEn
                  ? 'Lesson Completed!'
                  : 'បញ្ចប់មេរៀនដោយជោគជ័យ!'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                {completionChoiceModal.hideQuiz
                  ? isEn
                    ? `Great work! Continue to ${completionChoiceModal.nextSubTypeLabel || 'Part 2'} to unlock the Quiz.`
                    : `ល្អណាស់! បន្តទៅ ${completionChoiceModal.nextSubTypeLabel || 'ផ្នែកទី ២'} ដើម្បីដោះសោតេស្ត (Quiz)។`
                  : isEn
                  ? `You've completed ${completionChoiceModal.lesson.titleEn}${completionChoiceModal.subCategoryLabel ? ` (${completionChoiceModal.subCategoryLabel})` : ''}!`
                  : `អ្នកបានបញ្ចប់មេរៀន ${completionChoiceModal.lesson.titleKh || completionChoiceModal.lesson.titleEn}${completionChoiceModal.subCategoryLabel ? ` (${completionChoiceModal.subCategoryLabel})` : ''} ដោយជោគជ័យ!`}
              </p>
            </div>

            {/* Clear Choices: Next Sub-Type (if any), Practice Quiz, & Back to Lessons */}
            <div className="space-y-2.5 pt-2">
              {completionChoiceModal.nextSubTypeId && (
                <button
                  type="button"
                  id="btn-completion-next-subtype"
                  onClick={() => {
                    const targetLesson = completionChoiceModal.lesson;
                    const nextId = completionChoiceModal.nextSubTypeId!;
                    setCompletionChoiceModal(null);
                    handleOpenLesson(targetLesson, undefined, nextId);
                  }}
                  className="w-full py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 font-khmer"
                >
                  <span>🌱</span>
                  <span>
                    {isEn
                      ? `Continue to ${completionChoiceModal.nextSubTypeLabel} →`
                      : `បន្តទៅផ្នែកបន្ទាប់៖ ${completionChoiceModal.nextSubTypeLabel} →`}
                  </span>
                </button>
              )}

              {/* Option B: Practice Quiz (hidden until Part 2 is unlocked/completed for sequential Time flow) */}
              {!completionChoiceModal.hideQuiz && (
                <button
                  type="button"
                  id="btn-completion-practice-quiz"
                  onClick={() => {
                    const targetQuiz = completionChoiceModal.quizTargetId;
                    setCompletionChoiceModal(null);
                    setSelectedLesson(null);
                    onStartQuizForLesson(targetQuiz);
                  }}
                  className="btn-accent-next w-full py-3.5 px-4 rounded-2xl text-white text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer group active:scale-98 font-khmer"
                >
                  <span className="text-base group-hover:scale-110 transition-transform">🎯</span>
                  <span>{isEn ? 'Practice Quiz' : 'ធ្វើតេស្តអនុវត្ត (Quiz)'}</span>
                </button>
              )}

              {/* Option A: Back to Lessons */}
              <button
                type="button"
                id="btn-completion-back-to-lessons"
                onClick={() => {
                  const targetLevel = completionChoiceModal.lesson.level;
                  setCompletionChoiceModal(null);
                  setSelectedLesson(null);
                  setSelectedLevelForModal(targetLevel);
                }}
                className="w-full py-3.5 px-4 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer border border-slate-200 dark:border-slate-700 active:scale-98 font-khmer"
              >
                <span>📚</span>
                <span>{isEn ? 'Back to Lessons' : 'ត្រឡប់ទៅមេរៀនវិញ'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Visual Sub-Category Cards Modal: Fruits & Vegetables (beg-4) */}
      {showFruitVegCategoryModal && (
        <SubCategoryCardsModal
          badgeText={isEn ? 'Beginner • Unit 04' : 'កម្រិតដំបូង • មេរៀនទី ០៤'}
          topicTag={isEn ? '🍎 Fresh Fruits & Vegetables' : '🍎 បន្លែ និងផ្លែឈើស្រស់ៗ'}
          headingEn="Select Fruits or Vegetables"
          headingKh="ជ្រើសរើសផ្លែឈើ ឬបន្លែដើម្បីចាប់ផ្តើម"
          subtitleEn="Choose a category to study vocabulary or take its targeted quiz:"
          subtitleKh="សូមជ្រើសរើសប្រភេទខាងក្រោម ដើម្បីចូលរៀន ឬធ្វើ Quiz ជាក់លាក់៖"
          items={FRUIT_VEG_SUBCATEGORIES}
          selectedId={fruitVegSelectedCardId}
          onSelectCard={(id) => setFruitVegSelectedCardId(id)}
          onStudy={(subId) => {
            const target = LESSONS.find((l) => l.id === 'beg-4');
            setShowFruitVegCategoryModal(false);
            if (target) {
              handleOpenLesson(target, undefined, subId);
            }
          }}
          onTakeQuiz={(quizTargetId) => {
            setShowFruitVegCategoryModal(false);
            setSelectedLesson(null);
            onStartQuizForLesson(quizTargetId);
          }}
          onClose={() => {
            setShowFruitVegCategoryModal(false);
            if (!selectedLesson) {
              setSelectedLevelForModal('beginner');
            }
          }}
          isEn={isEn}
        />
      )}

      {/* Visual Sub-Category Cards Modal: Food, Dining & Ordering + Daily Routine & Time sub-lesson (beg-3) */}
      {showFoodRoutineCategoryModal && (
        <SubCategoryCardsModal
          badgeText={isEn ? 'Beginner • Unit 03' : 'កម្រិតដំបូង • មេរៀនទី ០៣'}
          topicTag={isEn ? '🍽️ Food, Dining & Daily Routine' : '🍽️ ម្ហូបអាហារ និងទម្លាប់ប្រចាំថ្ងៃ'}
          headingEn="Select Lesson Section to Start"
          headingKh="ជ្រើសរើសផ្នែកមេរៀនដើម្បីចាប់ផ្តើម"
          subtitleEn="Study Food, Dining & Ordering or the Daily Routine & Time sub-lesson:"
          subtitleKh="សូមជ្រើសរើសម្ហូបអាហារ និងការកុម្ម៉ង់ ឬផ្នែករងទម្លាប់ប្រចាំថ្ងៃ និងម៉ោង៖"
          items={FOOD_ROUTINE_SUBCATEGORIES}
          selectedId={foodRoutineSelectedCardId}
          onSelectCard={(id) => setFoodRoutineSelectedCardId(id)}
          onStudy={(subId) => {
            const target = LESSONS.find((l) => l.id === 'beg-3');
            setShowFoodRoutineCategoryModal(false);
            if (target) {
              handleOpenLesson(target, undefined, subId);
            }
          }}
          onTakeQuiz={(quizTargetId) => {
            setShowFoodRoutineCategoryModal(false);
            setSelectedLesson(null);
            onStartQuizForLesson(quizTargetId);
          }}
          onClose={() => {
            setShowFoodRoutineCategoryModal(false);
            if (!selectedLesson) {
              setSelectedLevelForModal('beginner');
            }
          }}
          isEn={isEn}
        />
      )}

      {/* Visual Sub-Category Cards Modal: Telling Time (Beginner / Intermediate / Advanced) */}
      {pendingGroupedLessonObj && STRUCTURED_TIME_BY_LESSON_ID[pendingGroupedLessonObj.id] && (() => {
        const target = pendingGroupedLessonObj;
        const structured = STRUCTURED_TIME_BY_LESSON_ID[target.id];
        const part1Id = structured.subLessons[0]?.id || '';
        const part1Done =
          progress.completedLessonIds.includes(target.id) ||
          completedSubTypeIds.includes(part1Id);
        const timeCards = getTimeSubLessonCards(target.id, part1Done);
        const levelLabelEn =
          target.level === 'beginner'
            ? 'Beginner'
            : target.level === 'intermediate'
            ? 'Intermediate'
            : 'Advanced';
        const levelLabelKh =
          target.level === 'beginner'
            ? 'កម្រិតដំបូង'
            : target.level === 'intermediate'
            ? 'កម្រិតមធ្យម'
            : 'កម្រិតខ្ពស់';
        const paddedUnit = String(target.order).padStart(2, '0');

        return (
          <SubCategoryCardsModal
            badgeText={
              isEn
                ? `${levelLabelEn} • Unit ${paddedUnit}`
                : `${levelLabelKh} • មេរៀនទី ${toKhmerNumber(paddedUnit)}`
            }
            topicTag={isEn ? '🕒 Telling Time in English' : '🕒 ការប្រាប់ម៉ោងជាភាសាអង់គ្លេស'}
            headingEn="Select Telling Time Section"
            headingKh="ជ្រើសរើសផ្នែកមេរៀនប្រាប់ម៉ោង"
            subtitleEn="Complete Part 1 first to unlock Part 2, or practice with the quiz:"
            subtitleKh="បញ្ចប់ផ្នែកទី ១ ជាមុនសិនដើម្បីដោះសោផ្នែកទី ២ ឬធ្វើតេស្ត (Quiz)៖"
            items={timeCards}
            selectedId={timeModalSelectedCardId || part1Id}
            onSelectCard={(id) => setTimeModalSelectedCardId(id)}
            onStudy={(subId) => {
              setPendingGroupedLessonObj(null);
              handleOpenLesson(target, undefined, subId);
            }}
            onTakeQuiz={(quizTargetId) => {
              setPendingGroupedLessonObj(null);
              setSelectedLesson(null);
              onStartQuizForLesson(quizTargetId);
            }}
            onClose={() => {
              setPendingGroupedLessonObj(null);
              if (!selectedLesson) {
                setSelectedLevelForModal(target.level);
              }
            }}
            isEn={isEn}
          />
        );
      })()}

      {/* Fallback Same-Type Grouped Sub-Type Selection Modal for any other grouped lesson */}
      {pendingGroupedLessonObj &&
        !STRUCTURED_TIME_BY_LESSON_ID[pendingGroupedLessonObj.id] &&
        buildGroupedLessonConfig(pendingGroupedLessonObj) && (
          <div
            className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setPendingGroupedLessonObj(null)}
          >
            <div
              className="w-full max-w-lg animate-in zoom-in-95 duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              <SameTypeLessonModal
                lesson={buildGroupedLessonConfig(pendingGroupedLessonObj)!}
                isStudent={!canBypassLock}
                showKhmer={!isEn}
                onSelectSubType={(subTypeId) => {
                  const target = pendingGroupedLessonObj;
                  setPendingGroupedLessonObj(null);
                  handleOpenLesson(target, undefined, subTypeId);
                }}
                onStartQuiz={() => {
                  const target = pendingGroupedLessonObj;
                  setPendingGroupedLessonObj(null);
                  setSelectedLesson(null);
                  onStartQuizForLesson(target.id);
                }}
                onClose={() => setPendingGroupedLessonObj(null)}
              />
            </div>
          </div>
        )}

      <GrammarLessonPlayer
        isOpen={isGrammarPlayerOpen}
        onClose={() => {
          setIsGrammarPlayerOpen(false);
          setActiveGrammarInitialCardId(undefined);
        }}
        speechRate={progress.speechRate}
        isEn={isEn}
        initialCardId={activeGrammarInitialCardId}
        selectedCefrLevel={activeGrammarCefrLevel}
        onTakeLevelQuiz={(lvl) => {
          setIsGrammarPlayerOpen(false);
          setActiveGrammarInitialCardId(undefined);
          if (selectedLesson) {
            setSelectedLesson(null);
            onStartQuizForLesson(selectedLesson.id);
          } else {
            const fallbackId =
              lvl === 'A1' || lvl === 'A2'
                ? beginnerLessons[0]?.id || 'beg-1'
                : intermediateLessons[0]?.id || 'int-1';
            onStartQuizForLesson(fallbackId);
          }
        }}
      />

      <GeminiLiveSpeakingModal
        isOpen={speakingPracticeContext !== null}
        onClose={() => setSpeakingPracticeContext(null)}
        context={speakingPracticeContext}
        isEn={isEn}
      />

    </section>
  );
};

