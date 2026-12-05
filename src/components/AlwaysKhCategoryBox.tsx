import React from 'react';
import { BookOpen, HelpCircle, Lock } from 'lucide-react';
import { RedCloseCircleButton } from './RedCloseCircleButton';

export interface AlwaysKhBadgeData {
  categoryEn: string;
  ipa?: string;
  khLabel: string; // Always shown even in GB EN mode
}

export interface SubCategoryCardItem {
  id: string;
  title: string;
  khTitle: string;
  icon: string;
  theme: 'emerald' | 'sky' | 'amber';
  previewChips: { icon: string; label: string }[];
  studyLabel: string;
  quizLabel: string;
  quizTargetId?: string;
  locked?: boolean;
  lockHintEn?: string;
  lockHintKh?: string;
}

export const FRUIT_VEG_SUBCATEGORIES: SubCategoryCardItem[] = [
  {
    id: 'beg-4-fruits',
    title: 'Fruits',
    khTitle: 'ផ្លែឈើ',
    icon: '🍎',
    theme: 'emerald',
    previewChips: [
      { icon: '🥭', label: 'Mango' },
      { icon: '🍌', label: 'Banana' },
      { icon: '🍍', label: 'Pineapple' },
      { icon: '🍉', label: 'Watermelon' },
    ],
    studyLabel: 'Study Fruits',
    quizLabel: 'Take Fruits Quiz',
    quizTargetId: 'beg-4-fruits',
  },
  {
    id: 'beg-4-vegetables',
    title: 'Vegetables',
    khTitle: 'បន្លែ',
    icon: '🥬',
    theme: 'sky',
    previewChips: [
      { icon: '🥕', label: 'Carrot' },
      { icon: '🥒', label: 'Cucumber' },
      { icon: '🍅', label: 'Tomato' },
      { icon: '🥬', label: 'Cabbage' },
    ],
    studyLabel: 'Study Vegetables',
    quizLabel: 'Take Vegetables Quiz',
    quizTargetId: 'beg-4-vegetables',
  },
];

export interface Lesson04WithLesson03Sub {
  parentLessonNumber: 4;
  parentTitle: 'Food, Dining & Ordering';
  subLessons: {
    id: 'sub-lesson-03-routine-time';
    title: 'Daily Routine & Time';
    khTitle: 'ទម្លាប់ប្រចាំថ្ងៃ និងម៉ោង';
    note: 'Moved from standalone Lesson 03 into Lesson 04 as a sub-lesson';
  }[];
}

export const FOOD_ROUTINE_SUBCATEGORIES: SubCategoryCardItem[] = [
  {
    id: 'beg-3-food',
    title: 'Food, Dining & Ordering',
    khTitle: 'ម្ហូបអាហារ និងការកុម្ម៉ង់',
    icon: '🍽️',
    theme: 'amber',
    previewChips: [
      { icon: '🍜', label: 'Delicious' },
      { icon: '📋', label: 'Menu' },
      { icon: '🧾', label: 'The bill' },
      { icon: '💧', label: 'Water' },
    ],
    studyLabel: 'Study Food & Dining',
    quizLabel: 'Take Food Quiz',
    quizTargetId: 'beg-3',
  },
  {
    id: 'sub-lesson-03-routine-time',
    title: 'Daily Routine & Time',
    khTitle: 'ទម្លាប់ប្រចាំថ្ងៃ និងម៉ោង',
    icon: '⏰',
    theme: 'sky',
    previewChips: [
      { icon: '🌅', label: 'Wake up' },
      { icon: '🍳', label: 'Breakfast' },
      { icon: '🛵', label: 'Go to work' },
      { icon: '🌙', label: 'Go to sleep' },
    ],
    studyLabel: 'Study Daily Routine',
    quizLabel: 'Take Routine Quiz',
    quizTargetId: 'beg-2',
  },
];

