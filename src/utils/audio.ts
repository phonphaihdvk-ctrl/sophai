// Web Speech API and Web Audio API synthesizer for English learning and sound effects

let audioCtx: AudioContext | null = null;

let needsGestureSilentPulse = true;
let audioContextLifecycleBound = false;

function isContextInactive(ctx: AudioContext | null): boolean {
  if (!ctx) return true;
  const state = ctx.state as string;
  return state === 'suspended' || state === 'interrupted';
}

function playSilentUnlockPulse(ctx: AudioContext): void {
  try {
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
    needsGestureSilentPulse = false;
  } catch {
    // ignore Web Audio buffer pulse errors
  }
}

function bindAudioContextLifecycle(ctx: AudioContext): void {
  if (audioContextLifecycleBound) return;
  audioContextLifecycleBound = true;
  try {
    ctx.addEventListener('statechange', () => {
      const state = ctx.state as string;
      if (state === 'suspended' || state === 'interrupted') {
        needsGestureSilentPulse = true;
      }
    });
  } catch {
    // ignore listener errors
  }
}

export function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!audioCtx || (audioCtx.state as string) === 'closed') {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
        audioContextLifecycleBound = false;
        needsGestureSilentPulse = true;
        bindAudioContextLifecycle(audioCtx);
        (window as unknown as { audioCtx?: AudioContext }).audioCtx = audioCtx;
      }
    }
    if (audioCtx && isContextInactive(audioCtx)) {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

async function getReadyAudioContext(): Promise<AudioContext | null> {
  const ctx = getAudioContext();
  if (!ctx) return null;
  if (isContextInactive(ctx)) {
    try {
      await ctx.resume();
    } catch {
      // ignore resume failure outside user gesture
    }
  }
  return ctx;
}

/**
 * Unlock Web Audio Context & SpeechSynthesis for iOS Safari / WebKit on user interaction
 * (safe to call repeatedly across multi-hour sessions whenever Safari suspends/interrupts audio).
 */
export function unlockAudioContext(): void {
  if (typeof window === 'undefined') return;
  try {
    const ctx = getAudioContext();
    if (ctx) {
      const inactive = isContextInactive(ctx);
      if (inactive) {
        needsGestureSilentPulse = true;
        ctx
          .resume()
          .then(() => {
            if (needsGestureSilentPulse && ctx.state === 'running') {
              playSilentUnlockPulse(ctx);
            }
          })
          .catch(() => {});
      }
      if (needsGestureSilentPulse) {
        playSilentUnlockPulse(ctx);
      }
    }
    const win = window as unknown as { audioCtx?: AudioContext };
    if (win.audioCtx && win.audioCtx !== ctx && isContextInactive(win.audioCtx)) {
      win.audioCtx.resume().catch(() => {});
    }
    if ('speechSynthesis' in window && window.speechSynthesis) {
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        refreshVoiceCache();
      } catch {
        // ignore speechSynthesis resume errors
      }
    }
  } catch {
    // ignore Web Audio unlock errors
  }
}

