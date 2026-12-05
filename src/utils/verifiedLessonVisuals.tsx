import React from 'react';

// Generated Studio Ghibli-inspired semi-realistic 2D storybook illustrations
import imgGhibliElephant from '../assets/images/ghibli_elephant_1796452503432.jpg';
import imgGhibliSnake from '../assets/images/ghibli_snake_1796452504466.jpg';
import imgGhibliCrocodile from '../assets/images/ghibli_crocodile_1796452505553.jpg';
import imgGhibliDolphin from '../assets/images/ghibli_dolphin_1796452506279.jpg';
import imgGhibliCat from '../assets/images/ghibli_cat_1796452507129.jpg';
import imgGhibliDog from '../assets/images/ghibli_dog_1796452507683.jpg';
import imgGhibliFish from '../assets/images/ghibli_fish_1796459744324.jpg';
import imgGhibliTurtle from '../assets/images/ghibli_turtle_1796459743504.jpg';
import imgGhibliSquid from '../assets/images/ghibli_squid_1796459742817.jpg';
import imgGhibliCrab from '../assets/images/ghibli_crab_1796459744191.jpg';
import imgGhibliCow from '../assets/images/ghibli_cow_1796459743613.jpg';

export const TENSES_GUIDE_NEW_ICON = '🗓️';

export interface VerifiedLessonVisual {
  id: string;
  subjectTag: string;
  stylePreset: 'ghibli-storybook-clean';
  avoidsScaryRealistic: true;
  imageUrl: string;
  altText: string;
}

export const VISUAL_STYLE_CONFIG = {
  style: 'semi-realistic-storybook-anime',
  mood: 'warm-friendly-natural',
  strictSubjectMatch: true,
} as const;

export const LessonVisualFrame: React.FC<{
  visual: VerifiedLessonVisual | null;
  activeSubject: string;
  className?: string;
  imageClassName?: string;
}> = ({ visual, activeSubject, className, imageClassName }) => {
  if (!visual || visual.subjectTag.toLowerCase() !== activeSubject.toLowerCase()) {
    return null;
  }

  return (
    <div
      className={
        className ||
        'rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 shadow-xs'
      }
    >
      <img
        src={visual.imageUrl}
        alt={visual.altText}
        className={imageClassName || 'w-full h-full aspect-square object-cover select-none'}
        referrerPolicy="no-referrer"
        loading="lazy"
      />
    </div>
  );
};

