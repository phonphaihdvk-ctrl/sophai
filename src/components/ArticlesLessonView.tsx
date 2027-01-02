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
  MapPin,
  ArrowLeftRight,
  Ban,
  Users,
  Globe,
  Award,
  Music,
  Scale,
  ArrowUpRight,
  ChevronRight,
  Layers,
  ClipboardCheck,
} from 'lucide-react';
import {
  ARTICLES_LESSONS_BY_ID,
  ArticleLessonPartData,
  ArticleBlockTone,
  ArticleBlockIcon,
  ArticleMcQuizItem,
  ArticleFillQuizItem,
} from '../data/articlesLessons';
import { speakEnglish } from '../utils/audio';

interface ArticlesLessonViewProps {
  lessonId: ArticleLessonPartData['id'];
  isKh: boolean;
  speechRate?: number;
  isCompleted?: boolean;
  isDeveloperBypass?: boolean;
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
  onCompleteLesson?: () => void;
  onJumpToLessonId?: (lessonId: string) => void;
  onStartTestQuiz?: () => void;
}

const TONE_STYLES: Record<
  ArticleBlockTone,
  {
    section: string;
    titlePill: string;
    khTitle: string;
    icon: string;
    subCard: string;
    subBadge: string;
    formula: string;
    audioBtn: string;
    highlight: string;
  }
