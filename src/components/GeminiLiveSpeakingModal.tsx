import React, { useState, useMemo, useEffect } from 'react';
import {
  Mic,
  Copy,
  Check,
  ExternalLink,
  Sparkles,
  Volume2,
  MessageCircle,
  X,
  Radio,
  ChevronDown
} from 'lucide-react';

export type SpeakingPracticeMode = 'conversation' | 'roleplay' | 'pronunciation';

export interface GeminiSpeakingContext {
  level?: string;
  topic: string;
  topicKh?: string;
  contextLabel?: string;
  sampleWords?: string[];
}

interface GeminiSpeakingButtonProps {
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  isEn?: boolean;
  compact?: boolean;
  className?: string;
  id?: string;
}

export const GeminiSpeakingButton: React.FC<GeminiSpeakingButtonProps> = ({
  onClick,
  isEn = false,
  compact = false,
  className = '',
  id,
}) => {
  return (
    <button
      id={id}
      type="button"
      data-html2canvas-ignore="true"
      onClick={onClick}
      className={`print:hidden group inline-flex items-center justify-center gap-1.5 rounded-xl font-bold transition-all cursor-pointer select-none shadow-xs hover:shadow-md active:scale-[0.98] bg-gradient-to-r from-rose-600 via-indigo-600 to-blue-600 hover:from-rose-500 hover:via-indigo-500 hover:to-blue-500 text-white border border-white/20 ${
        compact
          ? 'px-2.5 py-1.5 text-[11px]'
          : 'px-3.5 py-2 text-xs'
      } ${isEn ? 'font-sans' : 'font-khmer'} ${className}`}
      title={
        isEn
          ? 'Call & Practice Speaking with Gemini Live AI'
          : 'Call & Practice with AI / និយាយសន្ទនាជាមួយ Gemini'
      }
    >
      <span className="relative flex items-center justify-center w-4 h-4 rounded-full bg-white/20 shrink-0">
        <span className="absolute inline-flex h-full w-full rounded-full bg-rose-200 opacity-60 animate-ping" />
        <Mic className="relative w-3 h-3 text-white" />
      </span>
      <span className="truncate">
        {compact
          ? isEn
            ? 'Call & Practice with AI'
            : 'និយាយសន្ទនាជាមួយ Gemini'
          : isEn
          ? 'Call & Practice with AI (Gemini Live)'
          : 'Call & Practice with AI • និយាយសន្ទនាជាមួយ Gemini'}
      </span>
      <ExternalLink className="w-3 h-3 text-white/85 shrink-0 group-hover:translate-x-0.5 transition-transform" />
    </button>
  );
};

interface GeminiLiveSpeakingModalProps {
  isOpen: boolean;
  onClose: () => void;
  context: GeminiSpeakingContext | null;
  isEn?: boolean;
}

function normalizeLevelTier(rawLevel?: string): {
  tier: 'beginner' | 'intermediate' | 'advanced';
  labelEn: string;
  labelKh: string;
  cefr: string;
} {
  const lower = (rawLevel || '').toLowerCase();
  if (lower.includes('adv') || lower.includes('c1') || lower.includes('c2')) {
    return {
      tier: 'advanced',
      labelEn: 'Advanced',
      labelKh: 'កម្រិតខ្ពស់ (Advanced)',
      cefr: 'CEFR C1–C2',
    };
  }
  if (lower.includes('int') || lower.includes('b1') || lower.includes('b2')) {
    return {
      tier: 'intermediate',
      labelEn: 'Intermediate',
      labelKh: 'កម្រិតមធ្យម (Intermediate)',
      cefr: 'CEFR B1–B2',
    };
  }
  return {
    tier: 'beginner',
    labelEn: 'Beginner',
    labelKh: 'កម្រិតដំបូង (Beginner)',
    cefr: 'CEFR A1–A2',
  };
}

