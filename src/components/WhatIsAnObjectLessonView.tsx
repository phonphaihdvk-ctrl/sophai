import React, { useState, useEffect, useRef } from 'react';
import {
  Volume2,
  CheckCircle2,
  XCircle,
  BookOpen,
  HelpCircle,
  Sparkles,
  RotateCcw,
  Lock,
  Unlock,
  ArrowDown,
  ShieldCheck,
  ChevronRight,
  Layers,
  ClipboardCheck,
} from 'lucide-react';
import {
  OBJECT_LESSON_DATA,
  ObjectQuizItem,
  ObjectFillQuizItem,
} from '../data/whatIsAnObjectLesson';
import { speakEnglish } from '../utils/audio';

interface WhatIsAnObjectLessonViewProps {
  isKh: boolean;
  speechRate?: number;
  isCompleted?: boolean;
  isDeveloperBypass?: boolean;
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
  onCompleteLesson?: () => void;
  onStartTestQuiz?: () => void;
}

const CORE_PARTS_STYLES = [
  {
    labelEn: 'Subject',
    labelKh: 'ប្រធាន',
    example: 'She / I',
    card: 'border-sky-200/90 dark:border-sky-800/70 bg-sky-50/80 dark:bg-sky-950/35',
    label: 'text-sky-900 dark:text-sky-200',
    pill: 'bg-sky-200/80 dark:bg-sky-900/70 text-sky-950 dark:text-sky-100',
  },
  {
    labelEn: 'Action Verb',
    labelKh: 'កិរិយាសព្ទ',
    example: 'reads / likes',
    card: 'border-amber-200/90 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/35',
    label: 'text-amber-900 dark:text-amber-200',
    pill: 'bg-amber-200/80 dark:bg-amber-900/70 text-amber-950 dark:text-amber-100',
  },
  {
    labelEn: 'Object',
    labelKh: 'កម្មបទ',
    example: 'a book / him',
    card: 'border-rose-200/90 dark:border-rose-800/70 bg-rose-50/80 dark:bg-rose-950/35',
    label: 'text-rose-900 dark:text-rose-200',
    pill: 'bg-rose-200/80 dark:bg-rose-900/70 text-rose-950 dark:text-rose-100',
  },
  {
    labelEn: 'Complement (C)',
    labelKh: 'បំពេញន័យ',
    example: 'is happy',
    card: 'border-violet-200/90 dark:border-violet-800/70 bg-violet-50/80 dark:bg-violet-950/35',
    label: 'text-violet-900 dark:text-violet-200',
    pill: 'bg-violet-200/80 dark:bg-violet-900/70 text-violet-950 dark:text-violet-100',
  },
] as const;

const RULE_CARD_PALETTES = [
  {
    card: 'border-rose-200/90 dark:border-rose-800/70 bg-gradient-to-br from-rose-50/90 via-white to-pink-50/50 dark:from-slate-800/95 dark:to-rose-950/30',
    badge: 'bg-rose-200/90 dark:bg-rose-900/70 text-rose-950 dark:text-rose-100',
    kh: 'text-rose-700 dark:text-rose-300',
  },
  {
    card: 'border-emerald-200/90 dark:border-emerald-800/70 bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/50 dark:from-slate-800/95 dark:to-emerald-950/30',
    badge: 'bg-emerald-200/90 dark:bg-emerald-900/70 text-emerald-950 dark:text-emerald-100',
    kh: 'text-emerald-700 dark:text-emerald-300',
  },
  {
    card: 'border-sky-200/90 dark:border-sky-800/70 bg-gradient-to-br from-sky-50/90 via-white to-blue-50/50 dark:from-slate-800/95 dark:to-sky-950/30',
    badge: 'bg-sky-200/90 dark:bg-sky-900/70 text-sky-950 dark:text-sky-100',
    kh: 'text-sky-700 dark:text-sky-300',
  },
  {
    card: 'border-violet-200/90 dark:border-violet-800/70 bg-gradient-to-br from-violet-50/90 via-white to-purple-50/50 dark:from-slate-800/95 dark:to-violet-950/30',
    badge: 'bg-violet-200/90 dark:bg-violet-900/70 text-violet-950 dark:text-violet-100',
    kh: 'text-violet-700 dark:text-violet-300',
  },
] as const;

const COMPARISON_PALETTES = [
  {
    card: 'border-rose-200/90 dark:border-rose-800/70 bg-white/95 dark:bg-slate-800/90',
    pill: 'bg-rose-100/95 dark:bg-rose-900/60 text-rose-900 dark:text-rose-100 border-rose-200 dark:border-rose-700',
    audio: 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 hover:bg-rose-200/80',
  },
  {
    card: 'border-indigo-200/90 dark:border-indigo-800/70 bg-white/95 dark:bg-slate-800/90',
    pill: 'bg-indigo-100/95 dark:bg-indigo-900/60 text-indigo-900 dark:text-indigo-100 border-indigo-200 dark:border-indigo-700',
    audio: 'bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-200/80',
  },
  {
    card: 'border-teal-200/90 dark:border-teal-800/70 bg-white/95 dark:bg-slate-800/90',
    pill: 'bg-teal-100/95 dark:bg-teal-900/60 text-teal-900 dark:text-teal-100 border-teal-200 dark:border-teal-700',
    audio: 'bg-teal-100 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300 hover:bg-teal-200/80',
  },
  {
    card: 'border-amber-200/90 dark:border-amber-800/70 bg-white/95 dark:bg-slate-800/90',
    pill: 'bg-amber-100/95 dark:bg-amber-900/60 text-amber-900 dark:text-amber-100 border-amber-200 dark:border-amber-700',
    audio: 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 hover:bg-amber-200/80',
  },
] as const;

