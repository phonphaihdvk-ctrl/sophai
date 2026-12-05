import React from 'react';
import {
  getVerifiedAnimalVisual,
  resolveStrictAnimalSubject,
} from './verifiedLessonVisuals';

export interface KidFriendlyAnimalArtProps {
  animal: string;
  className?: string;
  size?: number | string;
}

/**
 * Renders a verified, semi-realistic Studio Ghibli-inspired 2D storybook animal illustration.
 * Uses strict subject matching so an unrelated animal image is never shown.
 */
export const KidFriendlyAnimalArt: React.FC<KidFriendlyAnimalArtProps> = ({
  animal,
  className = 'w-full h-full',
  size,
}) => {
  const subject = resolveStrictAnimalSubject(animal);
  const visual = subject ? getVerifiedAnimalVisual(subject) : null;

  if (!visual) {
    return null;
  }

  return (
    <img
      src={visual.imageUrl}
      alt={visual.altText}
      className={`object-cover rounded-2xl select-none ${className}`}
      style={size ? { width: size, height: size } : undefined}
      referrerPolicy="no-referrer"
      loading="lazy"
    />
  );
};
