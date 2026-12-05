import React, { useState } from 'react';
import { Sparkles, Box } from 'lucide-react';
import { getKhmerPhonetic } from '../utils/phonetics';
import { speakEnglish, stopSpeaking } from '../utils/audio';
import { AudioControlWithPopover, VoiceType } from './AudioControlWithPopover';
import { ANIMAL_IMAGE_MAP, cleanAnimalKhmer } from '../utils/quizIllustrationResolver';
import {
  LessonVisualFrame,
  VERIFIED_ANIMAL_VISUALS,
  hasExactWord,
  resolveStrictAnimalSubject,
} from '../utils/verifiedLessonVisuals';
import { TIME_DAY_KH, MONTHS_12_MAP, getSeasonInfo } from '../utils/timeSeasonConstants';
import { STANDARD_PHONETICS_ITEMS, StandardPhoneticItem } from '../data/phoneticsLessons';
import { ALPHABET_KHMER_SOUNDS, AlphabetSoundItem } from '../data/alphabetFoundationLesson';

// 2D Flat Vector Educational Illustration Imports (Matching Level Card Vector Art)
import imgGreetingVector from '../assets/images/greeting_vector_1789321409379.jpg';
import imgStudyVector from '../assets/images/study_vector_1789321423120.jpg';
import imgDiningVector from '../assets/images/dining_vector_1789321437986.jpg';
import imgAirportTravelVector from '../assets/images/airport_travel_vector_1789309716644.jpg';
import imgBusinessDealVector from '../assets/images/business_deal_vector_1789309731051.jpg';
import imgRuralStudentVector from '../assets/images/rural_student_vector_1789309701604.jpg';
import imgClockAlarmVector from '../assets/images/lesson_clock_alarm_1789409423941.jpg';
import imgLibraryStudyVector from '../assets/images/lesson_library_study_1789409371632.jpg';
import imgPresentationVector from '../assets/images/lesson_presentation_1789409384440.jpg';
import imgMarketShopVector from '../assets/images/lesson_market_shop_1789409398657.jpg';
import imgHospitalCareVector from '../assets/images/lesson_hospital_care_1789409410918.jpg';
import imgGraduationVector from '../assets/images/lesson_graduation_1789409437903.jpg';

// New Flat 2D Educational Illustrations (Replacing 3D Graphics)
import imgConversationVector from '../assets/images/conversation_vector_1789410142218.jpg';
import imgGratitudeVector from '../assets/images/gratitude_vector_1789410154666.jpg';
import imgCareerVector from '../assets/images/career_vector_1789410168168.jpg';
import imgRoutineVector from '../assets/images/routine_vector_1789410180428.jpg';

// Clean Portrait Isolated Fruit Graphics (Pure White Backgrounds, Studio Renders)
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

interface IllustrationCardProps {
  englishWord?: string;
  khmerWord?: string;
  topicId?: string;
  category?: string;
  imageUrl?: string;
  className?: string;
  containerClassName?: string;
  imageClassName?: string;
  showPhoneticsBanner?: boolean;
  titleEn?: string;
  titleKh?: string;
  appLanguage?: 'km' | 'kh' | 'en';
  phoneticEntry?: StandardPhoneticItem;
  alphabetEntry?: AlphabetSoundItem;
}

interface SceneVisual {
  url: string;
  alt: string;
  taglineEn: string;
  taglineKh: string;
}

