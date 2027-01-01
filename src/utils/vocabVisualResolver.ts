import { VocabItem } from '../types';
import { ANIMAL_IMAGE_MAP } from './quizIllustrationResolver';

// Clean Isolated Fruit & Vegetable Assets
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

// Exact-Match Flat 2D Vector Scene Assets
import imgGreetingVector from '../assets/images/greeting_vector_1789321409379.jpg';
import imgDiningVector from '../assets/images/dining_vector_1789321437986.jpg';
import imgAirportTravelVector from '../assets/images/airport_travel_vector_1789309716644.jpg';
import imgBusinessDealVector from '../assets/images/business_deal_vector_1789309731051.jpg';
import imgLibraryStudyVector from '../assets/images/lesson_library_study_1789409371632.jpg';
import imgPresentationVector from '../assets/images/lesson_presentation_1789409384440.jpg';
import imgMarketShopVector from '../assets/images/lesson_market_shop_1789409398657.jpg';
import imgHospitalCareVector from '../assets/images/lesson_hospital_care_1789409410918.jpg';
import imgClockAlarmVector from '../assets/images/lesson_clock_alarm_1789409423941.jpg';
import imgGraduationVector from '../assets/images/lesson_graduation_1789409437903.jpg';
import imgConversationVector from '../assets/images/conversation_vector_1789410142218.jpg';
import imgGratitudeVector from '../assets/images/gratitude_vector_1789410154666.jpg';
import imgCareerVector from '../assets/images/career_vector_1789410168168.jpg';
import imgRoutineVector from '../assets/images/routine_vector_1789410180428.jpg';

export interface ResolvedVocabVisual {
  url: string;
  fallbackUrl: string;
  alt: string;
  isIsolatedObject?: boolean;
}

function svgDataUri(inner: string, bgStart = '#F8FAFC', bgEnd = '#EEF2FF'): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"><defs><linearGradient id="bg" x1="0" y1="0" x2="200" y2="200" gradientUnits="userSpaceOnUse"><stop stop-color="${bgStart}"/><stop offset="1" stop-color="${bgEnd}"/></linearGradient></defs><rect width="200" height="200" rx="24" fill="url(#bg)"/>${inner}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildFallbackStudyBadge(item?: VocabItem): string {
  const safeEn = item?.english?.trim() || 'Aa';
  const label = safeEn.split('/')[0].trim();
  const shortTag = (item?.partOfSpeech || 'word').toUpperCase();
  return svgDataUri(
    `<rect x="32" y="42" width="136" height="116" rx="18" fill="#FFFFFF" stroke="#6366F1" stroke-width="3.5"/>
     <rect x="48" y="56" width="68" height="20" rx="10" fill="#E0E7FF"/>
     <text x="82" y="70" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" font-weight="800" fill="#4338CA">${escapeXml(shortTag)}</text>
     <text x="100" y="108" text-anchor="middle" font-family="system-ui,sans-serif" font-size="${label.length > 12 ? 15 : 20}" font-weight="800" fill="#0F172A">${escapeXml(label.slice(0, 18))}</text>
     <line x1="56" y1="128" x2="144" y2="128" stroke="#A5B4FC" stroke-width="4" stroke-linecap="round"/>
     <line x1="72" y1="140" x2="128" y2="140" stroke="#C7D2FE" stroke-width="4" stroke-linecap="round"/>`,
    '#EEF2FF',
    '#E0E7FF'
  );
}