export function getTimeSubLessonCards(lessonId: string, part1Done: boolean): SubCategoryCardItem[] {
  if (lessonId === 'int-time-09') {
    return [
      {
        id: 'int-time-part-1',
        title: 'Quarter Past, Quarter To & Past / To',
        khTitle: '១៥ នាទីលើស / ខ្វះ និង Past / To',
        icon: '🕒',
        theme: 'amber',
        previewChips: [
          { icon: '⏰', label: 'Quarter past 2' },
          { icon: '🕒', label: 'Quarter to 8' },
          { icon: '⏱️', label: 'Ten past 4' },
          { icon: '⏳', label: 'Twenty to 4' },
        ],
        studyLabel: 'Study Quarter & Past/To',
        quizLabel: 'Take Part 1 Quiz',
        quizTargetId: 'int-time-09',
      },
      {
        id: 'int-time-part-2',
        title: '12h ↔ 24h Airport & Train Schedules',
        khTitle: 'កាលវិភាគ 12h ↔ 24h អាកាសយានដ្ឋាន',
        icon: '✈️',
        theme: 'sky',
        previewChips: [
          { icon: '✈️', label: '14:30 → 2:30 PM' },
          { icon: '🚆', label: '18:45 → 6:45 PM' },
          { icon: '🌙', label: '00:15 → 12:15 AM' },
          { icon: '📋', label: 'Timetables' },
        ],
        studyLabel: 'Study 24h Schedules',
        quizLabel: 'Take Part 2 Quiz',
        quizTargetId: 'int-time-09',
        locked: !part1Done,
        lockHintEn: 'Complete Part 1 to unlock',
        lockHintKh: 'បញ្ចប់ផ្នែកទី ១ ដើម្បីដោះសោ',
      },
    ];
  }

  if (lessonId === 'adv-time-09') {
    return [
      {
        id: 'adv-time-part-1',
        title: 'Exact Seconds (HH:MM:SS) & Official 24h',
        khTitle: 'វិនាទីជាក់លាក់ (HH:MM:SS) និងការអានផ្លូវការ',
        icon: '⏱️',
        theme: 'amber',
        previewChips: [
          { icon: '🕒', label: '07:05:09' },
          { icon: '⏳', label: '23:59:59' },
          { icon: '🎙️', label: 'Official 24h' },
          { icon: '🔢', label: 'HH:MM:SS' },
        ],
        studyLabel: 'Study HH:MM:SS',
        quizLabel: 'Take Part 1 Quiz',
        quizTargetId: 'adv-time-09',
      },
      {
        id: 'adv-time-part-2',
        title: 'Time Zones, UTC+7 (ICT) & Durations',
        khTitle: 'តំបន់ម៉ោង UTC+7 (ICT) និងរយៈពេល',
        icon: '🌍',
        theme: 'sky',
        previewChips: [
          { icon: '🇰🇭', label: 'UTC+7 (ICT)' },
          { icon: '🌍', label: 'UTC / GMT' },
          { icon: '⏱️', label: '02:45:30' },
          { icon: '✈️', label: 'Global Sync' },
        ],
        studyLabel: 'Study Time Zones',
        quizLabel: 'Take Part 2 Quiz',
        quizTargetId: 'adv-time-09',
        locked: !part1Done,
        lockHintEn: 'Complete Part 1 to unlock',
        lockHintKh: 'បញ្ចប់ផ្នែកទី ១ ដើម្បីដោះសោ',
      },
    ];
  }

  // Default: Beginner Telling Time (beg-time-09)
  return [
    {
      id: 'beg-time-part-1',
      title: "Exact Hours (7–11 o'clock & AM/PM)",
      khTitle: 'ម៉ោងត្រង់ (៧–១១ ព្រឹក/ល្ងាច)',
      icon: '🕒',
      theme: 'amber',
      previewChips: [
        { icon: '🌅', label: "7 o'clock" },
        { icon: '☀️', label: '12:00 PM' },
        { icon: '🌙', label: '12:00 AM' },
        { icon: '🌇', label: '7:00 PM' },
      ],
      studyLabel: 'Study Exact Hours',
      quizLabel: 'Take Part 1 Quiz',
      quizTargetId: 'beg-time-09',
    },
    {
      id: 'beg-time-part-2',
      title: 'Half Past, Oh-Minutes & Minutes',
      khTitle: 'កន្លះម៉ោង និងនាទីលម្អិត',
      icon: '⏱️',
      theme: 'sky',
      previewChips: [
        { icon: '⏱️', label: 'Half past seven' },
        { icon: '🔢', label: 'Seven thirty' },
        { icon: '🕒', label: '07:05:09' },
        { icon: '⏳', label: 'HH:MM:SS' },
      ],
      studyLabel: 'Study Minutes & Seconds',
      quizLabel: 'Take Part 2 Quiz',
      quizTargetId: 'beg-time-09',
      locked: !part1Done,
      lockHintEn: 'Complete Part 1 to unlock',
      lockHintKh: 'បញ្ចប់ផ្នែកទី ១ ដើម្បីដោះសោ',
    },
  ];
}

