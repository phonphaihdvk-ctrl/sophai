/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  X, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Flame, 
  Trophy, 
  Zap, 
  Star, 
  Timer, 
  CheckCircle2, 
  Sparkles,
  Grid3X3,
  BookOpen,
  ArrowRight,
  Sliders,
  Layers,
  HelpCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { UserProgress } from '../types';

export interface WordMatrixGameProps {
  progress?: UserProgress;
  onUpdateProgress?: (updates: Partial<UserProgress>) => void;
  onClose?: () => void;
  onBackToNav?: () => void;
  appLanguage?: 'en' | 'km' | 'kh';
}

interface MatrixTile {
  id: string;
  pairId: string;
  text: string;
  subText?: string;
  type: 'en' | 'km';
  matched: boolean;
  selected: boolean;
  wrong: boolean;
}

interface VocabPair {
  id: string;
  english: string;
  khmer: string;
  category: string;
}

// Curated high-yield academic vocabulary bank (IELTS / TOEFL / Business & Academic)
const ACADEMIC_VOCABULARY: VocabPair[] = [
  { id: 'v1', english: 'Substantial', khmer: 'ច្រើនសន្ធឹកសន្ធាប់', category: 'Academic' },
  { id: 'v2', english: 'Implement', khmer: 'អនុវត្តជាក់ស្តែង', category: 'Action' },
  { id: 'v3', english: 'Hypothesis', khmer: 'សម្មតិកម្មស្រាវជ្រាវ', category: 'Science' },
  { id: 'v4', english: 'Perspective', khmer: 'ទស្សនវិស័យផ្ទាល់ខ្លួន', category: 'Thought' },
  { id: 'v5', english: 'Facilitate', khmer: 'សម្របសម្រួលដំណើរការ', category: 'Action' },
  { id: 'v6', english: 'Pragmatic', khmer: 'ជាក់ស្តែងនិយម', category: 'Philosophy' },
  { id: 'v7', english: 'Integrity', khmer: 'ភាពស្មោះត្រង់និងសុចរិត', category: 'Ethics' },
  { id: 'v8', english: 'Consensus', khmer: 'ការឯកភាពជាឯកច្ឆន្ទ', category: 'Politics' },
  { id: 'v9', english: 'Mitigate', khmer: 'កាត់បន្ថយផលប៉ះពាល់', category: 'Strategy' },
  { id: 'v10', english: 'Comprehensive', khmer: 'ទូលំទូលាយនិងគ្រប់ជ្រុងជ្រោយ', category: 'Academic' },
  { id: 'v11', english: 'Innovation', khmer: 'ការច្នៃប្រឌិតថ្មី', category: 'Tech' },
  { id: 'v12', english: 'Sustainable', khmer: 'ចីរភាពយូរអង្វែង', category: 'Ecology' },
  { id: 'v13', english: 'Allocate', khmer: 'បែងចែកធនធាន', category: 'Economy' },
  { id: 'v14', english: 'Precedent', khmer: 'គំរូនាំមុខពីមុន', category: 'Law' },
  { id: 'v15', english: 'Authentic', khmer: 'ពិតប្រាកដសុទ្ធសាធ', category: 'Culture' },
  { id: 'v16', english: 'Empirical', khmer: 'ផ្អែកលើភស្តុតាងជាក់ស្តែង', category: 'Research' },
  { id: 'v17', english: 'Paradigm', khmer: 'គំរូរចនាសម្ព័ន្ធគំនិត', category: 'Science' },
  { id: 'v18', english: 'Resilience', khmer: 'ភាពធន់រឹងមាំតស៊ូ', category: 'Psychology' },
  { id: 'v19', english: 'Ambiguous', khmer: 'មិនច្បាស់លាស់ស្រពិចស្រពិល', category: 'Linguistics' },
  { id: 'v20', english: 'Correlate', khmer: 'មានទំនាក់ទំនងគ្នាទៅវិញទៅមក', category: 'Statistics' },
];

// Audio Synthesizer
class MatrixAudio {
  private ctx: AudioContext | null = null;
  private bgTimer: ReturnType<typeof setInterval> | null = null;
  private bgNoteIdx: number = 0;
  public muted: boolean = false;