function buildClockSvg(timeToken: string, title: string): string {
  const m = timeToken.match(/^(\d{1,2}):(\d{2})/);
  const h = m ? Number(m[1]) % 12 : 10;
  const min = m ? Number(m[2]) : 10;
  const hourAngle = ((h + min / 60) * 30 - 90) * (Math.PI / 180);
  const minAngle = (min * 6 - 90) * (Math.PI / 180);
  const hx = (100 + Math.cos(hourAngle) * 30).toFixed(1);
  const hy = (92 + Math.sin(hourAngle) * 30).toFixed(1);
  const mx = (100 + Math.cos(minAngle) * 44).toFixed(1);
  const my = (92 + Math.sin(minAngle) * 44).toFixed(1);
  const isNight =
    title.toLowerCase().includes('midnight') ||
    (m && (Number(m[1]) >= 20 || Number(m[1]) <= 4));
  const bgA = isNight ? '#EEF2FF' : '#FFFBEB';
  const bgB = isNight ? '#E0E7FF' : '#FEF3C7';
  const ring = isNight ? '#4F46E5' : '#D97706';
  return svgDataUri(
    `<circle cx="100" cy="92" r="56" fill="#FFFFFF" stroke="${ring}" stroke-width="6"/>
     <circle cx="100" cy="92" r="46" fill="none" stroke="${ring}" stroke-opacity="0.18" stroke-width="2" stroke-dasharray="4 6"/>
     <line x1="100" y1="92" x2="${hx}" y2="${hy}" stroke="#1E293B" stroke-width="6" stroke-linecap="round"/>
     <line x1="100" y1="92" x2="${mx}" y2="${my}" stroke="${ring}" stroke-width="4" stroke-linecap="round"/>
     <circle cx="100" cy="92" r="5" fill="#1E293B"/>
     <rect x="44" y="158" width="112" height="26" rx="13" fill="${ring}"/>
     <text x="100" y="176" text-anchor="middle" font-family="ui-monospace,monospace" font-size="13" font-weight="700" fill="#FFFFFF">${escapeXml(timeToken.slice(0, 12))}</text>`,
    bgA,
    bgB
  );
}

function buildNumberSvg(
  badge: string,
  label: string,
  bgA = '#ECFDF5',
  bgB = '#D1FAE5',
  accent = '#059669'
): string {
  const fontSize = badge.length >= 7 ? 24 : badge.length >= 4 ? 34 : 46;
  return svgDataUri(
    `<circle cx="100" cy="88" r="54" fill="#FFFFFF" stroke="${accent}" stroke-width="4"/>
     <text x="100" y="${88 + fontSize * 0.34}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="${fontSize}" font-weight="900" fill="${accent}">${escapeXml(badge)}</text>
     <rect x="34" y="154" width="132" height="26" rx="13" fill="${accent}"/>
     <text x="100" y="171" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="700" fill="#FFFFFF">${escapeXml(label.slice(0, 18))}</text>`,
    bgA,
    bgB
  );
}

function buildCalendarSvg(
  header: string,
  title: string,
  accent = '#0284C7',
  bgA = '#F0F9FF',
  bgB = '#E0F2FE'
): string {
  const size = title.length >= 9 ? 20 : 24;
  return svgDataUri(
    `<rect x="34" y="34" width="132" height="132" rx="18" fill="#FFFFFF" stroke="${accent}" stroke-width="3.5"/>
     <path d="M34 52C34 42.06 42.06 34 52 34H148C157.94 34 166 42.06 166 52V70H34V52Z" fill="${accent}"/>
     <circle cx="64" cy="34" r="5" fill="#1E293B"/><circle cx="136" cy="34" r="5" fill="#1E293B"/>
     <text x="100" y="57" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="800" fill="#FFFFFF" letter-spacing="1">${escapeXml(header)}</text>
     <text x="100" y="122" text-anchor="middle" font-family="system-ui,sans-serif" font-size="${size}" font-weight="800" fill="#0F172A">${escapeXml(title.slice(0, 12))}</text>`,
    bgA,
    bgB
  );
}

/**
 * Maps core vocabulary headwords to clean local static assets generated in public/vocab/
 */
