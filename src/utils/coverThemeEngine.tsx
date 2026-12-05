import React from 'react';
import { UserCoverConfig, CoverPatternType, CoverBlendMode, CoverTone } from '../types';

export interface CoverPatternDef {
  id: CoverPatternType;
  nameKh: string;
  nameEn: string;
  descriptionKh: string;
  descriptionEn: string;
  icon: string;
}

export const COVER_PATTERNS: CoverPatternDef[] = [
  {
    id: 'none',
    nameKh: 'គ្មានលំនាំ (None)',
    nameEn: 'None',
    descriptionKh: 'ផ្ទៃរលោងធម្មតាគ្មានលំនាំក្រឡា',
    descriptionEn: 'Clean surface without texture',
    icon: '⊘',
  },
  {
    id: 'khmer-floral',
    nameKh: 'ផ្កាច័ន្ទខ្មែរ (Khmer Floral)',
    nameEn: 'Khmer Floral (Kbach Chan)',
    descriptionKh: 'ក្បាច់ផ្កាច័ន្ទបុរាណខ្មែរ រចនាបថប្រណីត',
    descriptionEn: 'Traditional Cambodian Kbach Chan royal blossom',
    icon: '🌸',
  },
  {
    id: 'lotus-bloom',
    nameKh: 'ផ្កាឈូករីក (Lotus Bloom)',
    nameEn: 'Lotus Bloom',
    descriptionKh: 'មណ្ឌលផ្កាឈូកពិសិដ្ឋរីកត្រដាងស្រទាប់',
    descriptionEn: 'Sacred concentric blooming lotus mandala',
    icon: '🪷',
  },
  {
    id: 'tech-grid',
    nameKh: 'ក្រឡាចត្រង្គបច្ចេកវិទ្យា (Tech Grid)',
    nameEn: 'Tech Grid Matrix',
    descriptionKh: 'ក្រឡាចត្រង្គអនាគត និងចំនុចប្រសព្វឌីជីថល',
    descriptionEn: 'Cyber matrix with vertex crosshairs',
    icon: '▦',
  },
  {
    id: 'sacred-geometry',
    nameKh: 'ធរណីមាត្រពិសិដ្ឋ (Sacred Geometry)',
    nameEn: 'Sacred Geometry',
    descriptionKh: 'រង្វង់ផ្កានៃជីវិត និងទម្រង់ពហុកោណមាស',
    descriptionEn: 'Interlocking circles and flower of life',
    icon: '✡',
  },
  {
    id: 'starfield',
    nameKh: 'មេឃផ្កាយរះ (Cosmic Starfield)',
    nameEn: 'Cosmic Starfield',
    descriptionKh: 'ផ្កាយចែងចាំង និងក្រុមតារានិករលើផ្ទៃមេឃ',
    descriptionEn: 'Shining stars, constellations, and cosmic nebulae',
    icon: '✨',
  },
  {
    id: 'radial-dots',
    nameKh: 'ចំណុចពន្លឺ (Radial Dots)',
    nameEn: 'Radial Halftone Dots',
    descriptionKh: 'ចំណុចតូចៗរៀបជួរតាមលំដាប់លំដោយទាន់សម័យ',
    descriptionEn: 'Modern rhythmic dotted texture',
    icon: '⁖',
  },
  {
    id: 'diagonal-stripes',
    nameKh: 'ឆ្នូតទាន់សម័យ (Diagonal Stripes)',
    nameEn: 'Diagonal Stripes',
    descriptionKh: 'ឆ្នូតទេរ ៤៥ ដឺក្រេប្រណីតភាព',
    descriptionEn: 'Clean 45-degree micro diagonal pinstripes',
    icon: '▨',
  },
  {
    id: 'wave-mesh',
    nameKh: 'រលកសរសៃ (Wave Mesh)',
    nameEn: 'Wave Mesh Topography',
    descriptionKh: 'រលកសរសៃរាងកោងដូចផែនទីភូមិសាស្ត្រ',
    descriptionEn: 'Smooth topographical contour lines',
    icon: '〰',
  },
];

