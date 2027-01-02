import React, { useEffect, useRef, useState } from 'react';
import {
  Volume2,
  Square,
  Check,
  ChevronDown,
  Zap,
  User,
  Baby,
  Smile,
} from 'lucide-react';
import {
  getSpeechRate,
  getVoiceAge,
  getVoiceGender,
  getVoiceType,
  setSpeechRate,
  setVoiceAge,
  setVoiceGender,
  setVoiceType,
  subscribeAudioPrefs,
  type VoiceAge,
  type VoiceGender,
  type VoiceType,
} from '../utils/audio';

export type { VoiceType };

export const VOICE_OPTIONS: { id: VoiceType; en: string }[] = [
  { id: 'male', en: 'Male' },
  { id: 'female', en: 'Female' },
  { id: 'child', en: 'Child' },
  { id: 'teen', en: 'Teen' },
];

const GENDER_OPTIONS: { id: VoiceGender; label: string }[] = [
  { id: 'male', label: 'Male' },
  { id: 'female', label: 'Female' },
];

const AGE_OPTIONS: { id: Exclude<VoiceAge, 'adult'>; label: string }[] = [
  { id: 'child', label: 'Child' },
  { id: 'teen', label: 'Teen' },
];

const SPEEDS = [0.5, 0.75, 1, 1.5] as const;

export interface AudioControlWithPopoverProps {
  onPlay: (opts: { rate: number; voice: VoiceType }) => void;
  speed?: number;
  onChangeSpeed?: (rate: number) => void;
  voice?: VoiceType;
  onChangeVoice?: (v: VoiceType) => void;
  isPlaying?: boolean;
  align?: 'left' | 'right';
  compact?: boolean;
  stopPropagation?: boolean;
  playButtonId?: string;
  toggleButtonId?: string;
  title?: string;
  speakerOnly?: boolean;
}

