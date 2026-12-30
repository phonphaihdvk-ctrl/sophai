import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { toBlob } from 'html-to-image';
import {
  Calendar,
  Clock,
  BookOpen,
  CheckCircle2,
  Printer,
  RotateCcw,
  Sparkles,
  User,
  Award,
  Target,
  ChevronDown,
  Check,
  Pencil,
  History,
  Image as ImageIcon,
  X,
  ExternalLink,
  PenTool
} from 'lucide-react';
import { UserProgress } from '../types';
import { SignatureModal, SignatureRole } from './SignatureModal';
import {
  GeminiLiveSpeakingModal,
  GeminiSpeakingButton,
  GeminiSpeakingContext
} from './GeminiLiveSpeakingModal';

export type EnglishSkill = 'grammar' | 'vocabulary' | 'reading' | 'listening' | 'speaking';
export type PlanStatus = 'completed' | 'in_progress' | 'scheduled';

export const ALL_ENGLISH_SKILLS: EnglishSkill[] = [
  'grammar',
  'vocabulary',
  'reading',
  'listening',
  'speaking',
];

export interface StudyPlanDayItem {
  dayId: string;
  dayNameKh: string;
  dayNameEn: string;
  dayNumber: number;
  timeRange: string;
  skill: EnglishSkill;
  skills?: EnglishSkill[];
  topic: string;
  status: PlanStatus;
}

interface WeeklyStudyPlanTableProps {
  progress: UserProgress;
  isEn?: boolean;
}

// Available Weekly History Log Options
const WEEK_HISTORY_OPTIONS = [
  { id: 'current_week', labelKh: '⭐ សប្តាហ៍បច្ចុប្បន្ន (Current Week)', labelEn: '⭐ Current Week (Active)' },
  { id: 'week_1', labelKh: '📅 សប្តាហ៍ទី 1 (Week 1)', labelEn: '📅 Week 1 (Foundation)' },
  { id: 'week_2', labelKh: '📅 សប្តាហ៍ទី 2 (Week 2)', labelEn: '📅 Week 2 (Grammar & Vocab)' },
  { id: 'week_3', labelKh: '📅 សប្តាហ៍ទី 3 (Week 3)', labelEn: '📅 Week 3 (Reading & Listening)' },
  { id: 'week_4', labelKh: '📅 សប្តាហ៍ទី 4 (Week 4)', labelEn: '📅 Week 4 (Speaking & Review)' },
  { id: 'past_week_prev', labelKh: '📜 សប្តាហ៍កន្លងទៅ (Past Log)', labelEn: '📜 Past Week Log (Archive)' },
];

// Available time range options
const TIME_SLOT_OPTIONS = [
  { value: '06:30 - 07:30', labelKh: '06:30 - 07:30 (ព្រឹកព្រលឹម)', labelEn: '06:30 - 07:30 (Early Morning)' },
  { value: '07:00 - 08:00', labelKh: '07:00 - 08:00 (ពេលព្រឹក)', labelEn: '07:00 - 08:00 (Morning)' },
  { value: '08:00 - 09:00', labelKh: '08:00 - 09:00 (ម៉ោងសិក្សាព្រឹក)', labelEn: '08:00 - 09:00 (Morning Focus)' },
  { value: '09:00 - 10:00', labelKh: '09:00 - 10:00 (ពេលព្រឹក)', labelEn: '09:00 - 10:00 (Late Morning)' },
  { value: '11:30 - 12:30', labelKh: '11:30 - 12:30 (ថ្ងៃត្រង់)', labelEn: '11:30 - 12:30 (Lunch Break)' },
  { value: '14:00 - 15:00', labelKh: '14:00 - 15:00 (រសៀល)', labelEn: '14:00 - 15:00 (Afternoon)' },
  { value: '17:00 - 18:00', labelKh: '17:00 - 18:00 (ល្ងាច)', labelEn: '17:00 - 18:00 (Late Afternoon)' },
  { value: '18:00 - 19:00', labelKh: '18:00 - 19:00 (ពេលល្ងាច)', labelEn: '18:00 - 19:00 (Evening)' },
  { value: '19:00 - 20:00', labelKh: '19:00 - 20:00 (យប់)', labelEn: '19:00 - 20:00 (Night Study)' },
  { value: '20:00 - 21:00', labelKh: '20:00 - 21:00 (យប់ជ្រៅ)', labelEn: '20:00 - 21:00 (Late Night)' },
  { value: '21:00 - 22:00', labelKh: '21:00 - 22:00 (មុនគេង)', labelEn: '21:00 - 22:00 (Before Sleep)' },
];

// Available English Skills metadata with simplified bilingual topics
export const SKILL_METADATA: Record<EnglishSkill, {
  labelKh: string;
  labelEn: string;
  shortHintKh: string;
  shortHintEn: string;
  icon: string;
  color: string;
  bgColor: string;
  borderColor: string;
  hexText: string;
  hexBg: string;
  hexBorder: string;
  defaultTopics: string[];
}> = {
  grammar: {
    labelKh: 'វេយ្យាករណ៍',
    labelEn: 'Grammar',
    shortHintKh: 'ក្បួនបង្កើតប្រយោគងាយៗ',
    shortHintEn: 'Easy sentence rules',
    icon: '📝',
    color: 'text-indigo-700',
    bgColor: 'bg-indigo-50',
    borderColor: 'border-indigo-300',
    hexText: '#4338ca',
    hexBg: '#eef2ff',
    hexBorder: '#c7d2fe',
    defaultTopics: [
      'Verb "To Be" (am/is/are = ជា/គឺ/នៅ) — បង្កើតប្រយោគខ្លីៗប្រចាំថ្ងៃ',
      'Present Simple (បច្ចុប្បន្នកាល) — និយាយពីទម្លាប់រាល់ថ្ងៃ',
      'Past Simple (អតីតកាល) — និយាយពីរឿងកន្លងទៅ',
      'Can / Could / Should (កិរិយាសព្ទជំនួយ) — សុំការអនុញ្ញាត និងផ្តល់យោបល់',
    ],
  },
  vocabulary: {
    labelKh: 'វាក្យសព្ទ',
    labelEn: 'Vocabulary',
    shortHintKh: 'ពាក្យគន្លឹះប្រើប្រចាំថ្ងៃ',
    shortHintEn: 'Core daily words',
    icon: '📖',
    color: 'text-amber-800',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-300',
    hexText: '#b45309',
    hexBg: '#fffbeb',
    hexBorder: '#fde68a',
    defaultTopics: [
      '15 Daily Core Words (ពាក្យប្រចាំថ្ងៃ ១៥ ពាក្យ) — រៀនពាក្យ និងឧទាហរណ៍ខ្លី',
      'Food & Ordering Words (ពាក្យម្ហូបអាហារ) — ពាក្យប្រើពេលកម្ម៉ង់ម្ហូប',
      'Numbers, Time & Days (លេខ ម៉ោង និងថ្ងៃ) — ការប្រាប់ម៉ោង និងថ្ងៃខែ',
      'Travel & Work Words (ពាក្យធ្វើដំណើរ និងការងារ) — ពាក្យប្រើក្នុងជីវភាពពិត',
    ],
  },
  reading: {
    labelKh: 'អំណាន',
    labelEn: 'Reading',
    shortHintKh: 'អានអត្ថបទខ្លីយល់ន័យ',
    shortHintEn: 'Short passage reading',
    icon: '📑',
    color: 'text-emerald-700',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-300',
    hexText: '#047857',
    hexBg: '#ecfdf5',
    hexBorder: '#a7f3d0',
    defaultTopics: [
      'Short Story Reading (អានរឿងខ្លី) — ចាប់យកន័យសំខាន់ និងពាក្យថ្មី',
      'Daily Dialogue Text (អានការសន្ទនា) — យល់ឃ្លាសំណួរ និងចម្លើយ',
      'Simple News & Quiz (អានអត្ថបទខ្លី) — ហាត់ឆ្លើយសំណួរយល់ន័យ',
    ],
  },
  listening: {
    labelKh: 'ការស្តាប់',
    labelEn: 'Listening',
    shortHintKh: 'ហាត់ស្តាប់សំឡេងដើម',
    shortHintEn: 'Clear audio listening',
    icon: '🎧',
    color: 'text-purple-700',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-300',
    hexText: '#6d28d9',
    hexBg: '#f5f3ff',
    hexBorder: '#ddd6fe',
    defaultTopics: [
      'Listen & Repeat Audio (ស្តាប់ហើយនិយាយតាម) — ហាត់ស្តាប់សំឡេងយឺតៗច្បាស់ៗ',
      'Daily Chat Audio (ស្តាប់ការសន្ទនាខ្លី) — ចាប់ពាក្យគន្លឹះសំខាន់ៗ',
      'English Sound Pairs (ស្តាប់សំឡេងស្រៈ និងព្យញ្ជនៈ) — បែងចែកសំឡេងត្រឹមត្រូវ',
    ],
  },
  speaking: {
    labelKh: 'ការនិយាយ',
    labelEn: 'Speaking',
    shortHintKh: 'ហាត់និយាយសន្ទនាផ្ទាល់',
    shortHintEn: 'Live voice practice',
    icon: '🗣️',
    color: 'text-rose-700',
    bgColor: 'bg-rose-50',
    borderColor: 'border-rose-300',
    hexText: '#be123c',
    hexBg: '#fff1f2',
    hexBorder: '#fecdd3',
    defaultTopics: [
      'Greetings & Self-Intro (ការស្វាគមន៍ និងណែនាំខ្លួន) — ហាត់និយាយផ្ទាល់ជាមួយ AI',
      'Ordering Food Roleplay (ហាត់កម្ម៉ង់ម្ហូប) — សន្ទនាសួរ និងឆ្លើយខ្លីៗ',
      'Daily Routine Talk (និយាយពីទម្លាប់ប្រចាំថ្ងៃ) — ហាត់បញ្ចេញសំឡេងឱ្យស្ទាត់',
      'Free Voice Chat (សន្ទនាផ្ទាល់ជាមួយ Gemini) — ហាត់ឆ្លើយសំណួរងាយៗ',
    ],
  },
};

export function getItemSkills(item: Pick<StudyPlanDayItem, 'skill' | 'skills'>): EnglishSkill[] {
  const rawList = Array.isArray(item.skills) && item.skills.length > 0 ? item.skills : [item.skill];
  const valid = rawList.filter((sk): sk is EnglishSkill => ALL_ENGLISH_SKILLS.includes(sk));
  const unique = Array.from(new Set(valid));
  return unique.length > 0 ? unique : ['grammar'];
}

export function splitStructuredTopic(topic: string): { mainTitle: string; subDetail: string } {
  const trimmed = (topic || '').trim();
  if (!trimmed) {
    return { mainTitle: '', subDetail: '' };
  }
  const dashSplit = trimmed.split(/\s+[—–]\s+|\s+-\s+(?=[\u1780-\u17FF])/);
  if (dashSplit.length >= 2) {
    return {
      mainTitle: dashSplit[0].trim(),
      subDetail: dashSplit.slice(1).join(' — ').trim(),
    };
  }
  return { mainTitle: trimmed, subDetail: '' };
}

