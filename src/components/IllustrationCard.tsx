import React, { useState } from 'react';
import { Sparkles, Box } from 'lucide-react';
import { getKhmerPhonetic } from '../utils/phonetics';
import { speakEnglish, stopSpeaking } from '../utils/audio';
import { AudioControlWithPopover, VoiceType } from './AudioControlWithPopover';
import { ANIMAL_IMAGE_MAP, cleanAnimalKhmer } from '../utils/quizIllustrationResolver';
import { GhibliRiverDolphinSvg } from './GhibliRiverDolphinSvg';
import { GhibliElephantSvg } from './GhibliElephantSvg';
import { TIME_DAY_KH, MONTHS_12_MAP, getSeasonInfo } from '../utils/timeSeasonConstants';
import { STANDARD_PHONETICS_ITEMS, StandardPhoneticItem } from '../data/phoneticsLessons';
import { AlwaysKhCategoryBox } from './AlwaysKhCategoryBox';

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

  // Select clean 2D flat vector educational illustration scene matching the learning concept
  const getVisualScene = (): SceneVisual => {
    // 1. Wake up & Morning Alarm in bed ("wake up", "alarm", "clock", "bed", "early", "6:00", "6:30")
    if (cleanEn.includes('wake up') || cleanEn.includes('alarm') || cleanEn.includes('bed') || cleanEn.includes('get up')) {
      return {
        url: imgClockAlarmVector,
        alt: '2D flat vector educational illustration of a student waking up cheerfully in bed with ringing alarm clock at 6:30 AM',
        taglineEn: 'Morning Routine & Early Wake-Up',
        taglineKh: 'ទម្លាប់ភ្ញាក់ពីគេងពេលព្រឹកព្រលឹមប្រកបដោយថាមពល',
      };
    }

    // 2. Gratitude & Courtesy ("thank you", "thanks", "please", "kind", "heart", "appreciate")
    if (cleanEn.includes('thank') || cleanEn.includes('please') || cleanEn.includes('appreciate') || cleanEn.includes('gratitude')) {
      return {
        url: imgGratitudeVector,
        alt: '2D flat vector educational illustration of polite student expressing gratitude with respectful Sampeah gesture',
        taglineEn: 'Heartfelt Gratitude & Courtesy',
        taglineKh: 'ការថ្លែងអំណរគុណចេញពីចិត្ត និងសុជីវធម៌ល្អ',
      };
    }

    // 3. Dialogue & English Conversation ("how are you", "fine", "dialogue", "conversation", "chat", "goodbye", "bye")
    if (cleanEn.includes('how are you') || cleanEn.includes('dialogue') || cleanEn.includes('conversation') || cleanEn.includes('chat') || cleanEn.includes('goodbye') || cleanEn.includes('bye') || cleanEn.includes('see you')) {
      return {
        url: imgConversationVector,
        alt: '2D flat vector educational illustration of two students having a friendly English conversation dialogue with speech bubbles',
        taglineEn: 'Interactive English Dialogue',
        taglineKh: 'ការសន្ទនាភាសាអង់គ្លេសឆ្លើយឆ្លងយ៉ាងរស់រវើក',
      };
    }

    // 4. Meeting & Handshakes ("nice to meet you", "pleased to meet", "friend", "partner")
    if (cleanEn.includes('nice to meet') || cleanEn.includes('meet you') || cleanEn.includes('pleased') || cleanEn.includes('handshake')) {
      return {
        url: imgBusinessDealVector,
        alt: '2D flat vector educational illustration of partners shaking hands warmly in modern setting',
        taglineEn: 'Warm Handshake & Greeting',
        taglineKh: 'ការចាប់ដៃស្វាគមន៍ដោយភាពកក់ក្តៅ និងរាក់ទាក់',
      };
    }

    // 5. Greeting & Welcome ("hello", "hi", "good morning", "welcome")
    if (cleanEn.includes('hello') || cleanEn.includes('hi') || cleanEn.includes('morning') || cleanEn.includes('afternoon') || cleanEn.includes('welcome')) {
      return {
        url: imgGreetingVector,
        alt: '2D flat vector educational illustration of cheerful students waving hello warmly in bright classroom',
        taglineEn: 'Friendly Smile & Greeting',
        taglineKh: 'ស្នាមញញឹមរាក់ទាក់ និងការស្វាគមន៍ដោយភាពកក់ក្តៅ',
      };
    }

    // 6. Routine & Habits ("routine", "schedule", "planner", "habits", "daily", "brush teeth", "go to work")
    if (cleanEn.includes('routine') || cleanEn.includes('schedule') || cleanEn.includes('habits') || cleanEn.includes('daily') || cleanEn.includes('brush')) {
      return {
        url: imgRoutineVector,
        alt: '2D flat vector educational illustration of student daily morning routine getting ready for school with calendar checklist',
        taglineEn: 'Structured Habits & Daily Planner',
        taglineKh: 'ទម្លាប់ប្រចាំថ្ងៃ និងកាលវិភាគការងាររៀបរយ',
      };
    }

    // 7. Travel & Origins ("travel", "where", "cambodia", "from", "country", "airport", "plane", "visit")
    if (cleanEn.includes('travel') || cleanEn.includes('where') || cleanEn.includes('from') || cleanEn.includes('cambodia') || cleanEn.includes('country') || cleanEn.includes('airport') || cleanEn.includes('plane')) {
      return {
        url: imgAirportTravelVector,
        alt: '2D flat vector educational illustration of international travel and cultural exploration',
        taglineEn: 'Travel Exploration & Culture',
        taglineKh: 'ការធ្វើដំណើរទស្សនា និងស្វែងយល់ពីវប្បធម៌ពិភពលោក',
      };
    }

    // 8. Fresh Fruits & Vegetables (Clean Portrait Isolated Graphics on Pure White Background)
    if (cleanEn.includes('coconut') || cleanEn.includes('ដូង')) {
      return {
        url: imgFruitCoconut,
        alt: 'Clean isolated fresh coconut on pure seamless white background',
        taglineEn: 'Fresh Tropical Coconut',
        taglineKh: 'ផ្លែដូងស្រស់មានទឹកត្រជាក់ផ្អែម និងសាច់ដូងពណ៌ស',
      };
    }
    if (cleanEn.includes('dragon fruit') || cleanEn.includes('dragonfruit') || cleanEn.includes('ស្រកានាគ') || cleanEn.includes('pitaya')) {
      return {
        url: imgFruitDragonFruit,
        alt: 'Clean isolated vibrant pink dragon fruit on pure seamless white background',
        taglineEn: 'Sweet Vibrant Dragon Fruit',
        taglineKh: 'ផ្លែស្រកានាគផ្កាឈូកស្រស់ និងសាច់ផ្អែមឆ្ងាញ់',
      };
    }
    if (cleanEn.includes('mango') || cleanEn.includes('ស្វាយ')) {
      return {
        url: imgFruitMango,
        alt: 'Clean isolated ripe golden mango on pure seamless white background',
        taglineEn: 'Sweet Golden Mango',
        taglineKh: 'ផ្លែស្វាយទុំពណ៌មាសមានរសជាតិផ្អែមឈ្ងុយឆ្ងាញ់',
      };
    }
    if (cleanEn.includes('apple') || cleanEn.includes('ប៉ោម')) {
      return {
        url: imgFruitApple,
        alt: 'Clean isolated crisp red apple on pure seamless white background',
        taglineEn: 'Fresh Crisp Apple',
        taglineKh: 'ផ្លែប៉ោមស្រស់ក្រហមឆ្អៅ និងសម្បូរវីតាមីនល្អសម្រាប់សុខភាព',
      };
    }
    if (cleanEn.includes('banana') || cleanEn.includes('ចេក')) {
      return {
        url: imgFruitBanana,
        alt: 'Clean isolated ripe yellow banana on pure seamless white background',
        taglineEn: 'Ripe Yellow Banana',
        taglineKh: 'ផ្លែចេកទុំពណ៌លឿង និងផ្តល់ថាមពលធម្មជាតិ',
      };
    }
    if (cleanEn.includes('orange') || cleanEn.includes('ក្រូច')) {
      return {
        url: imgFruitOrange,
        alt: 'Clean isolated juicy orange on pure seamless white background',
        taglineEn: 'Juicy Citrus Orange',
        taglineKh: 'ផ្លែក្រូចស្រស់មានជាតិទឹកច្រើន និងវីតាមីន C',
      };
    }
    if (cleanEn.includes('carrot') || cleanEn.includes('ការ៉ុត')) {
      return {
        url: imgFruitCarrot,
        alt: 'Clean isolated fresh crunchy orange carrot on pure seamless white background',
        taglineEn: 'Crunchy Carrot & Beta-Carotene',
        taglineKh: 'ការ៉ុតពណ៌ទឹកក្រូចស្រស់ ស្រួយ និងជំនួយគំហើញភ្នែក',
      };
    }
    if (cleanEn.includes('tomato') || cleanEn.includes('ប៉េងប៉ោះ')) {
      return {
        url: imgFruitTomato,
        alt: 'Clean isolated fresh ripe red tomato on pure seamless white background',
        taglineEn: 'Fresh Garden Tomatoes',
        taglineKh: 'ផ្លែប៉េងប៉ោះក្រហមស្រស់ និងសម្បូរជីវជាតិប្រឆាំងអុកស៊ីតកម្ម',
      };
    }
    if (cleanEn.includes('cabbage') || cleanEn.includes('ស្ពៃក្តោប')) {
      return {
        url: imgFruitCabbage,
        alt: 'Clean isolated crisp green farm cabbage on pure seamless white background',
        taglineEn: 'Crisp Green Farm Cabbage',
        taglineKh: 'ស្ពៃក្តោបបៃតងស្រស់ មានជាតិកាឡូរីទាប និងជាតិសរសៃខ្ពស់',
      };
    }
    if (cleanEn.includes('broccoli') || cleanEn.includes('ផ្កាខាត់ណាខៀវ')) {
      return {
        url: imgFruitBroccoli,
        alt: 'Clean isolated nutritious green broccoli floret on pure seamless white background',
        taglineEn: 'Nutritious Green Broccoli',
        taglineKh: 'ផ្កាខាត់ណាខៀវបៃតងស្រស់ កំពូលបន្លែជីវជាតិខ្ពស់',
      };
    }
    if (cleanEn.includes('fruit') || cleanEn.includes('vegetable')) {
      return {
        url: imgFruitCoconut,
        alt: 'Clean isolated tropical fruit on seamless white background',
        taglineEn: 'Fresh Tropical Fruits',
        taglineKh: 'ផ្លែឈើស្រស់ៗល្អសម្រាប់សុខភាពរាងកាយ',
      };
    }

    // 9. Animal Cartoon Animation Illustrations (Disney/Pixar storybook style & 1:1 Isolated Cartoon Illustrations)
    if (cleanEn === 'dog' || cleanEn.includes('dog') || khmerWord?.includes('ឆ្កែ')) {
      return {
        url: ANIMAL_IMAGE_MAP.dog,
        alt: 'Cute Disney Pixar animation style illustration of a friendly dog',
        taglineEn: 'Dog',
        taglineKh: 'ឆ្កែ',
      };
    }
    if (cleanEn === 'cat' || cleanEn.includes('cat') || khmerWord?.includes('ឆ្មា')) {
      return {
        url: ANIMAL_IMAGE_MAP.cat,
        alt: 'Cute Disney Pixar animation style illustration of a playful cat',
        taglineEn: 'Cat',
        taglineKh: 'ឆ្មា',
      };
    }
    if (cleanEn === 'cow' || cleanEn.includes('cow') || khmerWord?.includes('គោ')) {
      return {
        url: ANIMAL_IMAGE_MAP.cow,
        alt: 'Cute Disney Pixar animation style illustration of a friendly cow',
        taglineEn: 'Cow',
        taglineKh: 'គោ',
      };
    }
    if (cleanEn === 'fish' || cleanEn.includes('fish') || khmerWord?.includes('ត្រី')) {
      return {
        url: ANIMAL_IMAGE_MAP.fish,
        alt: 'Cute Disney Pixar animation style illustration of a colorful fish',
        taglineEn: 'Fish',
        taglineKh: 'ត្រី',
      };
    }
    if (cleanEn === 'elephant' || cleanEn.includes('elephant') || khmerWord?.includes('ដំរី')) {
      return {
        url: ANIMAL_IMAGE_MAP.elephant,
        alt: 'Authentic 2D Studio Ghibli style illustration of gentle elephant in sunlit grassy meadow',
        taglineEn: 'Gentle Asian Elephant (2D Ghibli Style)',
        taglineKh: 'សត្វដំរីដ៏ស្លូតបូត (រចនាបថ Ghibli 2D)',
      };
    }
    if (cleanEn === 'turtle' || cleanEn.includes('turtle') || khmerWord?.includes('អណ្តើក')) {
      return {
        url: ANIMAL_IMAGE_MAP.turtle,
        alt: 'Cute Disney Pixar animation style illustration of a sea turtle',
        taglineEn: 'Turtle',
        taglineKh: 'អណ្តើក',
      };
    }
    if (cleanEn === 'crab' || cleanEn.includes('crab') || khmerWord?.includes('ក្តាម')) {
      return {
        url: ANIMAL_IMAGE_MAP.crab,
        alt: 'Cute Disney Pixar animation style illustration of a happy little crab',
        taglineEn: 'Crab',
        taglineKh: 'ក្តាម',
      };
    }
    if (cleanEn === 'dolphin' || cleanEn.includes('dolphin') || khmerWord?.includes('ផ្សោត')) {
      return {
        url: ANIMAL_IMAGE_MAP.dolphin,
        alt: 'Authentic 2D Studio Ghibli style illustration of playful mother river dolphin and curious calf in sunlit waters',
        taglineEn: 'Playful River Dolphin (2D Ghibli Style)',
        taglineKh: 'សត្វផ្សោតទន្លេដ៏រួសរាយ (រចនាបថ Ghibli 2D)',
      };
    }
    if (cleanEn === 'crocodile' || cleanEn.includes('crocodile') || khmerWord?.includes('ក្រពើ')) {
      return {
        url: ANIMAL_IMAGE_MAP.crocodile,
        alt: 'Cute Disney Pixar animation style illustration of a friendly crocodile',
        taglineEn: 'Crocodile',
        taglineKh: 'ក្រពើ',
      };
    }
    if (cleanEn === 'snake' || cleanEn.includes('snake') || khmerWord?.includes('ពស់')) {
      return {
        url: ANIMAL_IMAGE_MAP.snake,
        alt: 'Cute Disney Pixar animation style illustration of a smiling green snake',
        taglineEn: 'Snake',
        taglineKh: 'ពស់',
      };
    }
    if (cleanEn === 'octopus' || cleanEn.includes('octopus') || khmerWord?.includes('មឹក')) {
      return {
        url: ANIMAL_IMAGE_MAP.octopus,
        alt: 'Cute Disney Pixar animation style illustration of a friendly octopus',
        taglineEn: 'Octopus',
        taglineKh: 'មឹកយក្ស',
      };
    }

    // 10. Food & Dining ("food", "eat", "drink", "coffee", "restaurant", "delicious", "bill", "tea", "menu")
    if (cleanEn.includes('food') || cleanEn.includes('eat') || cleanEn.includes('drink') || cleanEn.includes('coffee') || cleanEn.includes('restaurant') || cleanEn.includes('delicious') || cleanEn.includes('menu')) {
      return {
        url: imgDiningVector,
        alt: '2D flat vector educational illustration of friends enjoying food and drinks at a cafe table',
        taglineEn: 'Delicious Dining & Cafe',
        taglineKh: 'អាហារដ៏ឈ្ងុយឆ្ងាញ់ក្នុងបរិយាកាសកាហ្វេដ៏កក់ក្តៅ',
      };
    }

    // 9. Workplace & Career ("work", "office", "job", "career", "computer", "laptop", "project", "developer", "engineer")
    if (cleanEn.includes('work') || cleanEn.includes('office') || cleanEn.includes('job') || cleanEn.includes('career') || cleanEn.includes('business') || cleanEn.includes('project')) {
      return {
        url: imgCareerVector,
        alt: '2D flat vector educational illustration of professional working at modern desk with computer and charts',
        taglineEn: 'Professional Career Advancement',
        taglineKh: 'ការរីកចម្រើនក្នុងអាជីពការងារ និងបច្ចេកវិទ្យា',
      };
    }

    // 10. Presentation & Public Speaking ("presentation", "speak", "speech", "explain")
    if (cleanEn.includes('presentation') || cleanEn.includes('speech') || cleanEn.includes('speak') || cleanEn.includes('explain')) {
      return {
        url: imgPresentationVector,
        alt: '2D flat vector educational illustration of confident student giving English presentation in classroom',
        taglineEn: 'Confident Speech & Presentation',
        taglineKh: 'ការធ្វើបទបង្ហាញ និងការនិយាយភាសាអង់គ្លេសដោយទំនុកចិត្ត',
      };
    }

    // 11. Shopping & Market ("market", "shop", "buy", "price", "store", "cashier")
    if (cleanEn.includes('market') || cleanEn.includes('shop') || cleanEn.includes('buy') || cleanEn.includes('price') || cleanEn.includes('cost')) {
      return {
        url: imgMarketShopVector,
        alt: '2D flat vector educational illustration of customer shopping at modern market grocery counter',
        taglineEn: 'Daily Market Shopping & Transactions',
        taglineKh: 'ការទិញទំនិញនៅទីផ្សារ និងការសាកសួរតម្លៃ',
      };
    }

    // 12. Health & Hospital ("hospital", "doctor", "health", "medicine", "sick")
    if (cleanEn.includes('hospital') || cleanEn.includes('doctor') || cleanEn.includes('health') || cleanEn.includes('medicine') || cleanEn.includes('sick')) {
      return {
        url: imgHospitalCareVector,
        alt: '2D flat vector educational illustration of caring doctor consulting patient in clinic',
        taglineEn: 'Healthcare & Medical Consultation',
        taglineKh: 'ការពិគ្រោះសុខភាព និងការថែទាំវេជ្ជសាស្ត្រ',
      };
    }

    // 13. Graduation & Certificate ("graduation", "certificate", "diploma", "success")
    if (cleanEn.includes('graduation') || cleanEn.includes('certificate') || cleanEn.includes('diploma') || cleanEn.includes('success')) {
      return {
        url: imgGraduationVector,
        alt: '2D flat vector educational illustration of proud student holding diploma certificate celebrating success',
        taglineEn: 'Academic Achievement & Certificate',
        taglineKh: 'សមិទ្ធផលសិក្សា និងវិញ្ញាបនបត្រជោគជ័យ',
      };
    }

    // 14. Library & Academic Research ("library", "research", "grammar", "read")
    if (cleanEn.includes('library') || cleanEn.includes('research') || cleanEn.includes('grammar') || cleanEn.includes('read')) {
      return {
        url: imgLibraryStudyVector,
        alt: '2D flat vector educational illustration of student studying with books and laptop in modern library',
        taglineEn: 'Deep Focus & Academic Research',
        taglineKh: 'ការស្រាវជ្រាវ និងសិក្សាភាសាអង់គ្លេសស៊ីជម្រៅ',
      };
    }

    // Default: Academic & Study ("study", "learn", "english", "exam", "school", "book", "vocabulary", etc.)
    return {
      url: imgStudyVector,
      alt: '2D flat vector educational illustration of students studying English with textbooks and stationery',
      taglineEn: 'Interactive Study & Mastery',
      taglineKh: 'ការសិក្សាភាសាអង់គ្លេសស្ទាត់ជំនាញប្រកបដោយភាពរីករាយ',
    };
  };

  const scene = getVisualScene();
  const displayImage = imageUrl || scene.url;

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
      isPhoneticsTopic);

  const renderFoundationDomainVisual = () => {
    const parenMatch = safeEn.match(/\(([^)]+)\)/);
    const extractedToken = parenMatch ? parenMatch[1].replace(/Year\s+/i, '').trim() : '';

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
        <div className={`w-full h-full flex flex-col items-center justify-between p-4 select-none bg-gradient-to-br ${groupTheme.bg}`}>
          <div className="w-full flex items-center justify-center">
            <AlwaysKhCategoryBox
              item={{
                categoryEn: matchedEntry.section,
                ipa: matchedEntry.ipa,
                khLabel: matchedEntry.khSection,
              }}
              className="w-full"
            />
          </div>

          <div className="flex flex-col items-center justify-center my-auto text-center gap-3">
            <div className={`min-w-[128px] px-5 py-3.5 rounded-2xl border shadow-2xs flex items-center justify-center gap-2 ${groupTheme.symbolCard}`}>
              <span className={`${symbolTextSize} font-black tracking-tight leading-none font-mono`}>
                {matchedEntry.symbol}
              </span>
              {matchedEntry.khSoundCue && (
                <span
                  className={
                    matchedEntry.lengthType === 'short'
                      ? 'phonetic-mist-short inline-flex items-center rounded-full bg-gradient-to-r from-sky-100/85 via-sky-50/75 to-transparent dark:from-sky-900/70 dark:via-sky-950/55 dark:to-transparent px-2.5 py-0.5 text-sm font-bold font-khmer text-sky-900/90 dark:text-sky-200 shadow-[0_0_12px_rgba(125,211,252,0.5)]'
                      : 'phonetic-mist-long inline-flex items-center rounded-full bg-gradient-to-r from-indigo-100/85 via-violet-100/65 to-transparent dark:from-indigo-900/70 dark:via-violet-950/55 dark:to-transparent px-3.5 py-0.5 text-sm font-bold font-khmer tracking-widest text-indigo-900/90 dark:text-indigo-200 shadow-[0_0_18px_rgba(165,180,252,0.55)]'
                  }
                >
                  ({matchedEntry.khSoundCue})
                </span>
              )}
            </div>

            <span className={`inline-flex flex-wrap items-center justify-center gap-1.5 rounded-xl border px-3.5 py-1 text-sm font-semibold shadow-2xs ${groupTheme.wordChip}`}>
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
          </div>

          <div className={`w-full text-center pt-2 border-t ${groupTheme.divider}`}>
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {matchedEntry.englishNote}
            </span>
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

      // Match clean time-of-day / clock pastel theme (no dark/black boxes)
      const periodStyle =
        topicId === 'clock-timezones' && (clockDisplay.includes('UTC') || clockDisplay.includes('ICT'))
          ? {
              emoji: '🌍',
              periodTag: clockDisplay.includes('UTC') ? 'UTC' : 'UTC+7 · ICT',
              bg: 'from-emerald-50 via-white to-teal-50',
              pill: 'bg-emerald-100 text-emerald-800 border-emerald-200',
              box: 'bg-white border-emerald-200 shadow-xs',
              digits: 'text-emerald-700',
              footerBorder: 'border-emerald-200/70',
              footerText: 'text-emerald-800',
            }
          : isDuration
          ? {
              emoji: '⏱️',
              periodTag: 'HH:MM:SS',
              bg: 'from-emerald-50 via-white to-sky-50',
              pill: 'bg-emerald-100 text-emerald-800 border-emerald-200',
              box: 'bg-white border-emerald-200 shadow-xs',
              digits: 'text-emerald-700',
              footerBorder: 'border-emerald-200/70',
              footerText: 'text-emerald-800',
            }
          : lowerClockTitle.includes('midnight') || (parsedHour !== null && parsedHour >= 0 && parsedHour <= 3)
          ? {
              emoji: '🌙',
              periodTag: 'MIDNIGHT',
              bg: 'from-indigo-50 via-white to-violet-50',
              pill: 'bg-indigo-100 text-indigo-800 border-indigo-200',
              box: 'bg-white border-indigo-200 shadow-xs',
              digits: 'text-indigo-700',
              footerBorder: 'border-indigo-200/70',
              footerText: 'text-indigo-800',
            }
          : (parsedHour !== null && parsedHour >= 4 && parsedHour <= 11) || lowerClockTitle.includes('morning')
          ? {
              emoji: '🌅',
              periodTag: 'MORNING',
              bg: 'from-amber-50 via-white to-orange-50',
              pill: 'bg-amber-100 text-amber-800 border-amber-200',
              box: 'bg-white border-amber-200 shadow-xs',
              digits: 'text-amber-700',
              footerBorder: 'border-amber-200/70',
              footerText: 'text-amber-900',
            }
          : lowerClockTitle.includes('noon') || (parsedHour !== null && parsedHour === 12)
          ? {
              emoji: '☀️',
              periodTag: 'NOON',
              bg: 'from-sky-50 via-white to-cyan-50',
              pill: 'bg-sky-100 text-sky-800 border-sky-200',
              box: 'bg-white border-sky-200 shadow-xs',
              digits: 'text-sky-700',
              footerBorder: 'border-sky-200/70',
              footerText: 'text-sky-800',
            }
          : parsedHour !== null && parsedHour >= 13 && parsedHour <= 16
          ? {
              emoji: '☀️',
              periodTag: 'AFTERNOON',
              bg: 'from-sky-50 via-white to-cyan-50',
              pill: 'bg-sky-100 text-sky-800 border-sky-200',
              box: 'bg-white border-sky-200 shadow-xs',
              digits: 'text-sky-700',
              footerBorder: 'border-sky-200/70',
              footerText: 'text-sky-800',
            }
          : parsedHour !== null && parsedHour >= 17 && parsedHour <= 20
          ? {
              emoji: '🌇',
              periodTag: 'EVENING',
              bg: 'from-orange-50 via-white to-rose-50',
              pill: 'bg-orange-100 text-orange-800 border-orange-200',
              box: 'bg-white border-orange-200 shadow-xs',
              digits: 'text-orange-700',
              footerBorder: 'border-orange-200/70',
              footerText: 'text-orange-800',
            }
          : {
              emoji: '✨',
              periodTag: 'NIGHT',
              bg: 'from-indigo-50 via-white to-purple-50',
              pill: 'bg-purple-100 text-purple-800 border-purple-200',
              box: 'bg-white border-purple-200 shadow-xs',
              digits: 'text-purple-700',
              footerBorder: 'border-purple-200/70',
              footerText: 'text-purple-800',
            };

      return (
        <div className={`w-full h-full flex flex-col items-center justify-between p-4 select-none bg-gradient-to-br ${periodStyle.bg}`}>
          <div className="w-full flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border ${periodStyle.pill}`}>
              <span>{periodStyle.emoji}</span>
              <span>{periodStyle.periodTag}</span>
            </span>
            <span className="font-mono text-slate-500">24H</span>
          </div>

          <div className="flex flex-col items-center justify-center text-center my-auto px-1">
            <div className={`px-4 py-3 rounded-2xl border ${periodStyle.box}`}>
              <div
                className={`font-mono font-black tabular-nums tracking-tight leading-none ${periodStyle.digits} ${
                  clockDisplay.length >= 10
                    ? 'text-lg sm:text-xl'
                    : clockDisplay.length >= 7
                    ? 'text-2xl sm:text-3xl'
                    : 'text-3xl sm:text-4xl'
                }`}
              >
                {clockDisplay}
              </div>
            </div>
            <div className="mt-2.5 text-xs sm:text-sm font-bold text-slate-800 leading-snug">
              {cleanTitle}
            </div>
          </div>

          {hasKhmerFooter ? (
            <div className={`w-full text-center pt-2 border-t ${periodStyle.footerBorder}`}>
              <span className={`font-khmer-lesson text-xs font-bold ${periodStyle.footerText}`}>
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
    cleanEn.includes('coconut') ||
    cleanEn.includes('mango') ||
    cleanEn.includes('dragon fruit') ||
    cleanEn.includes('dragonfruit') ||
    cleanEn.includes('apple') ||
    cleanEn.includes('banana') ||
    cleanEn.includes('orange') ||
    cleanEn.includes('carrot') ||
    cleanEn.includes('tomato') ||
    cleanEn.includes('cabbage') ||
    cleanEn.includes('broccoli') ||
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
        {/* Render authentic 2D Studio Ghibli Elephant, River Dolphin SVG, foundation card, or cover image */}
        {(cleanEn.includes('elephant') || khmerWord?.includes('ដំរី')) && !imageUrl ? (
          <GhibliElephantSvg className="w-full h-full aspect-square" />
        ) : (cleanEn.includes('dolphin') || khmerWord?.includes('ផ្សោត')) && !imageUrl ? (
          <GhibliRiverDolphinSvg className="w-full h-full aspect-square" />
        ) : isFoundationDomainVisual ? (
          renderFoundationDomainVisual()
        ) : (
          <img
            src={displayImage}
            alt={scene.alt}
            className={
              imageClassName ||
              (typeof displayImage === 'string' && (displayImage.startsWith('https://images.unsplash.com') || Object.values(ANIMAL_IMAGE_MAP).includes(displayImage))
                ? "w-full h-full aspect-square object-cover rounded-2xl select-none group-hover:scale-105 transition-transform duration-300 ease-out"
                : isIsolatedObject
                ? "w-full h-full aspect-square object-contain p-2 rounded-2xl select-none group-hover:scale-105 transition-transform duration-300 ease-out"
                : "w-full h-full aspect-square object-cover rounded-2xl select-none group-hover:scale-105 transition-transform duration-300 ease-out")
            }
            referrerPolicy="no-referrer"
            loading="lazy"
          />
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