const PUBLIC_VOCAB_ASSET_MAP: Record<string, { path: string; alt: string }> = {
  egg: { path: '/vocab/egg.jpg', alt: 'Illustration of a fresh egg in an egg cup' },
  girl: { path: '/vocab/girl.jpg', alt: 'Illustration of a smiling Cambodian schoolgirl' },
  house: { path: '/vocab/house.jpg', alt: 'Illustration of a cozy family house' },
  ice: { path: '/vocab/ice.jpg', alt: 'Illustration of clear sparkling ice cubes' },
  juice: { path: '/vocab/juice.jpg', alt: 'Illustration of a glass of fresh orange juice' },
  key: { path: '/vocab/key.jpg', alt: 'Illustration of a gleaming golden key' },
  lion: { path: '/vocab/lion.jpg', alt: 'Illustration of a friendly lion' },
  moon: { path: '/vocab/moon.jpg', alt: 'Illustration of a glowing crescent moon and stars' },
  nose: { path: '/vocab/nose.jpg', alt: 'Illustration showing a nose and scent waves' },
  pen: { path: '/vocab/pen.png', alt: 'Illustration of a blue fountain pen' },
  queen: { path: '/vocab/queen.png', alt: 'Illustration of a royal queen crown' },
  rain: { path: '/vocab/rain.png', alt: 'Illustration of a rain cloud with falling raindrops' },
  sun: { path: '/vocab/sun.jpg', alt: 'Illustration of a bright smiling golden sun' },
  tree: { path: '/vocab/tree.jpg', alt: 'Illustration of a green leafy tree' },
  umbrella: { path: '/vocab/umbrella.jpg', alt: 'Illustration of an open umbrella in gentle rain' },
  van: { path: '/vocab/van.png', alt: 'Illustration of a delivery van' },
  water: { path: '/vocab/water.jpg', alt: 'Illustration of a pitcher and glass of fresh water' },
  box: { path: '/vocab/box.png', alt: 'Illustration of a cardboard box' },
  yellow: { path: '/vocab/yellow.jpg', alt: 'Illustration of bright yellow sunflowers' },
  zebra: { path: '/vocab/zebra.png', alt: 'Illustration of a striped zebra' },
  accept: { path: '/vocab/accept.png', alt: 'Illustration representing Accept' },
  receive: { path: '/vocab/receive.png', alt: 'Illustration representing Receive' },
  reject: { path: '/vocab/reject.png', alt: 'Illustration representing Reject' },
  decline: { path: '/vocab/decline.png', alt: 'Illustration representing Decline' },
  admit: { path: '/vocab/admit.png', alt: 'Illustration representing Admit' },
  say: { path: '/vocab/say.png', alt: 'Illustration representing Say' },
  tell: { path: '/vocab/tell.png', alt: 'Illustration representing Tell' },
  speak: { path: '/vocab/speak.png', alt: 'Illustration representing Speak' },
  talk: { path: '/vocab/talk.png', alt: 'Illustration representing Talk' },
  look: { path: '/vocab/look.png', alt: 'Illustration representing Look' },
  watch: { path: '/vocab/watch.png', alt: 'Illustration representing Watch' },
  see: { path: '/vocab/see.png', alt: 'Illustration representing See' },
  glasses: { path: '/vocab/glasses.png', alt: 'Illustration of eyeglasses' },
  headphones: { path: '/vocab/headphones.png', alt: 'Illustration of headphones' },
  piano: { path: '/vocab/piano.png', alt: 'Illustration of piano keys' },
  river: { path: '/vocab/river.png', alt: 'Illustration of a winding river' },
  tiger: { path: '/vocab/tiger.png', alt: 'Illustration of a tiger' },
  bag: { path: '/vocab/bag.png', alt: 'Illustration of a small bag' },
  leaves: { path: '/vocab/leaves.png', alt: 'Illustration of autumn leaves' },
  mistake: { path: '/vocab/mistake.png', alt: 'Illustration representing Mistake' },
  error: { path: '/vocab/error.png', alt: 'Illustration representing Error' },
  fault: { path: '/vocab/fault.png', alt: 'Illustration representing Fault' },
  blunder: { path: '/vocab/blunder.png', alt: 'Illustration representing Blunder' },
  'slip-up': { path: '/vocab/slip-up.png', alt: 'Illustration representing Slip-up' },
  slipup: { path: '/vocab/slip-up.png', alt: 'Illustration representing Slip-up' },
  oversight: { path: '/vocab/oversight.png', alt: 'Illustration representing Oversight' },
  advise: { path: '/vocab/advise.png', alt: 'Illustration representing Advise' },
  suggest: { path: '/vocab/suggest.png', alt: 'Illustration representing Suggest' },
  recommend: { path: '/vocab/recommend.png', alt: 'Illustration representing Recommend' },
  instruct: { path: '/vocab/instruct.png', alt: 'Illustration representing Instruct and Instructions' },
  instructions: { path: '/vocab/instruct.png', alt: 'Illustration representing Instruct and Instructions' },
  encourage: { path: '/vocab/encourage.png', alt: 'Illustration representing Encourage' },
  guide: { path: '/vocab/guide.png', alt: 'Illustration representing Guide' },
  counsel: { path: '/vocab/counsel.png', alt: 'Illustration representing Counsel' },
};