export const IllustrationCard: React.FC<IllustrationCardProps> = ({
  englishWord = 'hello',
  khmerWord = 'ជម្រាបសួរ',
  topicId,
  imageUrl,
  className = '',
  containerClassName,
  imageClassName,
  showPhoneticsBanner = true,
  appLanguage,
  phoneticEntry,
  alphabetEntry,
}) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const isEn = appLanguage === 'en' || (typeof window !== 'undefined' && (localStorage.getItem('currentLang') === 'en' || localStorage.getItem('eng_kh_app_language') === 'en'));

  const safeEn = (englishWord || 'hello').trim();
  const cleanEn = safeEn.toLowerCase();
  const phoneticGuide = getKhmerPhonetic(safeEn);

  const handlePlaySound = async (rate?: number, voice?: VoiceType) => {
    if (isPlayingAudio) {
      stopSpeaking();
      setIsPlayingAudio(false);
      return;
    }
    stopSpeaking();
    setIsPlayingAudio(true);
    try {
      await speakEnglish(safeEn, rate, voice);
    } finally {
      setIsPlayingAudio(false);
    }
  };

  // Strict whole-word & exact subject matching — never show unrelated or placeholder images
  const matchedAnimalKey =
    resolveStrictAnimalSubject(cleanEn) ||
    resolveStrictAnimalSubject(khmerWord || '');
  const verifiedAnimalVisual = matchedAnimalKey
    ? VERIFIED_ANIMAL_VISUALS[matchedAnimalKey]
    : null;

  const getVisualScene = (): SceneVisual | null => {
    const matchAnyWord = (words: string[]) =>
      words.some((w) => (w.includes(' ') ? cleanEn.includes(w) : hasExactWord(cleanEn, w)));

    // 1. Verified Animals (Gentle Studio Ghibli-inspired 2D storybook illustrations)
    if (verifiedAnimalVisual) {
      return {
        url: verifiedAnimalVisual.imageUrl,
        alt: verifiedAnimalVisual.altText,
        taglineEn: safeEn,
        taglineKh: khmerWord || '',
      };
    }

    // 2. Fresh Fruits & Vegetables (Exact subject isolated graphics)
    if (matchAnyWord(['coconut']) || khmerWord?.includes('ដូង')) {
      return {
        url: imgFruitCoconut,
        alt: 'Clean isolated fresh coconut on pure seamless white background',
        taglineEn: 'Fresh Tropical Coconut',
        taglineKh: 'ផ្លែដូងស្រស់',
      };
    }
    if (matchAnyWord(['dragon fruit', 'dragonfruit', 'pitaya']) || khmerWord?.includes('ស្រកានាគ')) {
      return {
        url: imgFruitDragonFruit,
        alt: 'Clean isolated vibrant pink dragon fruit on pure seamless white background',
        taglineEn: 'Sweet Vibrant Dragon Fruit',
        taglineKh: 'ផ្លែស្រកានាគ',
      };
    }
    if (matchAnyWord(['mango']) || khmerWord?.includes('ស្វាយ')) {
      return {
        url: imgFruitMango,
        alt: 'Clean isolated ripe golden mango on pure seamless white background',
        taglineEn: 'Sweet Golden Mango',
        taglineKh: 'ផ្លែស្វាយ',
      };
    }
    if (matchAnyWord(['apple']) || khmerWord?.includes('ប៉ោម')) {
      return {
        url: imgFruitApple,
        alt: 'Clean isolated crisp red apple on pure seamless white background',
        taglineEn: 'Fresh Crisp Apple',
        taglineKh: 'ផ្លែប៉ោម',
      };
    }
    if (matchAnyWord(['banana']) || khmerWord?.includes('ចេក')) {
      return {
        url: imgFruitBanana,
        alt: 'Clean isolated ripe yellow banana on pure seamless white background',
        taglineEn: 'Ripe Yellow Banana',
        taglineKh: 'ផ្លែចេក',
      };
    }
    if (matchAnyWord(['orange']) || khmerWord?.includes('ក្រូច')) {
      return {
        url: imgFruitOrange,
        alt: 'Clean isolated juicy orange on pure seamless white background',
        taglineEn: 'Juicy Citrus Orange',
        taglineKh: 'ផ្លែក្រូច',
      };
    }
    if (matchAnyWord(['carrot']) || khmerWord?.includes('ការ៉ុត')) {
      return {
        url: imgFruitCarrot,
        alt: 'Clean isolated fresh crunchy orange carrot on pure seamless white background',
        taglineEn: 'Crunchy Carrot',
        taglineKh: 'ការ៉ុត',
      };
    }
    if (matchAnyWord(['tomato', 'tomatoes']) || khmerWord?.includes('ប៉េងប៉ោះ')) {
      return {
        url: imgFruitTomato,
        alt: 'Clean isolated fresh ripe red tomato on pure seamless white background',
        taglineEn: 'Fresh Garden Tomato',
        taglineKh: 'ប៉េងប៉ោះ',
      };
    }
    if (matchAnyWord(['cabbage']) || khmerWord?.includes('ស្ពៃក្តោប')) {
      return {
        url: imgFruitCabbage,
        alt: 'Clean isolated crisp green farm cabbage on pure seamless white background',
        taglineEn: 'Crisp Green Cabbage',
        taglineKh: 'ស្ពៃក្តោប',
      };
    }
    if (matchAnyWord(['broccoli']) || khmerWord?.includes('ផ្កាខាត់ណាខៀវ')) {
      return {
        url: imgFruitBroccoli,
        alt: 'Clean isolated nutritious green broccoli floret on pure seamless white background',
        taglineEn: 'Nutritious Green Broccoli',
        taglineKh: 'ផ្កាខាត់ណាខៀវ',
      };
    }

    // 3. Wake up & Morning Alarm (Exact phrases only)
    if (matchAnyWord(['wake up', 'alarm', 'alarm clock', 'get up'])) {
      return {
        url: imgClockAlarmVector,
        alt: 'Storybook illustration of waking up cheerfully in the morning with an alarm clock',
        taglineEn: 'Morning Routine & Wake-Up',
        taglineKh: 'ទម្លាប់ភ្ញាក់ពីគេងពេលព្រឹក',
      };
    }

    // 4. Gratitude & Courtesy
    if (matchAnyWord(['thank you', 'thanks', 'please', 'appreciate', 'gratitude'])) {
      return {
        url: imgGratitudeVector,
        alt: 'Storybook illustration of a polite student expressing gratitude',
        taglineEn: 'Gratitude & Courtesy',
        taglineKh: 'ការថ្លែងអំណរគុណ និងសុជីវធម៌',
      };
    }

    // 5. Dialogue & English Conversation
    if (matchAnyWord(['how are you', 'dialogue', 'conversation', 'goodbye', 'bye', 'see you'])) {
      return {
        url: imgConversationVector,
        alt: 'Storybook illustration of two students having a friendly English conversation',
        taglineEn: 'Friendly Conversation',
        taglineKh: 'ការសន្ទនាភាសាអង់គ្លេស',
      };
    }

    // 6. Meeting & Introductions
    if (matchAnyWord(['nice to meet you', 'nice to meet', 'pleased to meet', 'handshake'])) {
      return {
        url: imgBusinessDealVector,
        alt: 'Storybook illustration of two people greeting warmly',
        taglineEn: 'Warm Greeting',
        taglineKh: 'ការស្វាគមន៍ដោយភាពកក់ក្តៅ',
      };
    }

    // 7. Greeting & Welcome (Strict whole words so "hi" never matches "this", "chair", "white")
    if (matchAnyWord(['hello', 'hi', 'good morning', 'good afternoon', 'good evening', 'welcome'])) {
      return {
        url: imgGreetingVector,
        alt: 'Storybook illustration of cheerful students waving hello warmly',
        taglineEn: 'Friendly Greeting',
        taglineKh: 'ការស្វាគមន៍ដោយភាពរាក់ទាក់',
      };
    }

    // 8. Daily Routine & Habits
    if (matchAnyWord(['daily routine', 'routine', 'schedule', 'brush teeth', 'habit', 'habits'])) {
      return {
        url: imgRoutineVector,
        alt: 'Storybook illustration of a student daily routine and planner',
        taglineEn: 'Daily Routine',
        taglineKh: 'ទម្លាប់ប្រចាំថ្ងៃ',
      };
    }

    // 9. Travel & Airport
    if (matchAnyWord(['travel', 'airport', 'airplane', 'plane', 'flight', 'passport', 'luggage'])) {
      return {
        url: imgAirportTravelVector,
        alt: 'Storybook illustration of international travel at the airport',
        taglineEn: 'Travel & Airport',
        taglineKh: 'ការធ្វើដំណើរ',
      };
    }

    // 10. Food & Dining
    if (matchAnyWord(['restaurant', 'cafe', 'coffee', 'dining', 'menu', 'delicious', 'order food', 'breakfast', 'lunch', 'dinner'])) {
      return {
        url: imgDiningVector,
        alt: 'Storybook illustration of friends dining at a cafe table',
        taglineEn: 'Food & Dining',
        taglineKh: 'អាហារ និងភោជនីយដ្ឋាន',
      };
    }

    // 11. Workplace & Career
    if (matchAnyWord(['office', 'career', 'workplace', 'interview', 'resume', 'meeting', 'colleague', 'manager'])) {
      return {
        url: imgCareerVector,
        alt: 'Storybook illustration of a professional working at a desk',
        taglineEn: 'Career & Workplace',
        taglineKh: 'អាជីព និងកន្លែងធ្វើការ',
      };
    }

    // 12. Presentation & Public Speaking
    if (matchAnyWord(['presentation', 'speech', 'public speaking'])) {
      return {
        url: imgPresentationVector,
        alt: 'Storybook illustration of a student giving a presentation',
        taglineEn: 'Presentation & Speech',
        taglineKh: 'ការធ្វើបទបង្ហាញ',
      };
    }

    // 13. Shopping & Market
    if (matchAnyWord(['market', 'supermarket', 'grocery', 'shopping', 'cashier', 'shop', 'price'])) {
      return {
        url: imgMarketShopVector,
        alt: 'Storybook illustration of shopping at a market counter',
        taglineEn: 'Market & Shopping',
        taglineKh: 'ការទិញទំនិញនៅទីផ្សារ',
      };
    }

    // 14. Health & Hospital
    if (matchAnyWord(['hospital', 'doctor', 'clinic', 'medicine', 'nurse', 'patient', 'pharmacy'])) {
      return {
        url: imgHospitalCareVector,
        alt: 'Storybook illustration of a caring doctor in a clinic',
        taglineEn: 'Health & Clinic',
        taglineKh: 'សុខភាព និងមន្ទីរពេទ្យ',
      };
    }

    // 15. Graduation & Certificate
    if (matchAnyWord(['graduation', 'graduate', 'certificate', 'diploma'])) {
      return {
        url: imgGraduationVector,
        alt: 'Storybook illustration of a proud student holding a diploma',
        taglineEn: 'Graduation & Achievement',
        taglineKh: 'សមិទ្ធផលសិក្សា',
      };
    }

    // 16. Library & Study
    if (matchAnyWord(['library', 'research', 'textbook', 'study', 'studying', 'classroom', 'homework'])) {
      return {
        url: imgLibraryStudyVector,
        alt: 'Storybook illustration of a student studying with books in a library',
        taglineEn: 'Library & Study',
        taglineKh: 'ការសិក្សា និងបណ្ណាល័យ',
      };
    }

    // Strict topic match: return null when no direct subject illustration exists (never show an unrelated placeholder)
    return null;
  };

  const scene = getVisualScene();
  const safeExplicitImage =
    imageUrl && !imageUrl.includes('unsplash.com') ? imageUrl : undefined;
  const displayImage = verifiedAnimalVisual?.imageUrl || safeExplicitImage || scene?.url || null;

  const isNumberTopic =
    topicId === 'numbers-0-100' ||
    topicId === 'numbers-0-40' ||
    topicId === 'numbers-41-100' ||
    topicId === 'higher-numbers' ||
    topicId === 'large-numbers';
  const isOrdinalTopic = topicId === 'ordinal-numbers' || topicId === 'ordinals';
  const isDaysMonthsTopic =
    topicId === 'days-months' || topicId === 'days-of-week' || topicId === 'months-12';
  const isTimeClockTopic =
    topicId === 'clock-24h' ||
    topicId === 'clock-hours-minutes' ||
    topicId === 'clock-12h-24h' ||
    topicId === 'clock-time-reading' ||
    topicId === 'clock-hms' ||
    topicId === 'clock-timezones';
  const isAlphabetTopic = Boolean(alphabetEntry) || topicId === 'alphabet-az';
  const isPhoneticsTopic =
    Boolean(phoneticEntry) ||
    topicId === 'phonetics-vowels' ||
    topicId === 'phonetics-diphthongs' ||
    topicId === 'phonetics-consonants' ||
    topicId === 'phonetics-notes';
  const hasKhmerFooter = Boolean(khmerWord && khmerWord.trim().length > 0);

  const isFoundationDomainVisual =
    !imageUrl &&
    (isNumberTopic ||
      isDaysMonthsTopic ||
      topicId === 'seasons-sequence' ||
      topicId === 'seasons-only' ||
      topicId === 'sequence-order' ||
      isOrdinalTopic ||
      isTimeClockTopic ||
      isAlphabetTopic ||
      isPhoneticsTopic);

  const renderFoundationDomainVisual = () => {
    const parenMatch = safeEn.match(/\(([^)]+)\)/);
    const extractedToken = parenMatch ? parenMatch[1].replace(/Year\s+/i, '').trim() : '';

    if (isAlphabetTopic) {
      const matchedAlpha =
        alphabetEntry ||
        ALPHABET_KHMER_SOUNDS.find((entry) => entry.word.toLowerCase() === cleanEn) ||
        ALPHABET_KHMER_SOUNDS[0];

      return (
        <div className="w-full h-full flex flex-col items-center justify-center p-5 select-none bg-gradient-to-br from-emerald-50/80 via-white to-sky-50/75 dark:from-slate-900 dark:via-slate-800 dark:to-emerald-950/40">
          <div className="flex flex-col items-center justify-center my-auto text-center gap-3.5">
            <div className="min-w-[144px] px-5 py-4 rounded-2xl border border-emerald-200 dark:border-emerald-700 bg-emerald-50/85 dark:bg-slate-800/95 shadow-2xs flex flex-col items-center justify-center gap-1.5">
              <span className="text-5xl sm:text-6xl font-black tracking-tight leading-none text-emerald-700 dark:text-emerald-300">
                {matchedAlpha.letter}
              </span>
              <span className="inline-flex items-center rounded-full bg-white/90 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-700 px-3 py-0.5 text-xs font-bold font-khmer text-emerald-800 dark:text-emerald-200">
                {matchedAlpha.khSound}
              </span>
            </div>

            <div className="flex flex-col items-center gap-1">
              <span className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-amber-200/90 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/50 px-3.5 py-1.5 text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 shadow-2xs">
                <span aria-hidden="true">{matchedAlpha.icon}</span>
                {hasKhmerFooter && matchedAlpha.khMeaning && (
                  <>
                    <span className="font-khmer rounded-md bg-amber-100/85 dark:bg-amber-900/50 px-1.5 py-0.5 text-xs font-semibold text-amber-900 dark:text-amber-200">
                      {matchedAlpha.khMeaning}
                    </span>
                    <span className="text-slate-400 dark:text-slate-500" aria-hidden="true">·</span>
                  </>
                )}
                <span>{matchedAlpha.word}</span>
              </span>
              <span className="font-mono text-sm font-semibold text-indigo-700 dark:text-indigo-300">
                {matchedAlpha.ipa}
              </span>
            </div>
          </div>
        </div>
      );
    }

    if (isPhoneticsTopic) {
      const matchedEntry =
        phoneticEntry ||
        STANDARD_PHONETICS_ITEMS.find(
          (entry) =>
            entry.word.toLowerCase() === cleanEn ||
            entry.word.replace('·', ',').toLowerCase() === cleanEn
        ) ||
        STANDARD_PHONETICS_ITEMS[0];

      const groupTheme =
        matchedEntry.section === 'Vowels'
          ? {
              bg: 'from-sky-50/80 via-white to-emerald-50/70 dark:from-slate-900 dark:via-slate-800 dark:to-sky-950/50',
              pill: 'bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-200 border-sky-200 dark:border-sky-800',
              symbolCard: 'bg-indigo-50/90 dark:bg-slate-800/95 border-indigo-200 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300',
              wordChip: 'bg-amber-50/80 dark:bg-amber-950/50 border-amber-200/80 dark:border-amber-800 text-slate-900 dark:text-slate-100',
              divider: 'border-sky-100 dark:border-slate-700/70',
            }
          : matchedEntry.section === 'Diphthongs'
          ? {
              bg: 'from-amber-50/70 via-white to-sky-50/70 dark:from-slate-900 dark:via-slate-800 dark:to-amber-950/50',
              pill: 'bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-200 border-amber-200 dark:border-amber-800',
              symbolCard: 'bg-amber-50/90 dark:bg-slate-800/95 border-amber-200 dark:border-amber-700 text-amber-700 dark:text-amber-300',
              wordChip: 'bg-sky-50/80 dark:bg-sky-950/50 border-sky-200/80 dark:border-sky-800 text-slate-900 dark:text-slate-100',
              divider: 'border-amber-100 dark:border-slate-700/70',
            }
          : matchedEntry.section === 'Consonants'
          ? {
              bg: 'from-indigo-50/70 via-white to-sky-50/70 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-950/50',
              pill: 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-200 border-indigo-200 dark:border-indigo-800',
              symbolCard: 'bg-indigo-50/90 dark:bg-slate-800/95 border-indigo-200 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300',
              wordChip: 'bg-emerald-50/80 dark:bg-emerald-950/50 border-emerald-200/80 dark:border-emerald-800 text-slate-900 dark:text-slate-100',
              divider: 'border-indigo-100 dark:border-slate-700/70',
            }
          : {
              bg: 'from-purple-50/70 via-white to-rose-50/70 dark:from-slate-900 dark:via-slate-800 dark:to-purple-950/50',
              pill: 'bg-purple-50 dark:bg-purple-950/70 text-purple-700 dark:text-purple-200 border-purple-200 dark:border-purple-800',
              symbolCard: 'bg-purple-50/90 dark:bg-slate-800/95 border-purple-200 dark:border-purple-700 text-purple-700 dark:text-purple-300',
              wordChip: 'bg-amber-50/80 dark:bg-amber-950/50 border-amber-200/80 dark:border-amber-800 text-slate-900 dark:text-slate-100',
              divider: 'border-purple-100 dark:border-slate-700/70',
            };

      const symbolLength = matchedEntry.symbol.length;
      const symbolTextSize =
        symbolLength >= 6 ? 'text-2xl sm:text-3xl' : symbolLength >= 3 ? 'text-3xl sm:text-4xl' : 'text-5xl sm:text-6xl';

      return (
        <div className={`w-full h-full flex flex-col items-center justify-center p-5 select-none bg-gradient-to-br ${groupTheme.bg}`}>
          <div className="flex flex-col items-center justify-center my-auto text-center gap-4">
            <div className={`min-w-[132px] px-5 py-4 rounded-2xl border shadow-2xs flex flex-col items-center justify-center gap-1.5 ${groupTheme.symbolCard}`}>
              <span className={`${symbolTextSize} font-black tracking-tight leading-none font-mono`}>
                {matchedEntry.symbol}
              </span>
              {matchedEntry.khSoundCue && (
                <span
                  className={
                    matchedEntry.lengthType === 'short'
                      ? 'phonetic-mist-short inline-flex items-center rounded-full bg-gradient-to-r from-sky-100/85 via-sky-50/75 to-transparent dark:from-sky-900/70 dark:via-sky-950/55 dark:to-transparent px-2.5 py-0.5 text-xs font-bold font-khmer text-sky-900/90 dark:text-sky-200 shadow-[0_0_12px_rgba(125,211,252,0.5)]'
                      : 'phonetic-mist-long inline-flex items-center rounded-full bg-gradient-to-r from-indigo-100/85 via-violet-100/65 to-transparent dark:from-indigo-900/70 dark:via-violet-950/55 dark:to-transparent px-3.5 py-0.5 text-xs font-bold font-khmer tracking-widest text-indigo-900/90 dark:text-indigo-200 shadow-[0_0_18px_rgba(165,180,252,0.55)]'
                  }
                >
                  ({matchedEntry.khSoundCue})
                </span>
              )}
            </div>

            <div className="flex flex-col items-center gap-1.5">
              <span className={`inline-flex flex-wrap items-center justify-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-sm sm:text-base font-bold shadow-2xs ${groupTheme.wordChip}`}>
                <span aria-hidden="true">{matchedEntry.icon}</span>
                {hasKhmerFooter && matchedEntry.khMeaning && (
                  <>
                    <span className="font-khmer rounded-md bg-amber-100/85 dark:bg-amber-900/50 px-1.5 py-0.5 text-xs font-semibold text-amber-900 dark:text-amber-200">
                      {matchedEntry.khMeaning}
                    </span>
                    <span className="text-slate-400 dark:text-slate-500" aria-hidden="true">·</span>
                  </>
                )}
                <span>{matchedEntry.word}</span>
              </span>
              <span className="font-mono text-sm font-semibold text-indigo-700 dark:text-indigo-300">
                {matchedEntry.ipa}
              </span>
            </div>
          </div>
        </div>
      );
    }

    if (isTimeClockTopic) {
      const clockDisplay = extractedToken || '24H';
      const cleanTitle = safeEn.replace(/\s*\([^)]*\)/g, '').trim();
      const lowerClockTitle = cleanTitle.toLowerCase();
      const hourMatch = clockDisplay.match(/^(\d{2}):(\d{2})/);
      const parsedHour = hourMatch ? Number(hourMatch[1]) : null;
      const isDuration =
        clockDisplay === '00:01:00' ||
        clockDisplay === '00:03:05' ||
        clockDisplay === '01:00:00' ||
        clockDisplay === '02:45:30' ||
        clockDisplay === '02:04:45' ||
        lowerClockTitle.includes('seconds') && !clockDisplay.includes('07:') && !clockDisplay.includes('22:') && !clockDisplay.includes('21:') && !clockDisplay.includes('00:') && !clockDisplay.includes('16:') && !clockDisplay.includes('23:');

      // Match clean time-of-day / clock pastel theme in light mode and soft low-glare surface in dark mode
      const periodStyle =
        topicId === 'clock-timezones' && (clockDisplay.includes('UTC') || clockDisplay.includes('ICT'))
          ? {
              emoji: '🌍',
              periodTag: clockDisplay.includes('UTC') ? 'UTC' : 'UTC+7 · ICT',
              bg: 'from-emerald-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/45',
              pill: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-700/60',
              box: 'bg-emerald-50/60 border-emerald-200/90 shadow-2xs dark:bg-emerald-950/55 dark:border-emerald-500/35',
              digits: 'text-emerald-800 dark:text-emerald-200',
              footerBorder: 'border-emerald-200/70 dark:border-slate-700/70',
              footerText: 'text-emerald-800 dark:text-emerald-300',
            }
          : isDuration
          ? {
              emoji: '⏱️',
              periodTag: 'HH:MM:SS',
              bg: 'from-emerald-50 via-white to-sky-50 dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/45',
              pill: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-700/60',
              box: 'bg-emerald-50/60 border-emerald-200/90 shadow-2xs dark:bg-emerald-950/55 dark:border-emerald-500/35',
              digits: 'text-emerald-800 dark:text-emerald-200',
              footerBorder: 'border-emerald-200/70 dark:border-slate-700/70',
              footerText: 'text-emerald-800 dark:text-emerald-300',
            }
          : lowerClockTitle.includes('midnight') || (parsedHour !== null && parsedHour >= 0 && parsedHour <= 3)
          ? {
              emoji: '🌙',
              periodTag: 'MIDNIGHT',
              bg: 'from-indigo-50 via-white to-violet-50 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/50',
              pill: 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-950/80 dark:text-indigo-300 dark:border-indigo-700/60',
              box: 'bg-indigo-50/60 border-indigo-200/90 shadow-2xs dark:bg-indigo-950/60 dark:border-indigo-500/35',
              digits: 'text-indigo-800 dark:text-indigo-200',
              footerBorder: 'border-indigo-200/70 dark:border-slate-700/70',
              footerText: 'text-indigo-800 dark:text-indigo-300',
            }
          : (parsedHour !== null && parsedHour >= 4 && parsedHour <= 11) || lowerClockTitle.includes('morning')
          ? {
              emoji: '🌅',
              periodTag: 'MORNING',
              bg: 'from-amber-50 via-white to-orange-50 dark:from-slate-900 dark:via-slate-900 dark:to-amber-950/40',
              pill: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/80 dark:text-amber-300 dark:border-amber-700/60',
              box: 'bg-amber-50/60 border-amber-200/90 shadow-2xs dark:bg-amber-950/55 dark:border-amber-500/35',
              digits: 'text-amber-800 dark:text-amber-200',
              footerBorder: 'border-amber-200/70 dark:border-slate-700/70',
              footerText: 'text-amber-900 dark:text-amber-300',
            }
          : lowerClockTitle.includes('noon') || (parsedHour !== null && parsedHour === 12)
          ? {
              emoji: '☀️',
              periodTag: 'NOON',
              bg: 'from-sky-50 via-white to-cyan-50 dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/45',
              pill: 'bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-950/80 dark:text-sky-300 dark:border-sky-700/60',
              box: 'bg-sky-50/60 border-sky-200/90 shadow-2xs dark:bg-sky-950/55 dark:border-sky-500/35',
              digits: 'text-sky-800 dark:text-sky-200',
              footerBorder: 'border-sky-200/70 dark:border-slate-700/70',
              footerText: 'text-sky-800 dark:text-sky-300',
            }
          : parsedHour !== null && parsedHour >= 13 && parsedHour <= 16
          ? {
              emoji: '☀️',
              periodTag: 'AFTERNOON',
              bg: 'from-sky-50 via-white to-cyan-50 dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/45',
              pill: 'bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-950/80 dark:text-sky-300 dark:border-sky-700/60',
              box: 'bg-sky-50/60 border-sky-200/90 shadow-2xs dark:bg-sky-950/55 dark:border-sky-500/35',
              digits: 'text-sky-800 dark:text-sky-200',
              footerBorder: 'border-sky-200/70 dark:border-slate-700/70',
              footerText: 'text-sky-800 dark:text-sky-300',
            }
          : parsedHour !== null && parsedHour >= 17 && parsedHour <= 20
          ? {
              emoji: '🌇',
              periodTag: 'EVENING',
              bg: 'from-orange-50 via-white to-rose-50 dark:from-slate-900 dark:via-slate-900 dark:to-orange-950/40',
              pill: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-950/80 dark:text-orange-300 dark:border-orange-700/60',
              box: 'bg-orange-50/60 border-orange-200/90 shadow-2xs dark:bg-orange-950/55 dark:border-orange-500/35',
              digits: 'text-orange-800 dark:text-orange-200',
              footerBorder: 'border-orange-200/70 dark:border-slate-700/70',
              footerText: 'text-orange-800 dark:text-orange-300',
            }
          : {
              emoji: '✨',
              periodTag: 'NIGHT',
              bg: 'from-indigo-50 via-white to-purple-50 dark:from-slate-900 dark:via-slate-900 dark:to-purple-950/45',
              pill: 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-950/80 dark:text-purple-300 dark:border-purple-700/60',
              box: 'bg-purple-50/60 border-purple-200/90 shadow-2xs dark:bg-purple-950/55 dark:border-purple-500/35',
              digits: 'text-purple-800 dark:text-purple-200',
              footerBorder: 'border-purple-200/70 dark:border-slate-700/70',
              footerText: 'text-purple-800 dark:text-purple-300',
            };

      return (
        <div className={`w-full h-full flex flex-col items-center justify-between p-4 select-none bg-gradient-to-br ${periodStyle.bg}`}>
          <div className="w-full flex items-center justify-between text-xs font-medium tracking-wide">
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-semibold uppercase ${periodStyle.pill}`}>
              <span>{periodStyle.emoji}</span>
              <span>{periodStyle.periodTag}</span>
            </span>
            <span className="font-sans text-xs font-medium text-slate-500 dark:text-slate-400">24H</span>
          </div>

          <div className="flex flex-col items-center justify-center text-center my-auto px-1">
            <div className={`px-5 py-2.5 rounded-2xl border ${periodStyle.box}`}>
              <div
                className={`font-sans font-bold tabular-nums tracking-tight leading-snug ${periodStyle.digits} ${
                  clockDisplay.length >= 10
                    ? 'text-base sm:text-lg'
                    : 'text-xl sm:text-2xl'
                }`}
              >
                {clockDisplay}
              </div>
            </div>
            <div className="mt-3 font-sans text-sm font-semibold text-slate-800 dark:text-slate-200 leading-snug">
              {cleanTitle}
            </div>
          </div>

          {hasKhmerFooter ? (
            <div className={`w-full text-center pt-2 border-t ${periodStyle.footerBorder}`}>
              <span className={`font-khmer-lesson text-xs font-medium ${periodStyle.footerText}`}>
                {khmerWord}
              </span>
            </div>
          ) : (
            <div className="h-2" />
          )}
        </div>
      );
    }

    if (isNumberTopic) {
      const isHigher = topicId === 'higher-numbers' || topicId === 'large-numbers';
      const isYearCard = /^year\s+(19|20)\d{2}/i.test(safeEn);
      const yearMatch = safeEn.match(/\b(19\d{2}|20\d{2})\b/);
      const numericText = isYearCard && yearMatch
        ? yearMatch[1]
        : extractedToken || safeEn.split(' ')[0];
      const parsedNum = /^\d+$/.test(numericText) ? Number(numericText) : 0;
      const NUMBER_CARD_PALETTES = [
        { bg: 'from-sky-50 via-white to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-sky-950/60', pill: 'bg-sky-100/90 text-sky-800 border-sky-200 dark:bg-sky-950/70 dark:text-sky-200 dark:border-sky-700', num: 'text-sky-600 dark:text-sky-300', numBox: 'bg-sky-100/80 border-sky-300 dark:bg-sky-950/70 dark:border-sky-700' },
        { bg: 'from-emerald-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-800 dark:to-emerald-950/60', pill: 'bg-emerald-100/90 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-700', num: 'text-emerald-600 dark:text-emerald-300', numBox: 'bg-emerald-100/80 border-emerald-300 dark:bg-emerald-950/70 dark:border-emerald-700' },
        { bg: 'from-amber-50 via-white to-orange-50 dark:from-slate-900 dark:via-slate-800 dark:to-amber-950/60', pill: 'bg-amber-100/90 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-700', num: 'text-amber-600 dark:text-amber-300', numBox: 'bg-amber-100/80 border-amber-300 dark:bg-amber-950/70 dark:border-amber-700' },
        { bg: 'from-rose-50 via-white to-pink-50 dark:from-slate-900 dark:via-slate-800 dark:to-rose-950/60', pill: 'bg-rose-100/90 text-rose-800 border-rose-200 dark:bg-rose-950/70 dark:text-rose-200 dark:border-rose-700', num: 'text-rose-600 dark:text-rose-300', numBox: 'bg-rose-100/80 border-rose-300 dark:bg-rose-950/70 dark:border-rose-700' },
        { bg: 'from-purple-50 via-white to-violet-50 dark:from-slate-900 dark:via-slate-800 dark:to-purple-950/60', pill: 'bg-purple-100/90 text-purple-800 border-purple-200 dark:bg-purple-950/70 dark:text-purple-200 dark:border-purple-700', num: 'text-purple-600 dark:text-purple-300', numBox: 'bg-purple-100/80 border-purple-300 dark:bg-purple-950/70 dark:border-purple-700' },
        { bg: 'from-indigo-50 via-white to-blue-50 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-950/60', pill: 'bg-indigo-100/90 text-indigo-800 border-indigo-200 dark:bg-indigo-950/70 dark:text-indigo-200 dark:border-indigo-700', num: 'text-indigo-600 dark:text-indigo-300', numBox: 'bg-indigo-100/80 border-indigo-300 dark:bg-indigo-950/70 dark:border-indigo-700' },
        { bg: 'from-teal-50 via-white to-cyan-50 dark:from-slate-900 dark:via-slate-800 dark:to-teal-950/60', pill: 'bg-teal-100/90 text-teal-800 border-teal-200 dark:bg-teal-950/70 dark:text-teal-200 dark:border-teal-700', num: 'text-teal-600 dark:text-teal-300', numBox: 'bg-teal-100/80 border-teal-300 dark:bg-teal-950/70 dark:border-teal-700' },
        { bg: 'from-orange-50 via-white to-yellow-50 dark:from-slate-900 dark:via-slate-800 dark:to-orange-950/60', pill: 'bg-orange-100/90 text-orange-800 border-orange-200 dark:bg-orange-950/70 dark:text-orange-200 dark:border-orange-700', num: 'text-orange-600 dark:text-orange-300', numBox: 'bg-orange-100/80 border-orange-300 dark:bg-orange-950/70 dark:border-orange-700' },
      ];
      const palette = NUMBER_CARD_PALETTES[parsedNum % NUMBER_CARD_PALETTES.length];
      const cleanWord = safeEn.split(':')[0].replace(/\s*\([^)]*\)/g, '').trim();
      const badgeLabel = isYearCard
        ? 'Calendar Year'
        : isHigher
        ? '100+ Scale'
        : topicId === 'numbers-0-40'
        ? '0–40 Foundation'
        : topicId === 'numbers-41-100'
        ? '41–100 Tens'
        : '0–100 Foundation';

      return (
        <div
          className={`w-full h-full flex flex-col items-center justify-between p-4 select-none bg-gradient-to-br ${palette.bg}`}
        >
          <div className="w-full flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
            <span className={`px-2 py-0.5 rounded-md border ${palette.pill}`}>
              {badgeLabel}
            </span>
            <span className="font-mono text-slate-400 dark:text-slate-500">
              {isYearCard ? 'YEAR' : 'NUM'}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center text-center my-auto px-1">
            <div className={`px-5 py-3 rounded-2xl border shadow-2xs ${palette.numBox}`}>
              <div
                className={`font-black tabular-nums tracking-tight leading-none ${
                  numericText.length >= 7
                    ? 'text-2xl sm:text-3xl'
                    : numericText.length >= 4
                    ? 'text-3xl sm:text-4xl'
                    : 'text-5xl sm:text-6xl'
                } ${palette.num}`}
              >
                {numericText}
              </div>
            </div>
            <div className="mt-2.5 text-sm sm:text-base font-bold text-slate-800 dark:text-slate-100 leading-tight">
              {cleanWord}
            </div>
          </div>

          {hasKhmerFooter ? (
            <div className="w-full text-center pt-2 border-t border-slate-200/80 dark:border-slate-700/70">
              <span className="font-khmer-lesson text-xs font-bold text-slate-600 dark:text-slate-300">
                {khmerWord.replace(/\s*\([^)]*\)/g, '').trim()}
              </span>
            </div>
          ) : (
            <div className="h-2" />
          )}
        </div>
      );
    }

    if (isOrdinalTopic) {
      const ordinalCode = extractedToken || safeEn.split(' ')[0];
      const cleanWord = safeEn.replace(/\s*\([^)]*\)/g, '').trim();
      return (
        <div className="w-full h-full flex flex-col items-center justify-between p-4 select-none bg-gradient-to-br from-amber-50 via-white to-orange-50 dark:from-slate-900 dark:via-slate-800 dark:to-amber-950/50">
          <div className="w-full flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
            <span className="px-2 py-0.5 rounded-md bg-amber-100/90 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300/80 dark:border-amber-800">
              Ordinal Rank
            </span>
            <span className="font-mono text-amber-600 dark:text-amber-400">1st·2nd·3rd</span>
          </div>

          <div className="flex flex-col items-center justify-center my-auto">
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-md flex items-center justify-center border-2 border-amber-200/80 dark:border-amber-600">
              <span className="text-3xl sm:text-4xl font-black tabular-nums tracking-tight">
                {ordinalCode}
              </span>
            </div>
            <div className="mt-2.5 text-sm font-bold text-slate-800 dark:text-slate-100">
              {cleanWord}
            </div>
          </div>

          {hasKhmerFooter ? (
            <div className="w-full text-center pt-2 border-t border-amber-200/70 dark:border-slate-700/70">
              <span className="font-khmer-lesson text-xs font-bold text-amber-800 dark:text-amber-300">
                {khmerWord}
              </span>
            </div>
          ) : (
            <div className="h-2" />
          )}
        </div>
      );
    }

    if (isDaysMonthsTopic) {
      const displayTitle = safeEn.replace(/\s*\([^)]*\)/g, '').trim();
      const lowerTitle = displayTitle.toLowerCase();
      const DAY_CARD_THEMES: Record<string, { tag: string; badge: string; header: string; border: string; bg: string; tip: string }> = {
        monday: {
          tag: 'WEEKDAY • DAY 1',
          badge: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-700',
          header: 'from-amber-500 to-orange-500',
          border: 'border-amber-200 dark:border-amber-800',
          bg: 'from-amber-50 via-white to-orange-50 dark:from-slate-900 dark:via-slate-800 dark:to-amber-950/40',
          tip: 'Use "on" + Monday',
        },
        tuesday: {
          tag: 'WEEKDAY • DAY 2',
          badge: 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/70 dark:text-rose-200 dark:border-rose-700',
          header: 'from-rose-500 to-pink-600',
          border: 'border-rose-200 dark:border-rose-800',
          bg: 'from-rose-50 via-white to-pink-50 dark:from-slate-900 dark:via-slate-800 dark:to-rose-950/40',
          tip: 'Use "on" + Tuesday',
        },
        wednesday: {
          tag: 'WEEKDAY • DAY 3',
          badge: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-700',
          header: 'from-emerald-500 to-teal-600',
          border: 'border-emerald-200 dark:border-emerald-800',
          bg: 'from-emerald-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-800 dark:to-emerald-950/40',
          tip: 'Use "on" + Wednesday',
        },
        thursday: {
          tag: 'WEEKDAY • DAY 4',
          badge: 'bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-950/70 dark:text-orange-200 dark:border-orange-700',
          header: 'from-orange-500 to-amber-600',
          border: 'border-orange-200 dark:border-orange-800',
          bg: 'from-orange-50 via-white to-amber-50 dark:from-slate-900 dark:via-slate-800 dark:to-orange-950/40',
          tip: 'Use "on" + Thursday',
        },
        friday: {
          tag: 'WEEKDAY • DAY 5',
          badge: 'bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-950/70 dark:text-sky-200 dark:border-sky-700',
          header: 'from-sky-500 to-blue-600',
          border: 'border-sky-200 dark:border-sky-800',
          bg: 'from-sky-50 via-white to-blue-50 dark:from-slate-900 dark:via-slate-800 dark:to-sky-950/40',
          tip: 'Use "on" + Friday',
        },
        saturday: {
          tag: 'WEEKEND • DAY 6',
          badge: 'bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-950/70 dark:text-purple-200 dark:border-purple-700',
          header: 'from-purple-500 to-violet-600',
          border: 'border-purple-200 dark:border-purple-800',
          bg: 'from-purple-50 via-white to-violet-50 dark:from-slate-900 dark:via-slate-800 dark:to-purple-950/40',
          tip: 'Use "on" + Saturday',
        },
        sunday: {
          tag: 'WEEKEND • DAY 7',
          badge: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-950/70 dark:text-red-200 dark:border-red-700',
          header: 'from-red-500 to-rose-600',
          border: 'border-red-200 dark:border-red-800',
          bg: 'from-red-50 via-white to-rose-50 dark:from-slate-900 dark:via-slate-800 dark:to-red-950/40',
          tip: 'Use "on" + Sunday',
        },
        today: {
          tag: 'TIME WORD',
          badge: TIME_DAY_KH.Today.badge,
          header: 'from-teal-500 to-emerald-600',
          border: 'border-teal-200 dark:border-teal-800',
          bg: 'from-teal-50 via-white to-emerald-50 dark:from-slate-900 dark:via-slate-800 dark:to-teal-950/40',
          tip: 'No "on" before today',
        },
        tomorrow: {
          tag: 'TIME WORD',
          badge: 'bg-cyan-100 text-cyan-800 border-cyan-300 dark:bg-cyan-950/70 dark:text-cyan-200 dark:border-cyan-700',
          header: 'from-cyan-500 to-teal-600',
          border: 'border-cyan-200 dark:border-cyan-800',
          bg: 'from-cyan-50 via-white to-sky-50 dark:from-slate-900 dark:via-slate-800 dark:to-cyan-950/40',
          tip: 'No "on" before tomorrow',
        },
        yesterday: {
          tag: 'TIME WORD',
          badge: 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-600',
          header: 'from-slate-600 to-slate-700',
          border: 'border-slate-200 dark:border-slate-700',
          bg: 'from-slate-50 via-white to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900',
          tip: 'No "on" before yesterday',
        },
        weekday: {
          tag: 'MON – FRI',
          badge: 'bg-teal-100 text-teal-800 border-teal-300 dark:bg-teal-950/70 dark:text-teal-200 dark:border-teal-700',
          header: 'from-teal-500 to-emerald-600',
          border: 'border-teal-200 dark:border-teal-800',
          bg: 'from-teal-50 via-white to-emerald-50 dark:from-slate-900 dark:via-slate-800 dark:to-teal-950/40',
          tip: 'Monday to Friday (5 days)',
        },
        weekend: {
          tag: 'SAT – SUN',
          badge: 'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-300 dark:bg-fuchsia-950/70 dark:text-fuchsia-200 dark:border-fuchsia-700',
          header: 'from-fuchsia-500 to-purple-600',
          border: 'border-fuchsia-200 dark:border-fuchsia-800',
          bg: 'from-fuchsia-50 via-white to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-fuchsia-950/40',
          tip: 'Saturday & Sunday (2 days)',
        },
      };

      const matchedTheme = DAY_CARD_THEMES[lowerTitle];
      const timeDayInfo = TIME_DAY_KH[displayTitle];
      const monthInfo = MONTHS_12_MAP[displayTitle];
      const isDay = Boolean(matchedTheme) || topicId === 'days-of-week';
      const shortTag = matchedTheme ? matchedTheme.tag : isDay ? 'WEEKDAY' : 'MONTH';
      const headerGrad = monthInfo ? monthInfo.header : matchedTheme ? matchedTheme.header : 'from-sky-600 to-indigo-600';
      const cardBorder = monthInfo ? monthInfo.border : matchedTheme ? matchedTheme.border : 'border-sky-200 dark:border-sky-800';
      const bgGrad = monthInfo ? monthInfo.bg : matchedTheme ? matchedTheme.bg : 'from-sky-50 via-white to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-sky-950/60';
      const badgeCls = timeDayInfo
        ? timeDayInfo.badge
        : monthInfo
        ? monthInfo.badge
        : matchedTheme
        ? matchedTheme.badge
        : 'bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-950/70 dark:text-indigo-200 dark:border-indigo-700';
      const badgeKhmerText = timeDayInfo ? timeDayInfo.kh : monthInfo ? monthInfo.kh : khmerWord;
      const shouldShowBadge = Boolean(timeDayInfo || monthInfo) || hasKhmerFooter;
      const footerTip = matchedTheme ? matchedTheme.tip : isDay ? 'Use "on" + Day' : 'Use "in" + Month';

      return (
        <div className={`w-full h-full flex flex-col items-center justify-between p-4 select-none bg-gradient-to-br ${bgGrad}`}>
          <div className={`w-full rounded-2xl overflow-hidden border ${cardBorder} bg-white dark:bg-slate-900 shadow-xs my-auto`}>
            <div className={`bg-gradient-to-r ${headerGrad} text-white px-3 py-1.5 flex items-center justify-between text-[10px] font-bold tracking-wider uppercase`}>
              <span>{shortTag}</span>
              <span className="font-mono">CALENDAR</span>
            </div>
            <div className="p-4 text-center space-y-2">
              <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-snug">
                {displayTitle}
              </div>
              {shouldShowBadge && badgeKhmerText && (
                <div>
                  <span className={`inline-block px-3 py-1 rounded-full border text-xs sm:text-sm font-semibold font-khmer-lesson ${badgeCls}`}>
                    {badgeKhmerText}
                  </span>
                </div>
              )}
            </div>
          </div>
          <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            {footerTip}
          </div>
        </div>
      );
    }

    // seasons-only / sequence-order / seasons-sequence
    const seasonInfo = getSeasonInfo(safeEn);
    const isSequenceWord =
      cleanEn === 'first' ||
      cleanEn === 'next' ||
      cleanEn === 'then' ||
      cleanEn === 'finally';
    const stepBadge =
      cleanEn === 'first'
        ? 'STEP 01'
        : cleanEn === 'next'
        ? 'STEP 02'
        : cleanEn === 'then'
        ? 'STEP 03'
        : cleanEn === 'finally'
        ? 'FINAL'
        : cleanEn.includes('spring')
        ? 'SPRING'
        : cleanEn.includes('summer')
        ? 'SUMMER'
        : cleanEn.includes('dry')
        ? 'DRY'
        : cleanEn.includes('autumn') || cleanEn.includes('fall')
        ? 'AUTUMN'
        : cleanEn.includes('rainy')
        ? 'RAINY'
        : cleanEn.includes('monsoon')
        ? 'MONSOON'
        : cleanEn.includes('cool')
        ? 'COOL'
        : cleanEn.includes('hot')
        ? 'HOT'
        : cleanEn.includes('harvest')
        ? 'HARVEST'
        : cleanEn.includes('flood')
        ? 'FLOOD'
        : cleanEn.includes('planting')
        ? 'PLANTING'
        : 'WINTER';

    const seasonIcon = seasonInfo
      ? seasonInfo.icon
      : cleanEn.includes('dry')
      ? '☀️'
      : cleanEn.includes('rainy')
      ? '🌧️'
      : null;

    const seasonBoxGradient = cleanEn.includes('spring')
      ? 'from-pink-100 to-rose-100 border-pink-300 dark:from-pink-950/70 dark:to-rose-950/70 dark:border-pink-700'
      : cleanEn.includes('summer') || cleanEn.includes('dry')
      ? 'from-amber-100 to-yellow-100 border-amber-300 dark:from-amber-950/70 dark:to-yellow-950/70 dark:border-amber-700'
      : cleanEn.includes('autumn') || cleanEn.includes('fall')
      ? 'from-orange-100 to-amber-100 border-orange-300 dark:from-orange-950/70 dark:to-amber-950/70 dark:border-orange-700'
      : cleanEn.includes('winter')
      ? 'from-cyan-100 to-sky-100 border-cyan-300 dark:from-cyan-950/70 dark:to-sky-950/70 dark:border-cyan-700'
      : cleanEn.includes('rainy') || cleanEn.includes('flood')
      ? 'from-sky-100 to-blue-100 border-sky-300 dark:from-sky-950/70 dark:to-blue-950/70 dark:border-sky-700'
      : cleanEn.includes('monsoon')
      ? 'from-indigo-100 to-slate-100 border-indigo-300 dark:from-indigo-950/70 dark:to-slate-950/70 dark:border-indigo-700'
      : cleanEn.includes('cool')
      ? 'from-teal-100 to-emerald-100 border-teal-300 dark:from-teal-950/70 dark:to-emerald-950/70 dark:border-teal-700'
      : cleanEn.includes('hot')
      ? 'from-red-100 to-orange-100 border-red-300 dark:from-red-950/70 dark:to-orange-950/70 dark:border-red-700'
      : cleanEn.includes('harvest')
      ? 'from-lime-100 to-amber-100 border-lime-300 dark:from-lime-950/70 dark:to-amber-950/70 dark:border-lime-700'
      : cleanEn.includes('planting')
      ? 'from-emerald-100 to-green-100 border-emerald-300 dark:from-emerald-950/70 dark:to-green-950/70 dark:border-emerald-700'
      : 'from-teal-500 to-emerald-600 border-transparent';

    return (
      <div className="w-full h-full flex flex-col items-center justify-between p-4 select-none bg-gradient-to-br from-teal-50 via-white to-amber-50 dark:from-slate-900 dark:via-slate-800 dark:to-teal-950/50">
        <div className="w-full flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
          <span className="px-2 py-0.5 rounded-md bg-teal-100/90 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
            {isSequenceWord ? 'Sequence Order' : 'Season'}
          </span>
          <span className="font-mono text-teal-700 dark:text-teal-300">{stepBadge}</span>
        </div>

        <div className="flex flex-col items-center justify-center text-center my-auto space-y-2">
          <div
            className={`w-16 h-16 rounded-2xl bg-gradient-to-br border flex items-center justify-center shadow-sm ${
              isSequenceWord ? 'from-teal-500 to-emerald-600 text-white border-transparent' : seasonBoxGradient
            }`}
          >
            {isSequenceWord ? (
              <span className="text-lg font-black tabular-nums">
                {cleanEn === 'first' ? '1→' : cleanEn === 'next' ? '2→' : cleanEn === 'then' ? '3→' : '✓'}
              </span>
            ) : seasonIcon ? (
              <span className="text-3xl leading-none" role="img" aria-label={safeEn}>
                {seasonIcon}
              </span>
            ) : (
              <Sparkles className="w-7 h-7 text-white" />
            )}
          </div>
          <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
            {safeEn}
          </div>
          {seasonInfo && (
            <span className={`inline-flex items-center gap-1 px-3 py-0.5 rounded-full border text-xs font-semibold font-khmer-lesson ${seasonInfo.badge}`}>
              <span>{seasonInfo.icon}</span>
              <span>{seasonInfo.kh}</span>
            </span>
          )}
        </div>

        {!seasonInfo && hasKhmerFooter ? (
          <div className="w-full text-center pt-2 border-t border-teal-200/70 dark:border-slate-700/70">
            <span className="font-khmer-lesson text-xs font-bold text-teal-800 dark:text-teal-300">
              {khmerWord}
            </span>
          </div>
        ) : (
          <div className="h-2" />
        )}
      </div>
    );
  };

  // Determine if this is an isolated object/fruit render
  const isIsolatedObject =
    hasExactWord(cleanEn, 'coconut') ||
    hasExactWord(cleanEn, 'mango') ||
    cleanEn.includes('dragon fruit') ||
    hasExactWord(cleanEn, 'dragonfruit') ||
    hasExactWord(cleanEn, 'apple') ||
    hasExactWord(cleanEn, 'banana') ||
    hasExactWord(cleanEn, 'orange') ||
    hasExactWord(cleanEn, 'carrot') ||
    hasExactWord(cleanEn, 'tomato') ||
    hasExactWord(cleanEn, 'cabbage') ||
    hasExactWord(cleanEn, 'broccoli') ||
    topicId === 'beg-4' ||
    (typeof displayImage === 'string' && displayImage.includes('fruit_'));

  return (
    <div className={`relative flex flex-col items-center w-full ${className}`}>
      
      {/* Visual Card Container: Full 1:1 Fit Frame */}
      <div 
        id="illustration-media-card"
        className={
          containerClassName ||
          "w-full aspect-square max-w-[280px] mx-auto rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 my-3 relative group transition-all duration-300 flex items-center justify-center"
        }
      >
        {/* Render foundation card, strictly verified Ghibli storybook animal frame, matched image, or clean word focus card (never unrelated placeholder) */}
        {isFoundationDomainVisual ? (
          renderFoundationDomainVisual()
        ) : verifiedAnimalVisual ? (
          <LessonVisualFrame
            visual={verifiedAnimalVisual}
            activeSubject={verifiedAnimalVisual.subjectTag}
            className="w-full h-full"
            imageClassName={
              imageClassName ||
              "w-full h-full aspect-square object-cover rounded-2xl select-none group-hover:scale-105 transition-transform duration-300 ease-out"
            }
          />
        ) : displayImage ? (
          <img
            src={displayImage}
            alt={scene?.alt || safeEn}
            className={
              imageClassName ||
              (typeof displayImage === 'string' && Object.values(ANIMAL_IMAGE_MAP).includes(displayImage)
                ? "w-full h-full aspect-square object-cover rounded-2xl select-none group-hover:scale-105 transition-transform duration-300 ease-out"
                : isIsolatedObject
                ? "w-full h-full aspect-square object-contain p-2 rounded-2xl select-none group-hover:scale-105 transition-transform duration-300 ease-out"
                : "w-full h-full aspect-square object-cover rounded-2xl select-none group-hover:scale-105 transition-transform duration-300 ease-out")
            }
            referrerPolicy="no-referrer"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-50 via-indigo-50/40 to-sky-50/60 dark:from-slate-900 dark:via-slate-800/90 dark:to-indigo-950/50 p-5 flex flex-col items-center justify-center text-center select-none">
            <div className="w-12 h-12 rounded-2xl bg-indigo-100/80 dark:bg-indigo-900/50 border border-indigo-200/70 dark:border-indigo-700/60 flex items-center justify-center mb-3 text-indigo-700 dark:text-indigo-300 font-bold text-lg">
              {safeEn.charAt(0).toUpperCase()}
            </div>
            <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug break-words max-w-full">
              {safeEn}
            </div>
            {phoneticGuide?.ipa && (
              <div className="mt-1.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                {phoneticGuide.ipa}
              </div>
            )}
            {!isEn && khmerWord && (
              <div className="mt-2 font-khmer text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                {khmerWord}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Phonetic Pronunciation Guide Card */}
      {showPhoneticsBanner && (
        <div className="mt-2.5 max-w-lg w-full bg-white/95 dark:bg-slate-800/95 backdrop-blur-xs border border-slate-200 dark:border-slate-700 rounded-2xl p-2.5 sm:p-3 shadow-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="p-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 shrink-0">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                  {phoneticGuide.ipa}
                </span>
                {!isEn ? (
                  <span className="font-khmer text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50/80 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md border border-indigo-100 dark:border-indigo-800">
                    អានថា: [{phoneticGuide.khmerPhonetic}]
                  </span>
                ) : (
                  <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50/80 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md border border-indigo-100 dark:border-indigo-800 font-sans">
                    Pronunciation: {phoneticGuide.ipa}
                  </span>
                )}
              </div>
              <div className={`text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5 ${isEn ? 'font-sans' : 'font-khmer'}`}>
                {isEn 
                  ? 'Standard English International Phonetic Alphabet (IPA)' 
                  : 'ការបញ្ចេញសំឡេងបែបស្តង់ដារអន្តរជាតិ (Standard English IPA)'}
              </div>
            </div>
          </div>

          {/* Quick Repeat Audio Speaker */}
          <AudioControlWithPopover
            compact
            speakerOnly
            align="right"
            isPlaying={isPlayingAudio}
            onPlay={({ rate, voice }) => handlePlaySound(rate, voice)}
            title={isPlayingAudio ? 'Stop pronunciation' : 'Listen to pronunciation'}
          />
        </div>
      )}
    </div>
  );
};