export const VERIFIED_ANIMAL_VISUALS: Record<string, VerifiedLessonVisual> = {
  elephant: {
    id: 'visual-elephant-ghibli',
    subjectTag: 'elephant',
    stylePreset: 'ghibli-storybook-clean',
    avoidsScaryRealistic: true,
    imageUrl: imgGhibliElephant,
    altText: 'Gentle semi-realistic 2D storybook illustration of an Asian elephant walking in a sunlit meadow',
  },
  snake: {
    id: 'visual-snake-ghibli',
    subjectTag: 'snake',
    stylePreset: 'ghibli-storybook-clean',
    avoidsScaryRealistic: true,
    imageUrl: imgGhibliSnake,
    altText: 'Gentle friendly 2D storybook illustration of a smooth emerald garden snake resting on a mossy sunlit branch',
  },
  crocodile: {
    id: 'visual-crocodile-ghibli',
    subjectTag: 'crocodile',
    stylePreset: 'ghibli-storybook-clean',
    avoidsScaryRealistic: true,
    imageUrl: imgGhibliCrocodile,
    altText: 'Calm friendly 2D storybook illustration of a green river crocodile resting peacefully by lotus water',
  },
  dolphin: {
    id: 'visual-dolphin-ghibli',
    subjectTag: 'dolphin',
    stylePreset: 'ghibli-storybook-clean',
    avoidsScaryRealistic: true,
    imageUrl: imgGhibliDolphin,
    altText: 'Graceful 2D storybook illustration of a river dolphin leaping peacefully over sparkling sunlit water',
  },
  cat: {
    id: 'visual-cat-ghibli',
    subjectTag: 'cat',
    stylePreset: 'ghibli-storybook-clean',
    avoidsScaryRealistic: true,
    imageUrl: imgGhibliCat,
    altText: 'Warm 2D storybook illustration of a friendly ginger tabby cat resting on a sunlit wooden porch',
  },
  dog: {
    id: 'visual-dog-ghibli',
    subjectTag: 'dog',
    stylePreset: 'ghibli-storybook-clean',
    avoidsScaryRealistic: true,
    imageUrl: imgGhibliDog,
    altText: 'Friendly 2D storybook illustration of a golden-brown dog sitting on a sunlit meadow path',
  },
  cow: {
    id: 'visual-cow-ghibli',
    subjectTag: 'cow',
    stylePreset: 'ghibli-storybook-clean',
    avoidsScaryRealistic: true,
    imageUrl: imgGhibliCow,
    altText: 'Gentle semi-realistic 2D storybook illustration of a black-and-white dairy cow standing in a sunlit green meadow',
  },
  fish: {
    id: 'visual-fish-ghibli',
    subjectTag: 'fish',
    stylePreset: 'ghibli-storybook-clean',
    avoidsScaryRealistic: true,
    imageUrl: imgGhibliFish,
    altText: 'Warm semi-realistic 2D storybook illustration of a golden-orange fish swimming peacefully in clear sunlit water',
  },
  turtle: {
    id: 'visual-turtle-ghibli',
    subjectTag: 'turtle',
    stylePreset: 'ghibli-storybook-clean',
    avoidsScaryRealistic: true,
    imageUrl: imgGhibliTurtle,
    altText: 'Gentle semi-realistic 2D storybook illustration of a green sea turtle gliding through sunlit turquoise water',
  },
  crab: {
    id: 'visual-crab-ghibli',
    subjectTag: 'crab',
    stylePreset: 'ghibli-storybook-clean',
    avoidsScaryRealistic: true,
    imageUrl: imgGhibliCrab,
    altText: 'Warm semi-realistic 2D storybook illustration of a friendly coral-red beach crab resting on sunlit coastal sand',
  },
  squid: {
    id: 'visual-squid-ghibli',
    subjectTag: 'squid',
    stylePreset: 'ghibli-storybook-clean',
    avoidsScaryRealistic: true,
    imageUrl: imgGhibliSquid,
    altText: 'Friendly semi-realistic 2D storybook illustration of a soft coral-pink squid swimming calmly in sunlit blue ocean water',
  },
  octopus: {
    id: 'visual-octopus-ghibli',
    subjectTag: 'squid',
    stylePreset: 'ghibli-storybook-clean',
    avoidsScaryRealistic: true,
    imageUrl: imgGhibliSquid,
    altText: 'Friendly semi-realistic 2D storybook illustration of a soft coral-pink squid swimming calmly in sunlit blue ocean water',
  },
};

export const VERIFIED_ANIMAL_IMAGE_MAP: Record<string, string> = Object.fromEntries(
  Object.entries(VERIFIED_ANIMAL_VISUALS).map(([key, visual]) => [key, visual.imageUrl])
);

export function hasExactWord(text: string, word: string): boolean {
  if (!text || !word) return false;
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\b${escaped}\\b`, 'i').test(text);
}

export function resolveStrictAnimalSubject(text: string): keyof typeof VERIFIED_ANIMAL_VISUALS | null {
  if (!text) return null;
  const lower = text.toLowerCase();
  if (hasExactWord(lower, 'elephant') || lower.includes('ដំរី')) return 'elephant';
  if (hasExactWord(lower, 'dolphin') || lower.includes('ផ្សោត')) return 'dolphin';
  if (hasExactWord(lower, 'crocodile') || lower.includes('ក្រពើ')) return 'crocodile';
  if (hasExactWord(lower, 'snake') || lower.includes('ពស់')) return 'snake';
  if (hasExactWord(lower, 'turtle') || lower.includes('អណ្តើក')) return 'turtle';
  if (hasExactWord(lower, 'squid') || lower.includes('មឹក')) return 'squid';
  if (hasExactWord(lower, 'octopus')) return 'octopus';
  if (hasExactWord(lower, 'crab') || lower.includes('ក្តាម')) return 'crab';
  if (hasExactWord(lower, 'fish') || lower.includes('ត្រី')) return 'fish';
  if (hasExactWord(lower, 'cow') || lower.includes('គោ')) return 'cow';
  if (hasExactWord(lower, 'cat') || lower.includes('ឆ្មា')) return 'cat';
  if (hasExactWord(lower, 'dog') || lower.includes('ឆ្កែ')) return 'dog';
  return null;
}

export function getVerifiedAnimalVisual(subject: string): VerifiedLessonVisual | null {
  const key = resolveStrictAnimalSubject(subject);
  return key ? VERIFIED_ANIMAL_VISUALS[key] : null;
}