// Persistent interaction & lifecycle listeners so iPhone Safari recovers cleanly even after hours or screen locks
if (typeof window !== 'undefined') {
  try {
    const handleUserUnlock = () => {
      if (!audioCtx || isContextInactive(audioCtx) || needsGestureSilentPulse) {
        unlockAudioContext();
      } else if ('speechSynthesis' in window && window.speechSynthesis?.paused) {
        try {
          window.speechSynthesis.resume();
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('touchstart', handleUserUnlock, { passive: true, capture: true });
    window.addEventListener('touchend', handleUserUnlock, { passive: true, capture: true });
    window.addEventListener('pointerdown', handleUserUnlock, { passive: true, capture: true });
    window.addEventListener('click', handleUserUnlock, { passive: true, capture: true });
    window.addEventListener('keydown', handleUserUnlock, { passive: true, capture: true });

    const handleVisibilityOrPageRestore = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      needsGestureSilentPulse = true;
      unlockAudioContext();
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityOrPageRestore);
    }
    window.addEventListener('pageshow', handleVisibilityOrPageRestore);
  } catch {
    // ignore listener errors
  }
}

type AudioStateListener = (isSpeaking: boolean, text?: string) => void;
const audioListeners = new Set<AudioStateListener>();

export function subscribeAudioState(listener: AudioStateListener): () => void {
  audioListeners.add(listener);
  return () => {
    audioListeners.delete(listener);
  };
}

function notifyAudioState(isSpeaking: boolean, text?: string) {
  audioListeners.forEach((fn) => {
    try {
      fn(isSpeaking, text);
    } catch {
      // ignore
    }
  });
}

let activeFallbackAudio: HTMLAudioElement | null = null;
let activePlaybackRunId = 0;

/**
 * Stop any ongoing SpeechSynthesis or fallback Audio playback immediately
 */
export function stopSpeaking(): void {
  activePlaybackRunId += 1;
  if (activeFallbackAudio) {
    try {
      activeFallbackAudio.pause();
      activeFallbackAudio.currentTime = 0;
      activeFallbackAudio.src = '';
    } catch {
      // Ignore
    }
    activeFallbackAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore
    }
  }
  notifyAudioState(false);
}

/**
 * Check if SpeechSynthesis or fallback Audio is currently playing
 */
export function isSpeakingNow(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (activeFallbackAudio && !activeFallbackAudio.paused && !activeFallbackAudio.ended) {
      return true;
    }
    if (!('speechSynthesis' in window) || !window.speechSynthesis) {
      return false;
    }
    return Boolean(window.speechSynthesis.speaking);
  } catch {
    return false;
  }
}

export type VoiceGender = 'male' | 'female';
export type VoiceAge = 'adult' | 'child' | 'teen';
export type VoiceType = 'male' | 'female' | 'child' | 'teen' | 'elder';

const VOICE_TYPE_STORAGE_KEY = 'angkor_audio_voice_type';
const VOICE_GENDER_STORAGE_KEY = 'angkor_audio_voice_gender';
const VOICE_AGE_STORAGE_KEY = 'angkor_audio_voice_age';
const SPEECH_RATE_STORAGE_KEY = 'angkor_audio_speech_rate';

function loadStoredVoiceType(): VoiceType {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(VOICE_TYPE_STORAGE_KEY);
      if (raw === 'male' || raw === 'female' || raw === 'child' || raw === 'teen' || raw === 'elder') {
        return raw;
      }
    } catch {
      // ignore storage errors
    }
  }
  return 'female';
}

function loadStoredVoiceGender(fallbackVoiceType: VoiceType): VoiceGender {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(VOICE_GENDER_STORAGE_KEY);
      if (raw === 'male' || raw === 'female') {
        return raw;
      }
    } catch {
      // ignore storage errors
    }
  }
  return fallbackVoiceType === 'male' || fallbackVoiceType === 'elder' ? 'male' : 'female';
}

function loadStoredVoiceAge(fallbackVoiceType: VoiceType): VoiceAge {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(VOICE_AGE_STORAGE_KEY);
      if (raw === 'adult' || raw === 'child' || raw === 'teen') {
        return raw;
      }
    } catch {
      // ignore storage errors
    }
  }
  if (fallbackVoiceType === 'child') return 'child';
  if (fallbackVoiceType === 'teen') return 'teen';
  return 'adult';
}

function loadStoredSpeechRate(): number {
  if (typeof window !== 'undefined') {
    try {
      const raw = Number(window.localStorage.getItem(SPEECH_RATE_STORAGE_KEY));
      if (raw === 0.5 || raw === 0.75 || raw === 1 || raw === 1.5) {
        return raw;
      }
    } catch {
      // ignore storage errors
    }
  }
  return 1;
}