export const AlwaysKhCategoryBox: React.FC<{ item: AlwaysKhBadgeData; className?: string }> = ({
  item,
  className = '',
}) => (
  <div
    className={`inline-flex flex-col rounded-2xl border border-amber-200 dark:border-amber-800 bg-amber-50/75 dark:bg-amber-950/50 px-3.5 py-2 shadow-2xs ${className}`}
  >
    <div className="flex items-center justify-between gap-4">
      <span className="text-xs font-bold text-amber-900 dark:text-amber-200">{item.categoryEn}</span>
      {item.ipa && (
        <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-300">
          {item.ipa}
        </span>
      )}
    </div>
    {/* Always shown in Khmer even when GB EN is selected */}
    <span className="mt-0.5 text-xs font-semibold font-khmer text-amber-800 dark:text-amber-300">
      {item.khLabel}
    </span>
  </div>
);

interface SubCategoryCardsModalProps {
  badgeText: string;
  topicTag: string;
  headingEn: string;
  headingKh: string;
  subtitleEn: string;
  subtitleKh: string;
  items: SubCategoryCardItem[];
  selectedId: string;
  onSelectCard: (id: string) => void;
  onStudy: (id: string) => void;
  onTakeQuiz: (quizTargetId: string) => void;
  onClose: () => void;
  isEn: boolean;
}

const THEME_STYLES: Record<
  SubCategoryCardItem['theme'],
  {
    tabActive: string;
    cardActive: string;
    artworkBg: string;
    circleBg: string;
    chipBorder: string;
    studyBtn: string;
    quizBtn: string;
  }
> = {
  emerald: {
    tabActive: 'bg-emerald-600 text-white shadow-xs',
    cardActive:
      'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30 ring-2 ring-emerald-500/30 shadow-sm',
    artworkBg:
      'from-emerald-100/80 via-teal-50 to-emerald-200/50 dark:from-emerald-950/60 dark:via-emerald-900/30 dark:to-teal-950/50 border-emerald-200/80 dark:border-emerald-800/80',
    circleBg: 'from-emerald-500 via-teal-600 to-green-600 ring-emerald-100/90 dark:ring-emerald-900/60',
    chipBorder: 'border-emerald-200/80 dark:border-emerald-800/60',
    studyBtn: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    quizBtn:
      'bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
  },
  sky: {
    tabActive: 'bg-sky-600 text-white shadow-xs',
    cardActive:
      'border-sky-500 bg-sky-50/50 dark:bg-sky-950/30 ring-2 ring-sky-500/30 shadow-sm',
    artworkBg:
      'from-sky-100/80 via-blue-50 to-cyan-200/50 dark:from-sky-950/60 dark:via-blue-900/30 dark:to-cyan-950/50 border-sky-200/80 dark:border-sky-800/80',
    circleBg: 'from-sky-500 via-blue-600 to-indigo-600 ring-sky-100/90 dark:ring-sky-900/60',
    chipBorder: 'border-sky-200/80 dark:border-sky-800/60',
    studyBtn: 'bg-sky-600 hover:bg-sky-700 text-white',
    quizBtn:
      'bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-sky-700 dark:text-sky-300 border-sky-300 dark:border-sky-800',
  },
  amber: {
    tabActive: 'bg-amber-600 text-white shadow-xs',
    cardActive:
      'border-amber-500 bg-amber-50/50 dark:bg-amber-950/30 ring-2 ring-amber-500/30 shadow-sm',
    artworkBg:
      'from-amber-100/80 via-orange-50 to-yellow-200/50 dark:from-amber-950/60 dark:via-orange-900/30 dark:to-amber-950/50 border-amber-200/80 dark:border-amber-800/80',
    circleBg: 'from-amber-500 via-orange-500 to-rose-500 ring-amber-100/90 dark:ring-amber-900/60',
    chipBorder: 'border-amber-200/80 dark:border-amber-800/60',
    studyBtn: 'bg-amber-600 hover:bg-amber-700 text-white',
    quizBtn:
      'bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800',
  },
};

