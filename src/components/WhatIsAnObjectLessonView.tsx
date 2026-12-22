import React, { useState } from 'react';
import { Volume2, CheckCircle2, BookOpen, HelpCircle, Target } from 'lucide-react';
import { OBJECT_LESSON_DATA, ObjectQuizItem } from '../data/whatIsAnObjectLesson';
import { speakEnglish } from '../utils/audio';

interface WhatIsAnObjectLessonViewProps {
  isKh: boolean;
  speechRate?: number;
  isCompleted?: boolean;
  onCompleteLesson?: () => void;
}

export const WhatIsAnObjectLessonView: React.FC<WhatIsAnObjectLessonViewProps> = ({
  isKh,
  speechRate = 1.0,
  isCompleted = false,
  onCompleteLesson,
}) => {
  const [activeTab, setActiveTab] = useState<'study' | 'quiz'>('study');
  const [answers, setAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [submitted, setSubmitted] = useState(false);

  const quizItems: ObjectQuizItem[] = OBJECT_LESSON_DATA.quiz;

  const score = quizItems.reduce((acc, q) => {
    return acc + (answers[q.id] === q.correctKey ? 1 : 0);
  }, 0);

  const handleSelectOption = (questionId: string, key: 'A' | 'B' | 'C' | 'D') => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: key }));
  };

  const handleResetQuiz = () => {
    setAnswers({});
    setSubmitted(false);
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
              className="mx-0.5 rounded bg-amber-100 dark:bg-amber-900/60 px-1.5 py-0.5 font-semibold text-amber-900 dark:text-amber-200 underline decoration-amber-500 underline-offset-2"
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
    <div className="mx-auto max-w-3xl space-y-5 p-4 sm:p-6">
      {/* Header & Summary */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            Level 1 · Beginner Grammar
          </span>
          <div className="flex items-center gap-2">
            {isCompleted && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{isKh ? 'បានរៀនចប់' : 'Completed'}</span>
              </span>
            )}
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Sub + Verb + Object
            </span>
          </div>
        </div>

        <h1 className="mt-3 text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
          {OBJECT_LESSON_DATA.titleEn}
        </h1>
        {isKh && (
          <p className="mt-1 font-khmer text-base font-medium text-indigo-700 dark:text-indigo-300">
            {OBJECT_LESSON_DATA.titleKh}
          </p>
        )}

        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {OBJECT_LESSON_DATA.summaryEn}
        </p>
        {isKh && (
          <p className="mt-1 font-khmer text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            {OBJECT_LESSON_DATA.summaryKh}
          </p>
        )}

        {/* Study / Quiz Tab Switcher */}
        <div className="mt-4 flex gap-2 border-t border-slate-100 dark:border-slate-800 pt-4">
          <button
            type="button"
            id="btn-object-lesson-tab-study"
            onClick={() => setActiveTab('study')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${
              activeTab === 'study'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>Study Guide</span>
          </button>
          <button
            type="button"
            id="btn-object-lesson-tab-quiz"
            onClick={() => setActiveTab('quiz')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${
              activeTab === 'quiz'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <HelpCircle className="h-4 w-4" />
            <span>Lesson Quiz ({quizItems.length} Questions)</span>
          </button>
        </div>
      </div>

      {activeTab === 'study' ? (
        <div className="space-y-5">
          {/* 0. Opening Learning Objective Section */}
          <section
            id="section-object-lesson-objective"
            className="rounded-2xl border border-indigo-200 dark:border-indigo-800/80 bg-indigo-50/70 dark:bg-indigo-950/35 p-5 shadow-xs"
          >
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-2xs shrink-0">
                <Target className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-base font-bold text-indigo-950 dark:text-indigo-100">
                  {OBJECT_LESSON_DATA.objective.titleEn}
                </h2>
                {isKh && (
                  <p className="font-khmer text-xs font-medium text-indigo-700 dark:text-indigo-300">
                    {OBJECT_LESSON_DATA.objective.titleKh}
                  </p>
                )}
              </div>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-800 dark:text-slate-100">
              {OBJECT_LESSON_DATA.objective.goalEn}
            </p>
            {isKh && (
              <p className="mt-1.5 font-khmer text-sm leading-relaxed text-indigo-800 dark:text-indigo-200">
                {OBJECT_LESSON_DATA.objective.goalKh}
              </p>
            )}

            <ul className="mt-3 space-y-2 border-t border-indigo-200/70 dark:border-indigo-800/60 pt-3">
              {OBJECT_LESSON_DATA.objective.keyTakeaways.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200">
                  <span className="mt-0.5 font-bold text-indigo-600 dark:text-indigo-400">✓</span>
                  <div>
                    <p>{item.en}</p>
                    {isKh && (
                      <p className="mt-0.5 font-khmer text-xs text-slate-500 dark:text-slate-400">
                        {item.kh}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* 1. Core Sentence Formula & 4 Key Rules */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                4 Key Rules to Remember
              </h2>
              <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                Sub + Verb + Object
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {OBJECT_LESSON_DATA.rules.map((rule) => (
                <div
                  key={rule.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/60 p-4"
                >
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {rule.titleEn}
                  </h3>
                  {isKh && (
                    <p className="mt-0.5 font-khmer text-xs font-medium text-indigo-700 dark:text-indigo-300">
                      {rule.titleKh}
                    </p>
                  )}
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {rule.descriptionEn}
                  </p>
                  {isKh && (
                    <p className="mt-1 font-khmer text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {rule.descriptionKh}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* 2. Noun vs. Object Comparison Examples */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Noun vs. Object Examples
            </h2>
            {isKh && (
              <p className="mt-0.5 font-khmer text-xs text-indigo-700 dark:text-indigo-300">
                ការប្រៀបធៀបរវាង Noun (នាម) និង Object (កម្មបទ)
              </p>
            )}

            <div className="mt-3 space-y-3">
              {OBJECT_LESSON_DATA.comparisons.map((cmp) => (
                <div
                  key={cmp.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-800/50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => speakEnglish(cmp.sentence.replace(/\s*\/\s*/g, '. '), speechRate)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-200 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition cursor-pointer shrink-0"
                        title="Listen to example"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                      <span className="text-base font-semibold text-slate-900 dark:text-white">
                        {cmp.sentence}
                      </span>
                    </div>
                    <span className="rounded-md bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/70 dark:border-indigo-800 px-2.5 py-0.5 text-xs font-medium text-indigo-700 dark:text-indigo-300">
                      {cmp.patternEn}
                    </span>
                  </div>
                  {isKh && (
                    <p className="mt-1 font-khmer text-xs font-medium text-indigo-700 dark:text-indigo-300">
                      {cmp.patternKh}
                    </p>
                  )}
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {cmp.noteEn}
                  </p>
                  {isKh && (
                    <p className="mt-1 font-khmer text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {cmp.noteKh}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* 3. Note: Complement (C) */}
          <section className="rounded-2xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/25 p-5 shadow-xs">
            <h2 className="text-base font-bold text-amber-950 dark:text-amber-200">
              {OBJECT_LESSON_DATA.complementNote.titleEn}
            </h2>
            {isKh && (
              <p className="mt-0.5 font-khmer text-xs font-medium text-amber-800 dark:text-amber-300">
                {OBJECT_LESSON_DATA.complementNote.titleKh}
              </p>
            )}
            <p className="mt-1 text-sm text-amber-900 dark:text-amber-100/90">
              {OBJECT_LESSON_DATA.complementNote.subtitleEn}
            </p>
            {isKh && (
              <p className="mt-0.5 font-khmer text-xs text-amber-800 dark:text-amber-300">
                {OBJECT_LESSON_DATA.complementNote.subtitleKh}
              </p>
            )}

            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {OBJECT_LESSON_DATA.complementNote.items.map((item) => (
                <div
                  key={item.num}
                  className="rounded-xl border border-amber-200/80 dark:border-amber-800/60 bg-white dark:bg-slate-900/90 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {item.num} {item.labelEn}
                    </div>
                    <button
                      type="button"
                      onClick={() => speakEnglish(item.example, speechRate)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 hover:bg-amber-100 transition cursor-pointer shrink-0"
                      title="Listen to example"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {isKh && (
                    <div className="mt-0.5 font-khmer text-xs text-amber-800 dark:text-amber-300">
                      {item.labelKh}
                    </div>
                  )}
                  <div className="mt-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                    {item.example}
                  </div>
                  {isKh && (
                    <div className="mt-0.5 font-khmer text-xs text-slate-500 dark:text-slate-400">
                      {item.exampleKh}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : (
        /* Text-Only Quiz Tab (Zero Side Images) */
        <div className="space-y-4">
          {quizItems.map((q, idx) => {
            const selected = answers[q.id];
            const isCorrect = selected === q.correctKey;

            return (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                      Question {idx + 1} of {quizItems.length}
                    </div>
                    <h3 className="mt-1 text-base font-semibold text-slate-900 dark:text-white">
                      {q.questionEn}
                    </h3>
                    {isKh && (
                      <p className="mt-0.5 font-khmer text-sm text-indigo-700 dark:text-indigo-300">
                        {q.questionKh}
                      </p>
                    )}
                    {q.sentence && (
                      <p className="mt-2 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700 px-3 py-2 text-sm text-slate-700 dark:text-slate-200">
                        {renderHighlightedSentence(q.sentence, q.highlightedWord)}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      speakEnglish(
                        q.highlightedWord ? `${q.questionEn} ${q.sentence}` : q.questionEn,
                        speechRate
                      )
                    }
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer shrink-0"
                    title="Listen to question"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Text-only answer options (no side images) */}
                <div className="mt-4 space-y-2">
                  {q.options.map((opt) => {
                    const isSelected = selected === opt.key;
                    const isAnswer = q.correctKey === opt.key;

                    let stateStyle =
                      'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800';
                    if (submitted) {
                      if (isAnswer) {
                        stateStyle =
                          'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-100';
                      } else if (isSelected && !isAnswer) {
                        stateStyle =
                          'border-rose-400 bg-rose-50 dark:bg-rose-950/60 text-rose-900 dark:text-rose-100';
                      }
                    } else if (isSelected) {
                      stateStyle =
                        'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-950 dark:text-indigo-100 ring-2 ring-indigo-500/20';
                    }

                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => handleSelectOption(q.id, opt.key)}
                        className={`flex w-full items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left transition cursor-pointer ${stateStyle}`}
                      >
                        <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 dark:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200">
                          {opt.key}
                        </span>
                        <div>
                          <div className="text-sm font-medium">{opt.en}</div>
                          {isKh && (
                            <div className="mt-0.5 font-khmer text-xs text-slate-500 dark:text-slate-400">
                              {opt.kh}
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <div
                    className={`mt-3 rounded-xl px-3.5 py-2.5 text-sm ${
                      isCorrect
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                        : 'bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                    }`}
                  >
                    <p className="font-semibold">
                      {isCorrect ? '✓ Correct' : `✗ Correct answer: ${q.correctKey}`}
                    </p>
                    <p className="mt-0.5 text-xs sm:text-sm">{q.explanationEn}</p>
                    {isKh && (
                      <p className="mt-1 font-khmer text-xs">{q.explanationKh}</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs">
            {submitted ? (
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                Score: {score} / {quizItems.length}
                {isKh && (
                  <span className="ml-2 font-khmer text-xs font-normal text-slate-500 dark:text-slate-400">
                    (ពិន្ទុ៖ {score} / {quizItems.length})
                  </span>
                )}
              </div>
            ) : (
              <div className="text-sm text-slate-500 dark:text-slate-400">
                Answered {Object.keys(answers).length} / {quizItems.length}
              </div>
            )}

            <div className="flex gap-2">
              {submitted ? (
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
                >
                  Retry Quiz
                </button>
              ) : (
                <button
                  type="button"
                  disabled={Object.keys(answers).length < quizItems.length}
                  onClick={() => setSubmitted(true)}
                  className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  Check Answers
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Clean Lesson Completion Footer CTA (when inside LessonView modal) */}
      {onCompleteLesson && (
        <div className="flex items-center justify-end pt-1">
          <button
            type="button"
            id="btn-object-lesson-complete"
            onClick={onCompleteLesson}
            className="btn-accent-next px-6 py-2.5 rounded-xl text-white font-bold text-sm transition-all cursor-pointer flex items-center gap-2 active:scale-95 shadow-xs"
          >
            <span>{isKh ? 'បញ្ចប់មេរៀន ✓' : 'Complete Lesson ✓'}</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default WhatIsAnObjectLessonView;
