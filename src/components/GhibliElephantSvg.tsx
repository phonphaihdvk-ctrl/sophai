import React from 'react';
import { VERIFIED_ANIMAL_VISUALS } from '../utils/verifiedLessonVisuals';

export interface GhibliElephantSvgProps {
  className?: string;
  size?: number | string;
  showFrame?: boolean;
}

/**
 * Semi-realistic Studio Ghibli-inspired 2D Storybook Elephant (ដំរី)
 * Replaces flat/toy-like vector artwork with warm, expressive, kid-friendly 2D storybook illustration.
 */
export const GhibliElephantSvg: React.FC<GhibliElephantSvgProps> = ({
  className = 'w-full h-full',
  size,
  showFrame = false,
}) => {
  const visual = VERIFIED_ANIMAL_VISUALS.elephant;

  const content = (
    <img
      src={visual.imageUrl}
      alt={visual.altText}
      className={`w-full h-full object-cover select-none ${showFrame ? '' : className}`}
      style={size ? { width: size, height: size } : undefined}
      referrerPolicy="no-referrer"
      loading="lazy"
    />
  );

  if (showFrame) {
    return (
      <div
        className={`w-full aspect-square max-w-[280px] mx-auto rounded-2xl overflow-hidden border border-emerald-200 dark:border-emerald-800/60 bg-gradient-to-b from-sky-50 to-emerald-50 dark:from-slate-900 dark:to-emerald-950/40 shadow-xs flex items-center justify-center p-1.5 relative group ${className}`}
      >
        <div className="w-full h-full rounded-xl overflow-hidden transition-transform duration-300 group-hover:scale-105">
          {content}
        </div>
      </div>
    );
  }

  return content;
};