let currentVoiceType: VoiceType = loadStoredVoiceType();
let currentVoiceGender: VoiceGender = loadStoredVoiceGender(currentVoiceType);
let currentVoiceAge: VoiceAge = loadStoredVoiceAge(currentVoiceType);
let currentSpeechRate: number = loadStoredSpeechRate();

function persistVoiceStorage(key: string, value: string): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // ignore storage errors
    }
  }
}

export interface AudioPrefs {
  rate: number;
  voice: VoiceType;
  gender: VoiceGender;
  age: VoiceAge;
}

type AudioPrefsListener = (prefs: AudioPrefs) => void;
const audioPrefsListeners = new Set<AudioPrefsListener>();

export function subscribeAudioPrefs(listener: AudioPrefsListener): () => void {
  audioPrefsListeners.add(listener);
  return () => {
    audioPrefsListeners.delete(listener);
  };
}

function notifyAudioPrefs(): void {
  const snapshot: AudioPrefs = {
    rate: currentSpeechRate,
    voice: currentVoiceType,
    gender: currentVoiceGender,
    age: currentVoiceAge,
  };
  audioPrefsListeners.forEach((fn) => {
    try {
      fn(snapshot);
    } catch {
      // ignore
    }
  });
}

export function getVoiceGender(): VoiceGender {
  return currentVoiceGender;
}

export function setVoiceGender(gender: VoiceGender): void {
  currentVoiceGender = gender;
  persistVoiceStorage(VOICE_GENDER_STORAGE_KEY, gender);
  const nextType: VoiceType =
    currentVoiceAge === 'child' ? 'child' : currentVoiceAge === 'teen' ? 'teen' : gender;
  currentVoiceType = nextType;
  persistVoiceStorage(VOICE_TYPE_STORAGE_KEY, nextType);
  notifyAudioPrefs();
}

export function getVoiceAge(): VoiceAge {
  return currentVoiceAge;
}

export function setVoiceAge(age: VoiceAge): void {
  currentVoiceAge = age;
  persistVoiceStorage(VOICE_AGE_STORAGE_KEY, age);
  const nextType: VoiceType = age === 'adult' ? currentVoiceGender : age;
  currentVoiceType = nextType;
  persistVoiceStorage(VOICE_TYPE_STORAGE_KEY, nextType);
  notifyAudioPrefs();
}

export function getVoiceType(): VoiceType {
  return currentVoiceType;
}

export function setVoiceType(voice: VoiceType): void {
  currentVoiceType = voice;
  persistVoiceStorage(VOICE_TYPE_STORAGE_KEY, voice);
  if (voice === 'male' || voice === 'female') {
    currentVoiceGender = voice;
    currentVoiceAge = 'adult';
    persistVoiceStorage(VOICE_GENDER_STORAGE_KEY, voice);
    persistVoiceStorage(VOICE_AGE_STORAGE_KEY, 'adult');
  } else if (voice === 'child' || voice === 'teen') {
    currentVoiceAge = voice;
    persistVoiceStorage(VOICE_AGE_STORAGE_KEY, voice);
  }
  notifyAudioPrefs();
}

export function getSpeechRate(): number {
  return currentSpeechRate;
}

export function setSpeechRate(rate: number): void {
  const safe = Math.max(0.5, Math.min(2.0, Number.isFinite(rate) ? rate : 1));
  currentSpeechRate = safe;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(SPEECH_RATE_STORAGE_KEY, String(safe));
    } catch {
      // ignore storage errors
    }
  }
  notifyAudioPrefs();
}

let cachedVoices: SpeechSynthesisVoice[] = [];
let activeUtteranceRef: SpeechSynthesisUtterance | null = null;

function refreshVoiceCache(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  try {
    const list = window.speechSynthesis.getVoices();
    if (list && list.length > 0) {
      cachedVoices = list;
    }
  } catch {
    // ignore
  }
  return cachedVoices;
}