export const COVER_BLEND_MODES: Array<{ id: CoverBlendMode; labelKh: string; labelEn: string }> = [
  { id: 'overlay', labelKh: 'កម្រិត Overlay (ស្រទន់ & រស់រវើក)', labelEn: 'Overlay (Vibrant)' },
  { id: 'soft-light', labelKh: 'ពន្លឺស្រាល Soft Light', labelEn: 'Soft Light (Subtle)' },
  { id: 'screen', labelKh: 'ភ្លឺច្បាស់ Screen', labelEn: 'Screen (Bright)' },
  { id: 'normal', labelKh: 'ធម្មតា Normal', labelEn: 'Normal (Direct)' },
  { id: 'multiply', labelKh: 'ស្រអាប់ជ្រៅ Multiply', labelEn: 'Multiply (Dark Accent)' },
];

export const COVER_TONES: Array<{ id: CoverTone; nameKh: string; nameEn: string; color: string; rgb: string }> = [
  { id: 'white', nameKh: 'ពណ៌សបរិសុទ្ធ (Pure White)', nameEn: 'Pure White', color: '#ffffff', rgb: '255, 255, 255' },
  { id: 'amber', nameKh: 'ពណ៌មាសអំពិលអំពែក (Golden Amber)', nameEn: 'Golden Amber', color: '#fbbf24', rgb: '251, 191, 36' },
  { id: 'cyan', nameKh: 'ពណ៌ខៀវនីអុង (Neon Cyan)', nameEn: 'Neon Cyan', color: '#38bdf8', rgb: '56, 189, 248' },
  { id: 'purple', nameKh: 'ពណ៌ស្វាយរាជ (Royal Violet)', nameEn: 'Royal Violet', color: '#c084fc', rgb: '192, 132, 252' },
  { id: 'emerald', nameKh: 'ពណ៌ត្បូងមរកត (Emerald Green)', nameEn: 'Emerald Green', color: '#34d399', rgb: '52, 211, 153' },
  { id: 'gold', nameKh: 'ពណ៌សំរឹទ្ធមាស (Imperial Gold)', nameEn: 'Imperial Gold', color: '#f59e0b', rgb: '245, 158, 11' },
];

export const DEFAULT_USER_COVER: UserCoverConfig = {
  type: 'gradient',
  value: 'linear-gradient(135deg, #78350f 0%, #b45309 35%, #d97706 70%, #fef08a 100%)',
  coverOpacity: 1,
  piOpacity: 0.13,
  patternOverlay: 'sacred-geometry',
  patternOpacity: 0.6,
  patternBlendMode: 'overlay',
  overlayTone: 'amber',
  title: 'Golden Angkor',
};

export const PROFILE_COVER_HISTORY_KEY = 'angkor_english_profile_cover_history_v1';
export const PROFILE_COVER_HISTORY_EVENT = 'profileCoverHistoryUpdated';
const MAX_UPLOADED_COVER_HISTORY = 10;

export function loadUploadedProfileCovers(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PROFILE_COVER_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0 && !item.startsWith('blob:'))
      .slice(0, MAX_UPLOADED_COVER_HISTORY);
  } catch {
    return [];
  }
}

export function saveUploadedProfileCovers(urls: string[]): string[] {
  const deduped: string[] = [];
  for (const u of urls) {
    if (typeof u === 'string' && u.trim() && !u.startsWith('blob:') && !deduped.includes(u)) {
      deduped.push(u);
    }
    if (deduped.length >= MAX_UPLOADED_COVER_HISTORY) break;
  }

  if (typeof window !== 'undefined') {
    let candidate = [...deduped];
    while (candidate.length >= 0) {
      try {
        window.localStorage.setItem(PROFILE_COVER_HISTORY_KEY, JSON.stringify(candidate));
        window.dispatchEvent(new CustomEvent(PROFILE_COVER_HISTORY_EVENT, { detail: candidate }));
        return candidate;
      } catch {
        if (candidate.length <= 1) {
          try {
            window.localStorage.removeItem(PROFILE_COVER_HISTORY_KEY);
          } catch {
            // ignore
          }
          break;
        }
        candidate = candidate.slice(0, candidate.length - 1);
      }
    }
  }
  return deduped;
}

