import React, { useState, useEffect, useRef } from 'react';
import { Clock } from 'lucide-react';
import { getDisplayUserId } from '../utils/storage';
import { RedCloseCircleButton } from './RedCloseCircleButton';

export interface LearningHeaderProps {
  onClose: () => void;
  currentIndex: number; // 0-based
  totalCount: number;
  userIdentifier?: string;
  questionId?: string | number;
  initialSeconds?: number;
  timerMode?: 'count-up' | 'countdown';
  remainingSeconds?: number;
  onTimerTick?: (totalSeconds: number) => void;
  onStudyTimeTick?: (totalSeconds: number) => void;
  title?: string;
  streakDays?: number;
  dailyGoalMinutes?: number;
  minimalist?: boolean;
  isEn?: boolean;
  showKhmerTranslation?: boolean;
  onToggleTranslation?: () => void;
}

export const formatDigitalTimer = (sec: number): string => {
  const safeSec = Math.max(0, Math.floor(sec || 0));
  const hours = Math.floor(safeSec / 3600);
  const minutes = Math.floor((safeSec % 3600) / 60);
  const secs = safeSec % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const TENSE_COMPACT_CODE_MAP: Array<[string, string]> = [
  ['present-perfect-continuous', 'PPC'],
  ['present-continuous', 'PC'],
  ['present-perfect', 'PP'],
  ['present-simple', 'PS'],
  ['past-perfect-continuous', 'PaPC'],
  ['past-continuous', 'PaC'],
  ['past-perfect', 'PaP'],
  ['past-simple', 'PaS'],
  ['future-perfect-continuous', 'FPC'],
  ['future-continuous', 'FC'],
  ['future-perfect', 'FP'],
  ['future-simple', 'FS'],
];

export const formatCompactQuestionId = (rawId: string | number): string => {
  const id = String(rawId || '').trim();
  if (!id) return 'Q-01';

  const lower = id.toLowerCase();

  for (const [slug, code] of TENSE_COMPACT_CODE_MAP) {
    if (lower.includes(slug)) {
      const qaMatch = lower.match(/-qa-(\d+)$/);
      if (qaMatch) return `${code}-QA-${qaMatch[1].padStart(2, '0')}`;
      const curatedMatch = lower.match(/-curated-(\d+)$/);
      if (curatedMatch) return `${code}-Q-${curatedMatch[1].padStart(2, '0')}`;
      if (lower.endsWith('-formula-pos')) return `${code}-FM`;
      if (lower.endsWith('-mistake')) return `${code}-MS`;
      const tailNum = lower.match(/-(\d+)$/);
      if (tailNum) return `${code}-${tailNum[1].padStart(2, '0')}`;
      return code;
    }
  }

  if (id.length <= 12) return id;

  const stripped = lower.replace(
    /^(quiz-|lesson-|question-|tense-cat-(present|past|future)-|tense-)/,
    ''
  );
  const numMatch = stripped.match(/-(\d+)$/);
  const suffix = numMatch ? numMatch[1].padStart(2, '0') : '';
  const parts = stripped
    .replace(/-(\d+)$/, '')
    .split(/[-_]+/)
    .filter(Boolean);
  const prefix = parts
    .slice(0, 4)
    .map((p) => (p.length <= 2 ? p.toUpperCase() : p[0].toUpperCase()))
    .join('');

  return suffix ? `${prefix || 'Q'}-${suffix}` : (prefix || id.slice(0, 10)).toUpperCase();
};

export const LearningHeader: React.FC<LearningHeaderProps> = ({
  onClose,
  currentIndex,
  totalCount,
  userIdentifier,
  questionId = '246635',
  initialSeconds = 0,
  timerMode = 'count-up',
  remainingSeconds,
  onTimerTick,
  onStudyTimeTick,
  isEn = false,
  showKhmerTranslation = true,
  onToggleTranslation,
}) => {
  // Lesson mode counts UP from 00:00 with no expiry; Test mode displays controlled countdown
  const [seconds, setSeconds] = useState<number>(initialSeconds || 0);
  const secondsRef = useRef<number>(initialSeconds || 0);
  const tickHandler = onTimerTick || onStudyTimeTick;
  const tickHandlerRef = useRef(tickHandler);

  const effectiveQuestionId = String(questionId || (userIdentifier ? getDisplayUserId(userIdentifier) : '246635'));
  const compactQuestionId = formatCompactQuestionId(effectiveQuestionId);

  useEffect(() => {
    tickHandlerRef.current = tickHandler;
  }, [tickHandler]);

  useEffect(() => {
    const startSec = initialSeconds || 0;
    secondsRef.current = startSec;
    setSeconds(startSec);
  }, [initialSeconds]);

  // Live 1s interval: counts up in lesson mode and reports active study ticks
  useEffect(() => {
    const timer = setInterval(() => {
      if (timerMode === 'count-up') {
        secondsRef.current += 1;
        setSeconds(secondsRef.current);
      }

      if (tickHandlerRef.current) {
        tickHandlerRef.current(1);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [timerMode]);

  const progressPercentage = Math.min(
    100,
    Math.round(((currentIndex + 1) / Math.max(totalCount, 1)) * 100)
  );

  const isCountdown = timerMode === 'countdown';
  const displaySeconds = isCountdown ? Math.max(0, remainingSeconds ?? 0) : seconds;
  const isWarningCountdown = isCountdown && displaySeconds <= 60 && displaySeconds > 15;
  const isUrgentCountdown = isCountdown && displaySeconds <= 15;

  return (
    <div 
      id="learning-view-top-header"
      className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/90 dark:border-slate-800 px-3 sm:px-6 py-2.5 sm:py-3 shadow-2xs shrink-0 z-20"
    >
      <div className="flex items-center justify-between gap-2 sm:gap-4 max-w-4xl mx-auto w-full">
        
        {/* Left: Red circular close button that triggers Exit Confirmation dialog */}
        <RedCloseCircleButton
          id="btn-learning-header-close"
          size="md"
          onClick={onClose}
          label={isEn ? 'Exit exercise' : 'ចាកចេញពីលំហាត់ (Exit)'}
        />

        {/* Center: Horizontal Progress Bar & Progress Counter (e.g. 1/10 or 1/20) */}
        <div className="flex-1 flex items-center gap-2 sm:gap-3 min-w-0 max-w-xs sm:max-w-md">
          <div className="flex-1 h-2.5 sm:h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-200/80 dark:border-slate-700 p-0.5 shadow-inner">
            <div 
              className="h-full rounded-full transition-all duration-300 shadow-2xs"
              style={{ width: `${progressPercentage}%`, background: 'var(--theme-gradient)' }}
            />
          </div>
          
          <span 
            id="learning-header-counter"
            className="text-xs sm:text-sm font-black font-mono tabular-nums text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg border border-slate-200 dark:border-slate-700 whitespace-nowrap shrink-0"
          >
            {currentIndex + 1}/{totalCount}
          </span>
        </div>

        {/* Right Action & Stats: Flag Toggle + Timer (Count-Up for Lessons / Countdown for Tests) + Question ID */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          
          {/* Translation Toggle Flag Button (KH/EN) */}
          <button
            type="button"
            id="btn-translation-mode-flag"
            onClick={onToggleTranslation}
            className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer shadow-2xs hover:scale-105 active:scale-95 ${
              showKhmerTranslation
                ? 'bg-amber-50/90 dark:bg-amber-950/50 border-amber-300/80 dark:border-amber-700/80 text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/60'
                : 'bg-indigo-50/90 dark:bg-indigo-950/50 border-indigo-300/80 dark:border-indigo-700/80 text-indigo-900 dark:text-indigo-200 hover:bg-indigo-100 dark:hover:bg-indigo-900/60'
            }`}
            title={
              showKhmerTranslation
                ? (isEn ? "Translation Mode: Khmer (ON) - Click for English Immersion" : "មុខងារបកប្រែ៖ បើក (មានភាសាខ្មែរ) - ចុចដើម្បីបិទ (English Immersion)")
                : (isEn ? "English Immersion Mode (Khmer OFF) - Click to show Khmer translation" : "មុខងារជ្រមុជភាសាអង់គ្លេសសុទ្ធ (បិទខ្មែរ) - ចុចដើម្បីបង្ហាញការបកប្រែ")
            }
          >
            <span className="text-sm sm:text-base leading-none select-none">
              {showKhmerTranslation ? '🇰🇭' : '🇬🇧'}
            </span>
            <span className="text-[10px] font-mono font-bold uppercase hidden xs:inline">
              {showKhmerTranslation ? 'KH' : 'EN'}
            </span>
          </button>

          {/* Timer Badge: Count-Up Stopwatch in Lessons vs Countdown Auto-Submit Timer in Tests */}
          <div 
            id="exercise-live-timer-badge"
            data-timer-mode={timerMode}
            className={`border shadow-2xs rounded-lg px-2 py-0.5 flex items-center gap-1 select-none shrink-0 transition-colors ${
              isUrgentCountdown
                ? 'bg-rose-50 dark:bg-rose-950/80 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-200'
                : isWarningCountdown
                ? 'bg-amber-50 dark:bg-amber-950/70 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white'
            }`}
            title={
              isCountdown
                ? (isEn ? "Test Countdown (auto-submits at 00:00)" : "ម៉ោងប្រឡងរាប់ថយក្រោយ (បញ្ជូនស្វ័យប្រវត្តិពេលអស់ម៉ោង)")
                : (isEn ? "Study Time (counts up)" : "រយៈពេលសិក្សា (រាប់ឡើង)")
            }
          >
            <Clock
              className="w-3 h-3 shrink-0"
              style={
                isUrgentCountdown || isWarningCountdown
                  ? undefined
                  : { color: 'var(--primary)' }
              }
            />
            {isCountdown && (
              <span className="hidden sm:inline text-[9px] font-bold uppercase tracking-wide opacity-80 leading-none">
                {isEn ? 'Left' : 'សល់'}
              </span>
            )}
            <span
              className="font-bold tabular-nums text-[11px] sm:text-xs tracking-wide leading-none"
              style={{
                fontVariantNumeric: 'tabular-nums',
                fontFeatureSettings: '"tnum" 1, "zero" 0',
                fontFamily:
                  "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif",
              }}
            >
              {formatDigitalTimer(displaySeconds)}
            </span>
          </div>

          {/* Retained Question ID (compact code shown cleanly; full debug ID on hover) */}
          <div 
            id="exercise-question-id-badge"
            data-full-id={effectiveQuestionId}
            className="hidden sm:flex items-center gap-1 px-2.5 py-1 sm:py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-mono text-xs font-bold shadow-2xs shrink-0"
            title={isEn ? `Question ID: ${effectiveQuestionId}` : `លេខសម្គាល់សំណួរ៖ ${effectiveQuestionId}`}
          >
            <span className="text-slate-400 dark:text-slate-500 text-[10px] font-semibold">ID:</span>
            <span className="text-slate-800 dark:text-slate-200">{compactQuestionId}</span>
          </div>

        </div>

      </div>
    </div>
  );
};