export const AudioControlWithPopover: React.FC<AudioControlWithPopoverProps> = ({
  onPlay,
  speed: controlledSpeed,
  onChangeSpeed,
  voice: controlledVoice,
  onChangeVoice,
  isPlaying = false,
  align = 'left',
  compact = false,
  stopPropagation = false,
  playButtonId,
  toggleButtonId,
  title = 'Play audio',
  speakerOnly = false,
}) => {
  const [open, setOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [internalSpeed, setInternalSpeed] = useState<number>(() =>
    controlledSpeed !== undefined ? controlledSpeed : getSpeechRate()
  );
  const [internalVoice, setInternalVoice] = useState<VoiceType>(() =>
    controlledVoice !== undefined ? controlledVoice : getVoiceType()
  );
  const [selectedGender, setSelectedGender] = useState<VoiceGender>(() => getVoiceGender());
  const [selectedAge, setSelectedAge] = useState<VoiceAge>(() => getVoiceAge());
  const containerRef = useRef<HTMLDivElement>(null);

  const activeSpeed = controlledSpeed !== undefined ? controlledSpeed : internalSpeed;
  const activeVoice = controlledVoice !== undefined ? controlledVoice : internalVoice;

  useEffect(() => {
    const unsubscribe = subscribeAudioPrefs((prefs) => {
      setInternalSpeed(prefs.rate);
      setInternalVoice(prefs.voice);
      setSelectedGender(prefs.gender);
      setSelectedAge(prefs.age);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (controlledSpeed !== undefined) {
      setInternalSpeed(controlledSpeed);
    }
  }, [controlledSpeed]);

  useEffect(() => {
    if (controlledVoice === 'male' || controlledVoice === 'female') {
      setInternalVoice(controlledVoice);
      setSelectedGender(controlledVoice);
      setSelectedAge('adult');
    } else if (controlledVoice === 'child' || controlledVoice === 'teen') {
      setInternalVoice(controlledVoice);
      setSelectedAge(controlledVoice);
      setSelectedGender(getVoiceGender());
    }
  }, [controlledVoice]);

  useEffect(() => {
    if (!open) {
      setVoiceOpen(false);
      return;
    }
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleTouchOutside = (e: TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const handleScrollOrResize = (e: Event) => {
      const target = e.target as Node | null;
      if (target && containerRef.current && containerRef.current.contains(target)) {
        return;
      }
      setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleTouchOutside, { passive: true });
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScrollOrResize, { capture: true, passive: true });
    window.addEventListener('resize', handleScrollOrResize, { passive: true });
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleTouchOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScrollOrResize, { capture: true });
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [open]);

  const maybeStop = (e: React.MouseEvent) => {
    if (stopPropagation) {
      e.stopPropagation();
    }
  };

  const handleSelectSpeed = (rate: number) => {
    setInternalSpeed(rate);
    setSpeechRate(rate);
    onChangeSpeed?.(rate);
    setOpen(false);
  };

  const handleSelectGender = (gender: VoiceGender) => {
    setSelectedGender(gender);
    setVoiceGender(gender);
    const nextVoice: VoiceType =
      selectedAge === 'child' || selectedAge === 'teen' ? selectedAge : gender;
    setInternalVoice(nextVoice);
    setVoiceType(nextVoice);
    onChangeVoice?.(nextVoice);
  };

  const handleSelectAge = (age: Exclude<VoiceAge, 'adult'>) => {
    const nextAge: VoiceAge = selectedAge === age ? 'adult' : age;
    setSelectedAge(nextAge);
    setVoiceAge(nextAge);
    const nextVoice: VoiceType = nextAge === 'adult' ? selectedGender : nextAge;
    setInternalVoice(nextVoice);
    setVoiceType(nextVoice);
    onChangeVoice?.(nextVoice);
  };

  const formattedSpeed = `${Number(activeSpeed.toFixed(2))}x`;

  return (
    <div
      ref={containerRef}
      className={`relative inline-flex items-center ${compact ? 'gap-1' : 'gap-1.5'} shrink-0 select-none`}
      onClick={maybeStop}
    >
      {!speakerOnly && (
        <button
          type="button"
          id={toggleButtonId}
          aria-label="Audio speed and voice options"
          aria-expanded={open}
          aria-haspopup="menu"
          onClick={(e) => {
            maybeStop(e);
            setOpen((prev) => !prev);
          }}
          title="Speed & Voice Options"
          className={`inline-flex items-center justify-center rounded-full border font-bold transition cursor-pointer shrink-0 tabular-nums ${
            compact ? 'h-7 px-2 gap-0.5 text-[11px]' : 'h-8 px-2.5 gap-1 text-xs'
          } ${
            open
              ? 'border-blue-400 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/70 dark:text-blue-300 shadow-xs'
              : 'border-slate-200 bg-slate-50/90 hover:bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200'
          }`}
        >
          <Zap
            className={`${
              compact ? 'w-3 h-3' : 'w-3.5 h-3.5'
            } text-amber-500 fill-amber-400 shrink-0`}
          />
          <span>{formattedSpeed}</span>
          <ChevronDown
            className={`${
              compact ? 'w-3 h-3' : 'w-3.5 h-3.5'
            } opacity-70 shrink-0 transition-transform duration-150 ${
              open ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
            }`}
          />
        </button>
      )}

      <button
        type="button"
        id={playButtonId}
        aria-label={isPlaying ? 'Stop audio' : 'Play audio'}
        title={title}
        onClick={(e) => {
          maybeStop(e);
          onPlay({ rate: activeSpeed, voice: activeVoice });
        }}
        className={`rounded-full flex items-center justify-center shadow-xs transition cursor-pointer hover:scale-105 active:scale-95 shrink-0 ${
          compact ? 'w-7 h-7' : 'w-8 h-8'
        } ${
          isPlaying
            ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse ring-2 ring-rose-300 dark:ring-rose-500/40'
            : 'bg-blue-600 hover:bg-blue-700 text-white'
        }`}
      >
        {isPlaying ? (
          <Square className={`${compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} fill-current`} />
        ) : (
          <Volume2 className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        )}
      </button>

      {!speakerOnly && open && (
        <div
          role="menu"
          className={`absolute ${
            align === 'right' ? 'right-0' : 'left-0'
          } ${compact ? 'top-8' : 'top-10'} z-[60] w-44 max-w-[calc(100vw-1rem)] rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f172a] p-2 shadow-2xl flex flex-col gap-1 text-xs animate-in fade-in zoom-in-95 duration-100`}
        >
          <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            SPEED
          </div>
          <div className="flex flex-col gap-0.5">
            {SPEEDS.map((s) => {
              const isSelected = Math.abs(activeSpeed - s) < 0.01;
              return (
                <button
                  key={s}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  onClick={(e) => {
                    maybeStop(e);
                    handleSelectSpeed(s);
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left font-medium transition cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-bold'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>{s}x</span>
                  {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

          <button
            type="button"
            aria-expanded={voiceOpen}
            onClick={(e) => {
              maybeStop(e);
              setVoiceOpen((prev) => !prev);
            }}
            className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <span>VOICE</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-150 ${
                voiceOpen ? 'rotate-180 text-indigo-500' : ''
              }`}
            />
          </button>

          {voiceOpen && (
            <div className="flex flex-col gap-1 pt-0.5">
              <div className="flex flex-col gap-0.5">
                {GENDER_OPTIONS.map((g) => {
                  const isSelected = selectedGender === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={isSelected}
                      onClick={(e) => {
                        maybeStop(e);
                        handleSelectGender(g.id);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left font-medium transition cursor-pointer ${
                        isSelected
                          ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 font-bold'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <User
                          className={`w-3.5 h-3.5 shrink-0 ${
                            g.id === 'male'
                              ? 'text-sky-600 dark:text-sky-400'
                              : 'text-rose-500 dark:text-rose-400'
                          }`}
                        />
                        <span>{g.label}</span>
                      </span>
                      {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              <div className="my-0.5 border-t border-slate-100 dark:border-slate-800" />

              <div className="flex flex-col gap-0.5">
                {AGE_OPTIONS.map((a) => {
                  const isSelected = selectedAge === a.id;
                  return (
                    <button
                      key={a.id}
                      type="button"
                      role="menuitemcheckbox"
                      aria-checked={isSelected}
                      onClick={(e) => {
                        maybeStop(e);
                        handleSelectAge(a.id);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left font-medium transition cursor-pointer ${
                        isSelected
                          ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 font-bold'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        {a.id === 'child' ? (
                          <Baby className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 shrink-0" />
                        ) : (
                          <Smile className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400 shrink-0" />
                        )}
                        <span>{a.label}</span>
                      </span>
                      {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