// Simplified, learner-friendly weekly English schedule with bilingual English + Khmer structure
const DEFAULT_WEEKLY_PLAN: StudyPlanDayItem[] = [
  {
    dayId: 'mon',
    dayNameKh: 'ច័ន្ទ (Monday)',
    dayNameEn: 'Monday',
    dayNumber: 1,
    timeRange: '08:00 - 09:00',
    skill: 'grammar',
    skills: ['grammar'],
    topic: 'Present Simple (បច្ចុប្បន្នកាល) — បង្កើតប្រយោគទម្លាប់ប្រចាំថ្ងៃងាយៗ',
    status: 'completed',
  },
  {
    dayId: 'tue',
    dayNameKh: 'អង្គារ (Tuesday)',
    dayNameEn: 'Tuesday',
    dayNumber: 2,
    timeRange: '19:00 - 20:00',
    skill: 'vocabulary',
    skills: ['vocabulary'],
    topic: '15 Daily Core Words (ពាក្យប្រចាំថ្ងៃ ១៥ ពាក្យ) — រៀនពាក្យថ្មី និងឧទាហរណ៍ខ្លី',
    status: 'completed',
  },
  {
    dayId: 'wed',
    dayNameKh: 'ពុធ (Wednesday)',
    dayNameEn: 'Wednesday',
    dayNumber: 3,
    timeRange: '19:00 - 20:00',
    skill: 'listening',
    skills: ['listening', 'speaking'],
    topic: 'Listen & Repeat Dialogues (ស្តាប់ និងនិយាយតាម) — ហាត់សំឡេងសន្ទនាខ្លីៗ',
    status: 'in_progress',
  },
  {
    dayId: 'thu',
    dayNameKh: 'ព្រហស្បតិ៍ (Thursday)',
    dayNameEn: 'Thursday',
    dayNumber: 4,
    timeRange: '08:00 - 09:00',
    skill: 'reading',
    skills: ['reading', 'vocabulary'],
    topic: 'Short Story Reading (អានរឿងខ្លី) — អានយល់ន័យ និងកត់ពាក្យគន្លឹះ',
    status: 'scheduled',
  },
  {
    dayId: 'fri',
    dayNameKh: 'សុក្រ (Friday)',
    dayNameEn: 'Friday',
    dayNumber: 5,
    timeRange: '18:00 - 19:00',
    skill: 'speaking',
    skills: ['speaking'],
    topic: 'Greetings & Daily Chat (ការស្វាគមន៍ និងសន្ទនា) — ហាត់និយាយផ្ទាល់ជាមួយ Gemini AI',
    status: 'scheduled',
  },
  {
    dayId: 'sat',
    dayNameKh: 'សៅរ៍ (Saturday)',
    dayNameEn: 'Saturday',
    dayNumber: 6,
    timeRange: '09:00 - 10:00',
    skill: 'grammar',
    skills: ['grammar', 'reading'],
    topic: 'Weekly Lesson Review & Quiz (រំលឹកមេរៀន និងធ្វើតេស្ត) — វាស់ស្ទង់ចំណេះដឹងប្រចាំសប្ដាហ៍',
    status: 'scheduled',
  },
  {
    dayId: 'sun',
    dayNameKh: 'អាទិត្យ (Sunday)',
    dayNameEn: 'Sunday',
    dayNumber: 7,
    timeRange: '14:00 - 15:00',
    skill: 'vocabulary',
    skills: ['vocabulary'],
    topic: 'Flashcards Review (រំលឹកពាក្យគន្លឹះ) — ទន្ទេញពាក្យដែលមិនទាន់ចាំច្បាស់',
    status: 'scheduled',
  },
];

// Upgrade legacy verbose default topics automatically if user never customized them, while keeping custom edits untouched
const LEGACY_TOPIC_UPGRADE_MAP: Record<string, string> = {
  'Present Simple vs Present Continuous (កាលបច្ចុប្បន្ន)':
    'Present Simple (បច្ចុប្បន្នកាល) — បង្កើតប្រយោគទម្លាប់ប្រចាំថ្ងៃងាយៗ',
  '50 Daily Core English Words & Oxford Flashcards':
    '15 Daily Core Words (ពាក្យប្រចាំថ្ងៃ ១៥ ពាក្យ) — រៀនពាក្យថ្មី និងឧទាហរណ៍ខ្លី',
  'Natural English Audio Conversations & Dialogues':
    'Listen & Repeat Dialogues (ស្តាប់ និងនិយាយតាម) — ហាត់សំឡេងសន្ទនាខ្លីៗ',
  'Short Passage Reading & Comprehension Quiz':
    'Short Story Reading (អានរឿងខ្លី) — អានយល់ន័យ និងកត់ពាក្យគន្លឹះ',
  'Pronunciation, Shadowing & Fluency Drills':
    'Greetings & Daily Chat (ការស្វាគមន៍ និងសន្ទនា) — ហាត់និយាយផ្ទាល់ជាមួយ Gemini AI',
  'Weekly Knowledge Review & Arena Quiz Battle':
    'Weekly Lesson Review & Quiz (រំលឹកមេរៀន និងធ្វើតេស្ត) — វាស់ស្ទង់ចំណេះដឹងប្រចាំសប្ដាហ៍',
  'Weak Vocabulary Review & Certificate Milestones':
    'Flashcards Review (រំលឹកពាក្យគន្លឹះ) — ទន្ទេញពាក្យដែលមិនទាន់ចាំច្បាស់',
};

function normalizeLoadedSchedule(rawList: unknown): StudyPlanDayItem[] | null {
  if (!Array.isArray(rawList) || rawList.length !== 7) return null;
  return DEFAULT_WEEKLY_PLAN.map((fallback, idx) => {
    const raw = (rawList[idx] && typeof rawList[idx] === 'object'
      ? (rawList[idx] as Partial<StudyPlanDayItem>)
      : {}) as Partial<StudyPlanDayItem>;
    const normalizedSkills = getItemSkills({
      skill: (raw.skill as EnglishSkill) || fallback.skill,
      skills: Array.isArray(raw.skills) ? (raw.skills as EnglishSkill[]) : undefined,
    });
    const rawTopic = typeof raw.topic === 'string' && raw.topic.trim() ? raw.topic.trim() : fallback.topic;
    const upgradedTopic = LEGACY_TOPIC_UPGRADE_MAP[rawTopic] || rawTopic;
    const validStatus: PlanStatus =
      raw.status === 'completed' || raw.status === 'in_progress' || raw.status === 'scheduled'
        ? raw.status
        : fallback.status;

    return {
      dayId: fallback.dayId,
      dayNameKh: fallback.dayNameKh,
      dayNameEn: fallback.dayNameEn,
      dayNumber: fallback.dayNumber,
      timeRange: typeof raw.timeRange === 'string' && raw.timeRange ? raw.timeRange : fallback.timeRange,
      skill: normalizedSkills[0],
      skills: normalizedSkills,
      topic: upgradedTopic,
      status: validStatus,
    };
  });
}