export function addUploadedProfileCover(url: string): string[] {
  if (!url || !url.trim() || url.startsWith('blob:')) {
    return loadUploadedProfileCovers();
  }
  const existing = loadUploadedProfileCovers();
  const next = [url, ...existing.filter((u) => u !== url)].slice(0, MAX_UPLOADED_COVER_HISTORY);
  return saveUploadedProfileCovers(next);
}

export function removeUploadedProfileCover(url: string): string[] {
  const existing = loadUploadedProfileCovers();
  const next = existing.filter((u) => u !== url);
  return saveUploadedProfileCovers(next);
}

// =========================================================================
// PERSISTENT ACTIVE PROFILE COVER STORAGE (angkor_english_profile_cover_v1)
// =========================================================================
export interface SavedProfileCover {
  mode: 'gradient' | 'solid' | 'photo';
  pattern: string;
  photoDataUrl?: string;
  solidColor?: string;
  gradientClass?: string;
  title?: string;
  imageCrop?: { x: number; y: number; scale: number };
  coverOpacity?: number;
  piOpacity?: number;
  patternOpacity?: number;
  patternBlendMode?: CoverBlendMode;
  overlayTone?: CoverTone;
}

const COVER_STORAGE_KEY = 'angkor_english_profile_cover_v1';

export function saveProfileCoverToStorage(cover: SavedProfileCover): void {
  if (typeof window === 'undefined') return;
  try {
    // Never persist transient blob: URLs
    if (cover.mode === 'photo' && cover.photoDataUrl && cover.photoDataUrl.startsWith('blob:')) {
      return;
    }
    window.localStorage.setItem(COVER_STORAGE_KEY, JSON.stringify(cover));
  } catch (err) {
    // If quota is tight, trim cover history first and retry once
    try {
      const history = loadUploadedProfileCovers();
      if (history.length > 1) {
        saveUploadedProfileCovers(history.slice(0, 1));
      } else {
        window.localStorage.removeItem(PROFILE_COVER_HISTORY_KEY);
      }
      window.localStorage.setItem(COVER_STORAGE_KEY, JSON.stringify(cover));
    } catch (retryErr) {
      console.error('Failed to save profile cover:', err, retryErr);
    }
  }
}

export function loadProfileCoverFromStorage(): SavedProfileCover | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(COVER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedProfileCover;
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.mode === 'photo' && (!parsed.photoDataUrl || parsed.photoDataUrl.startsWith('blob:'))) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function userCoverToSavedCover(cover: UserCoverConfig): SavedProfileCover {
  const mode: SavedProfileCover['mode'] =
    cover.type === 'image' ? 'photo' : cover.type === 'solid' ? 'solid' : 'gradient';
  return {
    mode,
    pattern: cover.patternOverlay || 'sacred-geometry',
    photoDataUrl: mode === 'photo' ? cover.value : undefined,
    solidColor: mode === 'solid' ? cover.value : undefined,
    gradientClass: mode === 'gradient' ? cover.value : undefined,
    title: cover.title,
    imageCrop: cover.imageCrop,
    coverOpacity: cover.coverOpacity,
    piOpacity: cover.piOpacity,
    patternOpacity: cover.patternOpacity,
    patternBlendMode: cover.patternBlendMode,
    overlayTone: cover.overlayTone,
  };
}

export function savedCoverToUserCover(saved: SavedProfileCover): UserCoverConfig {
  const type: UserCoverConfig['type'] =
    saved.mode === 'photo' ? 'image' : saved.mode === 'solid' ? 'solid' : 'gradient';
  const value =
    saved.mode === 'photo'
      ? saved.photoDataUrl || DEFAULT_USER_COVER.value
      : saved.mode === 'solid'
      ? saved.solidColor || '#1e1b4b'
      : saved.gradientClass || DEFAULT_USER_COVER.value;

  return {
    type,
    value,
    title: saved.title || (saved.mode === 'photo' ? 'Custom Uploaded Cover' : DEFAULT_USER_COVER.title),
    imageCrop: saved.mode === 'photo' ? saved.imageCrop || { x: 0, y: 0, scale: 1 } : undefined,
    coverOpacity: typeof saved.coverOpacity === 'number' ? saved.coverOpacity : DEFAULT_USER_COVER.coverOpacity,
    piOpacity: typeof saved.piOpacity === 'number' ? saved.piOpacity : DEFAULT_USER_COVER.piOpacity,
    patternOverlay: (saved.pattern as CoverPatternType) || 'sacred-geometry',
    patternOpacity: typeof saved.patternOpacity === 'number' ? saved.patternOpacity : DEFAULT_USER_COVER.patternOpacity,
    patternBlendMode: saved.patternBlendMode || DEFAULT_USER_COVER.patternBlendMode,
    overlayTone: saved.overlayTone || DEFAULT_USER_COVER.overlayTone,
  };
}