> = {
  amber: {
    section:
      'border border-amber-200/80 border-l-[3px] border-l-amber-400 dark:border-amber-800/70 dark:border-l-amber-500 bg-amber-50/65 dark:bg-slate-900',
    titlePill: 'bg-amber-200/85 dark:bg-amber-900/65 text-amber-950 dark:text-amber-100',
    khTitle: 'text-amber-800 dark:text-amber-300',
    icon: 'text-amber-600/65 dark:text-amber-400/70',
    subCard:
      'border border-amber-200/75 border-l-[3px] border-l-amber-400 dark:border-amber-800/60 dark:border-l-amber-500 bg-white/95 dark:bg-slate-800/90',
    subBadge: 'bg-amber-100 dark:bg-amber-900/60 text-amber-950 dark:text-amber-100',
    formula: 'bg-amber-100/80 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200 border-amber-200/80 dark:border-amber-800',
    audioBtn: 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 hover:bg-amber-200/80',
    highlight: 'bg-amber-200/90 dark:bg-amber-800/80 text-amber-950 dark:text-amber-100',
  },
  sky: {
    section:
      'border border-sky-200/80 border-l-[3px] border-l-sky-400 dark:border-sky-800/70 dark:border-l-sky-500 bg-sky-50/65 dark:bg-slate-900',
    titlePill: 'bg-sky-200/85 dark:bg-sky-900/65 text-sky-950 dark:text-sky-100',
    khTitle: 'text-sky-800 dark:text-sky-300',
    icon: 'text-sky-600/65 dark:text-sky-400/70',
    subCard:
      'border border-sky-200/75 border-l-[3px] border-l-sky-400 dark:border-sky-800/60 dark:border-l-sky-500 bg-white/95 dark:bg-slate-800/90',
    subBadge: 'bg-sky-100 dark:bg-sky-900/60 text-sky-950 dark:text-sky-100',
    formula: 'bg-sky-100/80 dark:bg-sky-950/70 text-sky-900 dark:text-sky-200 border-sky-200/80 dark:border-sky-800',
    audioBtn: 'bg-sky-100 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 hover:bg-sky-200/80',
    highlight: 'bg-sky-200/90 dark:bg-sky-800/80 text-sky-950 dark:text-sky-100',
  },
  pink: {
    section:
      'border border-pink-200/80 border-l-[3px] border-l-pink-400 dark:border-pink-800/70 dark:border-l-pink-500 bg-pink-50/65 dark:bg-slate-900',
    titlePill: 'bg-pink-200/85 dark:bg-pink-900/65 text-pink-950 dark:text-pink-100',
    khTitle: 'text-pink-800 dark:text-pink-300',
    icon: 'text-pink-600/65 dark:text-pink-400/70',
    subCard:
      'border border-pink-200/75 border-l-[3px] border-l-pink-400 dark:border-pink-800/60 dark:border-l-pink-500 bg-white/95 dark:bg-slate-800/90',
    subBadge: 'bg-pink-100 dark:bg-pink-900/60 text-pink-950 dark:text-pink-100',
    formula: 'bg-pink-100/80 dark:bg-pink-950/70 text-pink-900 dark:text-pink-200 border-pink-200/80 dark:border-pink-800',
    audioBtn: 'bg-pink-100 dark:bg-pink-950/70 text-pink-700 dark:text-pink-300 hover:bg-pink-200/80',
    highlight: 'bg-pink-200/90 dark:bg-pink-800/80 text-pink-950 dark:text-pink-100',
  },
  red: {
    section:
      'border border-red-200/85 border-l-[3px] border-l-red-400 dark:border-red-800/70 dark:border-l-red-500 bg-red-50/65 dark:bg-slate-900',
    titlePill: 'bg-red-200/85 dark:bg-red-900/65 text-red-950 dark:text-red-100',
    khTitle: 'text-red-800 dark:text-red-300',
    icon: 'text-red-600/65 dark:text-red-400/70',
    subCard:
      'border border-red-200/75 border-l-[3px] border-l-red-400 dark:border-red-800/60 dark:border-l-red-500 bg-white/95 dark:bg-slate-800/90',
    subBadge: 'bg-red-100 dark:bg-red-900/60 text-red-950 dark:text-red-100',
    formula: 'bg-red-100/80 dark:bg-red-950/70 text-red-900 dark:text-red-200 border-red-200/80 dark:border-red-800',
    audioBtn: 'bg-red-100 dark:bg-red-950/70 text-red-700 dark:text-red-300 hover:bg-red-200/80',
    highlight: 'bg-red-200/90 dark:bg-red-800/80 text-red-950 dark:text-red-100',
  },
  lavender: {
    section:
      'border border-violet-200/85 border-l-[3px] border-l-violet-400 dark:border-violet-800/70 dark:border-l-violet-500 bg-violet-50/65 dark:bg-slate-900',
    titlePill: 'bg-violet-200/85 dark:bg-violet-900/65 text-violet-950 dark:text-violet-100',
    khTitle: 'text-violet-800 dark:text-violet-300',
    icon: 'text-violet-600/65 dark:text-violet-400/70',
    subCard:
      'border border-violet-200/75 border-l-[3px] border-l-violet-400 dark:border-violet-800/60 dark:border-l-violet-500 bg-white/95 dark:bg-slate-800/90',
    subBadge: 'bg-violet-100 dark:bg-violet-900/60 text-violet-950 dark:text-violet-100',
    formula: 'bg-violet-100/80 dark:bg-violet-950/70 text-violet-900 dark:text-violet-200 border-violet-200/80 dark:border-violet-800',
    audioBtn: 'bg-violet-100 dark:bg-violet-950/70 text-violet-700 dark:text-violet-300 hover:bg-violet-200/80',
    highlight: 'bg-violet-200/90 dark:bg-violet-800/80 text-violet-950 dark:text-violet-100',
  },
  mint: {
    section:
      'border border-emerald-200/85 border-l-[3px] border-l-emerald-400 dark:border-emerald-800/70 dark:border-l-emerald-500 bg-emerald-50/65 dark:bg-slate-900',
    titlePill: 'bg-emerald-200/85 dark:bg-emerald-900/65 text-emerald-950 dark:text-emerald-100',
    khTitle: 'text-emerald-800 dark:text-emerald-300',
    icon: 'text-emerald-600/65 dark:text-emerald-400/70',
    subCard:
      'border border-emerald-200/75 border-l-[3px] border-l-emerald-400 dark:border-emerald-800/60 dark:border-l-emerald-500 bg-white/95 dark:bg-slate-800/90',
    subBadge: 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-950 dark:text-emerald-100',
    formula: 'bg-emerald-100/80 dark:bg-emerald-950/70 text-emerald-900 dark:text-emerald-200 border-emerald-200/80 dark:border-emerald-800',
    audioBtn: 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200/80',
    highlight: 'bg-emerald-200/90 dark:bg-emerald-800/80 text-emerald-950 dark:text-emerald-100',
  },
};

