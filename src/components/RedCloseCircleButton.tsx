import React from 'react';

interface RedCloseCircleButtonProps {
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  label?: string;
  id?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const RedCloseCircleButton: React.FC<RedCloseCircleButtonProps> = ({
  onClick,
  label = 'Close',
  id,
  size = 'md',
  className = '',
}) => {
  const sizeClasses =
    size === 'sm'
      ? 'h-7 w-7 text-xs'
      : size === 'lg'
      ? 'h-10 w-10 text-base'
      : 'h-9 w-9 text-sm';

  return (
    <button
      type="button"
      id={id}
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center rounded-full border border-red-400/60 bg-red-500/15 text-red-500 dark:text-red-400 shadow-xs transition-all hover:bg-red-500/25 hover:border-red-500/80 active:scale-95 cursor-pointer shrink-0 font-bold leading-none select-none ${sizeClasses} ${className}`}
    >
      <span aria-hidden="true">✕</span>
    </button>
  );
};