if (typeof window !== 'undefined') {
  try {
    if ('speechSynthesis' in window && window.speechSynthesis) {
      refreshVoiceCache();
      try {
        window.speechSynthesis.addEventListener('voiceschanged', refreshVoiceCache);
      } catch {
        try {
          const prevHandler = window.speechSynthesis.onvoiceschanged;
          window.speechSynthesis.onvoiceschanged = (ev) => {
            refreshVoiceCache();
            if (typeof prevHandler === 'function') {
              prevHandler.call(window.speechSynthesis, ev);
            }
          };
        } catch {
          // ignore speechSynthesis listener errors
        }
      }
    }
  } catch {
    // ignore speechSynthesis initialization errors
  }
}

export function selectEnglishVoice(
  voices: SpeechSynthesisVoice[],
  voiceType: VoiceType,
  genderOverride?: VoiceGender
): SpeechSynthesisVoice | undefined {
  if (!voices || voices.length === 0) return undefined;

  const usVoices = voices.filter(
    (v) => v.lang === 'en-US' || v.lang === 'en_US' || v.lang.toLowerCase().startsWith('en-us')
  );
  const allEnVoices =
    usVoices.length > 0
      ? usVoices
      : voices.filter((v) => v.lang.toLowerCase().startsWith('en'));

  if (allEnVoices.length === 0) return undefined;

  const maleKeywords = [
    'male',
    'guy',
    'david',
    'george',
    'daniel',
    'alex',
    'fred',
    'tom',
    'james',
    'mark',
    'john',
    'aaron',
    'andrew',
    'christopher',
    'eric',
    'roger',
    'steffan',
    'ryan',
  ];
  const femaleKeywords = [
    'female',
    'girl',
    'zira',
    'samantha',
    'karen',
    'victoria',
    'susan',
    'jenny',
    'linda',
    'catherine',
    'eva',
    'serena',
    'aria',
    'ava',
    'allison',
    'michelle',
    'emma',
    'libby',
    'sonia',
  ];
  const childMaleKeywords = ['child', 'kid', 'junior', 'boy'];
  const childFemaleKeywords = ['child', 'kid', 'junior', 'girl', 'ana', 'samantha', 'aria'];
  const elderKeywords = ['elder', 'grandfather', 'grandmother', 'arthur', 'george', 'daniel', 'roger', 'fred'];

  const resolvedGender: VoiceGender =
    voiceType === 'male'
      ? 'male'
      : voiceType === 'female'
      ? 'female'
      : genderOverride || currentVoiceGender;

  const pickMaleVoice = () =>
    allEnVoices.find((v) => {
      const name = v.name.toLowerCase();
      return (
        maleKeywords.some((k) => name.includes(k)) &&
        !femaleKeywords.some((fk) => name.includes(fk))
      );
    }) ||
    allEnVoices.find((v) => {
      const name = v.name.toLowerCase();
      return !femaleKeywords.some((fk) => name.includes(fk));
    });

  const pickFemaleVoice = () =>
    allEnVoices.find((v) => {
      const name = v.name.toLowerCase();
      return femaleKeywords.some((k) => name.includes(k));
    }) ||
    allEnVoices.find((v) => {
      const name = v.name.toLowerCase();
      return !maleKeywords.some((mk) => name.includes(mk));
    });

  let matchedVoice: SpeechSynthesisVoice | undefined;

  if (voiceType === 'child') {
    const childKeywords = resolvedGender === 'male' ? childMaleKeywords : childFemaleKeywords;
    matchedVoice =
      allEnVoices.find((v) => {
        const name = v.name.toLowerCase();
        return childKeywords.some((k) => name.includes(k));
      }) || (resolvedGender === 'male' ? pickMaleVoice() : pickFemaleVoice());
  } else if (voiceType === 'teen') {
    matchedVoice = resolvedGender === 'male' ? pickMaleVoice() : pickFemaleVoice();
  } else if (voiceType === 'elder') {
    matchedVoice =
      allEnVoices.find((v) => {
        const name = v.name.toLowerCase();
        return elderKeywords.some((k) => name.includes(k));
      }) || pickMaleVoice();
  } else if (resolvedGender === 'male') {
    matchedVoice = pickMaleVoice();
  } else {
    matchedVoice = pickFemaleVoice();
  }

  return matchedVoice || usVoices[0] || allEnVoices[0];
}

