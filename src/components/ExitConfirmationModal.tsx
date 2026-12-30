import React, { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';

interface ExitConfirmationModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  isEn?: boolean;
  appLanguage?: 'km' | 'kh' | 'en';
  titleKh?: string;
  titleEn?: string;
  messageKh?: string;
  messageEn?: string;
}

const stripLeadingWarningEmoji = (text: string): string =>
  text.replace(/^\s*⚠️\s*/u, '').trim();

export const ExitConfirmationModal: React.FC<ExitConfirmationModalProps> = ({
  isOpen,
  onConfirm,
  onCancel,
  isEn = false,
  appLanguage,
  titleKh = 'បញ្ជាក់ការចាកចេញ',
  titleEn = 'Confirm Exit',
  messageKh = 'តើអ្នកពិតជាចង់ចាកចេញពីលំហាត់នេះមែនទេ?',
  messageEn = 'Are you sure you want to leave this exercise?',
}) => {
  const isEnglish = isEn || appLanguage === 'en';

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  const displayTitle = stripLeadingWarningEmoji(isEnglish ? titleEn : titleKh);
  const displayMessage = isEnglish ? messageEn : messageKh;
  const cancelText = isEnglish ? 'No' : 'ទេ';
  const confirmText = isEnglish ? 'Confirm' : 'បញ្ជាក់';

  return (
    <div
      id="exit-confirmation-dialog-backdrop"
      className="fixed inset-0 z-[10000] bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exit-modal-title"
      aria-describedby="exit-modal-message"
      onClick={onCancel}
    >
      <div
        id="exit-confirmation-dialog-card"
        style={{
          fontFamily: "'Khmer OS Hanuman', 'Hanuman', 'Noto Sans Khmer', 'Inter', sans-serif",
        }}
        className="w-full max-w-sm sm:max-w-md rounded-2xl bg-white/98 dark:bg-slate-900/98 border border-slate-200/85 dark:border-slate-700/80 shadow-[0_20px_50px_rgba(15,23,42,0.18)] p-6 sm:p-7 text-center animate-in fade-in zoom-in-95 duration-200 ease-out"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Clean Circular Warning Icon */}
        <div className="w-15 h-15 rounded-full bg-gradient-to-br from-amber-50 via-orange-50 to-rose-100/90 dark:from-amber-950/60 dark:via-orange-950/50 dark:to-rose-950/50 border border-amber-200/90 dark:border-amber-700/70 ring-4 ring-amber-100/70 dark:ring-amber-900/25 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto mb-4 shadow-xs">
          <AlertTriangle className="w-7 h-7 stroke-[2.2]" />
        </div>

        {/* Title */}
        <h3
          id="exit-modal-title"
          className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug mb-2 font-khmer"
        >
          {displayTitle}
        </h3>

        {/* Message */}
        <p
          id="exit-modal-message"
          className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 font-khmer leading-relaxed mb-6"
        >
          {displayMessage}
        </p>

        {/* Action Buttons: Soft Neutral Outline ("No / ទេ") + Vibrant Gradient Red ("Confirm / បញ្ជាក់") */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            id="btn-cancel-exit-stay"
            onClick={onCancel}
            autoFocus
            className="w-full py-2.5 px-4 rounded-xl border border-slate-300/90 dark:border-slate-600 bg-slate-50/75 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700 active:scale-[0.98] text-slate-700 dark:text-slate-200 font-bold text-sm font-khmer transition-all duration-150 cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span>{cancelText}</span>
          </button>

          <button
            type="button"
            id="btn-confirm-exit-close"
            onClick={onConfirm}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-rose-500 via-red-600 to-rose-600 hover:from-rose-600 hover:via-red-700 hover:to-rose-700 active:scale-[0.98] text-white font-bold text-sm font-khmer shadow-md shadow-red-500/25 hover:shadow-lg hover:shadow-red-500/35 transition-all duration-150 cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span>{confirmText}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