function renderBlockIcon(icon: ArticleBlockIcon, className: string) {
  switch (icon) {
    case 'pin':
      return <MapPin className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'compare':
      return <ArrowLeftRight className={className} />;
    case 'ban':
      return <Ban className={className} />;
    case 'users':
      return <Users className={className} />;
    case 'globe':
      return <Globe className={className} />;
    case 'award':
      return <Award className={className} />;
    case 'music':
      return <Music className={className} />;
    case 'scale':
      return <Scale className={className} />;
    case 'recap':
      return <RotateCcw className={className} />;
    default:
      return <CheckCircle2 className={className} />;
  }
}

export const ArticlesLessonView: React.FC<ArticlesLessonViewProps> = ({
  lessonId,
  isKh,
  speechRate = 1.0,
  isCompleted = false,
  isDeveloperBypass = false,
  scrollContainerRef,
  onCompleteLesson,
  onJumpToLessonId,
  onStartTestQuiz,
}) => {
  const data = ARTICLES_LESSONS_BY_ID[lessonId];
  const totalSections = data.sections.length;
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

  // Instant-feedback Quiz state
  const [mcAnswers, setMcAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [fillInputs, setFillInputs] = useState<Record<string, string>>({});
  const [fillChecked, setFillChecked] = useState<Record<string, boolean>>({});

  // Reset local state when switching between Part 1 / Part 2 / Part 3
  useEffect(() => {
    setActiveTab('study');
    setRevealedSections(1);
    setExpandAllDev(false);
    setReachedBottom(false);
    setScrollProgress(0);
    setLessonCompletedStep(false);
    setJustUnlockedQuiz(false);
    setLockNotice(false);
    setMcAnswers({});
    setFillInputs({});
    setFillChecked({});
    if (scrollContainerRef?.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [lessonId, scrollContainerRef]);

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

  // Scroll-to-unlock detection ONLY once final section is revealed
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
  }, [isDeveloperBypass, activeTab, scrollContainerRef, lessonId, allSectionsRevealed]);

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

  const mcItems: ArticleMcQuizItem[] = data.mcQuiz;
  const fillItems: ArticleFillQuizItem[] = data.fillQuiz;
  const totalQuestions = mcItems.length + fillItems.length;

  const isFillCorrect = (item: ArticleFillQuizItem): boolean => {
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

  const handleResetQuiz = () => {
    setMcAnswers({});
    setFillInputs({});
    setFillChecked({});
  };

  const renderHighlightedWords = (
    sentence: string,
    words: string[] | undefined,
    highlightClass: string
  ) => {
    if (!words || words.length === 0) return <span>{sentence}</span>;
    const escaped = words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const regex = new RegExp(`(\\b(?:${escaped.join('|')})\\b)`, 'g');
    const parts = sentence.split(regex);
    return (
      <span>
        {parts.map((part, idx) =>
          words.includes(part) ? (
            <span
              key={idx}
              className={`mx-0.5 inline-block rounded px-1.5 py-0.5 font-extrabold ${highlightClass}`}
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
    <div id={`articles-lesson-view-part-${data.part}`} className="mx-auto max-w-3xl space-y-5 p-4 sm:p-6">
      {/* Header Card (Amber/Orange Notebook Rules Highlight with 3px left border) */}
      <div className="rounded-2xl border border-amber-200/90 border-l-[3px] border-l-amber-400 dark:border-amber-800/70 dark:border-l-amber-500 bg-gradient-to-br from-amber-50/90 via-white to-orange-50/55 dark:from-slate-900 dark:via-slate-900 dark:to-amber-950/25 p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/90 dark:border-amber-700 bg-amber-100/90 dark:bg-amber-900/50 px-3 py-1 text-xs font-bold text-amber-900 dark:text-amber-200">
            <Sparkles className="h-3.5 w-3.5 text-amber-600/75 dark:text-amber-300/80" />
            <span>{data.levelLabelEn} · Articles Series ({data.part}/3)</span>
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
                    id={`btn-articles-p${data.part}-dev-expand-all`}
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
          <span>{data.titleEn.replace(/"The"/i, '')}</span>
          <span className="rounded-lg bg-amber-200/90 dark:bg-amber-800/70 px-2.5 py-0.5 text-amber-950 dark:text-amber-100 ring-1 ring-amber-300/90 dark:ring-amber-700">
            &ldquo;the&rdquo;
          </span>
        </h1>
        {isKh && (
          <p className="mt-1.5 font-khmer text-base font-semibold text-amber-900 dark:text-amber-300">
            {data.titleKh}
          </p>
        )}

        <p className="mt-2 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
          {data.summaryEn}
        </p>
        {isKh && (
          <p className="mt-1 font-khmer text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {data.summaryKh}
          </p>
        )}

        {/* Study Guide / Interactive Quiz Tabs with Scroll-to-Unlock Lock */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-amber-200/70 dark:border-slate-800 pt-4">
          <button
            type="button"
            id={`btn-articles-p${data.part}-tab-study`}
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
            id={`btn-articles-p${data.part}-tab-quiz`}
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
                ? 'bg-emerald-600 text-white shadow-xs hover:bg-emerald-700 cursor-pointer'
                : 'bg-white/90 dark:bg-slate-800 text-emerald-800 dark:text-emerald-200 border border-emerald-200/90 dark:border-emerald-700 hover:bg-emerald-50 dark:hover:bg-slate-700 cursor-pointer'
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
          {/* Quick Recap Box for Part 2 & Part 3 jump-in learners */}
          {data.recap && (
            <section
              id={`section-articles-p${data.part}-recap`}
              className="rounded-2xl border border-amber-200/85 border-l-[3px] border-l-amber-400 dark:border-amber-800/70 dark:border-l-amber-500 bg-amber-50/70 dark:bg-slate-900 p-4 shadow-xs space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {renderBlockIcon('recap', 'h-4 w-4 text-amber-600/65 dark:text-amber-400/70 shrink-0')}
                  <h2 className="text-sm font-extrabold text-amber-950 dark:text-amber-200">
                    {data.recap.titleEn}
                  </h2>
                </div>
                {onJumpToLessonId && data.recap.links.length > 0 && (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {data.recap.links.map((lnk) => (
                      <button
                        key={lnk.lessonId}
                        type="button"
                        onClick={() => onJumpToLessonId(lnk.lessonId)}
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-300/80 dark:border-amber-700 bg-white/90 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-slate-700 transition cursor-pointer"
                      >
                        <span>{isKh ? lnk.labelKh : lnk.labelEn}</span>
                        <ArrowUpRight className="h-3 w-3 opacity-70" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {isKh && (
                <p className="font-khmer text-xs font-semibold text-amber-800 dark:text-amber-300">
                  {data.recap.titleKh}
                </p>
              )}
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                {data.recap.bullets.map((b, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
                    <div>
                      <div>{b.en}</div>
                      {isKh && (
                        <div className="font-khmer text-[11px] text-slate-600 dark:text-slate-400">
                          {b.kh}
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Main Notebook Sections (Progressive Step-by-Step Reveal: Section 1 open, later sections behind "បន្ត / បន្ទាប់") */}
          {data.sections.slice(0, visibleSectionCount).map((section, sIdx) => {
            const st = TONE_STYLES[section.tone];
            return (
              <section
                key={section.id}
                ref={(el) => {
                  sectionRefs.current[sIdx] = el;
                }}
                id={`section-${section.id}`}
                className={`rounded-2xl p-5 shadow-xs space-y-3.5 animate-in fade-in slide-in-from-bottom-2 duration-300 ${st.section}`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {renderBlockIcon(section.icon, `h-4 w-4 shrink-0 ${st.icon}`)}
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                      <span className={`inline-block rounded-lg px-2.5 py-0.5 ${st.titlePill}`}>
                        {section.number}. {section.titleEn}
                      </span>
                    </h2>
                  </div>
                  {isKh && (
                    <p className={`font-khmer text-xs font-semibold ${st.khTitle}`}>
                      {section.titleKh}
                    </p>
                  )}
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed pt-0.5">
                    {section.introEn}
                  </p>
                  {isKh && (
                    <p className="font-khmer text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {section.introKh}
                    </p>
                  )}
                </div>

                <div
                  className={`grid gap-3 ${
                    section.subCards.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
                  }`}
                >
                  {section.subCards.map((card, cIdx) => {
                    const cardTone = TONE_STYLES[card.tone || section.tone];
                    return (
                      <div
                        key={cIdx}
                        className={`rounded-xl p-3.5 shadow-2xs space-y-2 flex flex-col justify-between ${cardTone.subCard}`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span
                                className={`inline-block rounded-md px-2 py-0.5 text-xs font-extrabold ${cardTone.subBadge}`}
                              >
                                {card.labelEn}
                              </span>
                              {isKh && (
                                <div className={`mt-1 font-khmer text-[11px] font-semibold ${cardTone.khTitle}`}>
                                  {card.labelKh}
                                </div>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                speakEnglish(
                                  card.exampleEn.replace(/\s*\(NOT.*?\)/gi, ''),
                                  speechRate
                                )
                              }
                              aria-label={`Listen to ${card.labelEn}`}
                              className={`p-1.5 rounded-lg transition cursor-pointer shrink-0 ${cardTone.audioBtn}`}
                              title="Listen"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          {card.formula && (
                            <div
                              className={`inline-block rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold ${cardTone.formula}`}
                            >
                              {card.formula}
                            </div>
                          )}

                          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                            {card.detailEn}
                          </p>
                          {isKh && (
                            <p className="font-khmer text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                              {card.detailKh}
                            </p>
                          )}
                        </div>

                        {/* Mint Green Example Strip inside Card */}
                        <div className="rounded-lg border border-emerald-200/80 border-l-[3px] border-l-emerald-400 dark:border-emerald-800/60 dark:border-l-emerald-500 bg-emerald-50/75 dark:bg-slate-900/85 px-2.5 py-2 text-xs">
                          <div className="font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                            {renderHighlightedWords(
                              card.exampleEn,
                              card.highlights,
                              cardTone.highlight
                            )}
                          </div>
                          {isKh && (
                            <div className="mt-0.5 font-khmer text-[11px] text-slate-600 dark:text-slate-400">
                              {card.exampleKh}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Optional Mint Green Summary Examples Block */}
                {section.exampleSummary && (
                  <div className="rounded-xl border border-emerald-200/90 border-l-[3px] border-l-emerald-400 dark:border-emerald-800/70 dark:border-l-emerald-500 bg-emerald-50/75 dark:bg-emerald-950/25 p-3.5 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-900 dark:text-emerald-200">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600/70 dark:text-emerald-400/70 shrink-0" />
                      <span>
                        {isKh ? section.exampleSummary.labelKh : section.exampleSummary.labelEn}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {section.exampleSummary.lines.map((line, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg bg-white/95 dark:bg-slate-900/85 border border-emerald-200/70 dark:border-emerald-800/60 px-3 py-2 flex items-start justify-between gap-2"
                        >
                          <div className="space-y-0.5 text-xs">
                            {line.badge && (
                              <span className="inline-block rounded bg-emerald-100 dark:bg-emerald-900/60 px-1.5 py-0.5 text-[10px] font-bold text-emerald-900 dark:text-emerald-200 mr-1.5">
                                {line.badge}
                              </span>
                            )}
                            <span className="font-bold text-slate-900 dark:text-white">
                              {renderHighlightedWords(
                                line.en,
                                line.highlights,
                                'bg-emerald-200/90 dark:bg-emerald-800/80 text-emerald-950 dark:text-emerald-100'
                              )}
                            </span>
                            {isKh && (
                              <div className="font-khmer text-[11px] text-slate-600 dark:text-slate-400">
                                {line.kh}
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => speakEnglish(line.en, speechRate)}
                            className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200/80 transition cursor-pointer shrink-0"
                            title="Listen"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            );
          })}

          {/* Progressive Reveal Next Button (shown while later sections remain locked) */}
          {!allSectionsRevealed && (() => {
            const nextSection = data.sections[visibleSectionCount];
            return (
              <div className="rounded-2xl border border-amber-200/90 border-l-[3px] border-l-amber-400 dark:border-slate-700 dark:border-l-amber-400 bg-gradient-to-r from-amber-50/90 via-white to-sky-50/70 dark:bg-none dark:bg-slate-800/90 p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
                <div className="flex items-center gap-2.5 text-xs sm:text-sm">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 font-bold text-xs tabular-nums">
                    {visibleSectionCount}/{totalSections}
                  </span>
                  <div>
                    <div className="font-bold text-slate-900 dark:text-slate-100 font-khmer">
                      {nextSection
                        ? isKh
                          ? `ផ្នែកបន្ទាប់៖ ${nextSection.number}. ${nextSection.titleKh}`
                          : `Up next: ${nextSection.number}. ${nextSection.titleEn}`
                        : isKh
                        ? 'ផ្នែកបន្ទាប់'
                        : 'Next Section'}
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
                  id={`btn-articles-p${data.part}-next-section`}
                  onClick={handleRevealNextSection}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 active:scale-[0.98] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md shadow-amber-500/25 transition-all cursor-pointer font-khmer"
                >
                  <span>{isKh ? 'បន្ទាប់' : 'Continue'}</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            );
          })()}

          {/* Bottom Scroll Sentinel + 2-Step Unlock Bar: Complete Lesson (Left) -> Start Quiz (Right) */}
          <div
            ref={bottomSentinelRef}
            id={`articles-p${data.part}-bottom-sentinel`}
            className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-l-[3px] p-4 shadow-xs transition-all duration-300 ${
              isQuizUnlocked
                ? 'border-emerald-200 border-l-emerald-500 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/35'
                : canCompleteLesson
                ? 'border-teal-200 border-l-teal-500 dark:border-teal-800 bg-teal-50/75 dark:bg-teal-950/30'
                : 'border-amber-200 border-l-amber-400 dark:border-amber-800 bg-amber-50/70 dark:bg-slate-900'
            }`}
          >
            <div className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
              {isQuizUnlocked ? (
                <Unlock className="h-5 w-5 text-emerald-600/80 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <Lock className="h-5 w-5 text-amber-600/80 dark:text-amber-400 shrink-0 mt-0.5" />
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
                    ? `លំហាត់ ${totalQuestions} សំណួរ (ជ្រើសរើស ${mcItems.length} + បំពេញចន្លោះ ${fillItems.length}) ជាមួយលទ្ធផលភ្លាមៗ។`
                    : `${totalQuestions} questions (${mcItems.length} MCQ + ${fillItems.length} Fill-in) with instant feedback.`}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2.5 flex-wrap">
              {/* STEP 1 BUTTON (LEFT): Complete Lesson / បញ្ចប់មេរៀន */}
              <button
                type="button"
                id={`btn-articles-p${data.part}-mark-complete`}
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
                id={`btn-articles-p${data.part}-go-to-quiz`}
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
                  id={`btn-articles-p${data.part}-start-test`}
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
        /* ==================== INTERACTIVE QUIZ TAB (16 QUESTIONS) ==================== */
        <div className="space-y-5">
          {/* Live Score Bar */}
          <div className="rounded-2xl border border-emerald-200/90 border-l-[3px] border-l-emerald-400 dark:border-emerald-800/70 bg-emerald-50/75 dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="rounded-xl bg-amber-200/90 dark:bg-amber-800/70 px-3 py-1 text-xs font-extrabold text-amber-950 dark:text-amber-100">
                Part {data.part} · Instant Feedback Quiz
              </span>
              <span className="text-sm font-bold text-emerald-950 dark:text-emerald-100 tabular-nums">
                {isKh ? 'ពិន្ទុ៖' : 'Score:'} {totalScore} / {totalQuestions}
              </span>
              <span className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                ({totalAnswered}/{totalQuestions} {isKh ? 'បានឆ្លើយ' : 'answered'})
              </span>
            </div>

            <button
              type="button"
              id={`btn-articles-p${data.part}-quiz-reset`}
              onClick={handleResetQuiz}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-bold text-emerald-900 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-slate-700 transition cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{isKh ? 'ធ្វើម្តងទៀត' : 'Reset Quiz'}</span>
            </button>
          </div>

          {/* Part A: Multiple-Choice Questions (11 Questions · Instant Feedback) */}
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
                  className="rounded-2xl border border-sky-200/80 border-l-[3px] border-l-sky-400 dark:border-slate-700 dark:border-l-sky-500 bg-white dark:bg-slate-900 p-4 shadow-2xs space-y-3"
                >
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {index + 1}. {q.promptEn}
                    </div>
                    {isKh && (
                      <div className="font-khmer text-xs text-slate-600 dark:text-slate-300">
                        {q.promptKh}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt) => {
                      const isThisSelected = selected === opt.key;
                      const isThisCorrect = opt.key === q.correctKey;

                      let btnClasses =
                        'border-sky-200/80 dark:border-slate-700 bg-sky-50/45 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 hover:bg-sky-100/70 dark:hover:bg-slate-800';
                      if (isAnswered) {
                        if (isThisCorrect) {
                          btnClasses =
                            'border-emerald-400 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-950/55 text-emerald-950 dark:text-emerald-100 ring-1 ring-emerald-300';
                        } else if (isThisSelected && !isThisCorrect) {
                          btnClasses =
                            'border-red-400 dark:border-red-600 bg-red-50 dark:bg-red-950/55 text-red-950 dark:text-red-100';
                        } else {
                          btnClasses =
                            'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900 text-slate-500 dark:text-slate-400 opacity-75';
                        }
                      }

                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() =>
                            setMcAnswers((prev) => ({ ...prev, [q.id]: opt.key }))
                          }
                          className={`rounded-xl border px-3 py-2.5 text-left transition cursor-pointer flex items-start gap-2 ${btnClasses}`}
                        >
                          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-violet-100 dark:bg-violet-900/70 text-[11px] font-extrabold text-violet-950 dark:text-violet-100">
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

                  {/* Mint Green Correct Feedback / Soft Red Retry Feedback */}
                  {isAnswered && (
                    <div
                      className={`rounded-xl border border-l-[3px] px-3.5 py-2.5 text-xs flex items-start gap-2 ${
                        isRight
                          ? 'border-emerald-200 border-l-emerald-500 dark:border-emerald-800 bg-emerald-50/90 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-100'
                          : 'border-red-200 border-l-red-500 dark:border-red-800 bg-red-50/90 dark:bg-red-950/50 text-red-950 dark:text-red-100'
                      }`}
                    >
                      {isRight ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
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

          {/* Part B: Fill-in-the-Blank Questions (5 Questions · Instant Feedback) */}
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
                  className="rounded-2xl border border-violet-200/80 border-l-[3px] border-l-violet-400 dark:border-slate-700 dark:border-l-violet-500 bg-white dark:bg-slate-900 p-4 shadow-2xs space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md bg-violet-100/90 dark:bg-violet-900/60 px-2 py-0.5 text-[11px] font-bold text-violet-950 dark:text-violet-100">
                      {mcItems.length + idx + 1}. {item.ruleTag}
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
                          setFillChecked((prev) => ({ ...prev, [item.id]: true }));
                        }
                      }}
                      placeholder="..."
                      aria-label={`Fill article blank ${idx + 1}`}
                      className="w-28 rounded-lg border-2 border-violet-300 dark:border-violet-700 bg-violet-50/70 dark:bg-slate-800 px-2.5 py-1 text-center text-sm font-bold text-violet-950 dark:text-white focus:border-violet-500 focus:outline-none"
                    />
                    <span>{item.afterBlank}</span>
                  </div>

                  <div>
                    <button
                      type="button"
                      disabled={!(fillInputs[item.id] || '').trim()}
                      onClick={() => setFillChecked((prev) => ({ ...prev, [item.id]: true }))}
                      className="rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 px-3.5 py-1.5 text-xs font-bold text-white transition cursor-pointer"
                    >
                      {isKh ? 'ពិនិត្យចម្លើយ (Check)' : 'Check Answer'}
                    </button>
                  </div>

                  {checked && (
                    <div
                      className={`rounded-xl border border-l-[3px] px-3.5 py-2.5 text-xs flex items-start gap-2 ${
                        correct
                          ? 'border-emerald-200 border-l-emerald-500 dark:border-emerald-800 bg-emerald-50/90 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-100'
                          : 'border-red-200 border-l-red-500 dark:border-red-800 bg-red-50/90 dark:bg-red-950/50 text-red-950 dark:text-red-100'
                      }`}
                    >
                      {correct ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-0.5">
                        <div className="font-bold">
                          {correct ? (
                            <span>{isKh ? 'ត្រឹមត្រូវ!' : 'Correct!'}</span>
                          ) : (
                            <span>
                              {isKh ? 'ចម្លើយត្រឹមត្រូវ៖ ' : 'Correct answer: '}
                              <span className="rounded bg-emerald-100 dark:bg-emerald-900/70 px-1.5 py-0.5 font-extrabold text-emerald-950 dark:text-emerald-100">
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
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 border-l-[3px] border-l-emerald-500 dark:border-emerald-800/70 bg-emerald-50/75 dark:bg-emerald-950/30 p-4">
              <div className="text-xs sm:text-sm font-semibold text-emerald-950 dark:text-emerald-200">
                {totalAnswered === totalQuestions
                  ? isKh
                    ? `ល្អណាស់! អ្នកទទួលបាន ${totalScore}/${totalQuestions} ពិន្ទុ។`
                    : `Great job! You scored ${totalScore}/${totalQuestions}.`
                  : isKh
                  ? 'បញ្ចប់លំហាត់រួច ចុចប៊ូតុងនេះដើម្បីទទួល XP!'
                  : 'Finished practicing? Mark this lesson complete to earn XP!'}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  id={`btn-articles-p${data.part}-quiz-complete`}
                  onClick={onCompleteLesson}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-xs transition cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{isKh ? 'បញ្ចប់មេរៀន & ទទួល XP' : 'Complete Lesson & Claim XP'}</span>
                </button>
                {onStartTestQuiz && (
                  <button
                    type="button"
                    id={`btn-articles-p${data.part}-quiz-footer-test`}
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

export default ArticlesLessonView;