export const WeeklyStudyPlanTable: React.FC<WeeklyStudyPlanTableProps> = ({
  progress,
  isEn = false,
}) => {
  // Weekly History Log selector state (e.g. current_week, week_1, week_2, week_3, week_4)
  const [selectedWeek, setSelectedWeek] = useState<string>('current_week');
  const [savedWeeks, setSavedWeeks] = useState<string[]>([]);

  // Student Metadata (customizable/editable)
  const [studentName, setStudentName] = useState<string>(
    progress.userName || (isEn ? 'Student Learner' : 'សិស្ស / អ្នកសិក្សា')
  );
  const [isEditingName, setIsEditingName] = useState<boolean>(false);
  const [studentLevel, setStudentLevel] = useState<string>(
    progress.currentLevel === 'advanced'
      ? 'ADVANCED (C1-C2)'
      : progress.currentLevel === 'intermediate'
      ? 'INTERMEDIATE (B1-B2)'
      : 'BEGINNER (A1-A2)'
  );
  const [weeklyTargetHours, setWeeklyTargetHours] = useState<number>(7);

  // Schedule Items
  const [scheduleItems, setScheduleItems] = useState<StudyPlanDayItem[]>(DEFAULT_WEEKLY_PLAN);
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const [isSavingImage, setIsSavingImage] = useState<boolean>(false);
  const [isPrinting] = useState<boolean>(false);
  const [cleanCardModalOpen, setCleanCardModalOpen] = useState<boolean>(false);
  const [cleanCardBlobUrl] = useState<string>('');
  const [openPresetDayId, setOpenPresetDayId] = useState<string | null>(null);

  // Gemini Live Speaking Practice Modal State
  const [speakingModalContext, setSpeakingModalContext] = useState<GeminiSpeakingContext | null>(null);

  // Digital Signatures State (persisted in localStorage)
  const [signatures, setSignatures] = useState<{ student?: string; teacher?: string }>({});
  const [activeSignatureRole, setActiveSignatureRole] = useState<SignatureRole | null>(null);

  // Reference to the Timetable DOM element for canvas rendering
  const timetableRef = useRef<HTMLDivElement>(null);

  // Storage keys
  const uid = progress.userIdentifier || 'guest';
  const storageKey = useMemo(() => `eng_kh_study_plan_${uid}_${selectedWeek}`, [uid, selectedWeek]);
  const historyIndexKey = useMemo(() => `eng_kh_study_plan_history_${uid}`, [uid]);
  const metaKey = useMemo(() => `eng_kh_study_plan_meta_${uid}`, [uid]);
  const signatureStorageKey = useMemo(() => `eng_kh_study_plan_signatures_${uid}`, [uid]);

  // Load saved signatures from localStorage
  useEffect(() => {
    try {
      const savedSigs = localStorage.getItem(signatureStorageKey);
      if (savedSigs) {
        const parsed = JSON.parse(savedSigs);
        if (parsed && typeof parsed === 'object') {
          setSignatures({
            student: typeof parsed.student === 'string' ? parsed.student : undefined,
            teacher: typeof parsed.teacher === 'string' ? parsed.teacher : undefined,
          });
          return;
        }
      }
    } catch {
      // ignore
    }
    setSignatures({});
  }, [signatureStorageKey]);

  const handleConfirmSignature = (dataUrl: string) => {
    if (!activeSignatureRole) return;
    const nextSignatures = {
      ...signatures,
      [activeSignatureRole]: dataUrl,
    };
    setSignatures(nextSignatures);
    try {
      localStorage.setItem(signatureStorageKey, JSON.stringify(nextSignatures));
    } catch (err) {
      console.warn('Could not save signature to localStorage:', err);
    }
    setActiveSignatureRole(null);
    setSaveToast(isEn ? 'Signature saved!' : 'រក្សាទុកហត្ថលេខាបានជោគជ័យ!');
    setTimeout(() => setSaveToast(null), 2500);
  };

  const handleClearSavedSignature = (role: SignatureRole, e: React.MouseEvent) => {
    e.stopPropagation();
    const nextSignatures = { ...signatures };
    delete nextSignatures[role];
    setSignatures(nextSignatures);
    try {
      localStorage.setItem(signatureStorageKey, JSON.stringify(nextSignatures));
    } catch {
      // ignore
    }
  };

  // Load saved metadata (name, level, hours) on mount
  useEffect(() => {
    try {
      const savedMeta = localStorage.getItem(metaKey);
      if (savedMeta) {
        const parsed = JSON.parse(savedMeta);
        if (parsed.studentName) setStudentName(parsed.studentName);
        if (parsed.studentLevel) setStudentLevel(parsed.studentLevel);
        if (parsed.weeklyTargetHours) setWeeklyTargetHours(Number(parsed.weeklyTargetHours));
      }
    } catch {
      // ignore
    }
  }, [metaKey]);

  // Load saved weeks index
  useEffect(() => {
    try {
      const idxSaved = localStorage.getItem(historyIndexKey);
      if (idxSaved) {
        const parsed = JSON.parse(idxSaved);
        if (Array.isArray(parsed)) setSavedWeeks(parsed);
      }
    } catch {
      // ignore
    }
  }, [historyIndexKey]);

  // Load from localStorage on week switch
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const normalized = normalizeLoadedSchedule(JSON.parse(saved));
        if (normalized) {
          setScheduleItems(normalized);
          return;
        }
      }

      // Legacy fallback key 'ankor_weekly_plan' only for current_week when per-week key not yet written
      if (selectedWeek === 'current_week') {
        const ankorPlan = localStorage.getItem('ankor_weekly_plan');
        if (ankorPlan) {
          const parsed = JSON.parse(ankorPlan);
          const normalized = normalizeLoadedSchedule(parsed?.scheduleItems);
          if (normalized) {
            setScheduleItems(normalized);
            if (parsed?.student?.name) setStudentName(parsed.student.name);
            else if (parsed?.studentName) setStudentName(parsed.studentName);
            if (parsed?.student?.level) setStudentLevel(parsed.student.level);
            else if (parsed?.studentLevel) setStudentLevel(parsed.studentLevel);
            if (parsed?.student?.weeklyTargetHours) setWeeklyTargetHours(Number(parsed.student.weeklyTargetHours));
            else if (parsed?.weeklyTargetHours) setWeeklyTargetHours(Number(parsed.weeklyTargetHours));
            return;
          }
        }
      }
    } catch {
      // ignore
    }
    setScheduleItems(DEFAULT_WEEKLY_PLAN);
  }, [storageKey, selectedWeek]);

  // Persist schedule & metadata immediately so changes survive page refresh
  const persistPlanSnapshot = useCallback(
    (
      itemsToSave: StudyPlanDayItem[],
      metaOverrides?: {
        name?: string;
        level?: string;
        hours?: number;
      }
    ) => {
      try {
        const effectiveName = metaOverrides?.name ?? studentName;
        const effectiveLevel = metaOverrides?.level ?? studentLevel;
        const effectiveHours = metaOverrides?.hours ?? weeklyTargetHours;

        const doneDays = itemsToSave.filter((i) => i.status === 'completed').length;
        const activeDays = itemsToSave.filter((i) => i.status === 'in_progress').length;
        const rate = Math.round((doneDays / 7) * 100);

        const weeklyPlanState = {
          appName: 'π Angkor English',
          fileFormat: 'Ankor_Weekly_Study_Plan_v2',
          exportedAt: new Date().toISOString(),
          selectedWeek,
          weekLabelKh: WEEK_HISTORY_OPTIONS.find((o) => o.id === selectedWeek)?.labelKh || selectedWeek,
          weekLabelEn: WEEK_HISTORY_OPTIONS.find((o) => o.id === selectedWeek)?.labelEn || selectedWeek,
          student: {
            name: effectiveName,
            level: effectiveLevel,
            weeklyTargetHours: effectiveHours,
          },
          analytics: {
            completedDays: doneDays,
            inProgressDays: activeDays,
            totalDays: 7,
            completionRate: `${rate}%`,
            totalPlannedHours: 7.0,
          },
          scheduleItems: itemsToSave.map((item) => {
            const selectedSkills = getItemSkills(item);
            const primaryMeta = SKILL_METADATA[selectedSkills[0]] || SKILL_METADATA.grammar;
            return {
              dayNumber: item.dayNumber,
              dayId: item.dayId,
              dayNameKh: item.dayNameKh,
              dayNameEn: item.dayNameEn,
              timeRange: item.timeRange,
              skill: selectedSkills[0],
              skills: selectedSkills,
              skillKh: selectedSkills.map((sk) => SKILL_METADATA[sk]?.labelKh || sk).join(' + '),
              skillEn: selectedSkills.map((sk) => SKILL_METADATA[sk]?.labelEn || sk).join(' + '),
              primaryIcon: primaryMeta.icon,
              topic: item.topic,
              status: item.status,
              statusKh:
                item.status === 'completed'
                  ? 'បានបញ្ចប់'
                  : item.status === 'in_progress'
                  ? 'កំពុងរៀន'
                  : 'គ្រោងទុក',
            };
          }),
        };

        localStorage.setItem(storageKey, JSON.stringify(itemsToSave));
        if (selectedWeek === 'current_week') {
          localStorage.setItem('ankor_weekly_plan', JSON.stringify(weeklyPlanState));
        }

        setSavedWeeks((prev) => {
          if (prev.includes(selectedWeek)) return prev;
          const updated = [...prev, selectedWeek];
          try {
            localStorage.setItem(historyIndexKey, JSON.stringify(updated));
          } catch {
            // ignore
          }
          return updated;
        });

        localStorage.setItem(
          metaKey,
          JSON.stringify({
            studentName: effectiveName,
            studentLevel: effectiveLevel,
            weeklyTargetHours: effectiveHours,
            savedAt: new Date().toISOString(),
          })
        );
      } catch (err) {
        console.warn('LocalStorage persistence error:', err);
      }
    },
    [historyIndexKey, metaKey, selectedWeek, storageKey, studentLevel, studentName, weeklyTargetHours]
  );

  const persistPlanData = () => {
    persistPlanSnapshot(scheduleItems);
  };

  // Multi-select toggle for skill pills per day slot
  const handleToggleSkill = (index: number, clickedSkill: EnglishSkill) => {
    setScheduleItems((prev) => {
      const copy = [...prev];
      const currentItem = copy[index];
      if (!currentItem) return prev;

      const currentSkills = getItemSkills(currentItem);
      const alreadySelected = currentSkills.includes(clickedSkill);

      let nextSkills: EnglishSkill[];
      if (alreadySelected) {
        // Keep at least 1 skill active per day slot
        nextSkills =
          currentSkills.length > 1
            ? currentSkills.filter((sk) => sk !== clickedSkill)
            : currentSkills;
      } else {
        nextSkills = [...currentSkills, clickedSkill];
      }

      copy[index] = {
        ...currentItem,
        skill: nextSkills[0],
        skills: nextSkills,
      };

      persistPlanSnapshot(copy);
      return copy;
    });
  };

  // Update item field (timeRange, topic, status) and persist immediately
  const handleUpdateItem = <K extends keyof StudyPlanDayItem>(
    index: number,
    field: K,
    value: StudyPlanDayItem[K]
  ) => {
    setScheduleItems((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      persistPlanSnapshot(copy);
      return copy;
    });
  };

  // Open Gemini Live Speaking modal for a specific day row
  const handleOpenSpeakingForDay = (item: StudyPlanDayItem) => {
    const { mainTitle, subDetail } = splitStructuredTopic(item.topic);
    setSpeakingModalContext({
      level: studentLevel,
      topic: mainTitle || item.topic || 'Daily English Speaking Practice',
      topicKh: subDetail || undefined,
      contextLabel: `${item.dayNameKh.split(' ')[0]} • ${item.timeRange}`,
    });
  };

  // 1. PURE CLEAN TIMETABLE HTML GENERATOR (ZERO EXTERNAL CDN SCRIPTS, 100% STANDALONE & SAFE)
  const generateCleanTimetableHtml = (params: {
    studentName: string;
    studentLevel: string;
    weeklyTargetHours: string;
    selectedWeek: string;
    scheduleItems: StudyPlanDayItem[];
    isEn?: boolean;
  }): string => {
    const {
      studentName: sName,
      studentLevel: sLevel,
      weeklyTargetHours: sHours,
      selectedWeek: sWeek,
      scheduleItems: sItems,
      isEn: enMode,
    } = params;

    const rowsHtml = sItems
      .map((item) => {
        const isWeekend = item.dayNumber === 6 || item.dayNumber === 7;
        const dayHeaderStyle = isWeekend
          ? 'color: #dc2626 !important; font-weight: bold; border-bottom: 2px solid #dc2626; background-color: #fef2f2;'
          : 'color: #1e3a8a !important; font-weight: bold; border-bottom: 2px solid #2563eb; background-color: #eff6ff;';

        const statusBadge =
          item.status === 'completed'
            ? '<span style="background-color:#ecfdf5;color:#047857;border:1px solid #a7f3d0;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:bold;">✓ បានបញ្ចប់</span>'
            : item.status === 'in_progress'
            ? '<span style="background-color:#eef2ff;color:#4338ca;border:1px solid #c7d2fe;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:bold;">⚡ កំពុងរៀន</span>'
            : '<span style="background-color:#f1f5f9;color:#475569;border:1px solid #cbd5e1;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:bold;">📅 គ្រោងទុក</span>';

        const selectedSkills = getItemSkills(item);
        const skillBadgesHtml = selectedSkills
          .map((sk) => {
            const meta = SKILL_METADATA[sk] || SKILL_METADATA.grammar;
            const label = enMode ? meta.labelEn : `${meta.labelEn} • ${meta.labelKh}`;
            return `<span style="display:inline-block;margin:0 4px 4px 0;padding:2px 8px;border-radius:6px;font-size:10.5px;font-weight:700;background:${meta.hexBg};color:${meta.hexText};border:1px solid ${meta.hexBorder};">${meta.icon} ${label}</span>`;
          })
          .join('');

        const { mainTitle, subDetail } = splitStructuredTopic(item.topic);

        return `
        <tr style="border-bottom: 1px solid #e2e8f0; ${isWeekend ? 'background-color: #fffafa;' : ''}">
          <td style="padding: 10px 12px; text-align: center; vertical-align: middle;">
            <div style="display: inline-block; padding: 6px 14px; border-radius: 8px; ${dayHeaderStyle}">
              <div style="font-size: 16px; font-weight: bold; ${isWeekend ? 'color: #dc2626 !important; border-bottom: 2px solid #dc2626; padding-bottom: 2px;' : 'color: #1e3a8a;'}">${item.dayNameKh.split(' ')[0]}</div>
              <div style="font-size: 11px; margin-top: 2px; ${isWeekend ? 'color: #dc2626 !important; font-weight: bold;' : 'color: #3b82f6;'}">${item.dayNameEn}</div>
            </div>
          </td>
          <td style="padding: 10px 12px; font-weight: 600; color: #1e293b; font-size: 13px; vertical-align: middle;">
            ⏰ ${item.timeRange}
          </td>
          <td style="padding: 10px 12px; vertical-align: middle;">
            <div style="margin-bottom: 3px;">${skillBadgesHtml}</div>
            <div style="font-size: 13px; font-weight: 700; color: #0f172a;">${mainTitle || item.topic}</div>
            ${subDetail ? `<div style="font-size: 11.5px; color: #475569; margin-top: 2px;">${subDetail}</div>` : ''}
          </td>
          <td style="padding: 10px 12px; text-align: center; vertical-align: middle;">
            ${statusBadge}
          </td>
        </tr>
      `;
      })
      .join('');

    return `<!DOCTYPE html>
<html lang="km">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Angkor_English_Timetable_${sWeek}</title>
  <style>
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      background-color: #ffffff !important;
      color: #0f172a;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Khmer OS Battambang", "Battambang", sans-serif;
      margin: 0;
      padding: 16px;
    }
    .clean-card-container {
      max-width: 1080px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    }
    .timetable-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 16px;
      font-size: 13px;
    }
    .timetable-table th {
      background: #f1f5f9;
      color: #1e293b;
      padding: 10px 12px;
      text-align: left;
      font-weight: 700;
      border-bottom: 2px solid #cbd5e1;
    }
    .signatures-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 32px;
      margin-top: 32px;
      padding-top: 20px;
      border-top: 1px solid #e2e8f0;
      text-align: center;
    }
    .sig-line {
      border-bottom: 1px solid #cbd5e1;
      width: 180px;
      margin: 24px auto 8px auto;
    }
  </style>
</head>
<body>
  <div class="clean-card-container">
    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #1e3a8a; padding-bottom: 14px; margin-bottom: 16px;">
      <div>
        <h1 style="margin: 0; font-size: 20px; font-weight: 800; color: #1e3a8a;">
          ${enMode ? 'π Angkor English • Weekly Study Timetable' : 'π អង្គរអង់គ្លេស • កាលវិភាគសិក្សាភាសាអង់គ្លេសប្រចាំសប្ដាហ៍'}
        </h1>
        <div style="font-size: 12px; color: #64748b; margin-top: 3px;">
          ផែនការសិក្សាប្រចាំសប្ដាហ៍ ៧ ថ្ងៃ (Weekly 7-Day Curriculum Grid)
        </div>
      </div>
      <div style="text-align: right; font-size: 12px; color: #334155;">
        <div><strong>សិស្ស (Student):</strong> ${sName}</div>
        <div><strong>កម្រិត (Level):</strong> ${sLevel}</div>
        <div><strong>គោលដៅ (Target):</strong> ${sHours} ម៉ោង/សប្តាហ៍</div>
      </div>
    </div>

    <table class="timetable-table">
      <thead>
        <tr>
          <th style="text-align: center; width: 140px;">ថ្ងៃសិក្សា (Day)</th>
          <th style="width: 160px;">ម៉ោងសិក្សា (Time)</th>
          <th>ជំនាញ & ខ្លឹមសារ (Skills & Topic)</th>
          <th style="text-align: center; width: 130px;">ស្ថានភាព (Status)</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>

    <div class="signatures-grid">
      <div>
        <div style="font-weight: bold; font-size: 12px; color: #1e293b;">ហត្ថលេខាសិស្សសិក្សា (Student Signature)</div>
        ${signatures.student ? `<img src="${signatures.student}" alt="Student Signature" style="height: 52px; max-width: 170px; margin: 10px auto 0 auto; display: block; object-fit: contain;" />` : ''}
        <div class="sig-line" style="${signatures.student ? 'margin-top: 6px;' : ''}"></div>
        <div style="font-size: 11px; color: #64748b;">${sName}</div>
      </div>
      <div>
        <div style="font-weight: bold; font-size: 12px; color: #1e293b;">គ្រូបង្រៀន / អាណាព្យាបាល (Teacher / Parent)</div>
        ${signatures.teacher ? `<img src="${signatures.teacher}" alt="Teacher Signature" style="height: 52px; max-width: 170px; margin: 10px auto 0 auto; display: block; object-fit: contain;" />` : ''}
        <div class="sig-line" style="${signatures.teacher ? 'margin-top: 6px;' : ''}"></div>
        <div style="font-size: 11px; color: #64748b;">π Angkor English Academic Department</div>
      </div>
    </div>

    <div style="text-align: center; font-size: 10px; color: #94a3b8; margin-top: 24px; padding-top: 10px; border-top: 1px solid #f1f5f9;">
      π Angkor English Timetable • Generated on ${new Date().toLocaleDateString()} • Keep practicing daily!
    </div>
  </div>
</body>
</html>`;
  };

  // Trim excess bottom white space on exported PNG
  const trimExcessBottomWhiteSpace = async (blob: Blob, bottomPaddingPx = 20): Promise<Blob> => {
    try {
      const objectUrl = URL.createObjectURL(blob);
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = objectUrl;
      });
      URL.revokeObjectURL(objectUrl);

      if (!img.width || !img.height) return blob;
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return blob;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);

      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let lastContentRow = canvas.height - 1;
      let foundContent = false;
      const xStep = Math.max(1, Math.floor(canvas.width / 250));

      for (let y = canvas.height - 1; y >= 0; y--) {
        const rowOffset = y * canvas.width * 4;
        for (let x = 0; x < canvas.width; x += xStep) {
          const idx = rowOffset + x * 4;
          const r = imgData[idx];
          const g = imgData[idx + 1];
          const b = imgData[idx + 2];
          const a = imgData[idx + 3];
          if (a > 12 && (r < 246 || g < 246 || b < 246)) {
            lastContentRow = y;
            foundContent = true;
            break;
          }
        }
        if (foundContent) break;
      }

      if (!foundContent) return blob;

      const targetHeight = Math.min(canvas.height, lastContentRow + 1 + bottomPaddingPx);
      if (canvas.height - targetHeight <= 24) {
        return blob;
      }

      const trimmedCanvas = document.createElement('canvas');
      trimmedCanvas.width = canvas.width;
      trimmedCanvas.height = targetHeight;
      const tCtx = trimmedCanvas.getContext('2d');
      if (!tCtx) return blob;

      tCtx.fillStyle = '#ffffff';
      tCtx.fillRect(0, 0, trimmedCanvas.width, trimmedCanvas.height);
      tCtx.drawImage(canvas, 0, 0, canvas.width, targetHeight, 0, 0, canvas.width, targetHeight);

      const trimmedBlob = await new Promise<Blob | null>((res) =>
        trimmedCanvas.toBlob(res, 'image/png')
      );
      return trimmedBlob || blob;
    } catch {
      return blob;
    }
  };

  // Build isolated desktop-landscape clone for PNG export
  const buildTightExportClone = (sourceEl: HTMLElement): { host: HTMLElement; target: HTMLElement } => {
    const sourceRect = sourceEl.getBoundingClientRect();
    const targetWidth = Math.max(1140, Math.round(sourceRect.width || 1140));

    const host = document.createElement('div');
    host.style.position = 'fixed';
    host.style.left = '-99999px';
    host.style.top = '0';
    host.style.width = `${targetWidth}px`;
    host.style.height = 'auto';
    host.style.minHeight = '0';
    host.style.margin = '0';
    host.style.padding = '0';
    host.style.backgroundColor = '#ffffff';
    host.style.pointerEvents = 'none';
    host.style.zIndex = '-1';

    const clone = sourceEl.cloneNode(true) as HTMLElement;
    clone.id = 'timetable-grid-export';
    clone.style.width = `${targetWidth}px`;
    clone.style.height = 'auto';
    clone.style.minHeight = '0';
    clone.style.maxHeight = 'none';
    clone.style.margin = '0';
    clone.style.padding = '24px';
    clone.style.borderRadius = '20px';
    clone.style.overflow = 'visible';
    clone.style.backgroundColor = '#ffffff';
    clone.style.color = '#0f172a';
    clone.style.boxShadow = 'none';

    const stripDarkClasses = (node: Element) => {
      if (node.classList && node.classList.length > 0) {
        Array.from(node.classList).forEach((cls) => {
          if (cls.startsWith('dark:')) node.classList.remove(cls);
        });
      }
      Array.from(node.children).forEach(stripDarkClasses);
    };
    stripDarkClasses(clone);

    clone
      .querySelectorAll('[data-html2canvas-ignore="true"], [data-print-hidden="true"]')
      .forEach((el) => el.remove());

    const mobileCardsEl = clone.querySelector('#timetable-mobile-cards') as HTMLElement | null;
    const desktopTableEl = clone.querySelector('#timetable-table-wrapper') as HTMLElement | null;
    mobileCardsEl?.remove();
    if (desktopTableEl) {
      desktopTableEl.classList.remove('hidden', 'md:block');
      desktopTableEl.style.display = 'block';
      desktopTableEl.style.width = '100%';
      const scrollWrap = desktopTableEl.querySelector('div.overflow-x-auto') as HTMLElement | null;
      if (scrollWrap) {
        scrollWrap.style.overflow = 'visible';
        scrollWrap.style.width = '100%';
      }
      const tableEl = desktopTableEl.querySelector('table') as HTMLElement | null;
      if (tableEl) {
        tableEl.style.width = '100%';
        tableEl.style.minWidth = '0';
      }
    }

    const headerSubtitleEl = clone.querySelector('#timetable-header-subtitle') as HTMLElement | null;
    if (headerSubtitleEl) {
      headerSubtitleEl.classList.remove('truncate');
      headerSubtitleEl.style.whiteSpace = 'normal';
    }

    const credBarEl = clone.querySelector('#timetable-credentials-bar') as HTMLElement | null;
    if (credBarEl) {
      credBarEl.style.display = 'grid';
      credBarEl.style.gridTemplateColumns = 'repeat(4, minmax(0, 1fr))';
      credBarEl.style.gap = '10px';
    }

    const summaryFooterEl = clone.querySelector('#timetable-summary-footer') as HTMLElement | null;
    if (summaryFooterEl) {
      summaryFooterEl.style.display = 'flex';
      summaryFooterEl.style.flexDirection = 'row';
      summaryFooterEl.style.alignItems = 'center';
      summaryFooterEl.style.justifyContent = 'space-between';
      summaryFooterEl.style.gap = '16px';
    }
    const summaryStatsEl = clone.querySelector('#timetable-summary-stats') as HTMLElement | null;
    if (summaryStatsEl) {
      summaryStatsEl.style.width = 'auto';
      summaryStatsEl.style.justifyContent = 'flex-start';
    }
    const progressWrapEl = clone.querySelector('#timetable-progress-bar-wrap') as HTMLElement | null;
    if (progressWrapEl) {
      progressWrapEl.style.width = '220px';
      progressWrapEl.style.flexShrink = '0';
    }

    const sigGridEl = clone.querySelector('#timetable-verification-signatures') as HTMLElement | null;
    if (sigGridEl) {
      sigGridEl.style.display = 'grid';
      sigGridEl.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
      sigGridEl.style.gap = '32px';
    }

    // Swap interactive controls with crisp static multi-skill badges & bilingual topic text
    clone.querySelectorAll('.timetable-interactive-field').forEach((el) => el.remove());
    clone.querySelectorAll('.timetable-static-display').forEach((el) => {
      el.classList.remove('hidden');
      (el as HTMLElement).style.display = 'block';
    });

    clone.querySelectorAll('#signature-slot-student, #signature-slot-teacher').forEach((slot) => {
      const hasImg = Boolean(slot.querySelector('img'));
      if (!hasImg) {
        const spacer = slot.querySelector('div.relative');
        if (spacer) {
          (spacer as HTMLElement).style.height = '18px';
        }
      }
    });

    host.appendChild(clone);
    document.body.appendChild(host);
    return { host, target: clone };
  };

  // ACTION 1: Save Image (PNG Download)
  const handleSaveImage = async () => {
    setIsSavingImage(true);
    let exportHost: HTMLElement | null = null;
    try {
      persistPlanData();

      setSaveToast(
        isEn ? '⏳ Generating PNG image download...' : '⏳ កំពុងបង្កើតរូបភាពទាញយក PNG...'
      );

      let pngBlob: Blob | null = null;

      if (timetableRef.current) {
        try {
          const built = buildTightExportClone(timetableRef.current);
          exportHost = built.host;
          const exportTarget = built.target;

          await new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
          );

          const rect = exportTarget.getBoundingClientRect();
          const captureWidth = Math.max(320, Math.ceil(rect.width || exportTarget.scrollWidth));
          const captureHeight = Math.max(120, Math.ceil(rect.height || exportTarget.scrollHeight));

          pngBlob = await toBlob(exportTarget, {
            backgroundColor: '#ffffff',
            width: captureWidth,
            height: captureHeight,
            pixelRatio: 2,
            skipFonts: true,
            fontEmbedCSS: '',
            style: {
              margin: '0',
              height: 'auto',
              minHeight: '0',
              maxHeight: 'none',
            },
          });
        } catch (captureErr) {
          console.warn('html-to-image capture fallback needed:', captureErr);
        } finally {
          if (exportHost && exportHost.parentNode) {
            exportHost.parentNode.removeChild(exportHost);
            exportHost = null;
          }
        }
      }

      if (!pngBlob) {
        const fallbackWidth = 1140;
        const fallbackHeight = 820;
        const svgContent = `
          <svg xmlns="http://www.w3.org/2000/svg" width="${fallbackWidth}" height="${fallbackHeight}">
            <foreignObject width="${fallbackWidth}" height="${fallbackHeight}">
              <div xmlns="http://www.w3.org/1999/xhtml">
                ${generateCleanTimetableHtml({
                  studentName,
                  studentLevel,
                  weeklyTargetHours: String(weeklyTargetHours),
                  selectedWeek,
                  scheduleItems,
                  isEn,
                })}
              </div>
            </foreignObject>
          </svg>
        `;
        const svgBlob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
        const svgUrl = URL.createObjectURL(svgBlob);

        const img = new Image();
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = reject;
          img.src = svgUrl;
        });

        const canvas = document.createElement('canvas');
        canvas.width = fallbackWidth;
        canvas.height = fallbackHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
          pngBlob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));
        }
        URL.revokeObjectURL(svgUrl);
      }

      if (pngBlob) {
        pngBlob = await trimExcessBottomWhiteSpace(pngBlob, 20);
        const downloadUrl = URL.createObjectURL(pngBlob);
        const downloadAnchor = document.createElement('a');
        downloadAnchor.style.display = 'none';
        downloadAnchor.href = downloadUrl;
        downloadAnchor.download = 'Ankor_Timetable.png';
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();

        setTimeout(() => {
          if (downloadAnchor.parentNode) {
            downloadAnchor.parentNode.removeChild(downloadAnchor);
          }
          URL.revokeObjectURL(downloadUrl);
        }, 1500);

        setSaveToast(
          isEn
            ? '✓ Downloaded Ankor_Timetable.png successfully!'
            : '✓ បានទាញយករូបភាព Ankor_Timetable.png ដោយជោគជ័យ!'
        );
      } else {
        throw new Error('Could not create PNG blob');
      }
    } catch (e) {
      console.error('Failed to save PNG image directly:', e);
      setSaveToast(
        isEn
          ? '⚠ Direct image download failed, opening print dialog...'
          : '⚠ ការទាញយករូបភាពមានបញ្ហា កំពុងបើកផ្ទាំងបោះពុម្ព...'
      );
      setTimeout(() => {
        window.print();
      }, 300);
    } finally {
      setIsSavingImage(false);
      setTimeout(() => setSaveToast(null), 3500);
    }
  };

  // ACTION 2: Print / PDF
  const handlePrintOrPdf = () => {
    try {
      persistPlanData();
      window.print();
    } catch (e) {
      console.error('Print error:', e);
      window.print();
    }
  };

  // Reset to default
  const handleResetPlan = () => {
    setScheduleItems(DEFAULT_WEEKLY_PLAN);
    try {
      localStorage.removeItem(storageKey);
      if (selectedWeek === 'current_week') {
        localStorage.removeItem('ankor_weekly_plan');
      }
    } catch {
      // ignore
    }
    setSaveToast(
      isEn
        ? 'Schedule reset to simplified standard curriculum.'
        : 'បានកំណត់កាលវិភាគឡើងវិញតាមស្តង់ដារងាយយល់។'
    );
    setTimeout(() => setSaveToast(null), 2500);
  };

  // Analytics summary for the weekly schedule
  const completedCount = scheduleItems.filter((i) => i.status === 'completed').length;
  const inProgressCount = scheduleItems.filter((i) => i.status === 'in_progress').length;
  const completionRate = Math.round((completedCount / 7) * 100);

  // Reusable renderer for multi-select skill pills
  const renderMultiSkillPills = (item: StudyPlanDayItem, idx: number) => {
    const selectedSkills = getItemSkills(item);
    return (
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex flex-wrap gap-1.5">
            {ALL_ENGLISH_SKILLS.map((sk) => {
              const meta = SKILL_METADATA[sk];
              const isSelected = selectedSkills.includes(sk);
              return (
                <button
                  key={sk}
                  type="button"
                  id={`btn-skill-${item.dayId}-${sk}`}
                  aria-pressed={isSelected}
                  onClick={() => handleToggleSkill(idx, sk)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer flex items-center gap-1 select-none ${
                    isSelected
                      ? `${meta.bgColor} ${meta.color} border ${meta.borderColor} shadow-2xs ring-1 ring-inset ring-black/5`
                      : 'bg-slate-100/90 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-transparent hover:bg-slate-200/70 dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                  title={
                    isEn
                      ? `Toggle ${meta.labelEn} (${meta.shortHintEn})`
                      : `ចុចជ្រើសរើស ឬដកចេញ៖ ${meta.labelKh} (${meta.labelEn}) — ${meta.shortHintKh}`
                  }
                >
                  <span>{meta.icon}</span>
                  <span>
                    {isEn ? meta.labelEn : `${meta.labelEn} • ${meta.labelKh}`}
                  </span>
                  {isSelected && <Check className="w-3 h-3 stroke-[3] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // Reusable renderer for simplified topic editor + structured bilingual breakdown + quick presets + Speaking AI CTA
  const renderTopicAndActions = (item: StudyPlanDayItem, idx: number, isMobileCard = false) => {
    const selectedSkills = getItemSkills(item);
    const hasSpeaking = selectedSkills.includes('speaking');
    const { mainTitle, subDetail } = splitStructuredTopic(item.topic);
    const isPresetOpen = openPresetDayId === `${isMobileCard ? 'm' : 'd'}-${item.dayId}`;

    // Gather concise bilingual preset suggestions matching the day's selected skills
    const suggestedTopics = Array.from(
      new Set(selectedSkills.flatMap((sk) => SKILL_METADATA[sk]?.defaultTopics || []))
    );

    return (
      <div className="space-y-2">
        {/* Structured Bilingual Preview Box (Clear Visual Hierarchy: English + Khmer Term on top, Short Khmer Explanation below) */}
        {mainTitle && (
          <div className="px-2.5 py-1.5 rounded-xl bg-slate-50/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="text-xs font-extrabold text-slate-900 dark:text-white leading-snug break-words">
                {mainTitle}
              </div>
              {subDetail ? (
                <div className="text-[11px] font-medium text-indigo-700 dark:text-indigo-300 font-khmer mt-0.5 leading-relaxed">
                  💡 {subDetail}
                </div>
              ) : (
                <div className="text-[10.5px] text-slate-500 dark:text-slate-400 font-khmer mt-0.5">
                  {selectedSkills
                    .map((sk) =>
                      isEn ? SKILL_METADATA[sk].shortHintEn : SKILL_METADATA[sk].shortHintKh
                    )
                    .join(' • ')}
                </div>
              )}
            </div>

            <button
              type="button"
              data-html2canvas-ignore="true"
              onClick={() =>
                setOpenPresetDayId(
                  isPresetOpen ? null : `${isMobileCard ? 'm' : 'd'}-${item.dayId}`
                )
              }
              className="print:hidden shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white dark:bg-slate-700 hover:bg-indigo-50 dark:hover:bg-slate-600 text-indigo-700 dark:text-indigo-200 border border-slate-200 dark:border-slate-600 text-[10px] font-bold transition cursor-pointer"
              title={isEn ? 'Choose an easy preset topic' : 'ជ្រើសរើសប្រធានបទមេរៀនងាយៗ'}
            >
              <Sparkles className="w-3 h-3 text-amber-500" />
              <span>{isEn ? 'Topics' : 'ប្រធានបទគំរូ'}</span>
            </button>
          </div>
        )}

        {/* Quick-Pick Easy Bilingual Topic Suggestions Popover */}
        {isPresetOpen && suggestedTopics.length > 0 && (
          <div
            data-html2canvas-ignore="true"
            className="print:hidden p-2 rounded-xl bg-indigo-50/70 dark:bg-slate-800 border border-indigo-200 dark:border-slate-700 space-y-1 animate-in fade-in duration-150"
          >
            <div className="flex items-center justify-between text-[10px] font-bold text-indigo-800 dark:text-indigo-200 px-1">
              <span>
                {isEn
                  ? 'Pick a simplified lesson topic:'
                  : 'ជ្រើសរើសប្រធានបទមេរៀនខ្លីងាយយល់៖'}
              </span>
              <button
                type="button"
                onClick={() => setOpenPresetDayId(null)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-1 max-h-36 overflow-y-auto">
              {suggestedTopics.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    handleUpdateItem(idx, 'topic', preset);
                    setOpenPresetDayId(null);
                  }}
                  className="text-left px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-indigo-100/70 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 text-[11px] font-semibold text-slate-800 dark:text-slate-100 transition cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Custom Editable Topic Input */}
        <div className="relative">
          <input
            type="text"
            value={item.topic}
            onChange={(e) => handleUpdateItem(idx, 'topic', e.target.value)}
            placeholder={
              isEn
                ? 'Lesson topic (e.g. Present Simple — Daily habits)...'
                : 'សរសេរប្រធានបទមេរៀន (ឧ. Present Simple — ទម្លាប់ប្រចាំថ្ងៃ)...'
            }
            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg py-1.5 px-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-900 font-khmer"
          />
        </div>

        {/* Direct Gemini Voice / Live Conversation CTA whenever Speaking is selected */}
        {hasSpeaking && (
          <div data-html2canvas-ignore="true" className="print:hidden pt-0.5">
            <GeminiSpeakingButton
              id={`btn-gemini-speaking-${isMobileCard ? 'mobile' : 'desktop'}-${item.dayId}`}
              onClick={() => handleOpenSpeakingForDay(item)}
              isEn={isEn}
              compact={isMobileCard}
              className={isMobileCard ? 'w-full' : ''}
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <div id="weekly-study-plan-section" className="space-y-3">
      {/* Save Toast Notification */}
      {saveToast && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-700 text-white py-2 px-4 rounded-xl shadow-xl flex items-center gap-2 text-xs sm:text-sm font-khmer font-bold animate-in fade-in slide-in-from-top-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-300" />
          <span>{saveToast}</span>
        </div>
      )}

      {/* Main Container Card (Interactive Screen View, Print Target & PNG Image Capture) */}
      <div
        id="timetable-grid"
        ref={timetableRef}
        className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-3 sm:p-4 md:p-6 space-y-4 font-khmer text-slate-800 dark:text-slate-100"
      >
        {/* 1) TITLE TYPOGRAPHY & HIGHLIGHT ACCENT CARD */}
        <div className="bg-gradient-to-r from-blue-50/80 via-slate-50 to-indigo-50/50 dark:from-slate-850 dark:via-slate-900 dark:to-slate-850 border border-blue-100/90 dark:border-slate-700 rounded-2xl p-3 sm:p-3.5 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 min-w-0">
            <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-blue-950 text-white flex items-center justify-center font-bold shadow-2xs shrink-0 mt-0.5 sm:mt-0">
                <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-blue-200" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-blue-950 dark:text-white font-bold text-base sm:text-xl font-khmer tracking-normal sm:tracking-wide leading-snug break-normal">
                  {isEn
                    ? 'Weekly English Study Plan (WEEKLY ENGLISH TIMETABLE GRID)'
                    : 'ផែនការសិក្សាភាសាអង់គ្លេសប្រចាំសប្ដាហ៍ (WEEKLY ENGLISH TIMETABLE GRID)'}
                </h2>
                <p
                  id="timetable-header-subtitle"
                  className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-200 font-khmer leading-relaxed whitespace-normal mt-0.5"
                >
                  {isEn
                    ? 'Easy 7-day study guide • Select multiple skills per day & practice live Speaking with Gemini AI.'
                    : 'តារាងរៀន ៧ ថ្ងៃងាយយល់ • អាចជ្រើសរើសបានច្រើនជំនាញក្នុង ១ ថ្ងៃ និងហាត់និយាយផ្ទាល់ជាមួយ Gemini AI។'}
                </p>
              </div>
            </div>

            <span
              data-html2canvas-ignore="true"
              className="print:hidden self-start sm:self-center inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-slate-800 border border-indigo-200 dark:border-slate-700 text-[11px] font-bold text-indigo-800 dark:text-indigo-200 shrink-0 max-w-full"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="truncate">
                {isEn
                  ? 'Multi-Skill Select + Auto-Saved'
                  : 'ជ្រើសរើសបានច្រើនជំនាញ • រក្សាទុកស្វ័យប្រវត្តិ'}
              </span>
            </span>
          </div>
        </div>

        {/* 2) TOOLBAR: WEEKLY HISTORY & EXPORT BUTTONS */}
        <div
          data-html2canvas-ignore="true"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 w-full print:hidden"
        >
          {/* LEFT: Weekly History Log Dropdown */}
          <div className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100/90 border border-slate-200/90 rounded-xl px-2.5 sm:px-3 py-1.5 shadow-2xs transition w-full sm:w-auto">
            <History className="w-4 h-4 text-blue-950 shrink-0" />
            <div className="flex items-center gap-1.5 flex-1 sm:flex-initial min-w-0">
              <label
                htmlFor="weekly-history-selector"
                className="text-xs font-bold text-slate-600 font-khmer whitespace-nowrap shrink-0"
              >
                {isEn ? 'Weekly History:' : 'ប្រវត្តិផែនការប្រចាំសប្តាហ៍:'}
              </label>
              <select
                id="weekly-history-selector"
                value={selectedWeek}
                onChange={(e) => setSelectedWeek(e.target.value)}
                className="bg-transparent text-xs font-bold text-blue-950 focus:outline-none cursor-pointer font-khmer pr-1 truncate"
              >
                {WEEK_HISTORY_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {isEn ? opt.labelEn : opt.labelKh} {savedWeeks.includes(opt.id) ? '✓' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* FAR-RIGHT: Save Image, Print/PDF & Reset */}
          <div className="ml-auto flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
            <button
              id="btn-save-image-study-plan"
              type="button"
              disabled={isSavingImage || isPrinting}
              onClick={handleSaveImage}
              className="px-3 py-1.5 text-xs font-semibold rounded-md shadow-sm active:scale-95 disabled:opacity-50 text-white font-khmer flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap bg-teal-600 hover:bg-teal-700"
              title={
                isEn
                  ? 'Save as Image (Download Ankor_Timetable.png)'
                  : 'រក្សាទុកជារូបភាព (ទាញយក Ankor_Timetable.png)'
              }
            >
              <ImageIcon className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isSavingImage
                  ? isEn
                    ? 'Saving PNG...'
                    : 'កំពុងរក្សាទុក PNG...'
                  : isEn
                  ? '🖼️ Save Image'
                  : '🖼️ រក្សាទុកជារូបភាព'}
              </span>
            </button>

            <button
              id="btn-print-pdf-study-plan"
              type="button"
              onClick={handlePrintOrPdf}
              className="px-3 py-1.5 text-xs font-semibold rounded-md shadow-sm active:scale-95 text-white font-khmer flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap bg-indigo-600 hover:bg-indigo-700"
              title={isEn ? 'Print or Save as PDF' : 'បោះពុម្ព / PDF (Print / PDF)'}
            >
              <Printer className="w-3.5 h-3.5 shrink-0" />
              <span>{isEn ? '🖨️ Print / PDF' : '🖨️ បោះពុម្ព / PDF'}</span>
            </button>

            <button
              id="btn-reset-study-plan"
              type="button"
              onClick={handleResetPlan}
              className="p-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition cursor-pointer shadow-2xs"
              title={isEn ? 'Reset to default' : 'កំណត់កាលវិភាគឡើងវិញ'}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 3) STUDENT CREDENTIALS BAR */}
        <div
          id="timetable-credentials-bar"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5 bg-slate-50/80 rounded-xl p-2.5 border border-slate-200/80"
        >
          {/* 1. Student Name */}
          <div className="p-2 sm:p-2.5 rounded-xl bg-white border border-slate-200 flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <User className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block truncate">
                {isEn ? 'Student Name' : 'ឈ្មោះសិស្ស (Name)'}
              </span>
              {isEditingName ? (
                <div className="flex items-center gap-1 mt-0.5">
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setStudentName(val);
                      persistPlanSnapshot(scheduleItems, { name: val });
                    }}
                    className="w-full text-xs font-bold text-slate-800 border border-indigo-300 rounded px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-khmer"
                    autoFocus
                    onBlur={() => setIsEditingName(false)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') setIsEditingName(false);
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setIsEditingName(false)}
                    className="p-1 text-emerald-600 hover:text-emerald-700"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between group">
                  <span className="text-xs sm:text-sm font-bold text-slate-800 font-khmer truncate">
                    {studentName}
                  </span>
                  <button
                    type="button"
                    data-html2canvas-ignore="true"
                    onClick={() => setIsEditingName(true)}
                    className="opacity-60 group-hover:opacity-100 text-slate-400 hover:text-indigo-600 p-0.5 transition cursor-pointer shrink-0 ml-1 print:hidden"
                    title={isEn ? 'Edit Name' : 'កែប្រែឈ្មោះ'}
                  >
                    <Pencil className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 2. Proficiency Level */}
          <div className="p-2 sm:p-2.5 rounded-xl bg-white border border-slate-200 flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
              <Award className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block truncate">
                {isEn ? 'English Level' : 'កម្រិតសិក្សា (Level)'}
              </span>
              <div className="timetable-interactive-field">
                <select
                  value={studentLevel}
                  onChange={(e) => {
                    const val = e.target.value;
                    setStudentLevel(val);
                    persistPlanSnapshot(scheduleItems, { level: val });
                  }}
                  className="w-full bg-transparent text-xs font-bold text-purple-700 focus:outline-none cursor-pointer mt-0.5 truncate"
                >
                  <option value="BEGINNER (A1-A2)">BEGINNER (A1-A2)</option>
                  <option value="INTERMEDIATE (B1-B2)">INTERMEDIATE (B1-B2)</option>
                  <option value="ADVANCED (C1-C2)">ADVANCED (C1-C2)</option>
                </select>
              </div>
              <div className="timetable-static-display hidden text-xs font-bold text-purple-700 mt-0.5">
                {studentLevel}
              </div>
            </div>
          </div>

          {/* 3. Target Hours */}
          <div className="p-2 sm:p-2.5 rounded-xl bg-white border border-slate-200 flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Target className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block truncate">
                {isEn ? 'Target Hours / Week' : 'គោលដៅម៉ោងសិក្សា'}
              </span>
              <div className="timetable-interactive-field">
                <select
                  value={weeklyTargetHours}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setWeeklyTargetHours(val);
                    persistPlanSnapshot(scheduleItems, { hours: val });
                  }}
                  className="w-full bg-transparent text-xs font-bold text-amber-800 focus:outline-none cursor-pointer mt-0.5 truncate"
                >
                  <option value={5}>5 ម៉ោង / សប្តាហ៍ (5h/week)</option>
                  <option value={7}>7 ម៉ោង / សប្តាហ៍ (7h/week)</option>
                  <option value={10}>10 ម៉ោង / សប្តាហ៍ (10h/week)</option>
                  <option value={14}>14 ម៉ោង / សប្តាហ៍ (14h/week)</option>
                </select>
              </div>
              <div className="timetable-static-display hidden text-xs font-bold text-amber-800 mt-0.5 font-sans">
                {weeklyTargetHours} {isEn ? 'Hours / Week' : 'ម៉ោង / សប្តាហ៍'}
              </div>
            </div>
          </div>

          {/* 4. Active Plan / Week Status */}
          <div className="p-2 sm:p-2.5 rounded-xl bg-white border border-slate-200 flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block truncate">
                {isEn ? 'Active Timetable' : 'កាលវិភាគសកម្ម'}
              </span>
              <p className="text-xs font-bold text-emerald-800 mt-0.5 font-khmer truncate">
                {WEEK_HISTORY_OPTIONS.find((o) => o.id === selectedWeek)?.labelKh.split(' ')[0] ||
                  'សប្តាហ៍បច្ចុប្បន្ន'}
                <span className="text-[10px] font-normal text-slate-500 ml-1">
                  ({savedWeeks.includes(selectedWeek)
                    ? isEn
                      ? 'Saved'
                      : 'បានរក្សាទុក'
                    : isEn
                    ? 'Active'
                    : 'សកម្ម'})
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* ========================================================
            4) 7-DAY TIMETABLE: DUAL-RENDER FOR RESPONSIVE PERFECTION
           ======================================================== */}

        {/* MOBILE VIEW: Stacked Day Cards (<md) */}
        <div id="timetable-mobile-cards" className="block md:hidden space-y-3 print:hidden">
          {scheduleItems.map((item, idx) => {
            const isWeekend = item.dayNumber === 6 || item.dayNumber === 7;
            const selectedSkills = getItemSkills(item);

            return (
              <div
                key={item.dayId}
                className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-xs overflow-hidden transition-colors"
              >
                {/* Day Header */}
                <div
                  className={`${
                    isWeekend
                      ? 'bg-red-50/80 border-b-2 border-red-600'
                      : 'bg-blue-50 border-b-2 border-blue-600'
                  } rounded-t-2xl py-2 px-3 flex items-center justify-between gap-2`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`${
                        isWeekend
                          ? 'text-red-600 font-bold border-b-2 border-red-600'
                          : 'text-[#1E3A8A] text-blue-900 font-bold'
                      } text-lg sm:text-xl font-khmer`}
                    >
                      {item.dayNameKh.split(' ')[0]}
                    </span>
                    <span
                      className={`${
                        isWeekend
                          ? 'text-red-600 font-bold border-b-2 border-red-600'
                          : 'text-[#1E3A8A] text-blue-900 font-bold'
                      } text-sm sm:text-base font-sans opacity-90`}
                    >
                      ({item.dayNameEn})
                    </span>
                  </div>

                  {/* Status Dropdown */}
                  <select
                    value={item.status}
                    onChange={(e) => handleUpdateItem(idx, 'status', e.target.value as PlanStatus)}
                    className={`py-1 px-2.5 rounded-lg text-xs font-bold font-khmer border transition cursor-pointer focus:outline-none shadow-2xs ${
                      item.status === 'completed'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                        : item.status === 'in_progress'
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-300'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    <option value="completed">{isEn ? '✓ Completed' : '✓ បានបញ្ចប់'}</option>
                    <option value="in_progress">{isEn ? '⚡ In Progress' : '⚡ កំពុងរៀន'}</option>
                    <option value="scheduled">{isEn ? '📅 Scheduled' : '📅 គ្រោងទុក'}</option>
                  </select>
                </div>

                <div className="p-3 space-y-2.5">
                  {/* Time Range */}
                  <div className="relative">
                    <div className="flex items-center gap-1 text-[11px] text-slate-500 mb-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span className="font-khmer">{isEn ? 'Time Slot:' : 'ម៉ោងសិក្សា:'}</span>
                    </div>
                    <div className="relative">
                      <select
                        value={item.timeRange}
                        onChange={(e) => handleUpdateItem(idx, 'timeRange', e.target.value)}
                        className="w-full bg-slate-50 hover:bg-white border border-slate-200 rounded-lg py-1.5 px-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-900 transition cursor-pointer font-sans appearance-none pr-7"
                      >
                        {TIME_SLOT_OPTIONS.map((slot) => (
                          <option key={slot.value} value={slot.value}>
                            {isEn ? slot.labelEn : slot.labelKh}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* Multi-Select Skills */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="flex items-center gap-1 font-khmer">
                        <BookOpen className="w-3 h-3 text-slate-400" />
                        <span>
                          {isEn
                            ? 'Skills (Select 1 or more):'
                            : 'ជំនាញរៀន (ចុចជ្រើសរើសបានច្រើន):'}
                        </span>
                      </span>
                      <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-300">
                        {selectedSkills.length} {isEn ? 'selected' : 'ជំនាញ'}
                      </span>
                    </div>
                    {renderMultiSkillPills(item, idx)}
                  </div>

                  {/* Simplified Bilingual Topic + Gemini Speaking CTA */}
                  {renderTopicAndActions(item, idx, true)}
                </div>
              </div>
            );
          })}
        </div>

        {/* DESKTOP & TABLET VIEW: Clean Table (md+) & Print View */}
        <div
          id="timetable-table-wrapper"
          className="hidden md:block print:block border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-2xs"
        >
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[740px]">
              <thead>
                <tr className="bg-slate-100/90 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold border-b border-slate-200 dark:border-slate-700 font-khmer">
                  <th className="py-2.5 px-3 w-[15%] text-center">
                    <span className="text-slate-800 dark:text-white font-bold">
                      {isEn ? 'Day (ថ្ងៃ)' : 'ថ្ងៃសិក្សា (Day)'}
                    </span>
                  </th>
                  <th className="py-2.5 px-3 w-[20%]">
                    <div className="flex items-center gap-1.5 text-slate-800 dark:text-white font-bold">
                      <Clock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-300" />
                      <span>{isEn ? 'Time Range (ម៉ោង)' : 'ម៉ោងសិក្សា'}</span>
                    </div>
                  </th>
                  <th className="py-2.5 px-3 w-[49%]">
                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                      <div className="flex items-center gap-1.5 text-slate-800 dark:text-white font-bold">
                        <BookOpen className="w-3.5 h-3.5 text-slate-500 dark:text-slate-300" />
                        <span>
                          {isEn
                            ? 'English Skill & Content'
                            : 'ជំនាញ & ខ្លឹមសារមេរៀន (English Skill & Content)'}
                        </span>
                      </div>
                      <span
                        data-html2canvas-ignore="true"
                        className="print:hidden text-[10px] font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-slate-700 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-slate-600"
                      >
                        {isEn ? 'Click multiple skills' : 'ចុចជ្រើសរើសបានច្រើនជំនាញ'}
                      </span>
                    </div>
                  </th>
                  <th className="py-2.5 px-3 w-[16%] text-center">
                    <div className="flex items-center justify-center gap-1.5 text-slate-800 dark:text-white font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-slate-500 dark:text-slate-300" />
                      <span>{isEn ? 'Status' : 'ស្ថានភាព'}</span>
                    </div>
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {scheduleItems.map((item, idx) => {
                  const selectedSkills = getItemSkills(item);
                  const isWeekend = item.dayNumber === 6 || item.dayNumber === 7;
                  const { mainTitle, subDetail } = splitStructuredTopic(item.topic);

                  return (
                    <tr
                      key={item.dayId}
                      className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors ${
                        item.status === 'completed'
                          ? 'bg-emerald-50/20'
                          : isWeekend
                          ? 'bg-amber-50/10'
                          : ''
                      }`}
                    >
                      {/* 1. Day Header Cell */}
                      <td className="py-2.5 px-2 text-center font-khmer align-middle">
                        <div
                          className={`${
                            isWeekend
                              ? 'bg-red-50/80 border-b-2 border-red-600'
                              : 'bg-blue-50 border-b-2 border-blue-600'
                          } rounded-t-xl py-2 px-3 inline-flex flex-col items-center justify-center min-w-[105px] shadow-2xs`}
                        >
                          <span
                            className={`${
                              isWeekend
                                ? 'text-red-600 font-bold border-b-2 border-red-600'
                                : 'text-[#1E3A8A] text-blue-900 font-bold'
                            } text-lg sm:text-xl leading-tight font-khmer`}
                          >
                            {item.dayNameKh.split(' ')[0]}
                          </span>
                          <span
                            className={`${
                              isWeekend
                                ? 'text-red-600 font-bold border-b-2 border-red-600'
                                : 'text-[#1E3A8A] text-blue-900 font-bold'
                            } text-xs sm:text-sm font-sans leading-tight opacity-90`}
                          >
                            {item.dayNameEn}
                          </span>
                        </div>
                      </td>

                      {/* 2. Time Range Dropdown */}
                      <td className="py-2.5 px-3 align-middle">
                        <div className="timetable-interactive-field relative">
                          <select
                            value={item.timeRange}
                            onChange={(e) => handleUpdateItem(idx, 'timeRange', e.target.value)}
                            className="w-full bg-slate-50 hover:bg-white border border-slate-200 rounded-lg py-1.5 px-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-900 transition cursor-pointer font-sans appearance-none pr-7"
                          >
                            {TIME_SLOT_OPTIONS.map((slot) => (
                              <option key={slot.value} value={slot.value}>
                                {isEn ? slot.labelEn : slot.labelKh}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                        <div className="timetable-static-display hidden text-xs font-bold font-sans text-slate-900">
                          ⏰ {item.timeRange}
                        </div>
                      </td>

                      {/* 3. Multi-Select English Skills & Simplified Bilingual Content */}
                      <td className="py-2.5 px-3 align-middle">
                        <div className="timetable-interactive-field space-y-2">
                          {renderMultiSkillPills(item, idx)}
                          {renderTopicAndActions(item, idx, false)}
                        </div>

                        {/* Static view for Print/PDF & Save Image PNG exports: shows ALL selected skills & clean bilingual hierarchy */}
                        <div className="timetable-static-display hidden space-y-1.5">
                          <div className="flex flex-wrap gap-1">
                            {selectedSkills.map((sk) => {
                              const meta = SKILL_METADATA[sk] || SKILL_METADATA.grammar;
                              return (
                                <span
                                  key={sk}
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-bold ${meta.bgColor} ${meta.color} border ${meta.borderColor}`}
                                >
                                  <span>{meta.icon}</span>
                                  <span>
                                    {isEn ? meta.labelEn : `${meta.labelEn} • ${meta.labelKh}`}
                                  </span>
                                </span>
                              );
                            })}
                          </div>
                          <div className="text-xs font-bold text-slate-900 font-khmer leading-snug">
                            {mainTitle || item.topic}
                          </div>
                          {subDetail && (
                            <div className="text-[11px] font-medium text-slate-600 font-khmer leading-snug">
                              {subDetail}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* 4. Status Dropdown */}
                      <td className="py-2.5 px-3 text-center align-middle">
                        <div className="timetable-interactive-field">
                          <select
                            value={item.status}
                            onChange={(e) =>
                              handleUpdateItem(idx, 'status', e.target.value as PlanStatus)
                            }
                            className={`py-1 px-2 rounded-lg text-xs font-bold font-khmer border transition cursor-pointer focus:outline-none ${
                              item.status === 'completed'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                                : item.status === 'in_progress'
                                ? 'bg-indigo-50 text-indigo-700 border-indigo-300'
                                : 'bg-slate-50 text-slate-600 border-slate-200'
                            }`}
                          >
                            <option value="completed">
                              {isEn ? '✓ Completed' : '✓ បានបញ្ចប់'}
                            </option>
                            <option value="in_progress">
                              {isEn ? '⚡ In Progress' : '⚡ កំពុងរៀន'}
                            </option>
                            <option value="scheduled">
                              {isEn ? '📅 Scheduled' : '📅 គ្រោងទុក'}
                            </option>
                          </select>
                        </div>
                        <div className="timetable-static-display hidden">
                          <span
                            className={`inline-flex items-center justify-center px-2.5 py-1 rounded-lg text-xs font-bold font-khmer ${
                              item.status === 'completed'
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : item.status === 'in_progress'
                                ? 'bg-indigo-100 text-indigo-800 border border-indigo-300'
                                : 'bg-slate-100 text-slate-700 border border-slate-200'
                            }`}
                          >
                            {item.status === 'completed'
                              ? isEn
                                ? '✓ Completed'
                                : '✓ បានបញ្ចប់'
                              : item.status === 'in_progress'
                              ? isEn
                                ? '⚡ In Progress'
                                : '⚡ កំពុងរៀន'
                              : isEn
                              ? '📅 Scheduled'
                              : '📅 គ្រោងទុក'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* 5) COMPACT FOOTER: SUMMARY STATS & MOTIVATIONAL PROGRESS */}
        <div
          id="timetable-summary-footer"
          className="bg-slate-50 p-2.5 sm:p-3 border border-slate-200 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs font-khmer"
        >
          <div
            id="timetable-summary-stats"
            className="flex items-center gap-3 sm:gap-4 flex-wrap justify-between sm:justify-start w-full sm:w-auto"
          >
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="text-slate-600">
                {isEn ? 'Completed' : 'បានបញ្ចប់'}:{' '}
                <strong className="text-emerald-700 font-sans">{completedCount} / 7</strong>
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
              <span className="text-slate-600">
                {isEn ? 'In Progress' : 'កំពុងរៀន'}:{' '}
                <strong className="text-indigo-700 font-sans">{inProgressCount}</strong>
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              <span className="text-slate-600">
                {isEn ? 'Total Planned' : 'ម៉ោងគ្រោងទុកសរុប'}:{' '}
                <strong className="text-amber-800 font-sans">{weeklyTargetHours}.0h</strong>
              </span>
            </div>
          </div>

          <div id="timetable-progress-bar-wrap" className="flex items-center gap-2 w-full sm:w-52">
            <span className="text-[11px] font-bold text-slate-500">{completionRate}%</span>
            <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                style={{ width: `${completionRate}%` }}
              />
            </div>
          </div>
        </div>

        {/* 6) OFFICIAL VERIFICATION SIGNATURES */}
        <div
          id="timetable-verification-signatures"
          className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8 pt-4 border-t border-slate-200 dark:border-slate-700 text-xs font-khmer"
        >
          {/* Student Signature Slot */}
          <div
            id="signature-slot-student"
            role="button"
            tabIndex={0}
            onClick={() => setActiveSignatureRole('student')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setActiveSignatureRole('student');
              }
            }}
            className="group relative text-center rounded-2xl border-2 border-dashed border-transparent hover:border-indigo-300 dark:hover:border-indigo-500/60 hover:bg-indigo-50/40 dark:hover:bg-slate-800/50 p-3 transition-all cursor-pointer select-none"
          >
            <p className="font-bold text-slate-800 dark:text-slate-100">
              ហត្ថលេខាសិស្សសិក្សា (Student's Commitment)
            </p>

            <div className="relative h-16 sm:h-18 flex items-end justify-center mt-2">
              {signatures.student ? (
                <>
                  <img
                    src={signatures.student}
                    alt="Student Signature"
                    className="h-14 sm:h-16 max-w-[180px] mx-auto object-contain select-none dark:invert dark:brightness-200 print:filter-none"
                  />
                  <button
                    type="button"
                    data-html2canvas-ignore="true"
                    onClick={(e) => handleClearSavedSignature('student', e)}
                    title={isEn ? 'Remove signature' : 'លុបហត្ថលេខា'}
                    className="print:hidden opacity-0 group-hover:opacity-100 absolute top-0 right-2 p-1 rounded-full bg-rose-50 text-rose-600 hover:bg-rose-100 transition cursor-pointer shadow-2xs"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <div
                  data-html2canvas-ignore="true"
                  className="print:hidden inline-flex items-center gap-1.5 px-3 py-1.5 mb-1.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 text-[11px] font-medium text-slate-400 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-300 group-hover:border-indigo-300 transition"
                >
                  <PenTool className="w-3 h-3" />
                  <span>{isEn ? 'Click to sign' : 'ចុចដើម្បីចុះហត្ថលេខា'}</span>
                </div>
              )}
            </div>

            <div className="border-b border-slate-300 dark:border-slate-600 w-36 sm:w-48 mx-auto" />
            <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 mt-1.5">
              {studentName}
            </p>
          </div>

          {/* Teacher / Advisor Signature Slot */}
          <div
            id="signature-slot-teacher"
            role="button"
            tabIndex={0}
            onClick={() => setActiveSignatureRole('teacher')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setActiveSignatureRole('teacher');
              }
            }}
            className="group relative text-center rounded-2xl border-2 border-dashed border-transparent hover:border-indigo-300 dark:hover:border-indigo-500/60 hover:bg-indigo-50/40 dark:hover:bg-slate-800/50 p-3 transition-all cursor-pointer select-none"
          >
            <p className="font-bold text-slate-800 dark:text-slate-100">
              គ្រូបង្រៀន / អាណាព្យាបាល (Teacher / Advisor)
            </p>

            <div className="relative h-16 sm:h-18 flex items-end justify-center mt-2">
              {signatures.teacher ? (
                <>
                  <img
                    src={signatures.teacher}
                    alt="Teacher / Advisor Signature"
                    className="h-14 sm:h-16 max-w-[180px] mx-auto object-contain select-none dark:invert dark:brightness-200 print:filter-none"
                  />
                  <button
                    type="button"
                    data-html2canvas-ignore="true"
                    onClick={(e) => handleClearSavedSignature('teacher', e)}
                    title={isEn ? 'Remove signature' : 'លុបហត្ថលេខា'}
                    className="print:hidden opacity-0 group-hover:opacity-100 absolute top-0 right-2 p-1 rounded-full bg-rose-50 text-rose-600 hover:bg-rose-100 transition cursor-pointer shadow-2xs"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <div
                  data-html2canvas-ignore="true"
                  className="print:hidden inline-flex items-center gap-1.5 px-3 py-1.5 mb-1.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 text-[11px] font-medium text-slate-400 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-300 group-hover:border-indigo-300 transition"
                >
                  <PenTool className="w-3 h-3" />
                  <span>{isEn ? 'Click to sign' : 'ចុចដើម្បីចុះហត្ថលេខា'}</span>
                </div>
              )}
            </div>

            <div className="border-b border-slate-300 dark:border-slate-600 w-36 sm:w-48 mx-auto" />
            <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 mt-1.5">
              π Angkor English Academic Department
            </p>
          </div>
        </div>

        {/* Timetable Footer Stamp */}
        <div className="text-center text-[10px] text-slate-400 border-t border-slate-100 pt-2 font-sans">
          π Angkor English • Generated on {new Date().toLocaleDateString()} • Keep practicing daily!
        </div>
      </div>

      {/* 7) CLEAN PRINTABLE CARD MODAL */}
      {cleanCardModalOpen && (
        <div
          id="modal-clean-timetable-card"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs font-khmer"
          onClick={() => setCleanCardModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-slate-50/80">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <ImageIcon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                    {isEn
                      ? 'Printable Timetable Card'
                      : 'កាលវិភាគសិក្សាស្អាត (Clean Printable Card)'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {isEn
                      ? 'Right-click on the card below to Copy/Save Image, or click Print/PDF'
                      : 'ចុចកណ្ដុរស្ដាំ (Right-Click) លើតារាងដើម្បី Save/Copy Image ឬចុចបោះពុម្ពជា PDF'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {cleanCardBlobUrl && (
                  <a
                    href={cleanCardBlobUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-1 transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{isEn ? 'New Tab' : 'Tab ថ្មី'}</span>
                  </a>
                )}
                <button
                  type="button"
                  id="btn-print-pdf-modal"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 text-xs font-bold rounded-lg text-white flex items-center gap-1.5 transition shadow-xs cursor-pointer bg-indigo-600 hover:bg-indigo-700"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Print / PDF' : 'បោះពុម្ព / PDF'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCleanCardModalOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-slate-100/50">
              <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 shadow-sm mx-auto max-w-3xl">
                <div className="flex items-center justify-between border-b-2 border-blue-900 pb-3 mb-4">
                  <div>
                    <h2 className="text-base sm:text-lg font-extrabold text-blue-900 font-khmer">
                      {isEn
                        ? 'π Angkor English • Weekly Study Timetable'
                        : 'π អង្គរអង់គ្លេស • កាលវិភាគសិក្សាភាសាអង់គ្លេសប្រចាំសប្ដាហ៍'}
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      ផែនការសិក្សា ៧ ថ្ងៃ (Weekly 7-Day Curriculum Grid)
                    </p>
                  </div>
                  <div className="text-right text-[11px] text-slate-600">
                    <div>
                      <strong>សិស្ស:</strong> {studentName}
                    </div>
                    <div>
                      <strong>កម្រិត:</strong> {studentLevel}
                    </div>
                    <div>
                      <strong>គោលដៅ:</strong> {weeklyTargetHours} ម៉ោង/សប្តាហ៍
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                        <th className="py-2 px-3 text-center w-28">ថ្ងៃ (Day)</th>
                        <th className="py-2 px-3 w-36">ម៉ោង (Time)</th>
                        <th className="py-2 px-3">ជំនាញ & ខ្លឹមសារ (Skills & Topic)</th>
                        <th className="py-2 px-3 text-center w-28">ស្ថានភាព (Status)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {scheduleItems.map((item) => {
                        const isWeekend = item.dayNumber === 6 || item.dayNumber === 7;
                        const selectedSkills = getItemSkills(item);
                        const { mainTitle, subDetail } = splitStructuredTopic(item.topic);

                        return (
                          <tr
                            key={item.dayId}
                            className={isWeekend ? 'bg-red-50/20' : 'hover:bg-slate-50/50'}
                          >
                            <td className="py-2 px-3 text-center align-middle">
                              <div
                                className={`inline-flex flex-col items-center justify-center px-2.5 py-1 rounded-md ${
                                  isWeekend
                                    ? 'bg-red-50/80 border-b-2 border-red-600'
                                    : 'bg-blue-50 border-b-2 border-blue-600'
                                }`}
                              >
                                <span
                                  className={`text-sm leading-tight ${
                                    isWeekend
                                      ? 'text-red-600 font-bold border-b-2 border-red-600'
                                      : 'text-blue-900 font-bold'
                                  } font-khmer`}
                                >
                                  {item.dayNameKh.split(' ')[0]}
                                </span>
                                <span
                                  className={`text-[10px] leading-tight ${
                                    isWeekend
                                      ? 'text-red-600 font-bold border-b-2 border-red-600'
                                      : 'text-blue-600'
                                  }`}
                                >
                                  {item.dayNameEn}
                                </span>
                              </div>
                            </td>
                            <td className="py-2 px-3 font-semibold text-slate-800 align-middle whitespace-nowrap">
                              ⏰ {item.timeRange}
                            </td>
                            <td className="py-2 px-3 align-middle space-y-1">
                              <div className="flex flex-wrap gap-1">
                                {selectedSkills.map((sk) => {
                                  const meta = SKILL_METADATA[sk] || SKILL_METADATA.grammar;
                                  return (
                                    <span
                                      key={sk}
                                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold ${meta.bgColor} ${meta.color} border ${meta.borderColor}`}
                                    >
                                      <span>{meta.icon}</span>
                                      <span>
                                        {isEn ? meta.labelEn : `${meta.labelEn} • ${meta.labelKh}`}
                                      </span>
                                    </span>
                                  );
                                })}
                              </div>
                              <span className="text-slate-900 font-bold block">
                                {mainTitle || item.topic}
                              </span>
                              {subDetail && (
                                <span className="text-slate-600 text-[11px] block">
                                  {subDetail}
                                </span>
                              )}
                            </td>
                            <td className="py-2 px-3 text-center align-middle whitespace-nowrap">
                              {item.status === 'completed' ? (
                                <span className="inline-block px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  ✓ បានបញ្ចប់
                                </span>
                              ) : item.status === 'in_progress' ? (
                                <span className="inline-block px-2 py-0.5 text-[10px] font-bold rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                                  ⚡ កំពុងរៀន
                                </span>
                              ) : (
                                <span className="inline-block px-2 py-0.5 text-[10px] font-bold rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                                  📅 គ្រោងទុក
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="grid grid-cols-2 gap-8 pt-6 mt-6 border-t border-slate-200 text-center text-xs">
                  <div>
                    <p className="font-bold text-slate-700">ហត្ថលេខាសិស្ស (Student)</p>
                    {signatures.student ? (
                      <img
                        src={signatures.student}
                        alt="Student Signature"
                        className="h-14 max-w-[160px] mx-auto mt-2 object-contain"
                      />
                    ) : (
                      <div className="h-6" />
                    )}
                    <div className="border-b border-slate-300 w-32 mx-auto my-2" />
                    <p className="text-[10px] text-slate-500">{studentName}</p>
                  </div>
                  <div>
                    <p className="font-bold text-slate-700">គ្រូបង្រៀន (Teacher)</p>
                    {signatures.teacher ? (
                      <img
                        src={signatures.teacher}
                        alt="Teacher Signature"
                        className="h-14 max-w-[160px] mx-auto mt-2 object-contain"
                      />
                    ) : (
                      <div className="h-6" />
                    )}
                    <div className="border-b border-slate-300 w-32 mx-auto my-2" />
                    <p className="text-[10px] text-slate-500">π Angkor English</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Digital Signature Modal */}
      <SignatureModal
        isOpen={activeSignatureRole !== null}
        role={activeSignatureRole || 'student'}
        roleTitle={
          activeSignatureRole === 'teacher'
            ? 'គ្រូបង្រៀន / អាណាព្យាបាល (Teacher / Advisor)'
            : "ហត្ថលេខាសិស្សសិក្សា (Student's Commitment)"
        }
        initialSignature={activeSignatureRole ? signatures[activeSignatureRole] : undefined}
        isEn={isEn}
        onClose={() => setActiveSignatureRole(null)}
        onConfirm={handleConfirmSignature}
      />

      {/* Gemini Live Voice Speaking Practice Modal */}
      <GeminiLiveSpeakingModal
        isOpen={speakingModalContext !== null}
        onClose={() => setSpeakingModalContext(null)}
        context={speakingModalContext}
        isEn={isEn}
      />
    </div>
  );
};
