import React from 'react';

export type SubTypeOption = {
  id: string;
  label: string;
  khLabel: string;
  countText: string;
  done: boolean;
};

export type GroupedLesson = {
  id: string;
  title: string;
  khTitle: string;
  subTypes: SubTypeOption[];
  enforceSequentialLock?: boolean;
  quizStep?: {
    label: string;
    khLabel: string;
    unlocked: boolean;
  };
};

export function SameTypeLessonModal({
  lesson,
  isStudent,
  showKhmer,
  onSelectSubType,
  onStartQuiz,
  onClose,
}: {
  lesson: GroupedLesson;
  isStudent: boolean;
  showKhmer: boolean;
  onSelectSubType: (subTypeId: string) => void;
  onStartQuiz?: () => void;
  onClose: () => void;
}) {
  const enforceLock = Boolean(lesson.enforceSequentialLock) || isStudent;

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {lesson.title}
          </h3>
          {showKhmer && (
            <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-0.5 font-khmer">
              {lesson.khTitle}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
        >
          ✕
        </button>
      </div>

      <div className="mt-4 flex flex-col gap-2.5">
        {lesson.subTypes.map((sub, i) => {
          const locked = enforceLock && i > 0 && !lesson.subTypes[i - 1].done;

          return (
            <button
              key={sub.id}
              type="button"
              disabled={locked}
              onClick={() => onSelectSubType(sub.id)}
              className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl border text-left transition ${
                locked
                  ? 'opacity-60 cursor-not-allowed bg-slate-100 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800'
                  : 'bg-slate-50/80 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:border-indigo-400 cursor-pointer'
              }`}
            >
              <div className="min-w-0">
                <div className="font-bold text-sm text-slate-900 dark:text-white">
                  {sub.label.startsWith('Part ') ? sub.label : `${i + 1}. ${sub.label}`}
                </div>
                {showKhmer && (
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-khmer">
                    {sub.khLabel}
                  </div>
                )}
                <div className="text-[11px] text-indigo-600 dark:text-indigo-400 mt-0.5">
                  {locked
                    ? showKhmer
                      ? 'បញ្ចប់ផ្នែកទី ១ ជាមុនសិន · Complete Part 1 first'
                      : 'Complete Part 1 to unlock'
                    : sub.countText}
                </div>
              </div>

              <span className="text-xs font-semibold shrink-0 whitespace-nowrap">
                {locked ? '🔒 Locked' : sub.done ? '✓ Done' : 'Start →'}
              </span>
            </button>
          );
        })}

        {lesson.quizStep && onStartQuiz && (
          <button
            type="button"
            disabled={!lesson.quizStep.unlocked}
            onClick={onStartQuiz}
            className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl border text-left transition ${
              !lesson.quizStep.unlocked
                ? 'opacity-60 cursor-not-allowed bg-slate-100 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800'
                : 'bg-indigo-50/80 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-700 hover:border-indigo-400 cursor-pointer'
            }`}
          >
            <div className="min-w-0">
              <div className="font-bold text-sm text-slate-900 dark:text-white">
                {lesson.quizStep.label}
              </div>
              {showKhmer && (
                <div className="text-xs text-slate-500 dark:text-slate-400 font-khmer">
                  {lesson.quizStep.khLabel}
                </div>
              )}
              <div className="text-[11px] text-indigo-600 dark:text-indigo-400 mt-0.5">
                {lesson.quizStep.unlocked
                  ? '20 Questions · Ready'
                  : 'Complete Part 2 to unlock Quiz'}
              </div>
            </div>

            <span className="text-xs font-semibold shrink-0 whitespace-nowrap">
              {lesson.quizStep.unlocked ? 'Take Quiz →' : '🔒 Locked'}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