const COMPLEMENT_CARD_PALETTES = [
  'border-amber-200/90 dark:border-amber-800/70 bg-gradient-to-br from-amber-50/90 via-white to-yellow-50/50 dark:from-slate-800/95 dark:to-amber-950/30',
  'border-teal-200/90 dark:border-teal-800/70 bg-gradient-to-br from-teal-50/90 via-white to-emerald-50/50 dark:from-slate-800/95 dark:to-teal-950/30',
  'border-sky-200/90 dark:border-sky-800/70 bg-gradient-to-br from-sky-50/90 via-white to-indigo-50/50 dark:from-slate-800/95 dark:to-sky-950/30',
  'border-fuchsia-200/90 dark:border-fuchsia-800/70 bg-gradient-to-br from-fuchsia-50/90 via-white to-pink-50/50 dark:from-slate-800/95 dark:to-fuchsia-950/30',
] as const;

export const WhatIsAnObjectLessonView: React.FC<WhatIsAnObjectLessonViewProps> = ({
  isKh,
  speechRate = 1.0,
  isCompleted = false,
  isDeveloperBypass = false,
  scrollContainerRef,
  onCompleteLesson,
  onStartTestQuiz,
}) => {
  const totalSections = 4;
  const [activeTab, setActiveTab] = useState<'study' | 'quiz'>('study');
  const [revealedSections, setRevealedSections] = useState<number>(1);
  const [expandAllDev, setExpandAllDev] = useState<boolean>(false);
  const [reachedBottom, setReachedBottom] = useState<boolean>(false);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [lessonCompletedStep, setLessonCompletedStep] = useState<boolean>(false);
  const [justUnlockedQuiz, setJustUnlockedQuiz] = useState<boolean>(false);
  const [lockNotice, setLockNotice] = useState<boolean>(false);
  const bottomSentinelRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);

  // Instant-feedback Multiple Choice state
  const [mcAnswers, setMcAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});

  // Instant-feedback Fill-in-the-Blank state
  const [fillInputs, setFillInputs] = useState<Record<string, string>>({});
  const [fillChecked, setFillChecked] = useState<Record<string, boolean>>({});

  const visibleSectionCount = expandAllDev ? totalSections : revealedSections;
  const allSectionsRevealed = visibleSectionCount >= totalSections;

  // 2-Step Unlock Flow:
  // Step 1: Reveal final section + scroll to bottom -> unlocks "បញ្ចប់មេរៀន (Complete Lesson)"
  // Step 2: Click "បញ្ចប់មេរៀន" -> unlocks "ធ្វើលំហាត់ Quiz"
  // Developer / @phai_EDU bypasses both locks immediately and gets an "Expand All" toggle.
  const canCompleteLesson = isDeveloperBypass || (allSectionsRevealed && reachedBottom);
  const isQuizUnlocked = isDeveloperBypass || lessonCompletedStep;

  const handleRevealNextSection = () => {
    const nextCount = Math.min(totalSections, revealedSections + 1);
    setRevealedSections(nextCount);
    window.setTimeout(() => {
      sectionRefs.current[nextCount - 1]?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 60);
  };

  // Track scroll progress & bottom arrival ONLY once final section is revealed
  useEffect(() => {
    if (isDeveloperBypass || activeTab !== 'study' || !allSectionsRevealed) return;

    const sentinel = bottomSentinelRef.current;
    const scrollRoot = scrollContainerRef?.current || null;

    const checkScrollBottom = () => {
      if (scrollRoot) {
        const maxScroll = Math.max(1, scrollRoot.scrollHeight - scrollRoot.clientHeight);
        const pct = Math.min(100, Math.round((scrollRoot.scrollTop / maxScroll) * 100));
        setScrollProgress((prev) => (pct > prev ? pct : prev));
        if (scrollRoot.scrollTop + scrollRoot.clientHeight >= scrollRoot.scrollHeight - 28) {
          setReachedBottom(true);
          setScrollProgress(100);
          setLockNotice(false);
        }
      } else if (typeof window !== 'undefined') {
        const rect = sentinel?.getBoundingClientRect();
        if (rect && rect.top <= window.innerHeight + 12) {
          setReachedBottom(true);
          setScrollProgress(100);
          setLockNotice(false);
        }
      }
    };

    checkScrollBottom();

    let observer: IntersectionObserver | null = null;
    if (sentinel && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            setReachedBottom(true);
            setScrollProgress(100);
            setLockNotice(false);
          }
        },
        { root: scrollRoot, threshold: 0.1 }
      );
      observer.observe(sentinel);
    }

    if (scrollRoot) {
      scrollRoot.addEventListener('scroll', checkScrollBottom, { passive: true });
    } else if (typeof window !== 'undefined') {
      window.addEventListener('scroll', checkScrollBottom, { passive: true });
    }

    return () => {
      observer?.disconnect();
      if (scrollRoot) {
        scrollRoot.removeEventListener('scroll', checkScrollBottom);
      } else if (typeof window !== 'undefined') {
        window.removeEventListener('scroll', checkScrollBottom);
      }
    };
  }, [isDeveloperBypass, activeTab, scrollContainerRef, allSectionsRevealed]);

  const handleCompleteLessonStep = () => {
    if (!canCompleteLesson) return;
    setLessonCompletedStep(true);
    setJustUnlockedQuiz(true);
    setLockNotice(false);
    onCompleteLesson?.();
    window.setTimeout(() => setJustUnlockedQuiz(false), 2200);
  };

  const handleOpenQuizTab = () => {
    if (!isQuizUnlocked) {
      setLockNotice(true);
      bottomSentinelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setLockNotice(false);
    setActiveTab('quiz');
  };

  const mcItems: ObjectQuizItem[] = OBJECT_LESSON_DATA.quiz;
  const fillItems: ObjectFillQuizItem[] = OBJECT_LESSON_DATA.fillQuiz;
  const totalQuestions = mcItems.length + fillItems.length;

  const isFillCorrect = (item: ObjectFillQuizItem): boolean => {
    const val = (fillInputs[item.id] || '').trim().toLowerCase();
    return item.acceptedAnswers.some((ans) => ans.toLowerCase() === val);
  };

  const mcScore = mcItems.reduce(
    (acc, q) => acc + (mcAnswers[q.id] === q.correctKey ? 1 : 0),
    0
  );
  const fillScore = fillItems.reduce(
    (acc, q) => acc + (fillChecked[q.id] && isFillCorrect(q) ? 1 : 0),
    0
  );
  const totalAnswered =
    Object.keys(mcAnswers).length +
    fillItems.filter((item) => fillChecked[item.id]).length;
  const totalScore = mcScore + fillScore;

  const handleSelectMc = (questionId: string, key: 'A' | 'B' | 'C' | 'D') => {
    setMcAnswers((prev) => ({ ...prev, [questionId]: key }));
  };

  const handleCheckFill = (questionId: string) => {
    setFillChecked((prev) => ({ ...prev, [questionId]: true }));
  };

  const handleResetQuiz = () => {
    setMcAnswers({});
    setFillInputs({});
    setFillChecked({});
  };

  const renderHighlightedSentence = (sentence: string, highlight: string) => {
    if (!highlight) return <span>{sentence}</span>;
    const regex = new RegExp(`(\\b${highlight}\\b)`, 'i');
    const parts = sentence.split(regex);
    return (
      <span>
        {parts.map((part, idx) =>
          part.toLowerCase() === highlight.toLowerCase() ? (
            <span
              key={idx}
              className="mx-0.5 rounded-md bg-rose-200/90 dark:bg-rose-900/65 px-1.5 py-0.5 font-extrabold text-rose-900 dark:text-rose-100 ring-1 ring-rose-300/80 dark:ring-rose-700"
            >
              {part}
            </span>
          ) : (
            <span key={idx}>{part}</span>
          )
        )}
      </span>
    );
  };

  return (
    <div id="object-lesson-view" className="mx-auto max-w-3xl space-y-5 p-4 sm:p-6">
      {/* Header Card (Matches Pronoun Notebook Style with Warm Amber/Orange Highlight) */}
      <div className="rounded-2xl border border-amber-200/90 dark:border-amber-800/70 bg-gradient-to-br from-amber-50/90 via-white to-orange-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-amber-950/25 p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/90 dark:border-amber-700 bg-amber-100/90 dark:bg-amber-900/50 px-3 py-1 text-xs font-bold text-amber-900 dark:text-amber-200">
            <Sparkles className="h-3.5 w-3.5 text-amber-600 dark:text-amber-300" />
            <span>Beginner Grammar · Object Notebook</span>
          </span>
          <div className="flex items-center gap-2 flex-wrap">
            {isDeveloperBypass && (
              <>
                <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Developer Unlock</span>
                </span>
                {activeTab === 'study' && (
                  <button
                    type="button"
                    id="btn-object-dev-expand-all"
                    onClick={() => setExpandAllDev((prev) => !prev)}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                      expandAllDev
                        ? 'border-amber-300 bg-amber-100 text-amber-900 dark:border-amber-700 dark:bg-amber-900/50 dark:text-amber-200'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>
                      {expandAllDev
                        ? isKh
                          ? 'បង្ហាញតាមជំហាន'
                          : 'Step-by-Step'
                        : isKh
                        ? 'បង្ហាញទាំងអស់ (Expand All)'
                        : 'Expand All'}
                    </span>
                  </button>
                )}
              </>
            )}
            {isCompleted && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{isKh ? 'បានរៀនចប់' : 'Completed'}</span>
              </span>
            )}
          </div>
        </div>

        <h1 className="mt-3 text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex flex-wrap items-center gap-2">
          <span>What Is an</span>
          <span className="rounded-lg bg-amber-200/90 dark:bg-amber-800/70 px-2.5 py-0.5 text-amber-950 dark:text-amber-100 ring-1 ring-amber-300/90 dark:ring-amber-700">
            Object
          </span>
          <span>?</span>
        </h1>
        {isKh && (
          <p className="mt-1.5 font-khmer text-base font-semibold text-amber-900 dark:text-amber-300">
            {OBJECT_LESSON_DATA.titleKh}
          </p>
        )}

        <p className="mt-2 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
          {OBJECT_LESSON_DATA.summaryEn}
        </p>
        {isKh && (
          <p className="mt-1 font-khmer text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {OBJECT_LESSON_DATA.summaryKh}
          </p>
        )}

        {/* Study / Interactive Quiz Tabs with Scroll-to-Unlock Lock */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-amber-200/70 dark:border-slate-800 pt-4">
          <button
            type="button"
            id="btn-object-lesson-tab-study"
            onClick={() => setActiveTab('study')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition cursor-pointer ${
              activeTab === 'study'
                ? 'bg-amber-500 text-white shadow-xs hover:bg-amber-600'
                : 'bg-white/90 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-amber-200/80 dark:border-slate-700 hover:bg-amber-50 dark:hover:bg-slate-700'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>{isKh ? 'មេរៀនសង្ខេប (Study)' : 'Study Guide'}</span>
          </button>

          <button
            type="button"
            id="btn-object-lesson-tab-quiz"
            onClick={handleOpenQuizTab}
            title={
              isQuizUnlocked
                ? 'Open Interactive Quiz'
                : isKh
                ? 'សូមអូសអានមេរៀនដល់ខាងក្រោមជាមុនដើម្បីដោះសោ Quiz'
                : 'Scroll to the bottom of the lesson first to unlock the Quiz'
            }
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition ${
              !isQuizUnlocked
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 cursor-not-allowed'
                : activeTab === 'quiz'
                ? 'bg-indigo-600 text-white shadow-xs hover:bg-indigo-700 cursor-pointer'
                : 'bg-white/90 dark:bg-slate-800 text-indigo-800 dark:text-indigo-200 border border-indigo-200/90 dark:border-indigo-700 hover:bg-indigo-50 dark:hover:bg-slate-700 cursor-pointer'
            }`}
          >
            {isQuizUnlocked ? (
              <HelpCircle className="h-4 w-4" />
            ) : (
              <Lock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            )}
            <span>
              {isKh
                ? `លំហាត់មេរៀន (${totalQuestions} សំណួរ)`
                : `Lesson Practice (${totalQuestions} Questions)`}
            </span>
          </button>

          {!isQuizUnlocked && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 dark:text-amber-300">
              <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
              <span>
                {!canCompleteLesson
                  ? isKh
                    ? `ជំហានទី ១៖ អូសអានដល់ចុងមេរៀន (${scrollProgress}%) → ជំហានទី ២៖ ចុច បញ្ចប់មេរៀន`
                    : `Step 1: Scroll to bottom (${scrollProgress}%) → Step 2: Click Complete Lesson`
                  : isKh
                  ? 'ជំហានទី ២៖ ចុច «បញ្ចប់មេរៀន» ខាងក្រោមដើម្បីដោះសោ Quiz'
                  : 'Step 2: Click "Complete Lesson" below to unlock Quiz'}
              </span>
            </span>
          )}
        </div>

        {lockNotice && !isQuizUnlocked && (
          <div className="mt-3 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-100/80 dark:bg-amber-950/50 px-3.5 py-2 text-xs font-semibold text-amber-950 dark:text-amber-200 flex items-center gap-2">
            <Lock className="h-3.5 w-3.5 shrink-0" />
            <span>
              {!canCompleteLesson
                ? isKh
                  ? 'សូមអូសអានមេរៀនឱ្យដល់ខាងក្រោម រួចចុច «បញ្ចប់មេរៀន» ជាមុនសិន!'
                  : 'Please scroll to the bottom and click "Complete Lesson" first to unlock the Quiz!'
                : isKh
                ? 'សូមចុចប៊ូតុង «បញ្ចប់មេរៀន» ខាងក្រោមដើម្បីដោះសោលំហាត់ Quiz!'
                : 'Click "Complete Lesson" at the bottom to unlock the Quiz!'}
            </span>
          </div>
        )}
      </div>

      {activeTab === 'study' ? (
        <div className="space-y-5">
          {/* 1. Meaning & Core Sentence Pattern (Amber Header + 4 Color-Coded Role Chips) */}
          <section
            ref={(el) => {
              sectionRefs.current[0] = el;
            }}
            id="section-object-lesson-objective"
            className="rounded-2xl border border-amber-200/90 dark:border-amber-800/70 bg-gradient-to-br from-amber-50/75 via-white to-orange-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-amber-950/20 p-5 shadow-xs space-y-3 animate-in fade-in duration-300"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-amber-950 dark:text-amber-200 flex items-center gap-2">
                <span className="rounded-lg bg-amber-200/90 dark:bg-amber-800/70 px-2.5 py-0.5 text-amber-950 dark:text-amber-100">
                  1. Meaning &amp; Core Sentence Order
                </span>
              </h2>
              <span className="rounded-lg bg-slate-900 dark:bg-slate-800 px-2.5 py-1 font-mono text-xs font-bold text-amber-300 border border-slate-700">
                Sub + Verb + Object
              </span>
            </div>
            {isKh && (
              <p className="font-khmer text-xs font-semibold text-amber-800 dark:text-amber-300">
                {OBJECT_LESSON_DATA.objective.titleKh}
              </p>
            )}

            <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-100">
              {OBJECT_LESSON_DATA.objective.goalEn}
            </p>
            {isKh && (
              <p className="font-khmer text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {OBJECT_LESSON_DATA.objective.goalKh}
              </p>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              {CORE_PARTS_STYLES.map((part) => (
                <div
                  key={part.labelEn}
                  className={`rounded-xl border px-3 py-2.5 text-center shadow-2xs ${part.card}`}
                >
                  <div className={`text-xs font-extrabold ${part.label}`}>
                    {part.labelEn}
                    {isKh && (
                      <span className="block font-khmer text-[11px] font-medium opacity-80 mt-0.5">
                        {part.labelKh}
                      </span>
                    )}
                  </div>
                  <div className={`mt-1.5 inline-block rounded-md px-2 py-0.5 text-[11px] font-mono font-bold ${part.pill}`}>
                    {part.example}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 2. 4 Key Rules (Revealed at Step 2) */}
          {visibleSectionCount >= 2 && (
          <section
            ref={(el) => {
              sectionRefs.current[1] = el;
            }}
            className="rounded-2xl border border-indigo-200/90 dark:border-indigo-800/70 bg-gradient-to-b from-sky-50/55 via-white to-violet-50/50 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/25 p-5 shadow-xs space-y-3.5 animate-in fade-in slide-in-from-bottom-2 duration-300"
          >
            <div>
              <h2 className="text-base font-extrabold text-amber-950 dark:text-amber-200 flex items-center gap-2">
                <span className="rounded-lg bg-amber-200/90 dark:bg-amber-800/70 px-2.5 py-0.5 text-amber-950 dark:text-amber-100">
                  2. 4 Key Rules to Remember
                </span>
              </h2>
              {isKh && (
                <p className="mt-1 font-khmer text-xs font-semibold text-indigo-800 dark:text-indigo-300">
                  ក្បួនសំខាន់ៗទាំង ៤ ដែលត្រូវចងចាំ
                </p>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {OBJECT_LESSON_DATA.rules.map((rule, idx) => {
                const pal = RULE_CARD_PALETTES[idx % RULE_CARD_PALETTES.length];
                return (
                  <div
                    key={rule.id}
                    className={`rounded-xl border p-4 shadow-2xs space-y-1.5 ${pal.card}`}
                  >
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      <span className={`inline-block rounded-md px-2 py-0.5 text-xs ${pal.badge}`}>
                        {rule.titleEn}
                      </span>
                    </h3>
                    {isKh && (
                      <p className={`font-khmer text-xs font-semibold ${pal.kh}`}>
                        {rule.titleKh}
                      </p>
                    )}
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed pt-1">
                      {rule.descriptionEn}
                    </p>
                    {isKh && (
                      <p className="font-khmer text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {rule.descriptionKh}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
          )}

          {/* 3. Noun vs. Object Examples (Revealed at Step 3) */}
          {visibleSectionCount >= 3 && (
          <section
            ref={(el) => {
              sectionRefs.current[2] = el;
            }}
            className="rounded-2xl border border-rose-200/90 dark:border-rose-800/70 bg-gradient-to-br from-rose-50/70 via-white to-pink-50/45 dark:from-slate-900 dark:via-slate-900 dark:to-rose-950/25 p-5 shadow-xs space-y-3.5 animate-in fade-in slide-in-from-bottom-2 duration-300"
          >
            <div>
              <h2 className="text-base font-extrabold text-amber-950 dark:text-amber-200 flex items-center gap-2">
                <span className="rounded-lg bg-amber-200/90 dark:bg-amber-800/70 px-2.5 py-0.5 text-amber-950 dark:text-amber-100">
                  3. Noun vs. Object Examples
                </span>
              </h2>
              {isKh && (
                <p className="mt-1 font-khmer text-xs font-semibold text-rose-800 dark:text-rose-300">
                  ការប្រៀបធៀបរវាង Noun (នាម) និង Object (កម្មបទ)
                </p>
              )}
            </div>

            <div className="space-y-3">
              {OBJECT_LESSON_DATA.comparisons.map((cmp, idx) => {
                const pal = COMPARISON_PALETTES[idx % COMPARISON_PALETTES.length];
                return (
                  <div
                    key={cmp.id}
                    className={`rounded-xl border p-4 shadow-2xs space-y-1.5 ${pal.card}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            speakEnglish(cmp.sentence.replace(/\s*\/\s*/g, '. '), speechRate)
                          }
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition cursor-pointer shrink-0 ${pal.audio}`}
                          title="Listen to example"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                        <span className="text-base font-bold text-slate-900 dark:text-white">
                          {cmp.sentence}
                        </span>
                      </div>
                      <span className={`rounded-md border px-2.5 py-0.5 text-xs font-bold ${pal.pill}`}>
                        {cmp.patternEn}
                      </span>
                    </div>
                    {isKh && (
                      <p className="font-khmer text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                        {cmp.patternKh}
                      </p>
                    )}
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {cmp.noteEn}
                    </p>
                    {isKh && (
                      <p className="font-khmer text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {cmp.noteKh}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
          )}

          {/* 4. Note: Complement (C) — Revealed at Step 4 */}
          {visibleSectionCount >= 4 && (
          <section
            ref={(el) => {
              sectionRefs.current[3] = el;
            }}
            className="rounded-2xl border border-teal-200/90 dark:border-teal-800/70 bg-gradient-to-br from-teal-50/70 via-white to-emerald-50/45 dark:from-slate-900 dark:to-teal-950/25 p-5 shadow-xs space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-300"
          >
            <div>
              <h2 className="text-base font-extrabold text-amber-950 dark:text-amber-200 flex items-center gap-2">
                <span className="rounded-lg bg-amber-200/90 dark:bg-amber-800/70 px-2.5 py-0.5 text-amber-950 dark:text-amber-100">
                  4. {OBJECT_LESSON_DATA.complementNote.titleEn}
                </span>
              </h2>
              {isKh && (
                <p className="mt-1 font-khmer text-xs font-semibold text-teal-800 dark:text-teal-300">
                  {OBJECT_LESSON_DATA.complementNote.titleKh}
                </p>
              )}
              <p className="mt-1 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                {OBJECT_LESSON_DATA.complementNote.subtitleEn}
              </p>
              {isKh && (
                <p className="font-khmer text-xs text-slate-600 dark:text-slate-300">
                  {OBJECT_LESSON_DATA.complementNote.subtitleKh}
                </p>
              )}
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {OBJECT_LESSON_DATA.complementNote.items.map((item, idx) => (
                <div
                  key={item.num}
                  className={`rounded-xl border p-3.5 shadow-2xs ${COMPLEMENT_CARD_PALETTES[idx % COMPLEMENT_CARD_PALETTES.length]}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {item.num} {item.labelEn}
                    </div>
                    <button
                      type="button"
                      onClick={() => speakEnglish(item.example, speechRate)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/90 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 transition cursor-pointer shrink-0"
                      title="Listen"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {isKh && (
                    <div className="mt-0.5 font-khmer text-xs text-slate-600 dark:text-slate-300">
                      {item.labelKh}
                    </div>
                  )}
                  <div className="mt-2 rounded-lg bg-white/90 dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-700 px-2.5 py-1.5 text-xs font-bold text-slate-900 dark:text-white">
                    {item.example}
                    {isKh && (
                      <div className="mt-0.5 font-khmer font-normal text-[11px] text-slate-500 dark:text-slate-400">
                        {item.exampleKh}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
          )}

          {/* Progressive Reveal Next Button (shown while later sections remain locked) */}
          {!allSectionsRevealed && (
            <div className="rounded-2xl border border-amber-200/90 border-l-[3px] border-l-amber-400 dark:border-slate-700 dark:border-l-amber-400 bg-gradient-to-r from-amber-50/90 via-white to-indigo-50/70 dark:bg-none dark:bg-slate-800/90 p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 font-bold text-xs tabular-nums">
                  {visibleSectionCount}/{totalSections}
                </span>
                <div>
                  <div className="font-bold text-slate-900 dark:text-slate-100 font-khmer">
                    {isKh
                      ? `ផ្នែកបន្ទាប់៖ ${
                          visibleSectionCount === 1
                            ? '២. ក្បួនសំខាន់ៗទាំង ៤'
                            : visibleSectionCount === 2
                            ? '៣. ការប្រៀបធៀប Noun និង Object'
                            : '៤. សម្គាល់ Complement (C)'
                        }`
                      : `Up next: ${
                          visibleSectionCount === 1
                            ? '2. 4 Key Rules to Remember'
                            : visibleSectionCount === 2
                            ? '3. Noun vs. Object Examples'
                            : '4. Note: Complement (C)'
                        }`}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 font-khmer">
                    {isKh
                      ? 'ចុច «បន្ទាប់» ដើម្បីបើកផ្នែកបន្ទាប់នៃមេរៀន'
                      : 'Click Continue to reveal the next section'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                id="btn-object-next-section"
                onClick={handleRevealNextSection}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 active:scale-[0.98] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md shadow-amber-500/25 transition-all cursor-pointer font-khmer"
              >
                <span>{isKh ? 'បន្ទាប់' : 'Continue'}</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Bottom Scroll Sentinel + 2-Step Unlock Bar: Complete Lesson (Left) -> Start Quiz (Right) */}
          <div
            ref={bottomSentinelRef}
            id="object-lesson-bottom-sentinel"
            className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 shadow-xs transition-all duration-300 ${
              isQuizUnlocked
                ? 'border-emerald-300/90 dark:border-emerald-700 bg-gradient-to-r from-emerald-50/90 via-teal-50/70 to-sky-50/80 dark:from-emerald-950/35 dark:to-slate-900'
                : canCompleteLesson
                ? 'border-teal-300/90 dark:border-teal-700 bg-gradient-to-r from-teal-50/80 via-emerald-50/60 to-white dark:from-teal-950/30 dark:to-slate-900'
                : 'border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-slate-900'
            }`}
          >
            <div className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
              {isQuizUnlocked ? (
                <Unlock className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <Lock className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              )}
              <div>
                <strong className="text-slate-900 dark:text-white block">
                  {isQuizUnlocked
                    ? isKh
                      ? 'ដោះសោលំហាត់ Quiz រួចរាល់! សូមចាប់ផ្តើមធ្វើលំហាត់។'
                      : 'Quiz Unlocked — Ready to Practice!'
                    : canCompleteLesson
                    ? isKh
                      ? 'ជំហានទី ១ រួចរាល់! ចុច «បញ្ចប់មេរៀន» ដើម្បីដោះសោ Quiz។'
                      : 'Step 1 Done! Click "Complete Lesson" to unlock the Quiz.'
                    : isKh
                    ? 'អូសអានដល់ចុងមេរៀនដើម្បីបើកប៊ូតុង បញ្ចប់មេរៀន'
                    : 'Scroll to the bottom to enable "Complete Lesson"'}
                </strong>
                <span className="text-xs text-slate-600 dark:text-slate-300">
                  {isKh
                    ? `លំហាត់ ${totalQuestions} សំណួរ (ជ្រើសរើស + បំពេញចន្លោះ) ជាមួយលទ្ធផលភ្លាមៗ។`
                    : `${totalQuestions} questions (Multiple Choice + Fill-in-the-Blank) with instant feedback.`}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2.5 flex-wrap">
              {/* STEP 1 BUTTON (LEFT): Complete Lesson / បញ្ចប់មេរៀន */}
              <button
                type="button"
                id="btn-object-mark-complete"
                disabled={!canCompleteLesson}
                onClick={handleCompleteLessonStep}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all duration-500 ${
                  !canCompleteLesson
                    ? 'opacity-50 blur-[1px] pointer-events-none bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                    : lessonCompletedStep
                    ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-700 cursor-pointer'
                    : 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-md shadow-emerald-500/25 active:scale-[0.98] cursor-pointer'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {lessonCompletedStep
                    ? isKh
                      ? 'បានបញ្ចប់មេរៀន ✓'
                      : 'Lesson Completed ✓'
                    : isKh
                    ? 'បញ្ចប់មេរៀន'
                    : 'Complete Lesson'}
                </span>
              </button>

              {/* STEP 2 BUTTON (CENTER): Lesson Practice / លំហាត់មេរៀន */}
              <button
                type="button"
                id="btn-object-go-to-quiz"
                disabled={!isQuizUnlocked}
                onClick={handleOpenQuizTab}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all duration-500 ${
                  !isQuizUnlocked
                    ? 'opacity-55 bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                    : justUnlockedQuiz
                    ? 'bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-600 text-white shadow-lg shadow-indigo-500/35 ring-4 ring-indigo-300/70 dark:ring-indigo-600/60 scale-[1.03] cursor-pointer'
                    : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white shadow-md shadow-indigo-500/25 active:scale-[0.98] cursor-pointer'
                }`}
              >
                {isQuizUnlocked ? (
                  <HelpCircle className="h-4 w-4" />
                ) : (
                  <Lock className="h-3.5 w-3.5" />
                )}
                <span>{isKh ? 'លំហាត់មេរៀន' : 'Lesson Practice'}</span>
              </button>

              {onStartTestQuiz && (
                <button
                  type="button"
                  id="btn-object-start-test"
                  disabled={!isQuizUnlocked}
                  onClick={() => {
                    if (!isQuizUnlocked) return;
                    onStartTestQuiz();
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all duration-500 ${
                    !isQuizUnlocked
                      ? 'opacity-55 bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white shadow-md shadow-amber-500/25 active:scale-[0.98] cursor-pointer'
                  }`}
                >
                  {isQuizUnlocked ? (
                    <ClipboardCheck className="h-4 w-4" />
                  ) : (
                    <Lock className="h-3.5 w-3.5" />
                  )}
                  <span>{isKh ? 'ធ្វើតេស្ត' : 'Take Test'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* ==================== INTERACTIVE QUIZ TAB ==================== */
        <div className="space-y-5">
          {/* Live Score Bar */}
          <div className="rounded-2xl border border-indigo-200/90 dark:border-indigo-800/70 bg-gradient-to-r from-sky-50/90 via-indigo-50/80 to-violet-50/90 dark:from-slate-900 dark:to-indigo-950/40 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="rounded-xl bg-amber-200/90 dark:bg-amber-800/70 px-3 py-1 text-xs font-extrabold text-amber-950 dark:text-amber-100">
                Instant Feedback Quiz
              </span>
              <span className="text-sm font-bold text-indigo-950 dark:text-indigo-100 tabular-nums">
                {isKh ? 'ពិន្ទុ៖' : 'Score:'} {totalScore} / {totalQuestions}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                ({totalAnswered}/{totalQuestions} {isKh ? 'បានឆ្លើយ' : 'answered'})
              </span>
            </div>

            <button
              type="button"
              id="btn-object-quiz-reset"
              onClick={handleResetQuiz}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-bold text-indigo-900 dark:text-indigo-200 hover:bg-indigo-50 dark:hover:bg-slate-700 transition cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{isKh ? 'ធ្វើម្តងទៀត' : 'Reset Quiz'}</span>
            </button>
          </div>

          {/* Part A: Multiple-Choice Questions (7 Questions · Instant Feedback) */}
          <section className="space-y-3">
            <h2 className="text-sm font-extrabold text-amber-950 dark:text-amber-200 flex items-center gap-2">
              <span className="rounded-lg bg-amber-200/90 dark:bg-amber-800/70 px-2.5 py-0.5 text-amber-950 dark:text-amber-100">
                Part A · Multiple Choice ({mcItems.length})
              </span>
            </h2>

            {mcItems.map((q, index) => {
              const selected = mcAnswers[q.id];
              const isAnswered = Boolean(selected);
              const isRight = selected === q.correctKey;

              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-indigo-200/80 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 shadow-2xs space-y-3"
                >
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {index + 1}. {q.questionEn}
                    </div>
                    {isKh && (
                      <div className="font-khmer text-xs text-slate-600 dark:text-slate-300">
                        {q.questionKh}
                      </div>
                    )}
                    {q.highlightedWord && (
                      <div className="mt-1.5 inline-block rounded-lg bg-rose-50/90 dark:bg-slate-800 border border-rose-200/70 dark:border-slate-700 px-3 py-1 text-xs font-semibold text-slate-800 dark:text-slate-100">
                        {renderHighlightedSentence(q.sentence, q.highlightedWord)}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt) => {
                      const isThisSelected = selected === opt.key;
                      const isThisCorrect = opt.key === q.correctKey;

                      let btnClasses =
                        'border-indigo-200/80 dark:border-slate-700 bg-sky-50/55 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 hover:bg-indigo-50 dark:hover:bg-slate-800';
                      if (isAnswered) {
                        if (isThisCorrect) {
                          btnClasses =
                            'border-emerald-400 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-100 ring-1 ring-emerald-300';
                        } else if (isThisSelected && !isThisCorrect) {
                          btnClasses =
                            'border-rose-400 dark:border-rose-600 bg-rose-50 dark:bg-rose-950/50 text-rose-950 dark:text-rose-100';
                        } else {
                          btnClasses =
                            'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900 text-slate-500 dark:text-slate-400 opacity-75';
                        }
                      }

                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => handleSelectMc(q.id, opt.key)}
                          className={`rounded-xl border px-3 py-2.5 text-left transition cursor-pointer flex items-start gap-2 ${btnClasses}`}
                        >
                          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-violet-100 dark:bg-indigo-900/70 text-[11px] font-extrabold text-indigo-900 dark:text-indigo-200">
                            {opt.key}
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-bold leading-snug">{opt.en}</div>
                            {isKh && (
                              <div className="font-khmer text-[11px] opacity-80 mt-0.5">
                                {opt.kh}
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div
                      className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2 ${
                        isRight
                          ? 'border-indigo-200 dark:border-indigo-800 bg-indigo-50/90 dark:bg-indigo-950/50 text-indigo-950 dark:text-indigo-100'
                          : 'border-rose-200 dark:border-rose-800 bg-rose-50/90 dark:bg-rose-950/50 text-rose-950 dark:text-rose-100'
                      }`}
                    >
                      {isRight ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-0.5">
                        <div className="font-bold">
                          {isRight
                            ? isKh
                              ? 'ត្រឹមត្រូវ! (Correct!)'
                              : 'Correct!'
                            : isKh
                            ? `មិនទាន់ត្រឹមត្រូវទេ — ចម្លើយត្រឹមត្រូវគឺ ${q.correctKey}`
                            : `Not quite — correct answer is ${q.correctKey}`}
                        </div>
                        <div>{q.explanationEn}</div>
                        {isKh && <div className="font-khmer opacity-90">{q.explanationKh}</div>}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </section>

          {/* Part B: Fill-in-the-Blank Questions (4 Questions · Instant Feedback) */}
          <section className="space-y-3">
            <h2 className="text-sm font-extrabold text-amber-950 dark:text-amber-200 flex items-center gap-2">
              <span className="rounded-lg bg-amber-200/90 dark:bg-amber-800/70 px-2.5 py-0.5 text-amber-950 dark:text-amber-100">
                Part B · Fill in the Blank ({fillItems.length})
              </span>
            </h2>

            {fillItems.map((item, idx) => {
              const checked = Boolean(fillChecked[item.id]);
              const correct = checked && isFillCorrect(item);

              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-indigo-200/80 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 shadow-2xs space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md bg-violet-100/90 dark:bg-indigo-900/60 px-2 py-0.5 text-[11px] font-bold text-indigo-900 dark:text-indigo-200">
                      {mcItems.length + idx + 1}. {item.typeLabel}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {isKh ? item.hintKh : item.hintEn}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
                    {item.beforeBlank && <span>{item.beforeBlank}</span>}
                    <input
                      type="text"
                      value={fillInputs[item.id] || ''}
                      onChange={(e) => {
                        setFillInputs((prev) => ({ ...prev, [item.id]: e.target.value }));
                        if (fillChecked[item.id]) {
                          setFillChecked((prev) => ({ ...prev, [item.id]: false }));
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && (fillInputs[item.id] || '').trim()) {
                          handleCheckFill(item.id);
                        }
                      }}
                      placeholder="..."
                      aria-label={`Fill object blank ${idx + 1}`}
                      className="w-32 rounded-lg border-2 border-indigo-300 dark:border-indigo-700 bg-sky-50/80 dark:bg-slate-800 px-2.5 py-1 text-center text-sm font-bold text-indigo-950 dark:text-white focus:border-indigo-500 focus:outline-none"
                    />
                    <span>{item.afterBlank}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!(fillInputs[item.id] || '').trim()}
                      onClick={() => handleCheckFill(item.id)}
                      className="rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-45 px-3.5 py-1.5 text-xs font-bold text-white transition cursor-pointer"
                    >
                      {isKh ? 'ពិនិត្យចម្លើយ (Check)' : 'Check Answer'}
                    </button>
                  </div>

                  {checked && (
                    <div
                      className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2 ${
                        correct
                          ? 'border-indigo-200 dark:border-indigo-800 bg-indigo-50/90 dark:bg-indigo-950/50 text-indigo-950 dark:text-indigo-100'
                          : 'border-rose-200 dark:border-rose-800 bg-rose-50/90 dark:bg-rose-950/50 text-rose-950 dark:text-rose-100'
                      }`}
                    >
                      {correct ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-0.5">
                        <div className="font-bold">
                          {correct ? (
                            <span>{isKh ? 'ត្រឹមត្រូវ!' : 'Correct!'}</span>
                          ) : (
                            <span>
                              {isKh ? 'ចម្លើយត្រឹមត្រូវ៖ ' : 'Correct answer: '}
                              <span className="rounded bg-violet-100 dark:bg-indigo-900/70 px-1.5 py-0.5 font-extrabold text-indigo-900 dark:text-indigo-100">
                                {item.displayAnswer}
                              </span>
                            </span>
                          )}
                        </div>
                        <div>{item.explanationEn}</div>
                        {isKh && <div className="font-khmer opacity-90">{item.explanationKh}</div>}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </section>

          {/* Complete Lesson CTA */}
          {onCompleteLesson && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/30 p-4">
              <div className="text-xs sm:text-sm font-semibold text-emerald-950 dark:text-emerald-200">
                {totalAnswered === totalQuestions
                  ? isKh
                    ? `ល្អណាស់! អ្នកទទួលបាន ${totalScore}/${totalQuestions} ពិន្ទុ។`
                    : `Great job! You scored ${totalScore}/${totalQuestions}.`
                  : isKh
                  ? 'បញ្ចប់លំហាត់រួច ចុចប៊ូតុងនេះដើម្បីទទួល XP!'
                  : 'Finished practicing? Mark this Object lesson complete to earn XP!'}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  id="btn-object-quiz-complete"
                  onClick={onCompleteLesson}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-xs transition cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{isKh ? 'បញ្ចប់មេរៀន & ទទួល XP' : 'Complete Lesson & Claim XP'}</span>
                </button>
                {onStartTestQuiz && (
                  <button
                    type="button"
                    id="btn-object-quiz-footer-test"
                    onClick={onStartTestQuiz}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-xs transition cursor-pointer"
                  >
                    <ClipboardCheck className="h-4 w-4" />
                    <span>{isKh ? 'ធ្វើតេស្ត' : 'Take Test'}</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default WhatIsAnObjectLessonView;