export async function compressImageToDataUrl(file: File, maxWidth = 960): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / (img.width || maxWidth));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable'));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function getCoverBackgroundStyle(cover?: UserCoverConfig): React.CSSProperties {
  const current = cover || DEFAULT_USER_COVER;
  const coverOpacity = typeof current.coverOpacity === 'number' ? current.coverOpacity : 1;
  if (coverOpacity < 1) {
    return {};
  }
  if (current.type === 'gradient') {
    return { background: current.value };
  }
  if (current.type === 'solid') {
    return { backgroundColor: current.value };
  }
  if (current.type === 'image') {
    return {
      backgroundColor: '#0f172a',
    };
  }
  return { background: DEFAULT_USER_COVER.value };
}

export function getCoverImageStyle(
  crop?: { x?: number; y?: number; scale?: number } | null
): React.CSSProperties {
  const rawX = typeof crop?.x === 'number' && Number.isFinite(crop.x) ? crop.x : 0;
  const rawY = typeof crop?.y === 'number' && Number.isFinite(crop.y) ? crop.y : 0;
  const rawScale = typeof crop?.scale === 'number' && Number.isFinite(crop.scale) ? crop.scale : 1;

  const clampedX = Math.max(-50, Math.min(50, rawX));
  const clampedY = Math.max(-50, Math.min(50, rawY));
  const safeScale = Math.max(1, Math.min(2.5, Number(rawScale.toFixed(2))));

  const posX = Math.max(0, Math.min(100, 50 - clampedX));
  const posY = Math.max(0, Math.min(100, 50 - clampedY));

  return {
    objectPosition: `${posX}% ${posY}%`,
    transform: `scale(${safeScale})`,
    transformOrigin: `${posX}% ${posY}%`,
  };
}

interface CoverPatternLayerProps {
  coverTheme?: UserCoverConfig;
  className?: string;
}

