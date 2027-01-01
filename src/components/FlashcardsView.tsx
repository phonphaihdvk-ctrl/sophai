import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  RotateCw,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  Bookmark,
  BookmarkCheck,
  Layers,
  ArrowLeftRight,
  Search,
  X,
  Lock,
  ShieldCheck,
  BookOpen,
  Maximize2,
  Play,
} from 'lucide-react';
import { VocabItem, DifficultyLevel, UserProgress } from '../types';
import { getAllVocab } from '../utils/customContentStorage';
import {
  speakEnglish,
  subscribeAudioPrefs,
  getVoiceType,
  setVoiceType as persistVoiceType,
  getSpeechRate,
  setSpeechRate as persistSpeechRate,
} from '../utils/audio';
import { AudioControlWithPopover, VoiceType } from './AudioControlWithPopover';
import { RedCloseCircleButton } from './RedCloseCircleButton';
import { ExitConfirmationModal } from './ExitConfirmationModal';
import { resolveDisplayPhonetic } from '../utils/phonetics';
import { cleanAnimalKhmer } from '../utils/quizIllustrationResolver';
import {
  isAlwaysKhmerDomain,
  isNumberDomain,
  shouldDisplayKhmer,
} from '../utils/translationRules';
import { resolveVocabVisual } from '../utils/vocabVisualResolver';
import { isDeveloperTelegramIdentity } from '../utils/memberStorage';
import {
  ALL_SYNONYM_CONTRAST_ITEMS,
  SYNONYM_CONTRAST_PACKS,
  SynonymContrastItem,
  SynonymContrastPackMeta,
} from '../data/synonymContrastPacks';

interface FlashcardsViewProps {
  progress: UserProgress;
  currentLevel: DifficultyLevel;
  mode?: 'flashcards' | 'synonyms';
  onToggleMasterVocab: (vocabId: string) => void;
  onToggleSaveVocab: (vocabId: string) => void;
}

const CONTRAST_TONE_STYLES: Record<
  SynonymContrastItem['tone'],
  { box: string; pill: string; highlight: string }
> = {
  emerald: {
    box: 'border-emerald-200/85 border-l-[3px] border-l-emerald-400 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/30',
    pill: 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-900 dark:text-emerald-100 border-emerald-200/80 dark:border-emerald-700',
    highlight: 'bg-emerald-200/90 dark:bg-emerald-800/80 text-emerald-950 dark:text-emerald-100',
  },
  sky: {
    box: 'border-sky-200/85 border-l-[3px] border-l-sky-400 dark:border-sky-800/70 bg-sky-50/70 dark:bg-sky-950/30',
    pill: 'bg-sky-100 dark:bg-sky-900/60 text-sky-900 dark:text-sky-100 border-sky-200/80 dark:border-sky-700',
    highlight: 'bg-sky-200/90 dark:bg-sky-800/80 text-sky-950 dark:text-sky-100',
  },
  rose: {
    box: 'border-rose-200/85 border-l-[3px] border-l-rose-400 dark:border-rose-800/70 bg-rose-50/70 dark:bg-rose-950/30',
    pill: 'bg-rose-100 dark:bg-rose-900/60 text-rose-900 dark:text-rose-100 border-rose-200/80 dark:border-rose-700',
    highlight: 'bg-rose-200/90 dark:bg-rose-800/80 text-rose-950 dark:text-rose-100',
  },
  amber: {
    box: 'border-amber-200/85 border-l-[3px] border-l-amber-400 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30',
    pill: 'bg-amber-100 dark:bg-amber-900/60 text-amber-900 dark:text-amber-100 border-amber-200/80 dark:border-amber-700',
    highlight: 'bg-amber-200/90 dark:bg-amber-800/80 text-amber-950 dark:text-amber-100',
  },
  lavender: {
    box: 'border-violet-200/85 border-l-[3px] border-l-violet-400 dark:border-violet-800/70 bg-violet-50/70 dark:bg-violet-950/30',
    pill: 'bg-violet-100 dark:bg-violet-900/60 text-violet-900 dark:text-violet-100 border-violet-200/80 dark:border-violet-700',
    highlight: 'bg-violet-200/90 dark:bg-violet-800/80 text-violet-950 dark:text-violet-100',
  },
};

const PASTEL_KEYWORD_CHIPS = [
  'bg-amber-100/90 dark:bg-amber-900/55 text-amber-950 dark:text-amber-100 border-amber-200/90 dark:border-amber-700',
  'bg-sky-100/90 dark:bg-sky-900/55 text-sky-950 dark:text-sky-100 border-sky-200/90 dark:border-sky-700',
  'bg-violet-100/90 dark:bg-violet-900/55 text-violet-950 dark:text-violet-100 border-violet-200/90 dark:border-violet-700',
  'bg-rose-100/90 dark:bg-rose-900/55 text-rose-950 dark:text-rose-100 border-rose-200/90 dark:border-rose-700',
  'bg-emerald-100/90 dark:bg-emerald-900/55 text-emerald-950 dark:text-emerald-100 border-emerald-200/90 dark:border-emerald-700',
];

function getPosBadgeStyle(pos?: string): string {
  const p = (pos || 'noun').toLowerCase();
  if (p.includes('verb')) {
    return 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-200 border-emerald-200/90 dark:border-emerald-800';
  }
  if (p.includes('adj')) {
    return 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-200 border-amber-200/90 dark:border-amber-800';
  }
  if (p.includes('adv')) {
    return 'bg-teal-100 dark:bg-teal-950/70 text-teal-800 dark:text-teal-200 border-teal-200/90 dark:border-teal-800';
  }
  if (p.includes('noun')) {
    return 'bg-purple-100 dark:bg-purple-950/70 text-purple-800 dark:text-purple-200 border-purple-200/90 dark:border-purple-800';
  }
  return 'bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-sky-200 border-sky-200/90 dark:border-sky-800';
}

function isSynonymContrastItem(item: VocabItem): item is SynonymContrastItem {
  return 'packId' in item && 'contrastNoteEn' in item;
}