export function resolveVocabVisual(item?: VocabItem): ResolvedVocabVisual {
  const fallbackUrl = buildFallbackStudyBadge(item);

  if (!item) {
    return {
      url: fallbackUrl,
      fallbackUrl,
      alt: 'Vocabulary card illustration',
    };
  }

  // 1. Respect explicit non-placeholder custom imageUrl if provided
  if (item.imageUrl && !item.imageUrl.includes('unsplash.com')) {
    return { url: item.imageUrl, fallbackUrl, alt: item.english };
  }

  const safeEn = item.english.trim();
  const en = safeEn.toLowerCase();
  const kh = (item.khmerMeaning || '').toLowerCase();
  const topic = (item.topicId || '').toLowerCase();
  const hasWord = (w: string) => new RegExp(`\\b${w}\\b`, 'i').test(en);

  // 2. Exact Verified Animal Art
  if (hasWord('dog') || kh.includes('ឆ្កែ')) return { url: ANIMAL_IMAGE_MAP.dog, fallbackUrl, alt: safeEn };
  if (hasWord('cat') || kh.includes('ឆ្មា')) return { url: ANIMAL_IMAGE_MAP.cat, fallbackUrl, alt: safeEn };
  if (hasWord('cow') || kh.includes('គោ')) return { url: ANIMAL_IMAGE_MAP.cow, fallbackUrl, alt: safeEn };
  if (hasWord('fish') && !en.includes('children')) return { url: ANIMAL_IMAGE_MAP.fish, fallbackUrl, alt: safeEn };
  if (hasWord('elephant') || kh.includes('ដំរី')) return { url: ANIMAL_IMAGE_MAP.elephant, fallbackUrl, alt: safeEn };
  if (hasWord('turtle') || kh.includes('អណ្តើក')) return { url: ANIMAL_IMAGE_MAP.turtle, fallbackUrl, alt: safeEn };
  if (hasWord('crab') || kh.includes('ក្តាម')) return { url: ANIMAL_IMAGE_MAP.crab, fallbackUrl, alt: safeEn };
  if (hasWord('dolphin') || kh.includes('ផ្សោត')) return { url: ANIMAL_IMAGE_MAP.dolphin, fallbackUrl, alt: safeEn };
  if (hasWord('crocodile') || kh.includes('ក្រពើ')) return { url: ANIMAL_IMAGE_MAP.crocodile, fallbackUrl, alt: safeEn };
  if (hasWord('snake') || kh.includes('ពស់')) return { url: ANIMAL_IMAGE_MAP.snake, fallbackUrl, alt: safeEn };
  if (hasWord('squid') || hasWord('octopus') || kh.includes('មឹក')) return { url: ANIMAL_IMAGE_MAP.squid, fallbackUrl, alt: safeEn };

  // 3. Exact Fruit & Vegetable Photos
  if (hasWord('coconut') || kh.includes('ដូង')) return { url: imgFruitCoconut, fallbackUrl, alt: safeEn, isIsolatedObject: true };
  if (hasWord('mango') || kh.includes('ស្វាយ')) return { url: imgFruitMango, fallbackUrl, alt: safeEn, isIsolatedObject: true };
  if (en.includes('dragon fruit') || hasWord('dragonfruit')) return { url: imgFruitDragonFruit, fallbackUrl, alt: safeEn, isIsolatedObject: true };
  if (hasWord('apple') || kh.includes('ប៉ោម')) return { url: imgFruitApple, fallbackUrl, alt: safeEn, isIsolatedObject: true };
  if (hasWord('banana') || kh.includes('ចេក')) return { url: imgFruitBanana, fallbackUrl, alt: safeEn, isIsolatedObject: true };
  if (hasWord('orange') || kh.includes('ក្រូច')) return { url: imgFruitOrange, fallbackUrl, alt: safeEn, isIsolatedObject: true };
  if (hasWord('carrot') || kh.includes('ការ៉ុត')) return { url: imgFruitCarrot, fallbackUrl, alt: safeEn, isIsolatedObject: true };
  if (hasWord('tomato') || kh.includes('ប៉េងប៉ោះ')) return { url: imgFruitTomato, fallbackUrl, alt: safeEn, isIsolatedObject: true };
  if (hasWord('cabbage') || kh.includes('ស្ពៃក្តោប')) return { url: imgFruitCabbage, fallbackUrl, alt: safeEn, isIsolatedObject: true };
  if (hasWord('broccoli') || kh.includes('ផ្កាខាត់ណាខៀវ')) return { url: imgFruitBroccoli, fallbackUrl, alt: safeEn, isIsolatedObject: true };

  // 4. Clean Local Assets in public/vocab/ (Egg, Girl, House, Ice, Synonyms, etc.)
  const cleanWordKey = en.replace(/[^a-z]/g, '');
  if (PUBLIC_VOCAB_ASSET_MAP[en]) {
    const asset = PUBLIC_VOCAB_ASSET_MAP[en];
    return { url: asset.path, fallbackUrl, alt: asset.alt };
  }
  if (PUBLIC_VOCAB_ASSET_MAP[cleanWordKey]) {
    const asset = PUBLIC_VOCAB_ASSET_MAP[cleanWordKey];
    return { url: asset.path, fallbackUrl, alt: asset.alt };
  }
  if (en === 'the sun') return { url: PUBLIC_VOCAB_ASSET_MAP.sun.path, fallbackUrl, alt: safeEn };
  if (en.includes('water')) return { url: PUBLIC_VOCAB_ASSET_MAP.water.path, fallbackUrl, alt: safeEn };
  if (en.includes('glasses')) return { url: PUBLIC_VOCAB_ASSET_MAP.glasses.path, fallbackUrl, alt: safeEn };
  if (en.includes('headphones')) return { url: PUBLIC_VOCAB_ASSET_MAP.headphones.path, fallbackUrl, alt: safeEn };
  if (en.includes('piano')) return { url: PUBLIC_VOCAB_ASSET_MAP.piano.path, fallbackUrl, alt: safeEn };
  if (en.includes('river')) return { url: PUBLIC_VOCAB_ASSET_MAP.river.path, fallbackUrl, alt: safeEn };
  if (en.includes('tiger')) return { url: PUBLIC_VOCAB_ASSET_MAP.tiger.path, fallbackUrl, alt: safeEn };
  if (en.includes('bag')) return { url: PUBLIC_VOCAB_ASSET_MAP.bag.path, fallbackUrl, alt: safeEn };
  if (en.includes('leaves') || en.includes('knives')) return { url: PUBLIC_VOCAB_ASSET_MAP.leaves.path, fallbackUrl, alt: safeEn };
  if (en.includes('instruct')) return { url: PUBLIC_VOCAB_ASSET_MAP.instruct.path, fallbackUrl, alt: safeEn };
  if (en.includes('slip-up') || en.includes('slip up')) return { url: PUBLIC_VOCAB_ASSET_MAP['slip-up'].path, fallbackUrl, alt: safeEn };

  // 5. Exact-match Flat 2D Vector Scenes
  if (en === 'book') return { url: imgLibraryStudyVector, fallbackUrl, alt: safeEn };
  if (en === 'hello' || en === 'goodbye') return { url: imgGreetingVector, fallbackUrl, alt: safeEn };
  if (en.includes('nice to meet') || en === 'reservation' || en === 'compromise') return { url: imgBusinessDealVector, fallbackUrl, alt: safeEn };
  if (en.includes('how are you') || en === 'announcement') return { url: imgConversationVector, fallbackUrl, alt: safeEn };
  if (en.includes('thank you')) return { url: imgGratitudeVector, fallbackUrl, alt: safeEn };
  if (en === 'wake up' || en.includes('what time') || en === 'go to sleep') return { url: imgClockAlarmVector, fallbackUrl, alt: safeEn };
  if (en === 'breakfast' || en === 'delicious' || en === 'menu' || en.includes('bill')) return { url: imgDiningVector, fallbackUrl, alt: safeEn };
  if (en === 'go to work' || en === 'deadline' || en === 'colleague' || en === 'experience' || en === 'schedule' || en === 'responsible for' || en === 'delivered' || en === 'approved' || en === 'deploy' || en === 'repository' || en === 'optimize' || en === 'responsive' || en === 'responsesave') return { url: imgCareerVector, fallbackUrl, alt: safeEn };
  if (en.includes('boarding pass') || en === 'delay' || en.includes('luggage') || en === 'destination' || en.includes('where are you from')) return { url: imgAirportTravelVector, fallbackUrl, alt: safeEn };
  if (en === 'presentation') return { url: imgPresentationVector, fallbackUrl, alt: safeEn };
  if (en.includes('university')) return { url: imgGraduationVector, fallbackUrl, alt: safeEn };
  if (en === 'vegetables') return { url: imgMarketShopVector, fallbackUrl, alt: safeEn };
  if (en.includes('diagnoses') || en.includes('diagnosis')) return { url: imgHospitalCareVector, fallbackUrl, alt: safeEn };
  if (topic === 'routine') return { url: imgRoutineVector, fallbackUrl, alt: safeEn };

  // 6. Dynamic Time / Clock domain
  if (topic.includes('clock') || en.includes('hour')) {
    const paren = safeEn.match(/\(([^)]+)\)/);
    return { url: buildClockSvg(paren ? paren[1] : '01:00', safeEn), fallbackUrl, alt: safeEn };
  }

  // 7. Dynamic Numbers & Ordinals
  if (topic.includes('number') || topic.includes('ordinal')) {
    const paren = safeEn.match(/\(([^)]+)\)/);
    const numMap: Record<string, string> = {
      ten: '10', eleven: '11', twelve: '12', thirteen: '13', fourteen: '14', fifteen: '15',
      sixteen: '16', seventeen: '17', eighteen: '18', nineteen: '19', twenty: '20',
      thirty: '30', forty: '40', fifty: '50', sixty: '60', seventy: '70', eighty: '80',
      ninety: '90', 'one hundred': '100',
    };
    const badge = paren ? paren[1].replace(/Year\s+/i, '') : numMap[en] || safeEn.split(' ')[0];
    return {
      url: buildNumberSvg(badge, safeEn.replace(/\s*\([^)]*\)/g, '')),
      fallbackUrl,
      alt: safeEn,
    };
  }

  // 8. Dynamic Days & Months Calendar
  if (topic.includes('day') || topic.includes('month')) {
    const isMonth = topic.includes('month');
    const cleanTitle = safeEn.replace(/\s*\([^)]*\)/g, '').trim();
    return {
      url: buildCalendarSvg(
        isMonth ? 'MONTH' : 'DAY',
        cleanTitle,
        isMonth ? '#7C3AED' : '#0284C7',
        isMonth ? '#F5F3FF' : '#F0F9FF',
        isMonth ? '#EDE9FE' : '#E0F2FE'
      ),
      fallbackUrl,
      alt: safeEn,
    };
  }

  // 9. Clean fallback study card
  return {
    url: fallbackUrl,
    fallbackUrl,
    alt: safeEn,
  };
}