export const CoverPatternLayer: React.FC<CoverPatternLayerProps> = ({ coverTheme, className = '' }) => {
  const current = coverTheme || DEFAULT_USER_COVER;
  const rawPattern = current.patternOverlay || 'sacred-geometry';
  const coverOpacity =
    typeof current.coverOpacity === 'number'
      ? Math.max(0.1, Math.min(1, current.coverOpacity))
      : 1;

  const baseBackgroundLayer =
    current.type === 'image' && current.value ? (
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none select-none transition-opacity duration-200"
        style={{ opacity: coverOpacity }}
      >
        <img
          src={current.value}
          alt="Cover"
          style={getCoverImageStyle(current.imageCrop)}
          className="w-full h-full object-cover pointer-events-none select-none"
        />
      </div>
    ) : current.type === 'solid' ? (
      <div
        className="absolute inset-0 pointer-events-none select-none transition-opacity duration-200"
        style={{ backgroundColor: current.value, opacity: coverOpacity }}
      />
    ) : (
      <div
        className="absolute inset-0 pointer-events-none select-none transition-opacity duration-200"
        style={{ background: current.value || DEFAULT_USER_COVER.value, opacity: coverOpacity }}
      />
    );
  
  // Normalize legacy names
  let pattern: CoverPatternType = rawPattern;
  if (rawPattern === ('angkor' as any)) pattern = 'sacred-geometry';
  if (rawPattern === ('dots' as any)) pattern = 'radial-dots';
  if (rawPattern === ('grid' as any)) pattern = 'tech-grid';
  if (rawPattern === ('stripes' as any)) pattern = 'diagonal-stripes';
  if (rawPattern === ('mesh' as any)) pattern = 'wave-mesh';

  if (pattern === 'none') {
    return baseBackgroundLayer;
  }

  const opacity = typeof current.patternOpacity === 'number' ? Math.max(0, Math.min(1, current.patternOpacity)) : 0.6;
  const blendMode = current.patternBlendMode || 'overlay';
  const toneObj = COVER_TONES.find((t) => t.id === current.overlayTone) || COVER_TONES[0];
  const strokeColor = toneObj.color;

  const patternId = `pat-${pattern}-${toneObj.id}`;

  return (
    <>
      {baseBackgroundLayer}
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-300 opacity-60 ${className}`}
        style={{
          opacity,
          mixBlendMode: blendMode,
        }}
      >
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          {/* 1. Khmer Floral (Kbach Chan ផ្កាច័ន្ទ) */}
          {pattern === 'khmer-floral' && (
            <pattern id={patternId} width="60" height="60" patternUnits="userSpaceOnUse">
              <g stroke={strokeColor} strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                {/* Center blossom core */}
                <circle cx="30" cy="30" r="3.5" fill={strokeColor} fillOpacity="0.4" />
                <circle cx="30" cy="30" r="7" strokeDasharray="1 2" />
                {/* 4 Cardinal Diamond Petals */}
                <path d="M30 14 C27 20, 27 24, 30 26 C33 24, 33 20, 30 14 Z" fill={strokeColor} fillOpacity="0.2" />
                <path d="M30 46 C27 40, 27 36, 30 34 C33 36, 33 40, 30 46 Z" fill={strokeColor} fillOpacity="0.2" />
                <path d="M14 30 C20 27, 24 27, 26 30 C24 33, 20 33, 14 30 Z" fill={strokeColor} fillOpacity="0.2" />
                <path d="M46 30 C40 27, 36 27, 34 30 C36 33, 40 33, 46 30 Z" fill={strokeColor} fillOpacity="0.2" />
                {/* 4 Diagonal Petal Whisps */}
                <path d="M19 19 Q25 25 30 30" strokeWidth="0.8" />
                <path d="M41 19 Q35 25 30 30" strokeWidth="0.8" />
                <path d="M19 41 Q25 35 30 30" strokeWidth="0.8" />
                <path d="M41 41 Q35 35 30 30" strokeWidth="0.8" />
                {/* Corner Lotus tips */}
                <circle cx="0" cy="0" r="4" fill={strokeColor} fillOpacity="0.3" />
                <circle cx="60" cy="0" r="4" fill={strokeColor} fillOpacity="0.3" />
                <circle cx="0" cy="60" r="4" fill={strokeColor} fillOpacity="0.3" />
                <circle cx="60" cy="60" r="4" fill={strokeColor} fillOpacity="0.3" />
                <path d="M0 8 Q6 6 8 0" />
                <path d="M60 8 Q54 6 52 0" />
                <path d="M0 52 Q6 54 8 60" />
                <path d="M60 52 Q54 54 52 60" />
              </g>
            </pattern>
          )}

          {/* 2. Lotus Bloom (ផ្កាឈូករីក) */}
          {pattern === 'lotus-bloom' && (
            <pattern id={patternId} width="64" height="64" patternUnits="userSpaceOnUse">
              <g stroke={strokeColor} strokeWidth="1.2" fill="none">
                {/* Concentric Pistil */}
                <circle cx="32" cy="32" r="3" fill={strokeColor} fillOpacity="0.5" />
                <circle cx="32" cy="32" r="6" />
                <circle cx="32" cy="32" r="11" strokeDasharray="2 2" />
                {/* 8 Lotus Petal Loops */}
                <path d="M32 12 C28 20, 24 24, 32 32 C40 24, 36 20, 32 12 Z" fill={strokeColor} fillOpacity="0.15" />
                <path d="M32 52 C28 44, 24 40, 32 32 C40 40, 36 44, 32 52 Z" fill={strokeColor} fillOpacity="0.15" />
                <path d="M12 32 C20 28, 24 24, 32 32 C24 40, 20 36, 12 32 Z" fill={strokeColor} fillOpacity="0.15" />
                <path d="M52 32 C44 28, 40 24, 32 32 C40 40, 44 36, 52 32 Z" fill={strokeColor} fillOpacity="0.15" />
                {/* Diagonals */}
                <path d="M18 18 C24 24, 26 27, 32 32 C27 26, 24 24, 18 18 Z" />
                <path d="M46 18 C40 24, 38 27, 32 32 C37 26, 40 24, 46 18 Z" />
                <path d="M18 46 C24 40, 26 37, 32 32 C27 38, 24 40, 18 46 Z" />
                <path d="M46 46 C40 40, 38 37, 32 32 C37 38, 40 40, 46 46 Z" />
                {/* Corner connectors */}
                <circle cx="0" cy="0" r="2" fill={strokeColor} />
                <circle cx="64" cy="0" r="2" fill={strokeColor} />
                <circle cx="0" cy="64" r="2" fill={strokeColor} />
                <circle cx="64" cy="64" r="2" fill={strokeColor} />
              </g>
            </pattern>
          )}

          {/* 3. Tech Grid Matrix (ក្រឡាចត្រង្គ) */}
          {pattern === 'tech-grid' && (
            <pattern id={patternId} width="32" height="32" patternUnits="userSpaceOnUse">
              <g stroke={strokeColor} strokeWidth="0.8" fill="none">
                <path d="M32 0 L0 0 0 32" strokeOpacity="0.6" />
                {/* Corner crosshairs */}
                <path d="M-3 0 L3 0 M0 -3 L0 3" strokeWidth="1.2" />
                <path d="M29 32 L35 32 M32 29 L32 35" strokeWidth="1.2" />
                {/* Micro dot in center */}
                <circle cx="16" cy="16" r="1.2" fill={strokeColor} fillOpacity="0.8" />
              </g>
            </pattern>
          )}

          {/* 4. Sacred Geometry (ធរណីមាត្រពិសិដ្ឋ) */}
          {pattern === 'sacred-geometry' && (
            <pattern id={patternId} width="60" height="60" patternUnits="userSpaceOnUse">
              <g stroke={strokeColor} strokeWidth="0.9" fill="none" strokeOpacity="0.7">
                <circle cx="30" cy="30" r="16" />
                <circle cx="30" cy="14" r="16" />
                <circle cx="30" cy="46" r="16" />
                <circle cx="16" cy="22" r="16" />
                <circle cx="44" cy="22" r="16" />
                <circle cx="16" cy="38" r="16" />
                <circle cx="44" cy="38" r="16" />
                <polygon points="30,14 44,38 16,38" strokeWidth="0.6" strokeDasharray="2 2" />
                <polygon points="30,46 44,22 16,22" strokeWidth="0.6" strokeDasharray="2 2" />
              </g>
            </pattern>
          )}

          {/* 5. Cosmic Starfield (មេឃផ្កាយរះ) */}
          {pattern === 'starfield' && (
            <pattern id={patternId} width="80" height="80" patternUnits="userSpaceOnUse">
              <g fill={strokeColor}>
                {/* 4-point star burst */}
                <path d="M40 28 Q40 36 32 36 Q40 36 40 44 Q40 36 48 36 Q40 36 40 28 Z" fillOpacity="0.9" />
                {/* Tiny stars */}
                <circle cx="14" cy="18" r="1.5" fillOpacity="0.7" />
                <circle cx="68" cy="22" r="1.2" fillOpacity="0.8" />
                <circle cx="20" cy="62" r="1.8" fillOpacity="0.85" />
                <circle cx="62" cy="68" r="1.4" fillOpacity="0.6" />
                <circle cx="4" cy="40" r="1" fillOpacity="0.5" />
                <circle cx="76" cy="50" r="1.2" fillOpacity="0.65" />
                {/* Constellation line */}
                <line x1="14" y1="18" x2="32" y2="36" stroke={strokeColor} strokeWidth="0.5" strokeOpacity="0.3" />
                <line x1="48" y1="36" x2="68" y2="22" stroke={strokeColor} strokeWidth="0.5" strokeOpacity="0.3" />
                <line x1="20" y1="62" x2="40" y2="44" stroke={strokeColor} strokeWidth="0.5" strokeOpacity="0.3" />
              </g>
            </pattern>
          )}

          {/* 6. Radial Dots (ចំណុចពន្លឺ) */}
          {pattern === 'radial-dots' && (
            <pattern id={patternId} width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="12" cy="12" r="2.2" fill={strokeColor} fillOpacity="0.8" />
              <circle cx="0" cy="0" r="1.2" fill={strokeColor} fillOpacity="0.5" />
              <circle cx="24" cy="0" r="1.2" fill={strokeColor} fillOpacity="0.5" />
              <circle cx="0" cy="24" r="1.2" fill={strokeColor} fillOpacity="0.5" />
              <circle cx="24" cy="24" r="1.2" fill={strokeColor} fillOpacity="0.5" />
            </pattern>
          )}

          {/* 7. Diagonal Stripes (ឆ្នូតទាន់សម័យ) */}
          {pattern === 'diagonal-stripes' && (
            <pattern id={patternId} width="20" height="20" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="20" stroke={strokeColor} strokeWidth="2.5" strokeOpacity="0.7" />
            </pattern>
          )}

          {/* 8. Wave Mesh (រលកសរសៃ) */}
          {pattern === 'wave-mesh' && (
            <pattern id={patternId} width="60" height="30" patternUnits="userSpaceOnUse">
              <path
                d="M0 15 Q15 0 30 15 T60 15 M0 25 Q15 10 30 25 T60 25 M0 5 Q15 -10 30 5 T60 5"
                stroke={strokeColor}
                strokeWidth="1.2"
                fill="none"
                strokeOpacity="0.65"
              />
            </pattern>
          )}
        </defs>

        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
    </>
  );
};

export interface CoverWatermarkPiProps {
  className?: string;
  sizeClass?: string;
  opacity?: number;
  coverTheme?: UserCoverConfig;
}

export const CoverWatermarkPi: React.FC<CoverWatermarkPiProps> = ({
  className = '',
  sizeClass = 'w-44 h-44 sm:w-60 sm:h-60 md:w-72 md:h-72',
  opacity,
  coverTheme,
}) => {
  const resolvedOpacity =
    typeof opacity === 'number'
      ? Math.max(0, Math.min(1, opacity))
      : typeof coverTheme?.piOpacity === 'number'
      ? Math.max(0, Math.min(1, coverTheme.piOpacity))
      : 0.13;

  if (resolvedOpacity <= 0) return null;

  return (
    <div 
      className={`absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden z-[2] ${className}`}
      aria-hidden="true"
    >
      <div className="relative flex items-center justify-center pointer-events-none">
        {/* Soft Ambient Radial Blur Glow */}
        <div
          className="absolute w-44 h-44 sm:w-64 sm:h-64 rounded-full bg-white/20 dark:bg-amber-300/20 blur-3xl pointer-events-none transition-opacity duration-200"
          style={{ opacity: Math.min(1, resolvedOpacity * 1.35) }}
        />
        
        {/* Ambient Pi (π) Symbol Watermark */}
        <svg 
          viewBox="0 0 100 100" 
          className={`${sizeClass} text-white drop-shadow-[0_0_24px_rgba(255,255,255,0.3)] transition-all duration-300 pointer-events-none`}
          style={{ 
            opacity: resolvedOpacity,
            mixBlendMode: resolvedOpacity > 0.25 ? 'normal' : 'overlay',
            filter: 'drop-shadow(0 2px 14px rgba(15, 23, 42, 0.22)) drop-shadow(0 0 24px rgba(255, 255, 255, 0.25))',
          }}
          fill="currentColor"
        >
          <text 
            x="50" 
            y="71" 
            textAnchor="middle" 
            fontSize="78" 
            fontWeight="bold" 
            fontFamily="'Georgia', 'Cambria', 'Times New Roman', serif"
          >
            π
          </text>
        </svg>
      </div>
    </div>
  );
};