export const SubCategoryCardsModal: React.FC<SubCategoryCardsModalProps> = ({
  badgeText,
  topicTag,
  headingEn,
  headingKh,
  subtitleEn,
  subtitleKh,
  items,
  selectedId,
  onSelectCard,
  onStudy,
  onTakeQuiz,
  onClose,
  isEn,
}) => {
  return (
    <div
      className="fixed inset-0 z-60 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200 my-auto max-h-[90vh] overflow-y-auto ${
          isEn ? 'font-sans' : 'font-khmer'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-semibold border border-emerald-200 dark:border-emerald-800">
                {badgeText}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {topicTag}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
              {isEn ? headingEn : headingKh}
            </h3>
            <p className={`text-xs text-slate-500 dark:text-slate-400 mt-0.5 ${isEn ? 'font-sans' : 'font-khmer'}`}>
              {isEn ? subtitleEn : subtitleKh}
            </p>
          </div>
          <RedCloseCircleButton
            onClick={onClose}
            label={isEn ? 'Close' : 'បិទ'}
          />
        </div>

        {/* Category Tabs */}
        <div className="grid grid-cols-2 gap-2 bg-slate-100 dark:bg-slate-800/80 p-1.5 rounded-2xl">
          {items.map((cat) => {
            const active = selectedId === cat.id;
            const styles = THEME_STYLES[cat.theme];
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCard(cat.id)}
                className={`py-2 px-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex flex-col items-center justify-center cursor-pointer ${
                  active
                    ? styles.tabActive
                    : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-700/60'
                }`}
              >
                <span className="flex items-center gap-1.5 font-semibold text-center leading-snug">
                  <span>{cat.locked ? '🔒' : cat.icon}</span>
                  <span className="line-clamp-1">{cat.title}</span>
                </span>
                {!isEn && (
                  <span className="text-[11px] opacity-85 font-khmer font-normal line-clamp-1 mt-0.5">
                    {cat.khTitle}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Rich Visual Sub-Category Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {items.map((cat) => {
            const active = selectedId === cat.id;
            const styles = THEME_STYLES[cat.theme];
            const isLocked = Boolean(cat.locked);

            return (
              <div
                key={cat.id}
                onClick={() => onSelectCard(cat.id)}
                className={`group rounded-2xl p-4 border transition-all flex flex-col justify-between space-y-3 cursor-pointer ${
                  isLocked
                    ? 'opacity-75 border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40'
                    : active
                    ? styles.cardActive
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div
                  className={`w-full aspect-square max-w-[220px] mx-auto rounded-3xl p-3 flex flex-col items-center justify-between relative overflow-hidden bg-gradient-to-br border shadow-inner transition-transform ${
                    isLocked ? '' : 'group-hover:scale-[1.02]'
                  } ${styles.artworkBg}`}
                >
                  {isLocked && (
                    <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300 shadow-2xs">
                      <Lock className="w-3 h-3" />
                      <span>Locked</span>
                    </span>
                  )}

                  <div
                    className={`w-14 h-14 sm:w-15 sm:h-15 rounded-full bg-gradient-to-br text-white flex items-center justify-center text-2xl shadow-md ring-4 shrink-0 ${styles.circleBg}`}
                  >
                    {cat.icon}
                  </div>
                  <div className="text-center px-1">
                    <div className="font-sans text-xs sm:text-sm font-semibold text-slate-900 dark:text-white leading-snug line-clamp-2">
                      {cat.title}
                    </div>
                    {!isEn && (
                      <div className="text-xs font-khmer text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-1">
                        {cat.khTitle}
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 w-full">
                    {cat.previewChips.map((chip) => (
                      <div
                        key={chip.label}
                        className={`flex items-center gap-1 px-2 py-1 rounded-xl bg-white/95 dark:bg-slate-800/95 border shadow-2xs ${styles.chipBorder}`}
                      >
                        <span className="text-xs select-none shrink-0">{chip.icon}</span>
                        <span className="font-sans text-[11px] font-medium text-slate-800 dark:text-slate-200 truncate">
                          {chip.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex flex-col gap-1.5 pt-1">
                  {isLocked ? (
                    <div
                      className={`w-full py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 ${
                        isEn ? 'font-sans' : 'font-khmer'
                      }`}
                    >
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {isEn
                          ? cat.lockHintEn || 'Complete Part 1 to unlock'
                          : cat.lockHintKh || 'បញ្ចប់ផ្នែកទី ១ ដើម្បីដោះសោ'}
                      </span>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onStudy(cat.id);
                        }}
                        className={`w-full py-2 px-2.5 rounded-xl font-semibold text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer font-sans ${styles.studyBtn}`}
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{cat.studyLabel}</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onTakeQuiz(cat.quizTargetId || cat.id);
                        }}
                        className={`w-full py-1.5 px-2.5 rounded-xl border font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer font-sans ${styles.quizBtn}`}
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>{cat.quizLabel}</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