function extractHighlightKeywords(item: VocabItem): string[] {
  if (isSynonymContrastItem(item) && item.highlightKeywords.length > 0) {
    return item.highlightKeywords;
  }
  const base = item.english
    .replace(/\([^)]*\)/g, ' ')
    .split(/[/,·]+/)
    .flatMap((part) => part.trim().split(/\s+/))
    .map((w) => w.replace(/[^a-zA-Z'-]/g, '').trim())
    .filter((w) => w.length >= 2);
  return Array.from(new Set(base)).slice(0, 4);
}

function renderHighlightedSentence(
  sentence: string,
  keywords: string[],
  highlightClass: string
) {
  if (!sentence || keywords.length === 0) return <span>{sentence}</span>;
  const escaped = keywords
    .filter((k) => k.trim().length > 0)
    .map((k) => k.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (escaped.length === 0) return <span>{sentence}</span>;

  const regex = new RegExp(`(\\b(?:${escaped.join('|')})(?:s|es|ed|ing)?\\b)`, 'gi');
  const parts = sentence.split(regex);
  return (
    <span>
      {parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <span
            key={idx}
            className={`mx-0.5 inline-block rounded px-1.5 py-0.5 font-extrabold not-italic ${highlightClass}`}
          >
            {part}
          </span>
        ) : (
          <span key={idx}>{part}</span>
        )
      )}
    </span>
  );
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  progress,
  currentLevel,
  mode = 'flashcards',
  onToggleMasterVocab,
  onToggleSaveVocab,
}) => {
  const isSynonymsMode = mode === 'synonyms';
  const [allVocab, setAllVocab] = useState<VocabItem[]>(() => {
    try {
      return getAllVocab();
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      setAllVocab(getAllVocab());
    } catch (err) {
      console.warn('Flashcards vocab load notice:', err);
    }
  }, []);

  const userRole = progress.activeViewRole || progress.role || 'Student';
  const isDeveloperBypass =
    userRole.toLowerCase() === 'developer' ||
    isDeveloperTelegramIdentity({
      username: progress.userName,
      identifier: progress.userIdentifier || progress.email,
    });

  const [levelFilter, setLevelFilter] = useState<DifficultyLevel | 'all'>(currentLevel);
  const [activeFilter, setActiveFilter] = useState<'all' | 'saved' | 'unmastered'>('all');
  const [activeSynonymPackId, setActiveSynonymPackId] = useState<string>(
    SYNONYM_CONTRAST_PACKS[0].id
  );
  const [expandedPackIds, setExpandedPackIds] = useState<Record<string, boolean>>({
    [SYNONYM_CONTRAST_PACKS[0].id]: true,
  });
  const [synonymQuery, setSynonymQuery] = useState<string>('');
  const [viewedSynonymIds, setViewedSynonymIds] = useState<Record<string, boolean>>({});
  const [pulseDetailsBtn, setPulseDetailsBtn] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isExitConfirmOpen, setIsExitConfirmOpen] = useState<boolean>(false);
  const [failedVisualUrls, setFailedVisualUrls] = useState<Record<string, boolean>>({});

  // Khmer-first search ranking & accordion grouping for Synonyms mode
  const filteredSynonymPacks = useMemo(() => {
    const q = synonymQuery.trim().toLowerCase();
    const mapped: Array<{
      pack: SynonymContrastPackMeta;
      items: SynonymContrastItem[];
      khmerScore: number;
    }> = [];

    for (const pack of SYNONYM_CONTRAST_PACKS) {
      const packItems = ALL_SYNONYM_CONTRAST_ITEMS.filter(
        (item) => item.packId === pack.id
      );

      if (!q) {
        mapped.push({ pack, items: packItems, khmerScore: 0 });
        continue;
      }

      const khRootMatch =
        pack.khmerRootTitle.toLowerCase().includes(q) ||
        pack.subtitleKh.toLowerCase().includes(q);
      const khItemMatch = packItems.some(
        (it) =>
          it.khmerMeaning.toLowerCase().includes(q) ||
          it.contrastNoteKh.toLowerCase().includes(q) ||
          it.khmerClusterHeader.toLowerCase().includes(q)
      );
      const enMatch =
        pack.titleEn.toLowerCase().includes(q) ||
        pack.subtitleEn.toLowerCase().includes(q) ||
        packItems.some(
          (it) =>
            it.english.toLowerCase().includes(q) ||
            it.contrastNoteEn.toLowerCase().includes(q) ||
            Boolean(it.synonyms?.some((s) => s.toLowerCase().includes(q)))
        );

      if (!khRootMatch && !khItemMatch && !enMatch) continue;

      // Prioritize Khmer root match (0), then Khmer inner meaning (1), then English match (2)
      const score = khRootMatch ? 0 : khItemMatch ? 1 : 2;
      const matchingItems = khRootMatch
        ? packItems
        : packItems.filter(
            (it) =>
              it.khmerMeaning.toLowerCase().includes(q) ||
              it.contrastNoteKh.toLowerCase().includes(q) ||
              it.english.toLowerCase().includes(q) ||
              it.contrastNoteEn.toLowerCase().includes(q) ||
              Boolean(it.synonyms?.some((s) => s.toLowerCase().includes(q)))
          );

      mapped.push({
        pack,
        items: matchingItems.length > 0 ? matchingItems : packItems,
        khmerScore: score,
      });
    }

    return mapped.sort((a, b) => a.khmerScore - b.khmerScore);
  }, [synonymQuery]);

  const levelScopedVocab = useMemo(
    () => allVocab.filter((v) => levelFilter === 'all' || v.level === levelFilter),
    [allVocab, levelFilter]
  );

  const savedPool = useMemo(() => {
    const map = new Map<string, VocabItem>();
    [...allVocab, ...ALL_SYNONYM_CONTRAST_ITEMS].forEach((v) => {
      if (!map.has(v.id)) map.set(v.id, v);
    });
    return Array.from(map.values()).filter(
      (v) =>
        progress.savedVocabIds.includes(v.id) &&
        (levelFilter === 'all' || v.level === levelFilter || isSynonymContrastItem(v))
    );
  }, [allVocab, progress.savedVocabIds, levelFilter]);

  const filteredVocab: VocabItem[] = useMemo(() => {
    if (isSynonymsMode) {
      return ALL_SYNONYM_CONTRAST_ITEMS.filter(
        (item) => item.packId === activeSynonymPackId
      );
    }
    if (activeFilter === 'saved') {
      return savedPool;
    }
    if (activeFilter === 'unmastered') {
      return levelScopedVocab.filter((v) => !progress.masteredVocabIds.includes(v.id));
    }
    return levelScopedVocab;
  }, [
    isSynonymsMode,
    activeSynonymPackId,
    activeFilter,
    savedPool,
    levelScopedVocab,
    progress.masteredVocabIds,
  ]);

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);

  const safeIndex = Math.min(currentIndex, Math.max(0, filteredVocab.length - 1));
  const currentItem: VocabItem | undefined = filteredVocab[safeIndex];

  const isCurrentSynonym = Boolean(currentItem && isSynonymContrastItem(currentItem));
  const hasViewedCurrentDetails = Boolean(currentItem && viewedSynonymIds[currentItem.id]);
  const isNextLocked =
    isSynonymsMode &&
    isCurrentSynonym &&
    !isDeveloperBypass &&
    !hasViewedCurrentDetails;

  const handleEnterPackFullscreen = (packId: string, startIndex = 0) => {
    setActiveSynonymPackId(packId);
    setCurrentIndex(startIndex);
    setIsFlipped(false);
    setPulseDetailsBtn(false);
    setIsExitConfirmOpen(false);
    setIsFullscreen(true);
  };

  const handleRequestExitFullscreen = () => {
    if (isSynonymsMode) {
      setIsExitConfirmOpen(true);
    } else {
      setIsFullscreen(false);
    }
  };

  const handleRevealSynonymDetails = (itemId: string) => {
    setViewedSynonymIds((prev) => ({ ...prev, [itemId]: true }));
    setIsFlipped(true);
    setPulseDetailsBtn(false);
  };

  const handleNext = () => {
    if (isNextLocked) {
      setPulseDetailsBtn(true);
      window.setTimeout(() => setPulseDetailsBtn(false), 1200);
      return;
    }
    setIsFlipped(false);
    if (safeIndex < filteredVocab.length - 1) {
      setCurrentIndex(safeIndex + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  const handlePrev = () => {
    setIsFlipped(false);
    if (safeIndex > 0) {
      setCurrentIndex(safeIndex - 1);
    } else {
      setCurrentIndex(Math.max(0, filteredVocab.length - 1));
    }
  };

  // Fullscreen keyboard shortcuts (ESC triggers exit confirmation in Synonyms mode; Left/Right arrows step)
  useEffect(() => {
    if (!isFullscreen || isExitConfirmOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleRequestExitFullscreen();
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const [speechRate, setSpeechRate] = useState<number>(() => getSpeechRate());
  const [voiceType, setVoiceType] = useState<VoiceType>(() => getVoiceType());

  useEffect(() => {
    return subscribeAudioPrefs((prefs) => {
      setSpeechRate(prefs.rate);
      setVoiceType(prefs.voice);
    });
  }, []);

  const handleChangeSpeechRate = (rate: number) => {
    setSpeechRate(rate);
    persistSpeechRate(rate);
  };

  const handleChangeVoiceType = (nextVoice: VoiceType) => {
    setVoiceType(nextVoice);
    persistVoiceType(nextVoice);
  };

  const isEn = progress.appLanguage === 'en';
  const [showNumberKhmer, setShowNumberKhmer] = useState<boolean>(false);
  const prevAppLanguageRef = useRef(progress.appLanguage);

  useEffect(() => {
    if (prevAppLanguageRef.current !== progress.appLanguage) {
      prevAppLanguageRef.current = progress.appLanguage;
      setShowNumberKhmer(progress.appLanguage === 'kh');
    }
  }, [progress.appLanguage]);

  const isMastered = currentItem ? progress.masteredVocabIds.includes(currentItem.id) : false;
  const isSaved = currentItem ? progress.savedVocabIds.includes(currentItem.id) : false;
  const cardVisual = resolveVocabVisual(currentItem);
  const activeImgUrl = failedVisualUrls[cardVisual.url]
    ? cardVisual.fallbackUrl
    : cardVisual.url;
  const synonymItem =
    currentItem && isSynonymContrastItem(currentItem) ? currentItem : null;
  const activeTone = synonymItem
    ? CONTRAST_TONE_STYLES[synonymItem.tone]
    : CONTRAST_TONE_STYLES.emerald;
  const cardKeywords = currentItem ? extractHighlightKeywords(currentItem) : [];

  const isNumberCard = currentItem
    ? isNumberDomain({
        topicId: currentItem.topicId,
        english: currentItem.english,
        partOfSpeechKhmer: currentItem.partOfSpeechKhmer,
        itemId: currentItem.id,
      })
    : false;
  const isAlwaysKhmerCard = currentItem
    ? isAlwaysKhmerDomain({
        topicId: currentItem.topicId,
        english: currentItem.english,
        partOfSpeechKhmer: currentItem.partOfSpeechKhmer,
        itemId: currentItem.id,
      })
    : false;
  const displayCardKhmer = shouldDisplayKhmer({
    isNumberItem: isNumberCard,
    isAlwaysKhmer: isAlwaysKhmerCard,
    showNumberKhmer,
    showGeneralKhmer: !isEn,
  });

  const showBackKhmer = !isNumberCard || showNumberKhmer || !isEn;

  const getFurthestUnlockedForPack = (packItems: SynonymContrastItem[]): number => {
    if (isDeveloperBypass) return Math.max(0, packItems.length - 1);
    let idx = 0;
    while (idx < packItems.length && viewedSynonymIds[packItems[idx].id]) {
      idx += 1;
    }
    return Math.min(idx, Math.max(0, packItems.length - 1));
  };

  const furthestUnlockedIndex = useMemo(() => {
    if (isDeveloperBypass || !isSynonymsMode) {
      return Math.max(0, filteredVocab.length - 1);
    }
    let idx = 0;
    while (idx < filteredVocab.length && viewedSynonymIds[filteredVocab[idx].id]) {
      idx += 1;
    }
    return Math.min(idx, Math.max(0, filteredVocab.length - 1));
  }, [isDeveloperBypass, isSynonymsMode, filteredVocab, viewedSynonymIds]);

  const activePackMeta = useMemo(
    () => SYNONYM_CONTRAST_PACKS.find((p) => p.id === activeSynonymPackId),
    [activeSynonymPackId]
  );

  const progressPct =
    filteredVocab.length > 0
      ? Math.round(((safeIndex + 1) / filteredVocab.length) * 100)
      : 0;

  const renderNavButtons = (dockIdPrefix: string) => (
    <>
      <button
        id={`${dockIdPrefix}-prev`}
        type="button"
        onClick={handlePrev}
        className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" />
        <span className={isEn ? 'font-sans' : 'font-khmer'}>
          {isEn ? 'Previous' : 'ថយក្រោយ'}
        </span>
      </button>

      <button
        id={`${dockIdPrefix}-next`}
        type="button"
        disabled={isNextLocked}
        onClick={handleNext}
        title={
          isNextLocked
            ? isEn
              ? 'Click «មើលការបកស្រាយ និងលម្អិត» first to unlock Next'
              : 'សូមចុច «មើលការបកស្រាយ និងលម្អិត» ជាមុនសិន'
            : undefined
        }
        className={`flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
          isNextLocked
            ? 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-300/80 dark:border-slate-700 cursor-not-allowed opacity-80'
            : 'btn-accent-next text-white cursor-pointer active:scale-95'
        }`}
      >
        {isNextLocked && <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />}
        <span className={isEn ? 'font-sans' : 'font-khmer'}>
          {isNextLocked
            ? isEn
              ? 'Next (View Details First)'
              : 'បន្ទាប់ (មើលលម្អិតសិន)'
            : isEn
            ? 'Next'
            : 'បន្ទាប់'}
        </span>
        {!isNextLocked && <ChevronRight className="w-4 h-4" />}
      </button>
    </>
  );

  const renderCardStageContent = (inFullscreen: boolean) => (
    <>
      {/* Khmer Base-Meaning Cluster Header (Synonyms mode) */}
      {synonymItem && (
        <div
          id={inFullscreen ? 'fs-synonym-cluster-header' : 'synonym-cluster-header'}
          className={`rounded-2xl border p-3.5 shadow-2xs flex flex-wrap items-center justify-between gap-2.5 ${activeTone.box}`}
        >
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-700 px-3 py-1 text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white font-khmer shadow-2xs">
              <Layers className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
              <span>{synonymItem.khmerClusterHeader}</span>
            </span>
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {synonymItem.clusterTitleEn}
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {synonymItem.clusterWords.map((cw) => {
              const targetIdx = filteredVocab.findIndex(
                (v) => v.english.toLowerCase() === cw.toLowerCase()
              );
              const isCurrentWord =
                cw.toLowerCase() === synonymItem.english.toLowerCase();
              const isReachable =
                targetIdx >= 0 &&
                (isDeveloperBypass || targetIdx <= furthestUnlockedIndex);
              return (
                <button
                  key={cw}
                  type="button"
                  disabled={!isReachable}
                  onClick={() => {
                    if (!isReachable || targetIdx < 0) return;
                    setCurrentIndex(targetIdx);
                    setIsFlipped(false);
                  }}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold border transition ${
                    isCurrentWord
                      ? 'bg-violet-600 text-white border-violet-600 shadow-xs cursor-default'
                      : isReachable
                      ? 'bg-white/90 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-violet-50 cursor-pointer'
                      : 'bg-slate-100/80 dark:bg-slate-800/60 text-slate-400 dark:text-slate-500 border-slate-200/70 dark:border-slate-700/60 cursor-not-allowed'
                  }`}
                >
                  {!isReachable && <Lock className="w-2.5 h-2.5" />}
                  <span>{cw.toLowerCase()}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3D Flashcard Container */}
      {currentItem && (
        <div
          id={inFullscreen ? 'fs-interactive-flashcard' : 'interactive-flashcard'}
          onClick={() => {
            if (
              isSynonymsMode &&
              isCurrentSynonym &&
              !isDeveloperBypass &&
              !hasViewedCurrentDetails
            ) {
              setPulseDetailsBtn(true);
              window.setTimeout(() => setPulseDetailsBtn(false), 1200);
              return;
            }
            setIsFlipped(!isFlipped);
          }}
          className={`shrink-0 relative ${
            inFullscreen ? 'min-h-[380px] sm:min-h-[420px]' : 'min-h-[320px] sm:min-h-[360px]'
          } bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200/80 dark:border-slate-700/80 shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer p-5 sm:p-7 flex flex-col justify-between overflow-hidden`}
        >
          {/* Top Row: Level + Clear Part-of-Speech Badge + Action Icons */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                {currentItem.level}
              </span>
              <span
                id={inFullscreen ? 'fs-flashcard-pos-badge' : 'flashcard-pos-badge'}
                className={`px-2.5 py-1 rounded-full text-xs font-bold lowercase border ${getPosBadgeStyle(
                  currentItem.partOfSpeech
                )}`}
              >
                {synonymItem?.posDisplay || currentItem.partOfSpeech}
                {!isEn && currentItem.partOfSpeechKhmer
                  ? ` · ${currentItem.partOfSpeechKhmer}`
                  : ''}
              </span>
              {synonymItem && (
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${activeTone.pill}`}
                >
                  <ArrowLeftRight className="w-3 h-3" />
                  <span>
                    {isEn ? synonymItem.nuanceTagEn : synonymItem.nuanceTagKh}
                  </span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {isNumberCard && (
                <button
                  type="button"
                  id={inFullscreen ? 'fs-btn-flashcard-kh-toggle' : 'btn-flashcard-kh-toggle'}
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowNumberKhmer((prev) => !prev);
                  }}
                  className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                    showNumberKhmer
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/60 dark:border-emerald-700 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                  title={
                    showNumberKhmer ? 'Hide Khmer translation' : 'Show Khmer translation'
                  }
                >
                  {showNumberKhmer ? '🇰🇭 KH' : '🇬🇧 EN'}
                </button>
              )}

              <AudioControlWithPopover
                playButtonId={inFullscreen ? 'fs-btn-flashcard-audio' : 'btn-flashcard-audio'}
                align="right"
                stopPropagation
                speed={speechRate}
                onChangeSpeed={handleChangeSpeechRate}
                voice={voiceType}
                onChangeVoice={handleChangeVoiceType}
                onPlay={({ rate, voice }) =>
                  speakEnglish(currentItem.english, rate, voice)
                }
                title="Listen to pronunciation"
              />

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSaveVocab(currentItem.id);
                }}
                className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                  isSaved
                    ? 'border-amber-300 bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:border-amber-700'
                    : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-600'
                }`}
                title="Save word"
              >
                {isSaved ? (
                  <BookmarkCheck className="w-4 h-4" />
                ) : (
                  <Bookmark className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleMasterVocab(currentItem.id);
                }}
                className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                  isMastered
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:border-emerald-700'
                    : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-600'
                }`}
                title="Mark as Mastered"
              >
                <CheckCircle2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Card Middle: Front vs Back */}
          {!isFlipped ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center w-full my-auto py-2">
              <div className="text-left space-y-3 order-2 md:order-1 flex flex-col justify-center">
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                    {currentItem.english}
                  </div>
                  <AudioControlWithPopover
                    compact
                    speakerOnly
                    stopPropagation
                    playButtonId={
                      inFullscreen ? 'fs-btn-flashcard-word-audio' : 'btn-flashcard-word-audio'
                    }
                    speed={speechRate}
                    onChangeSpeed={handleChangeSpeechRate}
                    voice={voiceType}
                    onChangeVoice={handleChangeVoiceType}
                    onPlay={({ rate, voice }) =>
                      speakEnglish(currentItem.english, rate, voice)
                    }
                    title="Listen to pronunciation"
                  />
                </div>
                <div className="font-mono text-sm sm:text-base text-slate-500 dark:text-slate-400 font-medium">
                  {currentItem.phonetic}
                </div>
                {displayCardKhmer ? (
                  <div className="font-khmer text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 inline-block px-3 py-1 rounded-xl border border-emerald-200 dark:border-emerald-800/80 w-fit">
                    អានថា:{' '}
                    {resolveDisplayPhonetic(
                      currentItem.english,
                      currentItem.khmerPhonetic,
                      currentItem.phonetic
                    )}
                  </div>
                ) : (
                  <div className="font-mono text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 inline-block px-3 py-1 rounded-xl border border-emerald-200 dark:border-emerald-800/80 w-fit">
                    Pronunciation: {currentItem.phonetic}
                  </div>
                )}

                {synonymItem ? (
                  <div className="pt-1">
                    <button
                      id={inFullscreen ? 'fs-btn-synonym-view-details' : 'btn-synonym-view-details'}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRevealSynonymDetails(synonymItem.id);
                      }}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md transition-all cursor-pointer font-khmer ${
                        pulseDetailsBtn
                          ? 'bg-gradient-to-r from-amber-500 via-rose-500 to-violet-600 ring-4 ring-amber-300/80 scale-[1.03]'
                          : 'bg-gradient-to-r from-violet-600 via-indigo-600 to-sky-600 hover:from-violet-700 hover:to-sky-700 shadow-violet-500/25 active:scale-[0.98]'
                      }`}
                    >
                      <BookOpen className="w-4 h-4 shrink-0" />
                      <span>
                        {isEn
                          ? 'មើលការបកស្រាយ និងលម្អិត (View Details)'
                          : 'មើលការបកស្រាយ និងលម្អិត'}
                      </span>
                    </button>
                    {!hasViewedCurrentDetails && !isDeveloperBypass && (
                      <p className="mt-1.5 text-[11px] font-medium text-amber-700 dark:text-amber-300 font-khmer">
                        {isEn
                          ? 'Click this button to reveal meaning & unlock Next'
                          : 'សូមចុចប៊ូតុងនេះដើម្បីមើលការបកស្រាយ និងដោះសោ Next'}
                      </p>
                    )}
                  </div>
                ) : (
                  <div
                    className={`text-xs text-slate-400 dark:text-slate-400 pt-1 ${
                      !displayCardKhmer ? 'font-sans' : 'font-khmer'
                    }`}
                  >
                    {!displayCardKhmer
                      ? '(Click card to flip and view Khmer translation & examples)'
                      : '(ចុចលើកាតដើម្បីមើលការបកប្រែជាភាសាខ្មែរ និងឧទាហរណ៍)'}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-center order-1 md:order-2 w-full">
                <div className="w-full aspect-square max-w-[240px] mx-auto rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 my-1 relative group shadow-xs">
                  <img
                    src={activeImgUrl}
                    alt={cardVisual.alt}
                    onError={() => {
                      if (!failedVisualUrls[cardVisual.url]) {
                        setFailedVisualUrls((prev) => ({ ...prev, [cardVisual.url]: true }));
                      }
                    }}
                    className={`w-full h-full aspect-square ${
                      cardVisual.isIsolatedObject ? 'object-contain p-2' : 'object-cover'
                    } rounded-2xl select-none transition-transform duration-300 group-hover:scale-105`}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="my-auto space-y-3 animate-in fade-in duration-200 w-full max-w-xl mx-auto py-2">
              {(cardKeywords.length > 0 || synonymItem) && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mr-1">
                    {isEn ? 'Keywords:' : 'ពាក្យគន្លឹះ៖'}
                  </span>
                  {cardKeywords.map((kw, idx) => (
                    <span
                      key={kw}
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${
                        PASTEL_KEYWORD_CHIPS[idx % PASTEL_KEYWORD_CHIPS.length]
                      }`}
                    >
                      {kw}
                    </span>
                  ))}
                  {synonymItem?.contrastKeywords.map((ck) => (
                    <span
                      key={ck}
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${activeTone.pill}`}
                    >
                      {ck}
                    </span>
                  ))}
                </div>
              )}

              {synonymItem && (
                <div className={`rounded-xl border p-3 space-y-1 text-left ${activeTone.box}`}>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <ArrowLeftRight className="w-3.5 h-3.5 opacity-75" />
                      <span className="font-khmer">{synonymItem.khmerClusterHeader}</span>
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${activeTone.pill}`}
                    >
                      {synonymItem.nuanceTagEn}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    {renderHighlightedSentence(
                      synonymItem.contrastNoteEn,
                      synonymItem.highlightKeywords,
                      activeTone.highlight
                    )}
                  </p>
                  {showBackKhmer && (
                    <p className="font-khmer text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      {synonymItem.contrastNoteKh}
                    </p>
                  )}
                </div>
              )}

              {currentItem.posGroups && currentItem.posGroups.length > 0 ? (
                currentItem.posGroups.map((grp, gIdx) => (
                  <div
                    key={gIdx}
                    className="rounded-xl border border-indigo-200/80 border-l-[3px] border-l-indigo-400 dark:border-slate-700 dark:border-l-indigo-500 bg-indigo-50/45 dark:bg-slate-800/90 p-3.5 text-left space-y-2.5"
                  >
                    <div className="flex items-center justify-between border-b border-indigo-200/50 dark:border-slate-700/60 pb-1.5">
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-100/90 dark:bg-indigo-900/60 px-2 py-0.5 text-xs font-extrabold text-indigo-950 dark:text-indigo-100">
                        <span className="w-2 h-2 rounded-full bg-indigo-500" />
                        <span>
                          {showBackKhmer
                            ? `${grp.posKhmer} (${grp.pos})`
                            : grp.pos}
                        </span>
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200">
                        {isEn
                          ? `${grp.meanings.length} ${
                              grp.meanings.length > 1 ? 'definitions' : 'definition'
                            }`
                          : `${grp.meanings.length} និយមន័យ`}
                      </span>
                    </div>

                    <ul className="space-y-1.5">
                      {grp.meanings.map((sense, sIdx) => (
                        <li
                          key={sIdx}
                          className="flex items-start gap-2 text-xs sm:text-sm text-slate-900 dark:text-slate-100 leading-snug"
                        >
                          <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-indigo-600 text-white text-[10px] font-bold shrink-0 mt-0.5">
                            {sIdx + 1}
                          </span>
                          <div className="space-y-0.5">
                            {sIdx === 0 &&
                              (grp.definitionEn || currentItem.definitionEn) && (
                                <div className="font-semibold font-sans text-slate-800 dark:text-slate-100">
                                  {grp.definitionEn || currentItem.definitionEn}
                                </div>
                              )}
                            {showBackKhmer && (
                              <div className="font-semibold font-khmer text-indigo-800 dark:text-indigo-300">
                                {sense}
                              </div>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>

                    {(grp.exampleEn || (showBackKhmer && grp.exampleKh)) && (
                      <div className="rounded-xl border border-emerald-200/80 border-l-[3px] border-l-emerald-400 dark:border-emerald-800/60 dark:border-l-emerald-500 bg-emerald-50/80 dark:bg-slate-900/85 px-3 py-2.5 text-xs space-y-1">
                        {grp.exampleEn && (
                          <div className="flex items-center justify-between gap-2 text-slate-900 dark:text-white font-semibold">
                            <span className="leading-relaxed">
                              {renderHighlightedSentence(
                                grp.exampleEn,
                                cardKeywords,
                                activeTone.highlight
                              )}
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
                              onPlay={({ rate, voice }) =>
                                speakEnglish(grp.exampleEn!, rate, voice)
                              }
                              title="Listen to example sentence"
                            />
                          </div>
                        )}
                        {showBackKhmer && grp.exampleKh && (
                          <div className="font-khmer text-slate-600 dark:text-slate-300 leading-relaxed">
                            {grp.exampleKh}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-indigo-200/80 border-l-[3px] border-l-indigo-400 dark:border-slate-700 dark:border-l-indigo-500 bg-indigo-50/45 dark:bg-slate-800/90 p-4 text-left space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 dark:bg-indigo-900/60 text-indigo-900 dark:text-indigo-100">
                      {showBackKhmer
                        ? `${currentItem.partOfSpeechKhmer} (${synonymItem?.posDisplay || currentItem.partOfSpeech})`
                        : synonymItem?.posDisplay || currentItem.partOfSpeech}
                    </span>
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      {currentItem.phonetic}
                    </span>
                  </div>

                  {currentItem.definitionEn && (
                    <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white font-sans">
                      {currentItem.definitionEn}
                    </div>
                  )}

                  {showBackKhmer && (
                    <div className="rounded-lg bg-white/90 dark:bg-slate-900/75 border border-indigo-200/70 dark:border-indigo-800/60 px-3 py-2 text-base sm:text-lg font-extrabold text-indigo-800 dark:text-indigo-200 font-khmer">
                      {cleanAnimalKhmer(currentItem.khmerMeaning, currentItem.english)}
                    </div>
                  )}

                  {(currentItem.exampleEn ||
                    (showBackKhmer && currentItem.exampleKh)) && (
                    <div className="rounded-xl border border-emerald-200/80 border-l-[3px] border-l-emerald-400 dark:border-emerald-800/60 dark:border-l-emerald-500 bg-emerald-50/80 dark:bg-slate-900/85 px-3 py-2.5 text-xs space-y-1">
                      {currentItem.exampleEn && (
                        <div className="flex items-center justify-between gap-2 text-slate-900 dark:text-white font-semibold">
                          <span className="leading-relaxed">
                            {renderHighlightedSentence(
                              currentItem.exampleEn,
                              cardKeywords,
                              activeTone.highlight
                            )}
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
                            onPlay={({ rate, voice }) =>
                              speakEnglish(currentItem.exampleEn!, rate, voice)
                            }
                            title="Listen to example sentence"
                          />
                        </div>
                      )}
                      {showBackKhmer && currentItem.exampleKh && (
                        <div className="font-khmer text-slate-600 dark:text-slate-300 leading-relaxed">
                          {currentItem.exampleKh}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Bottom Row: Flip prompt */}
          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400 font-medium pt-4 border-t border-slate-100 dark:border-slate-800">
            <RotateCw className="w-3.5 h-3.5" />
            <span className={isEn ? 'font-sans' : 'font-khmer'}>
              {isFlipped
                ? isEn
                  ? 'Click card to return to front'
                  : 'ចុចលើប័ណ្ណដើម្បីត្រឡប់ទៅមុខ'
                : synonymItem && !hasViewedCurrentDetails && !isDeveloperBypass
                ? isEn
                  ? 'Click «មើលការបកស្រាយ និងលម្អិត» above to unlock'
                  : 'ចុច «មើលការបកស្រាយ និងលម្អិត» ខាងលើដើម្បីមើល'
                : isEn
                ? 'Click card to flip'
                : 'Click card to flip / ត្រឡប់ប័ណ្ណ'}
            </span>
          </div>
        </div>
      )}
    </>
  );

  return (
    <div className="max-w-2xl lg:max-w-3xl mx-auto space-y-5">
      {!isSynonymsMode ? (
        /* ==================== FLASHCARDS MODE ==================== */
        <>
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs">
                {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      setLevelFilter(lvl);
                      setCurrentIndex(0);
                      setIsFlipped(false);
                    }}
                    className={`px-2.5 py-1 rounded-lg font-medium transition-all capitalize cursor-pointer ${
                      levelFilter === lvl
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs font-semibold'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 text-xs flex-wrap">
                <button
                  type="button"
                  id="btn-flashcards-filter-all"
                  onClick={() => {
                    setActiveFilter('all');
                    setCurrentIndex(0);
                    setIsFlipped(false);
                  }}
                  className={`px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                    activeFilter === 'all'
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 font-semibold'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  All ({levelScopedVocab.length})
                </button>
                <button
                  type="button"
                  id="btn-flashcards-filter-saved"
                  onClick={() => {
                    setActiveFilter('saved');
                    setCurrentIndex(0);
                    setIsFlipped(false);
                  }}
                  className={`px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                    activeFilter === 'saved'
                      ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200 font-semibold'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  Saved{savedPool.length > 0 ? ` (${savedPool.length})` : ''}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 flex-wrap text-xs text-slate-500 dark:text-slate-400 font-medium pt-2 border-t border-slate-100 dark:border-slate-800">
              <span>
                {filteredVocab.length > 0
                  ? `Card ${safeIndex + 1} of ${filteredVocab.length}`
                  : 'Card 0 of 0'}
              </span>
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className={isEn ? 'font-sans' : 'font-khmer'}>
                  {isEn
                    ? 'Click card to flip and view definitions'
                    : 'ចុចលើប័ណ្ណដើម្បីត្រឡប់មើលអត្ថន័យ'}
                </span>
                {filteredVocab.length > 0 && (
                  <button
                    id="btn-flashcard-fullscreen"
                    type="button"
                    onClick={() => setIsFullscreen(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 text-[11px] font-bold text-indigo-700 dark:text-indigo-200 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition cursor-pointer"
                    title={isEn ? 'Open Fullscreen Study' : 'បើករបៀបសិក្សាពេញអេក្រង់'}
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span className="font-khmer">
                      {isEn ? 'Fullscreen' : 'ពេញអេក្រង់'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {filteredVocab.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center max-w-md mx-auto space-y-4">
              <Layers className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
              <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                No Flashcards Match Filters
              </h3>
              <p
                className={`text-xs text-slate-500 dark:text-slate-400 ${
                  isEn ? 'font-sans' : 'font-khmer'
                }`}
              >
                {isEn
                  ? 'No vocabulary items found in this filter. Please change your filter options above.'
                  : 'មិនមានពាក្យនៅក្នុងតម្រងនេះទេ។ សូមផ្លាស់ប្តូរតម្រងខាងលើ។'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setLevelFilter('all');
                  setActiveFilter('all');
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
              >
                {isEn ? 'Reset Filters' : 'Reset Filters / មើលពាក្យទាំងអស់'}
              </button>
            </div>
          ) : (
            <div
              id="flashcard-stage-container"
              className="relative flex flex-col md:max-h-[calc(100dvh-14.5rem)] min-[1440px]:max-h-none"
            >
              <div className="flex-1 min-h-0 md:overflow-y-auto min-[1440px]:overflow-visible space-y-3 pb-3 md:px-1 md:pt-0.5">
                {renderCardStageContent(false)}
              </div>

              <div
                id="flashcard-sticky-nav"
                className="shrink-0 sticky bottom-0 z-20 flex items-center justify-between gap-3 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-2.5 border border-slate-200/90 dark:border-slate-700/80 shadow-lg"
              >
                {renderNavButtons('btn-flashcard')}
              </div>
            </div>
          )}
        </>
      ) : (
        /* ==================== SYNONYMS (WORD CONTRAST) ACCORDION DIRECTORY ==================== */
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          {/* Header + Khmer-First Search Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="inline-flex items-center gap-2 text-sm font-extrabold text-violet-900 dark:text-violet-200">
                <ArrowLeftRight className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />
                <span className="font-khmer">
                  {isEn ? 'Khmer Root Word-Contrast Packs' : 'កញ្ចប់ប្រៀបធៀប៖'}
                </span>
                {isDeveloperBypass && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:text-indigo-300">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Dev Unlock</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-khmer">
                {isEn
                  ? 'Click any Khmer root pack below to enter Fullscreen study mode.'
                  : 'ចុចលើកញ្ចប់ពាក្យខ្មែរខាងក្រោម ដើម្បីចូលសិក្សាពេញអេក្រង់ភ្លាមៗ។'}
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-violet-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="input-synonyms-search"
                type="text"
                value={synonymQuery}
                onChange={(e) => setSynonymQuery(e.target.value)}
                placeholder={
                  isEn
                    ? 'Search Khmer root or word (e.g. ទទួល, accept)...'
                    : 'ស្វែងរកតាមឫសខ្មែរ ឬពាក្យ (ឧ. ទទួល, បដិសេធ, accept)...'
                }
                aria-label="Search Khmer root packs and synonym words"
                className="w-full pl-8 pr-8 py-2 rounded-xl border border-violet-200 dark:border-slate-700 bg-violet-50/45 dark:bg-slate-800 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-violet-400 focus:outline-none font-khmer"
              />
              {synonymQuery && (
                <button
                  type="button"
                  onClick={() => setSynonymQuery('')}
                  aria-label="Clear synonym search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Expandable / Collapsible (Accordion) Scrollable List of Khmer Root Packs */}
          {filteredSynonymPacks.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-8 text-center space-y-3">
              <ArrowLeftRight className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
              <div className="text-sm font-bold text-slate-800 dark:text-slate-100 font-khmer">
                {isEn
                  ? `No Khmer root packs match "${synonymQuery}"`
                  : `មិនមានកញ្ចប់ពាក្យត្រូវនឹង "${synonymQuery}" ទេ`}
              </div>
              <button
                type="button"
                onClick={() => setSynonymQuery('')}
                className="px-4 py-1.5 rounded-xl bg-violet-600 text-white text-xs font-bold cursor-pointer"
              >
                {isEn ? 'Clear Search' : 'សម្អាតការស្វែងរក'}
              </button>
            </div>
          ) : (
            <div
              id="synonyms-pack-accordion"
              className="max-h-[58vh] overflow-y-auto space-y-2.5 pr-1"
            >
              {filteredSynonymPacks.map(({ pack, items }) => {
                const fullPackItems = ALL_SYNONYM_CONTRAST_ITEMS.filter(
                  (it) => it.packId === pack.id
                );
                const isExpanded =
                  Boolean(synonymQuery.trim()) || Boolean(expandedPackIds[pack.id]);
                const packTone = CONTRAST_TONE_STYLES[pack.tone];
                const furthestIdx = getFurthestUnlockedForPack(fullPackItems);
                const completedCount = fullPackItems.filter(
                  (it) => viewedSynonymIds[it.id]
                ).length;

                return (
                  <div
                    key={pack.id}
                    id={`accordion-pack-${pack.id}`}
                    className={`rounded-2xl border transition-all overflow-hidden ${packTone.box}`}
                  >
                    {/* Accordion Header Row */}
                    <div className="p-3 sm:p-3.5 flex items-center justify-between gap-2.5">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-label={`Toggle ${pack.khmerRootTitle}`}
                        onClick={() =>
                          setExpandedPackIds((prev) => ({
                            ...prev,
                            [pack.id]: !prev[pack.id],
                          }))
                        }
                        className="p-1.5 rounded-lg bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-white transition cursor-pointer shrink-0"
                      >
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </button>

                      {/* Clicking the Khmer pack enters Fullscreen study mode immediately */}
                      <button
                        id={`btn-synonym-pack-${pack.id}`}
                        type="button"
                        onClick={() => handleEnterPackFullscreen(pack.id, 0)}
                        className="flex-1 min-w-0 text-left flex items-center justify-between gap-3 cursor-pointer group"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white font-khmer group-hover:text-violet-700 dark:group-hover:text-violet-300 transition-colors">
                              {pack.khmerRootTitle}
                            </span>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-bold tabular-nums ${packTone.pill}`}
                            >
                              {isEn
                                ? `${fullPackItems.length} words`
                                : `${fullPackItems.length} ពាក្យ`}
                            </span>
                            {completedCount > 0 && (
                              <span className="rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:text-emerald-200 tabular-nums">
                                {completedCount}/{fullPackItems.length} ✓
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300 font-khmer truncate">
                            {isEn ? pack.subtitleEn : pack.subtitleKh}
                          </p>
                        </div>

                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 group-hover:bg-violet-700 px-3 py-2 text-xs font-bold text-white shadow-xs shrink-0 transition font-khmer">
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>{isEn ? 'Study' : 'សិក្សា'}</span>
                        </span>
                      </button>
                    </div>

                    {/* Expanded Inner Words List */}
                    {isExpanded && (
                      <div className="border-t border-slate-200/70 dark:border-slate-700/60 bg-white/80 dark:bg-slate-900/75 px-3.5 py-2.5 space-y-1.5">
                        {items.map((item) => {
                          const realIdx = fullPackItems.findIndex(
                            (it) => it.id === item.id
                          );
                          const isViewed = Boolean(viewedSynonymIds[item.id]);
                          const isReachable =
                            isDeveloperBypass || realIdx <= furthestIdx;

                          return (
                            <button
                              key={item.id}
                              type="button"
                              disabled={!isReachable}
                              onClick={() => {
                                if (!isReachable) return;
                                handleEnterPackFullscreen(
                                  pack.id,
                                  Math.max(0, realIdx)
                                );
                              }}
                              className={`w-full rounded-xl border px-3 py-2 text-left flex items-center justify-between gap-2.5 transition ${
                                isReachable
                                  ? 'border-slate-200/85 dark:border-slate-700 bg-white dark:bg-slate-800/90 hover:border-violet-300 hover:bg-violet-50/40 cursor-pointer'
                                  : 'border-slate-200/60 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 opacity-65 cursor-not-allowed'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0 flex-wrap">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold lowercase border ${getPosBadgeStyle(
                                    item.partOfSpeech
                                  )}`}
                                >
                                  {item.posDisplay || item.partOfSpeech}
                                </span>
                                <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                                  {item.english}
                                </span>
                                <span className="text-xs text-slate-600 dark:text-slate-300 font-khmer truncate">
                                  — {item.khmerMeaning}
                                </span>
                              </div>
                              <div className="shrink-0">
                                {isViewed ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                ) : isReachable ? (
                                  <ChevronRight className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                                ) : (
                                  <Lock className="w-3.5 h-3.5 text-slate-400" />
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* QUIZLET-LIKE FULLSCREEN STUDY OVERLAY */}
      {isFullscreen && filteredVocab.length > 0 && (
        <div
          id="flashcard-fullscreen-overlay"
          className="fixed inset-0 z-50 flex flex-col bg-slate-50/98 dark:bg-slate-950/98 backdrop-blur-md animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen Vocabulary Study"
        >
          {/* Pinned Top Bar with Top-Right X Confirmation Trigger */}
          <header className="shrink-0 border-b border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 sm:px-6 py-3">
            <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-extrabold border font-khmer ${
                    isSynonymsMode
                      ? 'bg-violet-50 dark:bg-violet-950/60 text-violet-900 dark:text-violet-200 border-violet-200 dark:border-violet-800'
                      : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800'
                  }`}
                >
                  {isSynonymsMode ? (
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                  ) : (
                    <Layers className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isSynonymsMode
                      ? activePackMeta?.khmerRootTitle || 'ពាក្យប្រៀបធៀប'
                      : isEn
                      ? 'Flashcards Study'
                      : 'ប័ណ្ណពាក្យ'}
                  </span>
                </span>
                <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                  {safeIndex + 1} / {filteredVocab.length}
                </span>
                {isDeveloperBypass && isSynonymsMode && (
                  <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:text-indigo-300">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Dev Unlock</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden sm:block w-28 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isSynonymsMode ? 'bg-violet-600' : 'bg-emerald-600'
                    }`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <RedCloseCircleButton
                  id="btn-flashcard-exit-fullscreen"
                  onClick={handleRequestExitFullscreen}
                  label={isEn ? 'Exit fullscreen study' : 'ចាកចេញពីការសិក្សា'}
                  size="md"
                />
              </div>
            </div>
          </header>

          {/* Scrollable Card Body */}
          <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-5">
            <div className="max-w-3xl mx-auto space-y-4">
              {renderCardStageContent(true)}
            </div>
          </div>

          {/* Pinned Bottom Dock for "< ថយក្រោយ" and "បន្ទាប់ >" */}
          <footer
            id="flashcard-fullscreen-bottom-dock"
            className="shrink-0 border-t border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 sm:px-6 py-3 shadow-[0_-4px_20px_rgba(15,23,42,0.08)]"
          >
            <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
              {renderNavButtons('btn-fs-flashcard')}
            </div>
          </footer>
        </div>
      )}

      {/* Exit Confirmation Modal before leaving Synonyms Fullscreen */}
      <ExitConfirmationModal
        isOpen={isExitConfirmOpen}
        onConfirm={() => {
          setIsExitConfirmOpen(false);
          setIsFullscreen(false);
        }}
        onCancel={() => setIsExitConfirmOpen(false)}
        isEn={isEn}
        appLanguage={progress.appLanguage}
        titleKh="បញ្ជាក់ការចាកចេញ"
        titleEn="Confirm Exit"
        messageKh="តើអ្នកពិតជាចង់ចាកចេញពីការសិក្សាកញ្ចប់ពាក្យនេះមែនទេ?"
        messageEn="Are you sure you want to exit this word-contrast study session?"
      />
    </div>
  );
};