export const GeminiLiveSpeakingModal: React.FC<GeminiLiveSpeakingModalProps> = ({
  isOpen,
  onClose,
  context,
  isEn = false,
}) => {
  const [mode, setMode] = useState<SpeakingPracticeMode>('conversation');
  const [copied, setCopied] = useState<boolean>(false);
  const [showDetails, setShowDetails] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setCopied(false);
      setMode('conversation');
      setShowDetails(false);
    }
  }, [isOpen, context?.topic]);

  const levelInfo = useMemo(() => normalizeLevelTier(context?.level), [context?.level]);

  const cleanTopic = useMemo(() => {
    const raw = (context?.topic || 'Daily English Conversation').trim();
    return raw || 'Daily English Conversation';
  }, [context?.topic]);

  const generatedPrompt = useMemo(() => {
    const vocabList =
      context?.sampleWords && context.sampleWords.length > 0
        ? `\nKey words to practice: ${context.sampleWords.slice(0, 8).join(', ')}.`
        : '';

    if (mode === 'pronunciation') {
      return `Hi Gemini! Please act as my friendly English Pronunciation & Speaking Coach for a ${levelInfo.labelEn} (${levelInfo.cefr}) Cambodian learner.
Topic: "${cleanTopic}".${vocabList}

How to practice with me in voice mode:
1. Give me 1 short, useful English phrase or sentence at a time related to "${cleanTopic}".
2. Wait for me to repeat it out loud, then give friendly feedback on my pronunciation and natural rhythm.
3. Keep your responses short (1–2 sentences)${levelInfo.tier === 'beginner' ? ' and give a brief Khmer (ភាសាខ្មែរ) tip if I need help' : ''}.

Let's start! Say hello and give me the first phrase to repeat.`;
    }

    if (mode === 'roleplay') {
      return `Hi Gemini! Let's do a real-life English voice roleplay for a ${levelInfo.labelEn} (${levelInfo.cefr}) learner.
Scenario / Topic: "${cleanTopic}".${vocabList}

Rules for our live voice roleplay:
1. Set a simple, realistic scene for "${cleanTopic}" and play your role naturally.
2. Speak ${levelInfo.tier === 'beginner' ? 'slowly with short A1–A2 sentences' : levelInfo.tier === 'intermediate' ? 'clearly at a natural B1–B2 pace' : 'fluently at a realistic C1–C2 professional pace'}, only 1–2 sentences per turn.
3. Wait for my reply each turn, gently suggest a better phrase if I make a mistake, and keep the conversation flowing.

Please introduce the scene in one sentence and speak your first line now!`;
    }

    if (levelInfo.tier === 'beginner') {
      return `Hi Gemini! Let's have a friendly real-time English voice conversation. I am a Beginner (${levelInfo.cefr}) student from Cambodia.
Today's Lesson Topic: "${cleanTopic}".${vocabList}

Rules for our voice practice:
1. Speak slowly and clearly using short, easy English sentences (1–2 sentences per turn).
2. Ask me ONE simple question at a time about "${cleanTopic}" and wait for me to answer.
3. Gently correct my grammar or pronunciation in an encouraging way, and give a short Khmer (ភាសាខ្មែរ) hint only if I get stuck.

Please greet me warmly and ask your first easy question now!`;
    }

    if (levelInfo.tier === 'intermediate') {
      return `Hi Gemini! Let's practice live English speaking together. I am an Intermediate (${levelInfo.cefr}) English learner.
Today's Lesson Topic: "${cleanTopic}".${vocabList}

Rules for our voice practice:
1. Speak clearly at a natural B1–B2 conversational pace (2–3 sentences max per turn).
2. Ask me engaging follow-up questions one at a time about "${cleanTopic}".
3. After I answer, briefly share 1 natural phrasing upgrade or grammar fix before asking the next question.

Please greet me and ask your opening question now!`;
    }

    return `Hi Gemini! Let's do an Advanced (${levelInfo.cefr}) live English speaking session.
Today's Topic: "${cleanTopic}".${vocabList}

Rules for our voice conversation:
1. Engage me in a thoughtful, realistic discussion on "${cleanTopic}" (keep turns concise for natural back-and-forth voice chat).
2. Ask one probing follow-up question per turn.
3. Offer brief, high-level feedback on idioms, tone, and C1–C2 fluency nuances.

Please open the discussion and ask your first question!`;
  }, [cleanTopic, context?.sampleWords, levelInfo, mode]);

  if (!isOpen || !context) return null;

  const copyPromptToClipboard = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(generatedPrompt);
      } else {
        const ta = document.createElement('textarea');
        ta.value = generatedPrompt;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // ignore clipboard errors in restricted frames
    }
  };

  return (
    <div
      id="gemini-live-speaking-modal"
      data-html2canvas-ignore="true"
      className="print:hidden fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-slate-900/65 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col animate-in zoom-in-95 duration-200 ${
          isEn ? 'font-sans' : 'font-khmer'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Banner */}
        <div className="px-4 py-3.5 sm:px-6 sm:py-4 bg-gradient-to-r from-indigo-600 via-blue-600 to-rose-600 text-white flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center shrink-0 shadow-sm">
              <Radio className="w-6 h-6 text-white animate-pulse" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="px-2 py-0.5 rounded-full bg-white/20 text-white text-[10px] font-bold uppercase tracking-wider">
                  Gemini Live Voice AI
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-300 text-slate-900 text-[10px] font-extrabold">
                  {levelInfo.cefr}
                </span>
                {context.contextLabel && (
                  <span className="px-2 py-0.5 rounded-full bg-black/25 text-white text-[10px] font-semibold truncate max-w-[160px]">
                    {context.contextLabel}
                  </span>
                )}
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-white mt-1 leading-snug">
                {isEn
                  ? 'Call & Practice Speaking with Gemini AI'
                  : 'និយាយសន្ទនាផ្ទាល់ជាមួយ Gemini AI (Live Voice)'}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition cursor-pointer shrink-0"
            aria-label={isEn ? 'Close' : 'បិទ'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1 text-slate-800 dark:text-slate-100">
          {/* Active Lesson / Day Topic Summary Box */}
          <div className="p-3 rounded-2xl bg-indigo-50/80 dark:bg-slate-800/90 border border-indigo-200/80 dark:border-slate-700 flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5">
              <MessageCircle className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300 uppercase tracking-wide">
                {isEn ? 'Speaking Topic & Level' : 'ប្រធានបទ និងកម្រិតសន្ទនា'}
              </div>
              <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug mt-0.5 break-words">
                {cleanTopic}
              </p>
              {context.topicKh && !cleanTopic.includes(context.topicKh) && (
                <p className="text-xs text-slate-600 dark:text-slate-300 font-khmer mt-0.5">
                  {context.topicKh}
                </p>
              )}
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {isEn ? `Level: ${levelInfo.labelEn} (${levelInfo.cefr})` : `កម្រិត៖ ${levelInfo.labelKh} • ${levelInfo.cefr}`}
              </p>
            </div>
          </div>

          {/* Practice Style Switcher */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300 block">
              {isEn ? 'Choose Speaking Practice Style:' : 'ជ្រើសរើសរបៀបហាត់និយាយ (Speaking Mode):'}
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  {
                    id: 'conversation' as const,
                    icon: '💬',
                    en: 'Free Talk',
                    kh: 'សន្ទនាទូទៅ',
                  },
                  {
                    id: 'roleplay' as const,
                    icon: '🎭',
                    en: 'Roleplay',
                    kh: 'ដើរតួសន្ទនា',
                  },
                  {
                    id: 'pronunciation' as const,
                    icon: '🗣️',
                    en: 'Pronunciation',
                    kh: 'ហាត់សំឡេង',
                  },
                ]
              ).map((opt) => {
                const active = mode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMode(opt.id)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold border transition cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-1 ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    <span>{opt.icon}</span>
                    <span>{isEn ? opt.en : opt.kh}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Quick Actions: Copy Prompt + Open Gemini Live */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              id="btn-copy-gemini-prompt"
              type="button"
              onClick={copyPromptToClipboard}
              className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold border transition cursor-pointer active:scale-[0.99] ${
                copied
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700'
                  : 'bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-200 border-indigo-300 dark:border-indigo-700 hover:bg-indigo-50 dark:hover:bg-slate-700'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{isEn ? 'Prompt Copied!' : 'បានចម្លងរួចរាល់!'}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 shrink-0" />
                  <span>{isEn ? 'Copy Prompt' : 'ចម្លងអត្ថបទ (Copy)'}</span>
                </>
              )}
            </button>

            <a
              id="btn-launch-gemini-live"
              href="https://gemini.google.com/app"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                void copyPromptToClipboard();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 via-indigo-600 to-blue-600 hover:from-rose-500 hover:via-indigo-500 hover:to-blue-500 text-white text-xs sm:text-sm font-extrabold shadow-md transition active:scale-[0.99] no-underline"
            >
              <Mic className="w-4 h-4 shrink-0" />
              <span>
                {isEn ? 'Open Gemini Live' : 'បើក Gemini Live'}
              </span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>
          </div>

          {/* Expandable Toggle for Steps 1-3 & Prompt Text */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-slate-50/70 dark:bg-slate-800/40">
            <button
              id="btn-toggle-gemini-details"
              type="button"
              aria-expanded={showDetails}
              onClick={() => setShowDetails((prev) => !prev)}
              className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span className="truncate">
                  {isEn
                    ? showDetails
                      ? 'Hide Steps (1–3) & Prompt Text'
                      : 'Show Steps (1–3) & Prompt Text'
                    : showDetails
                    ? 'លាក់ជំហាន ១–៣ និងអត្ថបទ Prompt'
                    : 'មើលជំហាន ១–៣ និងអត្ថបទ Prompt'}
                </span>
              </span>
              <ChevronDown
                className={`w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 transition-transform duration-200 ${
                  showDetails ? 'rotate-180 text-indigo-600 dark:text-indigo-400' : ''
                }`}
              />
            </button>

            {showDetails && (
              <div className="px-3.5 pb-3.5 pt-2 space-y-3 border-t border-slate-200/80 dark:border-slate-700/80 animate-in fade-in duration-150">
                {/* 3 Easy Steps Guide */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                    <div className="text-[11px] font-extrabold text-indigo-700 dark:text-indigo-300">
                      {isEn ? '1. Copy Prompt' : '១. ចម្លងប្រយោគណែនាំ'}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                      {isEn
                        ? 'Click Copy Prompt above to copy this lesson prompt.'
                        : 'ចុចប៊ូតុងចម្លងខាងលើដើម្បីចម្លងប្រធានបទមេរៀននេះ។'}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                    <div className="text-[11px] font-extrabold text-blue-700 dark:text-blue-300">
                      {isEn ? '2. Paste in Gemini' : '២. បិទភ្ជាប់ក្នុង Gemini'}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                      {isEn
                        ? 'Paste (Ctrl+V / Long-press) into the Gemini chat box.'
                        : 'ចុច Paste (បិទភ្ជាប់) ក្នុងប្រអប់សន្ទនារបស់ Gemini។'}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/70">
                    <div className="text-[11px] font-extrabold text-rose-700 dark:text-rose-300">
                      {isEn ? '3. Tap Live Voice 🎙️' : '៣. ចុចមេក្រូ Gemini Live 🎙️'}
                    </div>
                    <p className="text-[11px] text-slate-700 dark:text-slate-300 mt-0.5 leading-relaxed">
                      {isEn
                        ? 'Tap the Mic or Gemini Live waveform icon to talk out loud!'
                        : 'ចុចរូបមេក្រូ ឬរលកសំឡេង Live ដើម្បីនិយាយឆ្លើយឆ្លងផ្ទាល់!'}
                    </p>
                  </div>
                </div>

                {/* Ready-to-Copy Prompt Text */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 block">
                    {isEn
                      ? 'Ready-to-Use AI Speaking Prompt:'
                      : 'អត្ថបទណែនាំ AI សម្រាប់មេរៀននេះ (Prompt):'}
                  </span>
                  <pre className="w-full p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-sans text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed max-h-40 overflow-y-auto select-all">
                    {generatedPrompt}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Info & Close */}
        <div className="px-4 py-3 sm:px-5 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 min-w-0">
            <Volume2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
            <span className="truncate">
              {isEn
                ? 'Opens gemini.google.com/app in a new tab'
                : 'បើកកម្មវិធី Gemini ក្នុងផ្ទាំងថ្មី (New Tab)'}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl bg-slate-200/80 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-bold transition cursor-pointer shrink-0"
          >
            {isEn ? 'Close' : 'បិទ'}
          </button>
        </div>
      </div>
    </div>
  );
};
