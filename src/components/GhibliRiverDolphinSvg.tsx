import React from 'react';
import { VERIFIED_ANIMAL_VISUALS } from '../utils/verifiedLessonVisuals';

export interface GhibliRiverDolphinSvgProps {
  className?: string;
  size?: number | string;
  showFrame?: boolean;
}

/**
 * Semi-realistic Studio Ghibli-inspired 2D Storybook River Dolphin (ផ្សោតទន្លេ)
 * Replaces flat cartoon vector art with warm, expressive, natural 2D storybook illustration.
 */
export const GhibliRiverDolphinSvg: React.FC<GhibliRiverDolphinSvgProps> = ({
  className = 'w-full h-full',
  size,
  showFrame = false,
}) => {
  const visual = VERIFIED_ANIMAL_VISUALS.dolphin;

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
        className={`w-full aspect-square max-w-[280px] mx-auto rounded-2xl overflow-hidden border border-sky-200 dark:border-sky-800/60 bg-gradient-to-b from-sky-50 to-blue-50 dark:from-slate-900 dark:to-sky-950/40 shadow-xs flex items-center justify-center p-1.5 relative group ${className}`}
      >
        <div className="w-full h-full rounded-xl overflow-hidden transition-transform duration-300 group-hover:scale-105">
          {content}
        </div>
      </div>
    );
  }

  return content;
};