  private init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public startSoftBgMusic() {
    if (this.muted || this.bgTimer) return;
    try {
      this.init();
      const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0];
      const playSoftNote = () => {
        if (this.muted) return;
        try {
          this.init();
          if (!this.ctx) return;
          const now = this.ctx.currentTime;
          const freq = notes[this.bgNoteIdx % notes.length];
          this.bgNoteIdx += 1;

          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.025, now + 0.08);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.88);
        } catch {}
      };
      playSoftNote();
      this.bgTimer = setInterval(playSoftNote, 950);
    } catch {}
  }

  public stopSoftBgMusic() {
    if (this.bgTimer) {
      clearInterval(this.bgTimer);
      this.bgTimer = null;
    }
  }

  public playSelect() {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(620, now);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    } catch {}
  }

  public playMatch() {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      [587.33, 880, 1174.66].forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.04);
        gain.gain.setValueAtTime(0.18, now + idx * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.18);
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(now + idx * 0.04);
        osc.stop(now + idx * 0.04 + 0.19);
      });
    } catch {}
  }

  public playMismatch() {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(140, now + 0.16);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    } catch {}
  }
}

const matrixSfx = new MatrixAudio();

const getTileTextClass = (text: string, type: 'en' | 'km') => {
  if (type === 'km') {
    if (text.length >= 20) {
      return 'text-[9.5px] sm:text-xs leading-[1.3] font-khmer break-words w-full';
    }
    if (text.length >= 14) {
      return 'text-[10.5px] sm:text-[13px] leading-[1.32] font-khmer break-words w-full';
    }
    return 'text-[11.5px] sm:text-sm leading-snug font-khmer break-words w-full';
  }
  if (text.length >= 12) {
    return 'text-[10.5px] sm:text-xs leading-tight font-sans tracking-tight break-words w-full';
  }
  return 'text-xs sm:text-sm leading-tight font-sans tracking-tight break-words w-full';
};