function splitTextIntoSpeechChunks(text: string, maxLen = 175): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  const sentences = cleaned.match(/[^.!?]+[.!?]*/g) || [cleaned];
  const chunks: string[] = [];
  let buffer = '';

  for (const part of sentences) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    if ((buffer + ' ' + trimmed).trim().length <= maxLen) {
      buffer = (buffer ? buffer + ' ' : '') + trimmed;
    } else {
      if (buffer) {
        chunks.push(buffer);
        buffer = '';
      }
      if (trimmed.length <= maxLen) {
        buffer = trimmed;
      } else {
        const words = trimmed.split(' ');
        for (const word of words) {
          if ((buffer + ' ' + word).trim().length <= maxLen) {
            buffer = (buffer ? buffer + ' ' : '') + word;
          } else {
            if (buffer) chunks.push(buffer);
            buffer = word;
          }
        }
      }
    }
  }
  if (buffer) chunks.push(buffer);
  return chunks;
}

async function playFallbackTtsChunks(
  text: string,
  rate: number,
  runId: number
): Promise<boolean> {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return false;
  const chunks = splitTextIntoSpeechChunks(text);
  if (chunks.length === 0) return false;

  const safeRate = Math.max(0.5, Math.min(2.0, rate));
  let playedAny = false;

  for (const chunk of chunks) {
    if (runId !== activePlaybackRunId) return playedAny;
    const ok = await new Promise<boolean>((resolve) => {
      try {
        const ttsUrl = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q=${encodeURIComponent(chunk)}`;
        const audio = new Audio(ttsUrl);
        audio.playbackRate = safeRate;
        activeFallbackAudio = audio;

        let settled = false;
        const finish = (success: boolean) => {
          if (settled) return;
          settled = true;
          window.clearTimeout(loadTimeout);
          if (activeFallbackAudio === audio) {
            activeFallbackAudio = null;
          }
          resolve(success);
        };

        const loadTimeout = window.setTimeout(() => finish(false), 12000);
        audio.onended = () => finish(true);
        audio.onerror = () => finish(false);

        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => finish(false));
        }
      } catch {
        resolve(false);
      }
    });

    if (!ok) {
      return playedAny;
    }
    playedAny = true;
  }

  return playedAny;
}

export interface SpeakEnglishOptions {
  pitchOverride?: number;
  onStart?: () => void;
  onEnd?: () => void;
}

/**
 * Pronounce English text reliably using native browser SpeechSynthesis,
 * with iOS Safari long-session guards, Chromium cancel/pause guards, and HTML5 TTS audio fallback.
 */
export function speakEnglish(
  text: string,
  rate?: number,
  voice?: VoiceType,
  options?: SpeakEnglishOptions
): Promise<void> {
  unlockAudioContext();

  const normalizedText = (text || '').replace(/_{2,}/g, ', blank, ').replace(/\s+/g, ' ').trim();
  if (!normalizedText || typeof window === 'undefined') {
    stopSpeaking();
    options?.onEnd?.();
    return Promise.resolve();
  }

  const baseRate = rate !== undefined && Number.isFinite(rate) ? rate : currentSpeechRate;
  const activeVoice = voice || currentVoiceType;
  const activeGender: VoiceGender =
    activeVoice === 'male'
      ? 'male'
      : activeVoice === 'female'
      ? 'female'
      : currentVoiceGender;
  const tunedRate =
    activeVoice === 'elder'
      ? Math.max(0.5, baseRate * 0.94)
      : activeVoice === 'teen'
      ? Math.min(2.0, baseRate * 1.03)
      : baseRate;
  const safeRate = Math.max(0.5, Math.min(2.0, tunedRate));
  const runId = ++activePlaybackRunId;

  if (activeFallbackAudio) {
    try {
      activeFallbackAudio.pause();
      activeFallbackAudio.src = '';
    } catch {
      // ignore
    }
    activeFallbackAudio = null;
  }

  notifyAudioState(true, normalizedText);
  options?.onStart?.();

  const trySpeechSynthesis = (useMatchedVoice: boolean): Promise<boolean> => {
    return new Promise((resolve) => {
      if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
        resolve(false);
        return;
      }

      try {
        const synth = window.speechSynthesis;
        const wasBusy = synth.speaking || synth.pending;
        if (wasBusy) {
          synth.cancel();
        }
        if (synth.paused) {
          synth.resume();
        }

        const voices = refreshVoiceCache();
        const matchedVoice = useMatchedVoice
          ? selectEnglishVoice(voices, activeVoice, activeGender)
          : undefined;

        const utterance = new SpeechSynthesisUtterance(normalizedText);
        utterance.lang = matchedVoice?.lang || 'en-US';
        utterance.rate = safeRate;
        utterance.pitch =
          options?.pitchOverride !== undefined
            ? options.pitchOverride
            : activeVoice === 'child'
            ? activeGender === 'male'
              ? 1.36
              : 1.44
            : activeVoice === 'teen'
            ? activeGender === 'male'
              ? 1.06
              : 1.18
            : activeVoice === 'elder'
            ? 0.78
            : activeGender === 'male'
            ? 0.90
            : 1.06;
        utterance.volume = 1;
        if (matchedVoice) {
          utterance.voice = matchedVoice;
        }

        activeUtteranceRef = utterance;

        let isFinished = false;
        let didStart = false;
        let safetyTimer: number | null = null;
        let startWatchdog: number | null = null;
        let resumePulse: number | null = null;

        const finish = (success: boolean) => {
          if (isFinished) return;
          isFinished = true;
          if (safetyTimer !== null) window.clearTimeout(safetyTimer);
          if (startWatchdog !== null) window.clearTimeout(startWatchdog);
          if (resumePulse !== null) window.clearInterval(resumePulse);
          if (activeUtteranceRef === utterance) {
            activeUtteranceRef = null;
          }
          resolve(success);
        };

        utterance.onstart = () => {
          didStart = true;
          if (startWatchdog !== null) {
            window.clearTimeout(startWatchdog);
            startWatchdog = null;
          }
        };
        utterance.onboundary = () => {
          didStart = true;
        };
        utterance.onend = () => {
          finish(didStart);
        };
        utterance.onerror = () => {
          finish(false);
        };

        const estimatedMaxMs = Math.max(
          15000,
          Math.min(90000, Math.round((normalizedText.length * 140) / safeRate))
        );
        safetyTimer = window.setTimeout(() => finish(didStart), estimatedMaxMs);

        // If iOS Safari / WebKit fails to start SpeechSynthesis within 1.2s (common after long idle), trigger HTML5 fallback
        startWatchdog = window.setTimeout(() => {
          if (!didStart && !synth.speaking && !synth.pending) {
            finish(false);
          }
        }, 1200);

        // Work around Chrome / iOS pausing long SpeechSynthesis utterances
        resumePulse = window.setInterval(() => {
          try {
            if (runId !== activePlaybackRunId) {
              finish(false);
              return;
            }
            if (synth.paused) {
              synth.resume();
            }
          } catch {
            // ignore
          }
        }, 2000);

        const triggerSpeak = () => {
          if (runId !== activePlaybackRunId || isFinished) {
            finish(false);
            return;
          }
          try {
            if (synth.paused) {
              synth.resume();
            }
            synth.speak(utterance);
            if (synth.paused) {
              synth.resume();
            }
          } catch {
            finish(false);
          }
        };

        if (wasBusy) {
          window.setTimeout(triggerSpeak, 60);
        } else {
          triggerSpeak();
        }
      } catch {
        resolve(false);
      }
    });
  };

  return (async () => {
    try {
      let played = await trySpeechSynthesis(true);
      if (!played && runId === activePlaybackRunId) {
        played = await trySpeechSynthesis(false);
      }
      if (!played && runId === activePlaybackRunId) {
        await playFallbackTtsChunks(normalizedText, safeRate, runId);
      }
    } catch (e) {
      console.warn('Speech synthesis error:', e);
    } finally {
      if (runId === activePlaybackRunId) {
        activeUtteranceRef = null;
        notifyAudioState(false);
        options?.onEnd?.();
      }
    }
  })();
}

/**
 * Convenience wrapper for arcade games so vocabulary speech gets the exact same iPhone recovery & fallback.
 */
export function speakGameWord(
  text: string,
  opts?: {
    rate?: number;
    pitch?: number;
    onStart?: () => void;
    onEnd?: () => void;
  }
): Promise<void> {
  return speakEnglish(text, opts?.rate ?? 0.95, undefined, {
    pitchOverride: opts?.pitch,
    onStart: opts?.onStart,
    onEnd: opts?.onEnd,
  });
}

let audioMuted = false;

export function isAudioMuted(): boolean {
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem('angkor_audio_muted');
      if (stored !== null) return stored === 'true';
    } catch {}
  }
  return audioMuted;
}

export function setAudioMuted(muted: boolean): void {
  audioMuted = muted;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem('angkor_audio_muted', String(muted));
    } catch {}
  }
  if (muted) {
    stopSpeaking();
  }
}

/**
 * On CORRECT Answer:
 * - Cancels any pending speech synthesis: window.speechSynthesis.cancel()
 * - Speaks "Correct!" with a cheerful young boy tone (pitch: 1.45, rate: 1.05, lang: 'en-US') across both modes.
 * - Simultaneously plays bright celebratory chime tone via Web Audio API.
 */
export function playCorrectSound(_language?: 'en' | 'km') {
  if (isAudioMuted()) return;

  unlockAudioContext();
  stopSpeaking();

  // 1. Web Audio API Chime: bright, cheerful sine wave starting at 587Hz (D5) sliding up to 880Hz (A5)
  getReadyAudioContext()
    .then((ctx) => {
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(587, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.18);

        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.43);
      } catch {
        // Graceful fallback if Web Audio is blocked
      }
    })
    .catch(() => {});

  // 2. Unified High-Quality Boy Voice for Correct Answer ("Correct!"):
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      const synth = window.speechSynthesis;
      const wasBusy = synth.speaking || synth.pending;
      if (wasBusy) {
        synth.cancel();
      }
      if (synth.paused) {
        synth.resume();
      }

      const utter = new SpeechSynthesisUtterance('Correct!');
      utter.lang = 'en-US';
      utter.pitch = 1.45; // Energetic boy tone
      utter.rate = 1.05;

      const voices = refreshVoiceCache();
      const boyVoice =
        voices.find((v) => {
          const name = v.name.toLowerCase();
          return (
            v.lang.toLowerCase().startsWith('en') &&
            (name.includes('boy') ||
              name.includes('junior') ||
              name.includes('child') ||
              name.includes('david') ||
              name.includes('alex') ||
              name.includes('male') ||
              name.includes('samantha') ||
              name.includes('daniel'))
          );
        }) || voices.find((v) => v.lang.toLowerCase().startsWith('en'));

      if (boyVoice) {
        utter.voice = boyVoice;
      }

      const triggerSpeak = () => {
        try {
          if (synth.paused) synth.resume();
          synth.speak(utter);
        } catch {
          // ignore
        }
      };

      if (wasBusy) {
        window.setTimeout(triggerSpeak, 45);
      } else {
        triggerSpeak();
      }
    } catch (e) {
      console.log('Speech synthesis error:', e);
    }
  }
}

/**
 * On INCORRECT Answer:
 * - Strictly NO human voice speech (do NOT speak "incorrect" or "ត្រឹមត្រូវ").
 * - Play the pleasant 2-tone melodic error sound via Web Audio API.
 * - Resumes suspended/interrupted AudioContext so it plays loudly and clearly on iPhone (iOS Safari).
 */
export function playIncorrectSound() {
  // Strictly cancel any active SpeechSynthesis immediately so NO human voice plays
  stopSpeaking();

  if (isAudioMuted()) return;
  unlockAudioContext();

  getReadyAudioContext()
    .then((ctx) => {
      if (!ctx) return;
      try {
        const now = ctx.currentTime;

        // Tone 1: 330 Hz (E4) for 0.15s
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = 'triangle';
        osc1.frequency.setValueAtTime(330, now);
        gain1.gain.setValueAtTime(0.32, now);
        gain1.gain.exponentialRampToValueAtTime(0.04, now + 0.14);
        gain1.gain.linearRampToValueAtTime(0.001, now + 0.15);
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.start(now);
        osc1.stop(now + 0.15);

        // Tone 2: 220 Hz (A3) smoothly following Tone 1 and fading gently over 0.35s
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(220, now + 0.14);
        gain2.gain.setValueAtTime(0.30, now + 0.14);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.49);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start(now + 0.14);
        osc2.stop(now + 0.50);
      } catch {
        // Graceful fallback
      }
    })
    .catch(() => {});
}

/**
 * Play a celebratory fanfare for quiz victory or level advancement
 */
export function playFanfareSound() {
  if (isAudioMuted()) return;
  unlockAudioContext();

  getReadyAudioContext()
    .then((ctx) => {
      if (!ctx) return;
      try {
        const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
        notes.forEach((freq, idx) => {
          const startTime = ctx.currentTime + idx * 0.1;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, startTime);

          gain.gain.setValueAtTime(0.15, startTime);
          gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.28);

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start(startTime);
          osc.stop(startTime + 0.3);
        });
      } catch {
        // Graceful fallback
      }
    })
    .catch(() => {});
}

/**
 * Play audio from an external URL (e.g. Free Dictionary API pronunciation audio),
 * with smooth fallback to SpeechSynthesis speakEnglish() if the URL is invalid, missing, or blocked.
 */
export function playAudioUrl(
  url?: string, 
  fallbackText?: string, 
  rate?: number,
  voice?: VoiceType
): Promise<void> {
  const effectiveRate = rate !== undefined && Number.isFinite(rate) ? rate : currentSpeechRate;
  const effectiveVoice = voice || currentVoiceType;

  // If no URL, immediately fall back to Web Speech API
  if (!url || typeof window === 'undefined') {
    if (fallbackText) {
      return speakEnglish(fallbackText, effectiveRate, effectiveVoice);
    }
    return Promise.resolve();
  }

  // Cancel any ongoing Web Speech API playback
  stopSpeaking();

  return new Promise((resolve) => {
    try {
      const audio = new Audio(url);
      audio.playbackRate = Math.max(0.5, Math.min(2.0, effectiveRate));
      
      const cleanUpAndFinish = () => {
        notifyAudioState(false);
        resolve();
      };

      audio.onplay = () => {
        notifyAudioState(true, fallbackText);
      };

      audio.onended = cleanUpAndFinish;

      audio.onerror = () => {
        // Fallback to speech synthesis
        if (fallbackText) {
          speakEnglish(fallbackText, effectiveRate, effectiveVoice).then(resolve);
        } else {
          cleanUpAndFinish();
        }
      };

      // Play audio
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // If browser blocked autoplay or URL failed to load, fall back to speech synthesis
          if (fallbackText) {
            speakEnglish(fallbackText, effectiveRate, effectiveVoice).then(resolve);
          } else {
            cleanUpAndFinish();
          }
        });
      }
    } catch {
      if (fallbackText) {
        speakEnglish(fallbackText, effectiveRate, effectiveVoice).then(resolve);
      } else {
        notifyAudioState(false);
        resolve();
      }
    }
  });
}

