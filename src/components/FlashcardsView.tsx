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
  Play,
  Check,
  Inbox,
  Ban,
  ArrowDownRight,
  KeyRound,
  MessageSquare,
  Send,
  Mic,
  MessagesSquare,
  Eye,
  MonitorPlay,
  AlertCircle,
  AlertTriangle,
  Scale,
  Flame,
  Zap,
  EyeOff,
  Compass,
  Lightbulb,
  ThumbsUp,
  ListChecks,
  HeartHandshake,
  MapPin,
  BookMarked,
  ArrowRight,
  Clock,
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
import { formatDigitalTimer } from './LearningHeader';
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
  onChangeLanguage?: (lang: 'kh' | 'en') => void;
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

function getSynonymCompactBadge(item: SynonymContrastItem): {
  icon: React.ReactNode;
  badgeClass: string;
} {
  const iconCls = 'w-3.5 h-3.5 shrink-0';
  const badgeByTone: Record<SynonymContrastItem['tone'], string> = {
    emerald:
      'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/80 dark:text-emerald-200 dark:border-emerald-700/70',
    sky:
      'bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-950/80 dark:text-sky-200 dark:border-sky-700/70',
    rose:
      'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/80 dark:text-rose-200 dark:border-rose-700/70',
    amber:
      'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/80 dark:text-amber-200 dark:border-amber-700/70',
    lavender:
      'bg-violet-100 text-violet-800 border-violet-300 dark:bg-violet-950/80 dark:text-violet-200 dark:border-violet-700/70',
  };

  let icon: React.ReactNode;
  switch (item.id) {
    case 'syn-accept':
      icon = <Check className={iconCls} />;
      break;
    case 'syn-receive':
      icon = <Inbox className={iconCls} />;
      break;
    case 'syn-reject':
      icon = <Ban className={iconCls} />;
      break;
    case 'syn-decline':
      icon = <ArrowDownRight className={iconCls} />;
      break;
    case 'syn-admit':
      icon = <KeyRound className={iconCls} />;
      break;
    case 'syn-say':
      icon = <MessageSquare className={iconCls} />;
      break;
    case 'syn-tell':
      icon = <Send className={iconCls} />;
      break;
    case 'syn-speak':
      icon = <Mic className={iconCls} />;
      break;
    case 'syn-talk':
      icon = <MessagesSquare className={iconCls} />;
      break;
    case 'syn-look':
      icon = <Eye className={iconCls} />;
      break;
    case 'syn-watch':
      icon = <MonitorPlay className={iconCls} />;
      break;
    case 'syn-see':
      icon = <Eye className={iconCls} />;
      break;
    case 'syn-mistake':
      icon = <AlertCircle className={iconCls} />;
      break;
    case 'syn-error':
      icon = <AlertTriangle className={iconCls} />;
      break;
    case 'syn-fault':
      icon = <Scale className={iconCls} />;
      break;
    case 'syn-blunder':
      icon = <Flame className={iconCls} />;
      break;
    case 'syn-slip-up':
      icon = <Zap className={iconCls} />;
      break;
    case 'syn-oversight':
      icon = <EyeOff className={iconCls} />;
      break;
    case 'syn-advise':
      icon = <Compass className={iconCls} />;
      break;
    case 'syn-suggest':
      icon = <Lightbulb className={iconCls} />;
      break;
    case 'syn-recommend':
      icon = <ThumbsUp className={iconCls} />;
      break;
    case 'syn-instruct':
      icon = <ListChecks className={iconCls} />;
      break;
    case 'syn-encourage':
      icon = <HeartHandshake className={iconCls} />;
      break;
    case 'syn-guide':
      icon = <MapPin className={iconCls} />;
      break;
    case 'syn-counsel':
      icon = <BookMarked className={iconCls} />;
      break;
    default:
      icon = <BookOpen className={iconCls} />;
      break;
  }

  return { icon, badgeClass: badgeByTone[item.tone] };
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
  onChangeLanguage,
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

  const [levelFilter, setLevelFilter] = useState<DifficultyLevel | 'all'>('all');
  const [activeFilter, setActiveFilter] = useState<'all' | 'saved' | 'unmastered'>('all');
  const [activeSynonymPackId, setActiveSynonymPackId] = useState<string>(
    SYNONYM_CONTRAST_PACKS[0].id
  );
  const [expandedPackIds, setExpandedPackIds] = useState<Record<string, boolean>>({
    [SYNONYM_CONTRAST_PACKS[0].id]: true,
  });
  const [synonymQuery, setSynonymQuery] = useState<string>('');
  const [flashcardQuery, setFlashcardQuery] = useState<string>('');
  const [fsElapsedSeconds, setFsElapsedSeconds] = useState<number>(0);
  const [viewedSynonymIds, setViewedSynonymIds] = useState<Record<string, boolean>>({});
  const synonymPackStorageKey = `eng_kh_completed_synonym_packs_${
    (progress.userIdentifier || progress.email || 'guest').trim().toLowerCase()
  }`;
  const [completedSynonymPackIds, setCompletedSynonymPackIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(synonymPackStorageKey);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [pulseDetailsBtn, setPulseDetailsBtn] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isExitConfirmOpen, setIsExitConfirmOpen] = useState<boolean>(false);
  const [isNextPackConfirmOpen, setIsNextPackConfirmOpen] = useState<boolean>(false);
  const fullscreenScrollRef = useRef<HTMLDivElement>(null);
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
    const basePool =
      activeFilter === 'saved'
        ? savedPool
        : activeFilter === 'unmastered'
        ? levelScopedVocab.filter((v) => !progress.masteredVocabIds.includes(v.id))
        : levelScopedVocab;

    const q = flashcardQuery.trim().toLowerCase();
    if (!q) return basePool;
    return basePool.filter(
      (v) =>
        v.english.toLowerCase().includes(q) ||
        (v.khmerMeaning || '').toLowerCase().includes(q) ||
        (v.phonetic || '').toLowerCase().includes(q) ||
        Boolean(v.meaningsKh?.some((m) => m.toLowerCase().includes(q))) ||
        (v.exampleEn || '').toLowerCase().includes(q)
    );
  }, [
    isSynonymsMode,
    activeSynonymPackId,
    activeFilter,
    savedPool,
    levelScopedVocab,
    progress.masteredVocabIds,
    flashcardQuery,
  ]);

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 1439px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 1439px)');
    const update = () => setIsMobileViewport(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  const safeIndex = Math.min(currentIndex, Math.max(0, filteredVocab.length - 1));
  const currentItem: VocabItem | undefined = filteredVocab[safeIndex];

  const isCurrentSynonym = Boolean(currentItem && isSynonymContrastItem(currentItem));
  const isMobileSynonyms = isSynonymsMode && isMobileViewport;
  const isLastCard = filteredVocab.length > 0 && safeIndex === filteredVocab.length - 1;
  const currentPackIdx = SYNONYM_CONTRAST_PACKS.findIndex((p) => p.id === activeSynonymPackId);
  const nextSynonymPack =
    SYNONYM_CONTRAST_PACKS[(Math.max(0, currentPackIdx) + 1) % SYNONYM_CONTRAST_PACKS.length];
  const hasViewedCurrentDetails = Boolean(currentItem && viewedSynonymIds[currentItem.id]);
  const isNextLocked = false;

  const isPackUnlocked = (packId: string): boolean => {
    if (isDeveloperBypass) return true;
    const packIdx = SYNONYM_CONTRAST_PACKS.findIndex((p) => p.id === packId);
    if (packIdx <= 0) return true;
    const prevPackId = SYNONYM_CONTRAST_PACKS[packIdx - 1].id;
    return completedSynonymPackIds.includes(prevPackId);
  };

  const markSynonymPackCompleted = (packId: string) => {
    if (!packId) return;
    setCompletedSynonymPackIds((prev) => {
      if (prev.includes(packId)) return prev;
      const updated = [...prev, packId];
      try {
        localStorage.setItem(synonymPackStorageKey, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  };

  useEffect(() => {
    if (isSynonymsMode && isFullscreen && isLastCard && activeSynonymPackId) {
      markSynonymPackCompleted(activeSynonymPackId);
    }
  }, [isSynonymsMode, isFullscreen, isLastCard, activeSynonymPackId]);

  const handleEnterPackFullscreen = (packId: string, startIndex = 0) => {
    if (!isPackUnlocked(packId)) return;
    setActiveSynonymPackId(packId);
    setCurrentIndex(startIndex);
    setIsFlipped(false);
    setPulseDetailsBtn(false);
    setIsExitConfirmOpen(false);
    setIsNextPackConfirmOpen(false);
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
    if (isSynonymsMode && isLastCard) {
      markSynonymPackCompleted(activeSynonymPackId);
      setIsNextPackConfirmOpen(true);
      return;
    }
    setIsFlipped(false);
    if (safeIndex < filteredVocab.length - 1) {
      setCurrentIndex(safeIndex + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  const handleConfirmSwitchToNextPack = () => {
    markSynonymPackCompleted(activeSynonymPackId);
    setIsNextPackConfirmOpen(false);
    setActiveSynonymPackId(nextSynonymPack.id);
    setCurrentIndex(0);
    setIsFlipped(false);
    setPulseDetailsBtn(false);
    fullscreenScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrev = () => {
    setIsFlipped(false);
    if (safeIndex > 0) {
      setCurrentIndex(safeIndex - 1);
    } else {
      setCurrentIndex(Math.max(0, filteredVocab.length - 1));
    }
  };

  // Fullscreen keyboard shortcuts (ESC triggers confirmation/close; Left/Right arrows step)
  useEffect(() => {
    if (!isFullscreen) return;
    if (isNextPackConfirmOpen) {
      const onEsc = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setIsNextPackConfirmOpen(false);
        }
      };
      window.addEventListener('keydown', onEsc);
      return () => window.removeEventListener('keydown', onEsc);
    }
    if (isExitConfirmOpen) return;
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

  // Track elapsed study seconds inside Fullscreen mode (test-style header timer pill)
  useEffect(() => {
    if (!isFullscreen) {
      setFsElapsedSeconds(0);
      return;
    }
    setFsElapsedSeconds(0);
    const id = window.setInterval(() => {
      setFsElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isFullscreen]);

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
  const showNumberKhmer = !isEn;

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

  const showBackKhmer = !isEn || isAlwaysKhmerCard;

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
        className={`flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
          isMobileSynonyms ? 'synonyms-mobile-btn-prev' : ''
        }`}
      >
        <ChevronLeft className="w-4 h-4" />
        <span className={isEn ? 'font-sans' : 'font-khmer'}>
          {isEn ? 'Previous' : 'ថយក្រោយ'}
        </span>
      </button>

      <button
        id={`${dockIdPrefix}-next`}
        type="button"
        onClick={handleNext}
        className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all btn-accent-next text-white cursor-pointer active:scale-95"
      >
        <span className={isEn ? 'font-sans' : 'font-khmer'}>
          {isSynonymsMode
            ? isLastCard
              ? isEn
                ? 'Next Word Set'
                : 'បន្តពាក្យថ្មី'
              : isEn
              ? 'Next'
              : 'បន្ទាប់'
            : isEn
            ? 'Next'
            : 'បន្ទាប់'}
        </span>
        <ChevronRight className="w-4 h-4" />
      </button>
    </>
  );

  const renderCardStageContent = (inFullscreen: boolean) => {
    if (isSynonymsMode && synonymItem && isMobileViewport) {
      const compactBadge = getSynonymCompactBadge(synonymItem);
      return (
        <div className="min-[1440px]:hidden space-y-3">
          {/* Mobile Cluster Word Strip (All reachable immediately, no locks or extra icons) */}
          <div
            id={inFullscreen ? 'fs-synonym-cluster-header' : 'synonym-cluster-header'}
            className="synonyms-mobile-card rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] p-3 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-extrabold text-slate-900 dark:text-white font-khmer">
                {synonymItem.khmerClusterHeader}
              </span>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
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
                return (
                  <button
                    key={cw}
                    type="button"
                    disabled={targetIdx < 0}
                    onClick={() => {
                      if (targetIdx < 0) return;
                      setCurrentIndex(targetIdx);
                      setIsFlipped(false);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold border transition cursor-pointer ${
                      isCurrentWord
                        ? 'bg-violet-600 text-white border-violet-500 shadow-xs'
                        : 'synonyms-mobile-chip bg-slate-50 dark:bg-[#111827] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700/80 hover:border-violet-400'
                    }`}
                  >
                    {cw.toLowerCase()}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile Inline Synonyms Study Card: NO graphic box, 1 small icon (Autumn leaf badge style), Khmer + nuance + examples directly inline */}
          <div
            id={inFullscreen ? 'fs-interactive-flashcard' : 'interactive-flashcard'}
            className="synonyms-mobile-card rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] p-4 space-y-3.5 shadow-sm"
          >
            {/* Top Row: POS + Level + Audio Speed/Play */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span
                  id={inFullscreen ? 'fs-flashcard-pos-badge' : 'flashcard-pos-badge'}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold lowercase border ${getPosBadgeStyle(
                    synonymItem.partOfSpeech
                  )}`}
                >
                  {synonymItem.posDisplay || synonymItem.partOfSpeech}
                  {synonymItem.partOfSpeechKhmer ? ` · ${synonymItem.partOfSpeechKhmer}` : ''}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700">
                  {synonymItem.level}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <AudioControlWithPopover
                  compact
                  playButtonId={inFullscreen ? 'fs-btn-flashcard-audio' : 'btn-flashcard-audio'}
                  align="right"
                  stopPropagation
                  speed={speechRate}
                  onChangeSpeed={handleChangeSpeechRate}
                  voice={voiceType}
                  onChangeVoice={handleChangeVoiceType}
                  onPlay={({ rate, voice }) =>
                    speakEnglish(synonymItem.english, rate, voice)
                  }
                  title="Listen to pronunciation"
                />
              </div>
            </div>

            {/* Word Head + Phonetic + ONLY 1 Small Icon in Compact Autumn-Leaf Badge Style */}
            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-2 flex-wrap">
                <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {synonymItem.english}
                </h3>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  {synonymItem.phonetic}
                </span>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {!isEn ? (
                  <span className="font-khmer text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/70">
                    អានថា: {resolveDisplayPhonetic(synonymItem.english, synonymItem.khmerPhonetic, synonymItem.phonetic)}
                  </span>
                ) : (
                  <span className="font-mono text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/70">
                    Pronunciation: {synonymItem.phonetic}
                  </span>
                )}

                {/* Single compact Autumn-leaf-style badge with 1 small icon */}
                <span
                  id={inFullscreen ? 'fs-synonym-compact-badge' : 'synonym-compact-badge'}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-semibold font-khmer ${compactBadge.badgeClass}`}
                >
                  {compactBadge.icon}
                  <span>{isEn ? synonymItem.nuanceTagEn : synonymItem.nuanceTagKh}</span>
                </span>
              </div>
            </div>

            {/* Inline Translation / Meaning */}
            <div className="synonyms-mobile-subcard rounded-xl border border-indigo-200/80 border-l-[3px] border-l-indigo-500 dark:border-slate-700/80 dark:border-l-indigo-400 bg-indigo-50/40 dark:bg-[#0f172a] p-3 space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 font-khmer">
                {isEn ? 'Meaning' : 'អត្ថន័យខ្មែរ (Translation)'}
              </div>
              {!isEn && (
                <div className="text-base font-extrabold text-slate-900 dark:text-white font-khmer leading-snug">
                  {synonymItem.khmerMeaning}
                </div>
              )}
              {synonymItem.definitionEn && (
                <p className={`leading-relaxed font-sans ${isEn ? 'text-sm font-bold text-slate-900 dark:text-white' : 'text-xs text-slate-700 dark:text-slate-300'}`}>
                  {synonymItem.definitionEn}
                </p>
              )}
              {!isEn && synonymItem.meaningsKh && synonymItem.meaningsKh.length > 0 && (
                <ul className="space-y-1 pt-0.5">
                  {synonymItem.meaningsKh.map((mk, mIdx) => (
                    <li
                      key={mIdx}
                      className="text-xs text-slate-700 dark:text-slate-200 font-khmer leading-relaxed flex items-start gap-1.5"
                    >
                      <span className="text-indigo-600 dark:text-indigo-400 font-bold">•</span>
                      <span>{mk}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Inline Nuance & Contrast Note */}
            <div className="synonyms-mobile-subcard rounded-xl border border-amber-200/80 border-l-[3px] border-l-amber-500 dark:border-slate-700/80 dark:border-l-amber-400 bg-amber-50/45 dark:bg-[#0f172a] p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 font-khmer">
                  {isEn ? 'Nuance' : 'ភាពខុសគ្នា (Nuance)'}
                </span>
                <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300">
                  {synonymItem.nuanceTagEn}
                </span>
              </div>
              <p className="text-xs text-slate-800 dark:text-slate-100 leading-relaxed">
                {renderHighlightedSentence(
                  synonymItem.contrastNoteEn,
                  synonymItem.highlightKeywords,
                  activeTone.highlight
                )}
              </p>
              {!isEn && (
                <p className="text-xs font-khmer text-slate-700 dark:text-slate-300 leading-relaxed">
                  {synonymItem.contrastNoteKh}
                </p>
              )}
            </div>

            {/* Inline Examples */}
            {(synonymItem.exampleEn || (!isEn && synonymItem.exampleKh)) && (
              <div className="synonyms-mobile-subcard rounded-xl border border-emerald-200/80 border-l-[3px] border-l-emerald-500 dark:border-slate-700/80 dark:border-l-emerald-400 bg-emerald-50/45 dark:bg-[#0f172a] p-3 space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 font-khmer">
                  {isEn ? 'Example' : 'ឧទាហរណ៍ (Example)'}
                </div>
                {synonymItem.exampleEn && (
                  <div className="flex items-start justify-between gap-2 text-xs text-slate-900 dark:text-white font-semibold leading-relaxed">
                    <span>
                      {renderHighlightedSentence(
                        synonymItem.exampleEn,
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
                        speakEnglish(synonymItem.exampleEn!, rate, voice)
                      }
                      title="Listen to example sentence"
                    />
                  </div>
                )}
                {!isEn && synonymItem.exampleKh && (
                  <p className="text-xs font-khmer text-slate-700 dark:text-slate-300 leading-relaxed">
                    {synonymItem.exampleKh}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      );
    }

    return (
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
              const isReachable = targetIdx >= 0;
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
                      : 'bg-white/90 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-violet-50 cursor-pointer'
                  }`}
                >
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
            if (!inFullscreen && !isSynonymsMode) {
              setIsFullscreen(true);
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
              {!inFullscreen && !isSynonymsMode
                ? isEn
                  ? 'Click card to start studying'
                  : 'ចុចលើប័ណ្ណដើម្បីចាប់ផ្តើមសិក្សា'
                : isFlipped
                ? isEn
                  ? 'Click card to return to front'
                  : 'ចុចលើប័ណ្ណដើម្បីត្រឡប់ទៅមុខ'
                : isEn
                ? 'Click card to flip'
                : 'Click card to flip / ត្រឡប់ប័ណ្ណ'}
            </span>
          </div>
        </div>
      )}
    </>
  );
  };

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
                    id={`btn-flashcard-level-${lvl}`}
                    onClick={() => {
                      setLevelFilter(lvl);
                      setCurrentIndex(0);
                      setIsFlipped(false);
                      if (lvl !== 'all') {
                        setIsFullscreen(true);
                      }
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
                <div className="relative flex items-center">
                  <Search className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="input-flashcards-search"
                    type="text"
                    value={flashcardQuery}
                    onChange={(e) => {
                      setFlashcardQuery(e.target.value);
                      setCurrentIndex(0);
                      setIsFlipped(false);
                    }}
                    placeholder={isEn ? 'Find word...' : 'ស្វែងរកពាក្យ...'}
                    aria-label="Search flashcards"
                    className="w-32 sm:w-40 pl-7 pr-6 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none font-khmer"
                  />
                  {flashcardQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setFlashcardQuery('');
                        setCurrentIndex(0);
                      }}
                      aria-label="Clear flashcard search"
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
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
                    ? 'Select a level or click card to study'
                    : 'ជ្រើសរើសកម្រិត ឬចុចលើប័ណ្ណដើម្បីសិក្សា'}
                </span>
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
                  setFlashcardQuery('');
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
        <div
          id="synonyms-directory-shell"
          className="synonyms-mobile-shell bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4"
        >
          {/* Header + Khmer-First Search Bar */}
          <div className="relative z-20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="inline-flex items-center gap-2 text-sm font-extrabold text-violet-900 dark:text-violet-200">
                <ArrowLeftRight className="hidden min-[1440px]:inline-block w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />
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
                className="synonyms-mobile-input w-full pl-8 pr-8 py-2 rounded-xl border border-violet-200 dark:border-slate-700 bg-violet-50/45 dark:bg-slate-800 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-violet-400 focus:outline-none font-khmer"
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
            <div className="synonyms-mobile-subcard rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-8 text-center space-y-3">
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
              className="min-[1440px]:max-h-[58vh] min-[1440px]:overflow-y-auto space-y-2.5 min-[1440px]:pr-1"
            >
              {filteredSynonymPacks.map(({ pack, items }) => {
                const fullPackItems = ALL_SYNONYM_CONTRAST_ITEMS.filter(
                  (it) => it.packId === pack.id
                );
                const packUnlocked = isPackUnlocked(pack.id);
                const isPackCompleted = completedSynonymPackIds.includes(pack.id);
                const isExpanded =
                  packUnlocked &&
                  (Boolean(synonymQuery.trim()) || Boolean(expandedPackIds[pack.id]));
                const packTone = CONTRAST_TONE_STYLES[pack.tone];
                const completedCount = fullPackItems.filter(
                  (it) => viewedSynonymIds[it.id]
                ).length;

                return (
                  <div
                    key={pack.id}
                    id={`accordion-pack-${pack.id}`}
                    aria-disabled={!packUnlocked}
                    className={`synonyms-mobile-card rounded-2xl border transition-all overflow-hidden ${packTone.box} ${
                      !packUnlocked
                        ? 'opacity-50 pointer-events-none select-none'
                        : ''
                    }`}
                  >
                    {/* Accordion Header Row */}
                    <div className="p-3 sm:p-3.5 flex items-center justify-between gap-2.5">
                      <button
                        type="button"
                        disabled={!packUnlocked}
                        aria-expanded={isExpanded}
                        aria-label={`Toggle ${pack.khmerRootTitle}`}
                        onClick={() => {
                          if (!packUnlocked) return;
                          setExpandedPackIds((prev) => ({
                            ...prev,
                            [pack.id]: !prev[pack.id],
                          }));
                        }}
                        className="synonyms-mobile-toggle p-1.5 rounded-lg bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-white transition cursor-pointer shrink-0 disabled:cursor-not-allowed"
                      >
                        {!packUnlocked ? (
                          <Lock className="w-4 h-4 text-slate-400" />
                        ) : isExpanded ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </button>

                      {/* Clicking an unlocked Khmer pack enters Fullscreen study mode immediately */}
                      <button
                        id={`btn-synonym-pack-${pack.id}`}
                        type="button"
                        disabled={!packUnlocked}
                        onClick={() => handleEnterPackFullscreen(pack.id, 0)}
                        className={`flex-1 min-w-0 text-left flex items-center justify-between gap-3 group ${
                          packUnlocked ? 'cursor-pointer' : 'cursor-not-allowed'
                        }`}
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            {!packUnlocked && (
                              <Lock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
                            )}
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
                            {(isPackCompleted || completedCount > 0) && (
                              <span className="hidden min-[1440px]:inline-block rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:text-emerald-200 tabular-nums">
                                {isPackCompleted
                                  ? `${fullPackItems.length}/${fullPackItems.length} ✓`
                                  : `${completedCount}/${fullPackItems.length} ✓`}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300 font-khmer truncate">
                            {isEn ? pack.subtitleEn : pack.subtitleKh}
                          </p>
                        </div>

                        {packUnlocked ? (
                          <span className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 group-hover:bg-violet-700 px-3 py-2 text-xs font-bold text-white shadow-xs shrink-0 transition font-khmer">
                            <Play className="hidden min-[1440px]:inline-block w-3.5 h-3.5 fill-current" />
                            <span>{isEn ? 'Study' : 'សិក្សា'}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-200/90 dark:bg-slate-800 border border-slate-300/80 dark:border-slate-700 px-3 py-2 text-xs font-bold text-slate-500 dark:text-slate-400 shrink-0 font-khmer">
                            <Lock className="w-3.5 h-3.5" />
                            <span>{isEn ? 'Locked' : 'ចាក់សោ'}</span>
                          </span>
                        )}
                      </button>
                    </div>

                    {/* Expanded Inner Words List */}
                    {isExpanded && (
                      <div className="synonyms-mobile-list border-t border-slate-200/70 dark:border-slate-700/60 bg-white/80 dark:bg-slate-900/75 px-3 sm:px-3.5 py-2.5 space-y-2">
                        {items.map((item) => {
                          const realIdx = fullPackItems.findIndex(
                            (it) => it.id === item.id
                          );
                          const isViewed = Boolean(viewedSynonymIds[item.id]);
                          const compactBadge = getSynonymCompactBadge(item);

                          return (
                            <React.Fragment key={item.id}>
                              {/* Compact (<1440px): Inline Khmer translation + nuance + example, 1 small icon (Autumn leaf style), NO lock */}
                              <button
                                type="button"
                                onClick={() =>
                                  handleEnterPackFullscreen(
                                    pack.id,
                                    Math.max(0, realIdx)
                                  )
                                }
                                className="min-[1440px]:hidden synonyms-mobile-subcard w-full rounded-xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-3 text-left space-y-1.5 transition active:scale-[0.99] cursor-pointer"
                              >
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                                      {item.english}
                                    </span>
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold lowercase border ${getPosBadgeStyle(
                                        item.partOfSpeech
                                      )}`}
                                    >
                                      {item.posDisplay || item.partOfSpeech}
                                    </span>
                                  </div>
                                  <span
                                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-semibold font-khmer ${compactBadge.badgeClass}`}
                                  >
                                    {compactBadge.icon}
                                    <span>{isEn ? item.nuanceTagEn : item.nuanceTagKh}</span>
                                  </span>
                                </div>
                                <div className="text-xs font-bold text-indigo-700 dark:text-indigo-300 font-khmer">
                                  {isEn ? (item.definitionEn || item.khmerMeaning) : item.khmerMeaning}
                                </div>
                                <p className="text-[11px] text-slate-600 dark:text-slate-300 font-khmer leading-relaxed">
                                  {isEn ? item.contrastNoteEn : item.contrastNoteKh}
                                </p>
                                {item.exampleEn && (
                                  <div className="synonyms-mobile-example-inset text-[11px] text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-[#090e1a] border border-slate-200/70 dark:border-slate-800 rounded-lg px-2.5 py-1.5 space-y-0.5">
                                    <div className="font-semibold">{item.exampleEn}</div>
                                    {!isEn && item.exampleKh && (
                                      <div className="font-khmer text-slate-500 dark:text-slate-400">
                                        {item.exampleKh}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </button>

                              {/* Wide Desktop (>=1440px): All words inside an unlocked pack are clickable */}
                              <button
                                type="button"
                                onClick={() =>
                                  handleEnterPackFullscreen(
                                    pack.id,
                                    Math.max(0, realIdx)
                                  )
                                }
                                className="hidden min-[1440px]:flex w-full rounded-xl border px-3 py-2 text-left items-center justify-between gap-2.5 transition border-slate-200/85 dark:border-slate-700 bg-white dark:bg-slate-800/90 hover:border-violet-300 hover:bg-violet-50/40 cursor-pointer"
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
                                  ) : (
                                    <ChevronRight className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                                  )}
                                </div>
                              </button>
                            </React.Fragment>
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
          className={`fixed inset-0 z-50 flex flex-col bg-slate-50/98 dark:bg-slate-950/98 min-[1440px]:backdrop-blur-md animate-in fade-in duration-150 ${
            isSynonymsMode ? 'synonyms-mobile-overlay' : ''
          }`}
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen Vocabulary Study"
        >
          {/* Pinned Top Bar with Top-Right X Confirmation Trigger */}
          <header
            className={`relative z-30 shrink-0 border-b border-slate-200/90 dark:border-slate-800 bg-white min-[1440px]:bg-white/95 dark:bg-[#070b14] min-[1440px]:dark:bg-slate-900/95 min-[1440px]:backdrop-blur-md px-4 sm:px-6 py-3 ${
              isSynonymsMode ? 'synonyms-mobile-bar' : ''
            }`}
          >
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
                    <ArrowLeftRight className="hidden min-[1440px]:inline-block w-3.5 h-3.5" />
                  ) : (
                    <Layers className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isSynonymsMode
                      ? isEn
                        ? activePackMeta?.titleEn || 'Word Contrast'
                        : activePackMeta?.khmerRootTitle || 'ពាក្យប្រៀបធៀប'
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

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {onChangeLanguage && (
                  <button
                    type="button"
                    id="btn-fs-vocab-lang-toggle"
                    onClick={() => onChangeLanguage(isEn ? 'kh' : 'en')}
                    title={isEn ? 'Switch to Khmer (KH)' : 'ប្តូរទៅភាសាអង់គ្លេស (EN)'}
                    aria-label={isEn ? 'Language: EN (click to switch to KH)' : 'Language: KH (click to switch to EN)'}
                    className={`inline-flex items-center justify-center min-w-[32px] px-2 py-1 rounded-lg border shadow-2xs shrink-0 text-[11px] font-bold tracking-wider text-white transition cursor-pointer active:scale-95 ${
                      isEn
                        ? 'bg-emerald-600 hover:bg-emerald-700 border-emerald-500/80'
                        : 'bg-blue-600 hover:bg-blue-700 border-blue-500/80'
                    }`}
                  >
                    {isEn ? 'EN' : 'KH'}
                  </button>
                )}

                <div
                  id="fs-study-timer-badge"
                  className="border shadow-2xs rounded-lg px-2 py-0.5 flex items-center gap-1 select-none shrink-0 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  title={isEn ? 'Study time' : 'រយៈពេលសិក្សា'}
                >
                  <Clock className="w-3 h-3 shrink-0 text-violet-600 dark:text-violet-400" />
                  <span
                    className="font-bold tabular-nums text-[11px] sm:text-xs tracking-wide leading-none"
                    style={{
                      fontVariantNumeric: 'tabular-nums',
                      fontFeatureSettings: '"tnum" 1, "zero" 0',
                      fontFamily:
                        "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif",
                    }}
                  >
                    {formatDigitalTimer(fsElapsedSeconds)}
                  </span>
                </div>

                <div className="hidden sm:block w-24 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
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
          <div
            ref={fullscreenScrollRef}
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain overflow-x-hidden px-3 sm:px-6 py-4 sm:py-5"
          >
            <div className="max-w-3xl mx-auto space-y-4">
              {renderCardStageContent(true)}
            </div>
          </div>

          {/* Pinned Bottom Dock for "< ថយក្រោយ" and "បន្ទាប់ >" */}
          <footer
            id="flashcard-fullscreen-bottom-dock"
            className={`relative z-30 shrink-0 border-t border-slate-200/90 dark:border-slate-800 bg-white min-[1440px]:bg-white/95 dark:bg-[#070b14] min-[1440px]:dark:bg-slate-900/95 min-[1440px]:backdrop-blur-md px-4 sm:px-6 py-3 shadow-[0_-4px_20px_rgba(15,23,42,0.08)] ${
              isSynonymsMode ? 'synonyms-mobile-dock' : ''
            }`}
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

      {/* Next Word Set Confirmation Dialog ("ពិតជាចង់បន្តទៅរៀនពាក្យថ្មីមែនទេ?") */}
      {isNextPackConfirmOpen && (
        <div
          id="synonyms-next-pack-dialog-backdrop"
          className="fixed inset-0 z-[10000] bg-slate-950/65 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
          aria-labelledby="next-pack-modal-title"
          aria-describedby="next-pack-modal-message"
          onClick={() => setIsNextPackConfirmOpen(false)}
        >
          <div
            id="synonyms-next-pack-dialog-card"
            className="w-full max-w-sm sm:max-w-md rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-700 shadow-2xl p-6 text-center space-y-4 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-2xl bg-violet-100 dark:bg-violet-950/80 border border-violet-200 dark:border-violet-700/70 text-violet-700 dark:text-violet-300 flex items-center justify-center mx-auto">
              <BookOpen className="w-6 h-6" />
            </div>

            <div className="space-y-1.5">
              <h3
                id="next-pack-modal-title"
                className={`text-lg font-extrabold text-slate-900 dark:text-white ${
                  isEn ? 'font-sans' : 'font-khmer'
                }`}
              >
                {isEn ? 'Continue to New Words' : 'បន្តពាក្យថ្មី'}
              </h3>
              <p
                id="next-pack-modal-message"
                className={`text-sm text-slate-600 dark:text-slate-300 leading-relaxed ${
                  isEn ? 'font-sans' : 'font-khmer'
                }`}
              >
                {isEn
                  ? 'Are you sure you want to continue to learn a new word set?'
                  : 'ពិតជាចង់បន្តទៅរៀនពាក្យថ្មីមែនទេ?'}
              </p>
              <div className="pt-1">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border border-violet-200 dark:border-violet-700/80 bg-violet-50 dark:bg-violet-950/60 px-3 py-1 text-xs font-bold text-violet-800 dark:text-violet-200 ${
                    isEn ? 'font-sans' : 'font-khmer'
                  }`}
                >
                  <span>
                    {isEn
                      ? `Next: ${nextSynonymPack.titleEn}`
                      : `បន្ទាប់៖ ${nextSynonymPack.khmerRootTitle}`}
                  </span>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                id="btn-cancel-next-pack"
                onClick={() => setIsNextPackConfirmOpen(false)}
                className={`w-full py-2.5 px-4 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-sm transition cursor-pointer ${
                  isEn ? 'font-sans' : 'font-khmer'
                }`}
              >
                {isEn ? 'No' : 'ទេ'}
              </button>
              <button
                type="button"
                id="btn-confirm-next-pack"
                onClick={handleConfirmSwitchToNextPack}
                className={`w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-bold text-sm shadow-md shadow-violet-500/25 transition cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                  isEn ? 'font-sans' : 'font-khmer'
                }`}
              >
                <span>{isEn ? 'Yes, Continue' : 'បាទ/ចាស បន្ត'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