export const WordMatrixGame: React.FC<WordMatrixGameProps> = ({
  progress,
  onUpdateProgress,
  onClose,
  onBackToNav,
  appLanguage = 'en',
}) => {
  const isEn = (progress?.appLanguage ?? appLanguage) === 'en';

  // Game Settings & State
  const [gameState, setGameState] = useState<'briefing' | 'playing' | 'gameover'>('briefing');
  const [timeRemaining, setTimeRemaining] = useState<number>(60);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [maxStreak, setMaxStreak] = useState<number>(0);
  const [matchesCount, setMatchesCount] = useState<number>(0);
  const [totalClicks, setTotalClicks] = useState<number>(0);
  const [xpEarned, setXpEarned] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [showHowToPlay, setShowHowToPlay] = useState<boolean>(false);
  const [difficultyDuration, setDifficultyDuration] = useState<number>(60);

  // 4x4 Grid Tiles (16 tiles total: 8 English + 8 Khmer matches)
  const [tiles, setTiles] = useState<MatrixTile[]>([]);
  const [firstSelectedId, setFirstSelectedId] = useState<string | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Close / Exit
  const handleExit = () => {
    matrixSfx.stopSoftBgMusic();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (onClose) onClose();
    else if (onBackToNav) onBackToNav();
  };

  // Toggle Sound (SFX, speech & soft background music)
  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    matrixSfx.muted = next;
    if (next) {
      matrixSfx.stopSoftBgMusic();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } else if (gameState === 'playing') {
      matrixSfx.startSoftBgMusic();
    }
  };

  // Pronounce English word
  const speakEnglish = (word: string) => {
    if (isMuted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(word);
      utt.lang = 'en-US';
      utt.rate = 1.0;
      window.speechSynthesis.speak(utt);
    } catch {}
  };

  // Generate a fresh 16-tile Matrix (8 pairs)
  const generateMatrixTiles = useCallback((): MatrixTile[] => {
    // Pick 8 random distinct vocab pairs
    const shuffledPairs = [...ACADEMIC_VOCABULARY].sort(() => Math.random() - 0.5).slice(0, 8);
    const generated: MatrixTile[] = [];

    shuffledPairs.forEach((pair) => {
      // English Tile
      generated.push({
        id: `${pair.id}-en`,
        pairId: pair.id,
        text: pair.english,
        subText: pair.category,
        type: 'en',
        matched: false,
        selected: false,
        wrong: false,
      });
      // Khmer Tile
      generated.push({
        id: `${pair.id}-km`,
        pairId: pair.id,
        text: pair.khmer,
        subText: undefined,
        type: 'km',
        matched: false,
        selected: false,
        wrong: false,
      });
    });

    // Shuffle the 16 tiles into random 4x4 layout
    return generated.sort(() => Math.random() - 0.5);
  }, []);

  // Launch Matrix Session
  const handleStartGame = () => {
    const freshTiles = generateMatrixTiles();
    setTiles(freshTiles);
    setFirstSelectedId(null);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setMatchesCount(0);
    setTotalClicks(0);
    setXpEarned(0);
    setTimeRemaining(difficultyDuration);
    setGameState('playing');
  };

  // Sync soft background music with gameplay and mute state
  useEffect(() => {
    if (gameState === 'playing' && !isMuted) {
      matrixSfx.startSoftBgMusic();
    } else {
      matrixSfx.stopSoftBgMusic();
    }
    return () => {
      matrixSfx.stopSoftBgMusic();
    };
  }, [gameState, isMuted]);

  // Timer countdown loop (pauses cleanly when How to Play modal is open)
  useEffect(() => {
    if (gameState !== 'playing' || showHowToPlay) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          setGameState('gameover');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState, showHowToPlay]);

  // Handle Tile Click
  const handleTileClick = (clickedTile: MatrixTile) => {
    if (gameState !== 'playing' || clickedTile.matched || clickedTile.selected) return;

    setTotalClicks((c) => c + 1);

    // If English tile, pronounce
    if (clickedTile.type === 'en') {
      speakEnglish(clickedTile.text);
    }

    // First tile selection in pair
    if (!firstSelectedId) {
      matrixSfx.playSelect();
      setFirstSelectedId(clickedTile.id);
      setTiles((prev) =>
        prev.map((t) => (t.id === clickedTile.id ? { ...t, selected: true } : t))
      );
      return;
    }

    // Second tile selected -> Check Match!
    const firstTile = tiles.find((t) => t.id === firstSelectedId);
    if (!firstTile) return;

    const isMatch = firstTile.pairId === clickedTile.pairId && firstTile.type !== clickedTile.type;

    if (isMatch) {
      // SUCCESSFUL MATCH!
      matrixSfx.playMatch();
      setScore((s) => s + 200 + streak * 30);
      setStreak((st) => {
        const next = st + 1;
        setMaxStreak((m) => Math.max(m, next));
        return next;
      });
      setMatchesCount((m) => m + 1);
      setXpEarned((x) => x + 25);

      // Confetti burst for milestone streaks
      if ((streak + 1) % 4 === 0) {
        confetti({
          particleCount: 30,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#06b6d4', '#10b981', '#f59e0b'],
        });
      }

      // Mark tiles as matched
      const updatedTiles = tiles.map((t) => {
        if (t.id === firstTile.id || t.id === clickedTile.id) {
          return { ...t, matched: true, selected: false };
        }
        return t;
      });

      setTiles(updatedTiles);
      setFirstSelectedId(null);

      // If all 8 pairs matched, replenish board with fresh academic tiles!
      const remainingUnmatched = updatedTiles.filter((t) => !t.matched);
      if (remainingUnmatched.length === 0) {
        setTimeout(() => {
          setTiles(generateMatrixTiles());
          // Bonus time reward (+5 seconds)
          setTimeRemaining((t) => Math.min(difficultyDuration + 15, t + 5));
        }, 350);
      }
    } else {
      // MISMATCH!
      matrixSfx.playMismatch();
      setStreak(0);

      // Flash wrong red briefly
      setTiles((prev) =>
        prev.map((t) => {
          if (t.id === firstTile.id || t.id === clickedTile.id) {
            return { ...t, wrong: true, selected: false };
          }
          return t;
        })
      );
      setFirstSelectedId(null);

      setTimeout(() => {
        setTiles((prev) =>
          prev.map((t) => (t.wrong ? { ...t, wrong: false } : t))
        );
      }, 450);
    }
  };

  // Persist XP to User Progress
  useEffect(() => {
    if (gameState === 'gameover' && xpEarned > 0 && onUpdateProgress && progress) {
      onUpdateProgress({
        xp: (progress.xp || 0) + xpEarned,
      });
    }
  }, [gameState, xpEarned, onUpdateProgress, progress]);

  // Accuracy calculation
  const accuracy = totalClicks > 0 ? Math.min(100, Math.round((matchesCount * 2 / totalClicks) * 100)) : 100;

  return (
    <div className="fixed inset-0 z-[9999] w-screen h-screen bg-slate-950 flex flex-col overflow-hidden font-sans select-none text-white">
      
      {/* 1. PROFESSIONAL HUD HEADER */}
      <header className="px-3 py-3 sm:px-6 sm:py-4 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 flex items-center justify-between gap-2 sm:gap-3 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={handleExit}
            className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition active:scale-95 cursor-pointer text-xs sm:text-sm font-bold shrink-0"
            title="Exit Game"
          >
            <X className="w-4 h-4 text-rose-400 shrink-0" />
            <span>Exit</span>
          </button>

          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <div className="hidden xs:flex w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 items-center justify-center shrink-0">
              <Grid3X3 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-black tracking-tight flex items-center gap-2">
                <span className="truncate">Word Matrix</span>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-800 shrink-0">
                  4×4 GRID
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-sans hidden md:block truncate">
                Academic Vocabulary Sprint
              </p>
            </div>
          </div>
        </div>

        {/* Live HUD Counters & Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 font-mono shrink-0">
          {gameState === 'playing' && (
            <>
              {/* Timer Countdown */}
              <div className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border shrink-0 ${
                timeRemaining <= 10 
                  ? 'bg-rose-950/80 border-rose-500/80 text-rose-300 animate-pulse' 
                  : 'bg-slate-800/80 border-slate-700 text-slate-200'
              }`}>
                <Timer className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="font-black text-xs sm:text-base">{timeRemaining}s</span>
              </div>

              {/* Score */}
              <div className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 text-amber-300 font-bold text-xs sm:text-sm shrink-0 whitespace-nowrap">
                {score} PTS
              </div>

              {/* Multiplier Streak */}
              {streak > 1 && (
                <div className="hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-purple-950/80 border border-purple-500/50 text-purple-300 font-bold text-xs animate-bounce shrink-0">
                  <Flame className="w-3.5 h-3.5 fill-current" />
                  <span>x{streak}</span>
                </div>
              )}
            </>
          )}

          {/* Small How to Play Button (Respects EN / KH toggle) */}
          <button
            type="button"
            id="btn-matrix-how-to-play"
            onClick={() => setShowHowToPlay(true)}
            className="shrink-0 h-9 sm:h-10 px-2.5 sm:px-3 rounded-xl bg-indigo-950/70 hover:bg-indigo-900/80 text-indigo-200 border border-indigo-500/40 transition cursor-pointer flex items-center justify-center gap-1.5 font-sans text-xs font-semibold"
            aria-label={isEn ? 'How to Play' : 'របៀបលេង'}
            title={isEn ? 'How to Play' : 'របៀបលេង'}
          >
            <HelpCircle className="w-4 h-4 text-sky-300 shrink-0" />
            <span className="hidden sm:inline">{isEn ? 'How to Play' : 'របៀបលេង'}</span>
          </button>

          {/* Audio Toggle (SFX + Soft Music) */}
          <button
            type="button"
            id="btn-matrix-audio-toggle"
            onClick={toggleMute}
            className="shrink-0 w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer flex items-center justify-center"
            aria-label={isMuted ? 'Unmute Audio' : 'Mute Audio'}
            title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-cyan-300" />}
          </button>
        </div>
      </header>

      {/* 2. GAME WORKSPACE / 4X4 MATRIX ARENA */}
      <main className="flex-1 flex flex-col items-center justify-center p-3 sm:p-6 pb-24 sm:pb-10 overflow-y-auto relative">
        
        {/* Subtle high-tech grid matrix background */}
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#06b6d4_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

        {gameState === 'playing' && (
          <div className="w-full max-w-2xl flex flex-col items-center space-y-4">
            
            {/* Mission Objective Bar */}
            <div className="flex items-center justify-between w-full px-2 text-xs font-sans text-slate-400">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>Match English terms with precise translations</span>
              </span>
              <span className="font-mono text-cyan-300 font-bold">
                Matches: {matchesCount} • Acc: {accuracy}%
              </span>
            </div>

            {/* THE 4X4 MATRIX BOARD */}
            <div className="grid grid-cols-4 gap-2 sm:gap-3.5 w-full min-h-[360px] sm:aspect-square sm:max-h-[72vh] p-2.5 sm:p-4 rounded-3xl bg-slate-900/85 border-2 border-indigo-400/40 ring-1 ring-sky-400/20 shadow-[0_0_32px_rgba(99,102,241,0.2)] backdrop-blur-md">
              {tiles.map((tile) => {
                let cardStyle =
                  tile.type === 'en'
                    ? "bg-slate-800/90 border-sky-500/35 hover:border-cyan-400 text-white hover:bg-slate-800 shadow-[inset_0_0_12px_rgba(56,189,248,0.06)]"
                    : "bg-slate-800/90 border-violet-500/35 hover:border-indigo-400 text-white hover:bg-slate-800 shadow-[inset_0_0_12px_rgba(139,92,246,0.06)]";

                if (tile.matched) {
                  cardStyle = "bg-emerald-950/40 border-emerald-500/40 text-emerald-300/40 opacity-30 pointer-events-none";
                } else if (tile.selected) {
                  cardStyle = "bg-cyan-950/90 border-cyan-400 text-cyan-200 ring-2 ring-cyan-400 shadow-lg shadow-cyan-500/20";
                } else if (tile.wrong) {
                  cardStyle = "bg-rose-950/90 border-rose-500 text-rose-200 animate-shake";
                }

                return (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => handleTileClick(tile)}
                    disabled={tile.matched}
                    className={`relative min-h-[84px] sm:min-h-0 pt-5 pb-2 px-1.5 sm:p-3 rounded-2xl border-2 transition-all transform active:scale-95 cursor-pointer flex flex-col items-center justify-center text-center ${cardStyle}`}
                  >
                    {/* Language Badge */}
                    <span className={`absolute top-1.5 left-2 text-[9px] font-mono font-bold uppercase ${
                      tile.type === 'en' ? 'text-cyan-400' : 'text-amber-400'
                    }`}>
                      {tile.type === 'en' ? 'EN' : 'KM'}
                    </span>

                    {/* Word Typography (Dynamic sizing so full Khmer words never truncate) */}
                    <div className={`font-bold transition-all ${getTileTextClass(tile.text, tile.type)}`}>
                      {tile.text}
                    </div>

                    {/* Category Subtext */}
                    {tile.subText && (
                      <span className="text-[9px] text-slate-400 font-mono mt-0.5 truncate hidden sm:block max-w-full">
                        {tile.subText}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ===================================================================
            3. PRE-MATCH BRIEFING MODAL (ACADEMIC FOCUS)
        ==================================================================== */}
        {gameState === 'briefing' && (
          <div className="max-w-lg w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 text-center space-y-6 shadow-2xl z-20 my-auto animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-400/30 text-cyan-400 flex items-center justify-center mx-auto text-3xl">
              <Grid3X3 className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h2 className="text-2xl font-black tracking-tight">Word Matrix Arena</h2>
              <p className="text-xs text-slate-400 font-sans">
                Academic speed sprint: Match 4×4 pairs under high-intensity time limits.
              </p>
            </div>

            {/* Time Sprint Duration Selector */}
            <div className="space-y-2 text-left font-sans">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Timer className="w-3.5 h-3.5 text-cyan-400" />
                <span>Sprint Time Limit</span>
              </label>

              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { sec: 45, label: 'Blitz (45s)' },
                  { sec: 60, label: 'Standard (60s)' },
                  { sec: 90, label: 'Endurance (90s)' },
                ].map((item) => (
                  <button
                    key={item.sec}
                    type="button"
                    onClick={() => setDifficultyDuration(item.sec)}
                    className={`py-2.5 px-3 rounded-xl border text-center font-mono font-bold text-xs transition cursor-pointer ${
                      difficultyDuration === item.sec
                        ? 'bg-cyan-950/80 border-cyan-400 text-cyan-300 shadow-md shadow-cyan-500/20'
                        : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Rules Overview */}
            <div className="p-3.5 rounded-2xl bg-slate-800/50 border border-slate-700/60 text-left text-xs text-slate-300 space-y-1.5 font-sans">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Tap an English term, then tap its exact Khmer translation.</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Clear all 8 pairs to instantly replenish a fresh matrix!</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                id="btn-start-matrix"
                onClick={handleStartGame}
                className="flex-1 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-black text-sm shadow-xl shadow-cyan-500/25 transition active:scale-95 cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Launch Sprint</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleExit}
                className="py-3.5 px-5 rounded-2xl border border-slate-700 hover:bg-slate-800 text-slate-300 font-bold text-sm transition cursor-pointer"
              >
                Exit
              </button>
            </div>
          </div>
        )}

        {/* ===================================================================
            4. GAME OVER & PERFORMANCE RECAP
        ==================================================================== */}
        {gameState === 'gameover' && (
          <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 text-center space-y-5 shadow-2xl z-20 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center mx-auto text-3xl shadow-lg shadow-cyan-500/20">
              <Trophy className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-2xl font-black">Sprint Completed</h3>
              <p className="text-xs text-slate-400 mt-1 font-sans">
                Summary of your academic matching performance:
              </p>
            </div>

            {/* Performance Metric Badges */}
            <div className="grid grid-cols-3 gap-2.5 font-mono">
              <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Score</div>
                <div className="text-lg font-black text-amber-300">{score}</div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Pairs</div>
                <div className="text-lg font-black text-cyan-300">{matchesCount}</div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700">
                <div className="text-[10px] font-bold text-slate-400 uppercase">XP</div>
                <div className="text-lg font-black text-emerald-300">+{xpEarned}</div>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleStartGame}
                className="flex-1 py-3 px-4 rounded-2xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-sm shadow-lg shadow-cyan-600/20 transition active:scale-95 cursor-pointer flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Sprint Again</span>
              </button>

              <button
                type="button"
                onClick={handleExit}
                className="py-3 px-5 rounded-2xl border border-slate-700 hover:bg-slate-800 text-slate-300 font-bold text-sm transition cursor-pointer"
              >
                Exit
              </button>
            </div>
          </div>
        )}

      </main>

      {/* ===================================================================
          5. HOW TO PLAY MODAL (RESPECTS EN / KH LANGUAGE TOGGLE)
      ==================================================================== */}
      {showHowToPlay && (
        <div
          className="fixed inset-0 z-[10000] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowHowToPlay(false)}
        >
          <div
            className="max-w-md w-full rounded-3xl bg-slate-900 border-2 border-indigo-400/40 shadow-2xl p-5 sm:p-6 space-y-4 text-left animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-500/20 border border-indigo-400/40 text-sky-300 flex items-center justify-center">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <h3 className={`text-base sm:text-lg font-bold text-white ${!isEn ? 'font-khmer' : 'font-sans'}`}>
                  {isEn ? 'How to Play Word Matrix' : 'របៀបលេងហ្គេម Word Matrix'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowHowToPlay(false)}
                className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className={`space-y-2.5 text-xs sm:text-sm text-slate-200 ${!isEn ? 'font-khmer leading-relaxed' : 'font-sans'}`}>
              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-800/70 border border-slate-700/70">
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">1</span>
                <span>
                  {isEn
                    ? 'Tap any English word tile (EN), then tap its matching Khmer meaning tile (KM).'
                    : 'ចុចលើពាក្យអង់គ្លេស (EN) មួយ រួចចុចលើពាក្យបកប្រែខ្មែរ (KM) ដែលត្រូវគ្នា។'}
                </span>
              </div>
              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-800/70 border border-slate-700/70">
                <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">2</span>
                <span>
                  {isEn
                    ? 'Match pairs consecutively to build streak bonuses and earn extra XP.'
                    : 'ផ្គូផ្គងឱ្យត្រូវជាប់ៗគ្នា ដើម្បីទទួលបានពិន្ទុបន្ថែម និង XP កាន់តែច្រើន។'}
                </span>
              </div>
              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-800/70 border border-slate-700/70">
                <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">3</span>
                <span>
                  {isEn
                    ? 'Clear all 8 pairs on the 4×4 board to get +5 bonus seconds and a fresh matrix!'
                    : 'ផ្គូផ្គងឱ្យអស់ទាំង ៨ គូ ដើម្បីទទួលបាន +៥ វិនាទី និងផ្ទាំងពាក្យថ្មីភ្លាមៗ!'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowHowToPlay(false)}
              className={`w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm transition cursor-pointer ${!isEn ? 'font-khmer' : 'font-sans'}`}
            >
              {isEn ? 'Got It' : 'យល់ព្រម'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default WordMatrixGame;
