import React, { useState, useMemo } from 'react';
import { jsPDF } from 'jspdf';
import {
  Trophy,
  Flame,
  Sparkles,
  Crown,
  Search,
  Download,
} from 'lucide-react';
import { UserProgress, DifficultyLevel, UserRole } from '../types';
import { loadMembers } from '../utils/memberStorage';
import { getRegisteredAccounts } from '../utils/storage';
import { sanitizeUserAvatarUrl } from '../utils/avatarUtils';
import { getThemeColorDef } from '../utils/themeEngine';
import { DefaultSilhouetteAvatar } from './DefaultSilhouetteAvatar';
import { RankShieldCrestSvg, CrownLaurelMedalSvg } from './LeaderboardRankBadges';
import { PI_BRAND } from './PiHomeScreenBrand';

interface LeaderboardUser {
  id: string;
  fullName: string;
  identifier: string;
  displayIdentifier: string;
  avatarUrl: string;
  xp: number;
  streakDays: number;
  level: DifficultyLevel;
  role: UserRole;
  isCurrentUser: boolean;
}

interface GlobalLeaderboardProps {
  progress: UserProgress;
}

function readRealStoredProgress(candidates: (string | undefined)[]): Partial<UserProgress> | null {
  if (typeof window === 'undefined') return null;
  for (const raw of candidates) {
    if (!raw) continue;
    const trimmed = raw.trim().toLowerCase();
    if (!trimmed || trimmed === 'n/a') continue;

    const keysToTry = [`eng_kh_account_progress_${trimmed}`];
    const digits = trimmed.replace(/[^0-9]/g, '');
    if (digits.length >= 8) {
      keysToTry.push(`eng_kh_account_progress_${digits}`);
    }

    for (const key of keysToTry) {
      try {
        const storedRaw = localStorage.getItem(key);
        if (storedRaw) {
          const parsed = JSON.parse(storedRaw) as Partial<UserProgress>;
          if (parsed && typeof parsed === 'object') {
            return parsed;
          }
        }
      } catch {
        // ignore malformed storage entry
      }
    }
  }
  return null;
}

/**
 * Format user identities clearly via Phone Number (e.g., "092 *** 1234")
 * or Gmail / Telegram handle (e.g., "phonphai***@gmail.com")
 */
export function formatLeaderboardIdentifier(rawIdentifier?: string): string {
  if (!rawIdentifier) return 'student***@gmail.com';
  const clean = rawIdentifier.trim();
  if (!clean) return 'student***@gmail.com';

  const digits = clean.replace(/[^0-9]/g, '');
  if (digits.length >= 8 && !clean.includes('@')) {
    const prefix = digits.slice(0, 3);
    const suffix = digits.slice(-4);
    return `${prefix} *** ${suffix}`;
  }

  if (clean.startsWith('@')) {
    const handle = clean.slice(1);
    if (handle.length <= 4) return `@${handle.slice(0, 2)}***`;
    return `@${handle.slice(0, Math.min(6, handle.length - 2))}***`;
  }

  if (clean.includes('@')) {
    const [local, domain] = clean.split('@');
    if (local.length <= 4) {
      return `${local.slice(0, 2)}***@${domain}`;
    }
    const visibleLen = Math.min(8, Math.max(3, local.length - 3));
    return `${local.slice(0, visibleLen)}***@${domain}`;
  }

  if (clean.length > 5) {
    return `${clean.slice(0, 4)}***`;
  }
  return `${clean}***`;
}

export function formatLeaderboardName(rawName: string, isEn: boolean): string {
  const clean = (rawName || '').trim();
  if (!clean) return isEn ? 'Learner' : 'អ្នកសិក្សា';
  if (!isEn) return clean;
  const stripped = clean
    .replace(/\s*\([^)]*[\u1780-\u17FF][^)]*\)/g, '')
    .replace(/[\u1780-\u17FF\u19E0-\u19FF]+/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return stripped || clean;
}

function formatLevelShort(lvl: DifficultyLevel): string {
  if (lvl === 'advanced') return 'ADVANCED';
  if (lvl === 'intermediate') return 'INTERMEDIATE';
  return 'BEGINNER';
}

function drawCanvasRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Renders the official "π Angkor English" brand mark & wordmark lockup at 4x DPI
 * so the Greek π emblem and brand title appear razor-sharp in the PDF header.
 */
function renderPiBrandLockupPng(): { dataUrl: string; widthPt: number; heightPt: number } | null {
  if (typeof document === 'undefined') return null;
  const scale = 4;
  const widthPt = 196;
  const heightPt = 28;
  const canvas = document.createElement('canvas');
  canvas.width = widthPt * scale;
  canvas.height = heightPt * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Outer pill container
  drawCanvasRoundedRect(ctx, 1 * scale, 1 * scale, (widthPt - 2) * scale, (heightPt - 2) * scale, 13 * scale);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 1 * scale;
  ctx.strokeStyle = '#d4af37';
  ctx.stroke();

  // Official π rainbow-rimmed icon badge on the left
  const iconSize = 20 * scale;
  const iconX = 6 * scale;
  const iconY = 4 * scale;
  const pad = 1.4 * scale;

  const ring = ctx.createLinearGradient(iconX, iconY, iconX + iconSize, iconY + iconSize);
  ring.addColorStop(0, '#ff3b30');
  ring.addColorStop(0.25, '#ffcc00');
  ring.addColorStop(0.5, '#34c759');
  ring.addColorStop(0.75, '#007aff');
  ring.addColorStop(1, '#af52de');
  ctx.fillStyle = ring;
  drawCanvasRoundedRect(ctx, iconX, iconY, iconSize, iconSize, 5.5 * scale);
  ctx.fill();

  const innerBg = ctx.createLinearGradient(iconX, iconY, iconX + iconSize, iconY + iconSize);
  innerBg.addColorStop(0, '#4f46e5');
  innerBg.addColorStop(0.5, '#7e22ce');
  innerBg.addColorStop(1, '#c026d3');
  ctx.fillStyle = innerBg;
  drawCanvasRoundedRect(
    ctx,
    iconX + pad,
    iconY + pad,
    iconSize - pad * 2,
    iconSize - pad * 2,
    4.5 * scale
  );
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = `700 ${12.5 * scale}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('π', iconX + iconSize / 2, iconY + iconSize / 2 + 0.5 * scale);

  // "π Angkor English" text next to badge
  ctx.fillStyle = '#0f2447';
  ctx.font = `800 ${11.5 * scale}px "Inter", Georgia, serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(PI_BRAND.name, iconX + iconSize + 7 * scale, (heightPt / 2) * scale + 0.5 * scale);

  return {
    dataUrl: canvas.toDataURL('image/png'),
    widthPt,
    heightPt,
  };
}

/**
 * Renders non-ASCII text (Khmer Unicode or Greek π) onto a 4x high-DPI transparent PNG
 * so jsPDF preserves every real learner name without stripping characters.
 */
function renderUnicodeTextToPng(params: {
  text: string;
  fontSizePt: number;
  colorHex: string;
  maxWidthPt: number;
  align: 'left' | 'center';
  fontWeight?: string;
}): { dataUrl: string; widthPt: number; heightPt: number } | null {
  if (typeof document === 'undefined') return null;
  const scale = 4;
  const lineHeightPt = Math.ceil(params.fontSizePt * 1.42);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const fontSpec = `${params.fontWeight || '700'} ${params.fontSizePt * scale}px "Inter", "Kantumruy Pro", "Khmer OS Battambang", "Battambang", sans-serif`;
  ctx.font = fontSpec;
  const measuredPx = ctx.measureText(params.text).width;
  const maxPx = Math.ceil(params.maxWidthPt * scale);
  const targetWidthPx = Math.max(20, Math.min(maxPx, Math.ceil(measuredPx + 10 * scale)));
  const targetHeightPx = Math.ceil(lineHeightPt * scale);

  canvas.width = targetWidthPx;
  canvas.height = targetHeightPx;

  const drawCtx = canvas.getContext('2d');
  if (!drawCtx) return null;
  drawCtx.clearRect(0, 0, canvas.width, canvas.height);
  drawCtx.font = fontSpec;
  drawCtx.fillStyle = params.colorHex;
  drawCtx.textBaseline = 'middle';

  if (params.align === 'center') {
    drawCtx.textAlign = 'center';
    drawCtx.fillText(params.text, canvas.width / 2, canvas.height / 2, canvas.width - 4 * scale);
  } else {
    drawCtx.textAlign = 'left';
    drawCtx.fillText(params.text, 2 * scale, canvas.height / 2, canvas.width - 4 * scale);
  }

  return {
    dataUrl: canvas.toDataURL('image/png'),
    widthPt: targetWidthPx / scale,
    heightPt: targetHeightPx / scale,
  };
}

function drawPdfUnicodeSafeText(
  doc: jsPDF,
  text: string,
  x: number,
  baselineY: number,
  options: {
    align: 'left' | 'center';
    fontSizePt: number;
    fontStyle?: 'normal' | 'bold';
    rgb: [number, number, number];
    hex: string;
    maxWidthPt: number;
  }
) {
  const safeText = (text || '').trim() || '—';
  const hasNonAscii = /[^\x20-\x7E]/.test(safeText);

  if (hasNonAscii) {
    const rendered = renderUnicodeTextToPng({
      text: safeText,
      fontSizePt: options.fontSizePt,
      colorHex: options.hex,
      maxWidthPt: options.maxWidthPt,
      align: options.align,
      fontWeight: options.fontStyle === 'normal' ? '600' : '800',
    });
    if (rendered) {
      const topY = baselineY - rendered.heightPt * 0.72;
      const drawX = options.align === 'center' ? x - rendered.widthPt / 2 : x;
      doc.addImage(rendered.dataUrl, 'PNG', drawX, topY, rendered.widthPt, rendered.heightPt);
      return;
    }
  }

  doc.setFont('helvetica', options.fontStyle || 'bold');
  doc.setFontSize(options.fontSizePt);
  doc.setTextColor(options.rgb[0], options.rgb[1], options.rgb[2]);

  let fitted = safeText.replace(/[^\x20-\x7E]/g, '').trim() || 'Learner';
  while (fitted.length > 4 && doc.getTextWidth(fitted) > options.maxWidthPt) {
    fitted = `${fitted.slice(0, -2).trim()}...`;
  }
  doc.text(fitted, x, baselineY, { align: options.align });
}

function getLearnerInitials(name: string): string {
  const clean = (name || '').trim();
  if (!clean) return 'AE';
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    const first = Array.from(words[0])[0] || '';
    const last = Array.from(words[words.length - 1])[0] || '';
    return `${first}${last}`.toUpperCase();
  }
  return Array.from(clean).slice(0, 2).join('').toUpperCase() || 'AE';
}

function loadImageWithTimeout(src: string, timeoutMs = 2500): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined' || !src) {
      resolve(null);
      return;
    }
    const img = new Image();
    let settled = false;
    const finish = (result: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve(result);
    };
    const timer = window.setTimeout(() => finish(null), timeoutMs);
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        finish(img);
      } else {
        finish(null);
      }
    };
    img.onerror = () => finish(null);
    img.src = src;
  });
}

/**
 * Renders a crisp 4x high-DPI circular avatar (uploaded profile photo with cover-crop,
 * or graceful initials monogram fallback) with rank-matched ring & badge pill for PDF cards.
 */
async function renderCircularAvatarPng(params: {
  avatarUrl?: string;
  fullName: string;
  rank: 1 | 2 | 3;
  ringOuterHex: string;
  ringInnerHex: string;
  fallbackStartHex: string;
  fallbackEndHex: string;
  diameterPt: number;
}): Promise<string | null> {
  if (typeof document === 'undefined') return null;
  const scale = 4;
  const sizePx = Math.round(params.diameterPt * scale);
  const canvas = document.createElement('canvas');
  canvas.width = sizePx;
  canvas.height = sizePx;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const cx = sizePx / 2;
  const cy = sizePx / 2;
  const outerR = sizePx / 2 - 1.5 * scale;
  const ringWidth = 3.2 * scale;
  const innerWhiteR = outerR - ringWidth;
  const photoR = innerWhiteR - 1.8 * scale;

  ctx.clearRect(0, 0, sizePx, sizePx);

  // Outer metallic rank ring
  const ringGrad = ctx.createLinearGradient(0, 0, sizePx, sizePx);
  ringGrad.addColorStop(0, params.ringInnerHex);
  ringGrad.addColorStop(0.5, params.ringOuterHex);
  ringGrad.addColorStop(1, params.ringInnerHex);
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fillStyle = ringGrad;
  ctx.fill();

  // Crisp white separator ring
  ctx.beginPath();
  ctx.arc(cx, cy, innerWhiteR, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  // Circular photo or initials monogram inside photoR
  const loadedImg = params.avatarUrl ? await loadImageWithTimeout(params.avatarUrl) : null;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, photoR, 0, Math.PI * 2);
  ctx.clip();

  let drewPhoto = false;
  if (loadedImg) {
    try {
      const iw = loadedImg.naturalWidth;
      const ih = loadedImg.naturalHeight;
      const side = Math.min(iw, ih);
      const sx = (iw - side) / 2;
      const sy = (ih - side) / 2;
      ctx.drawImage(
        loadedImg,
        sx,
        sy,
        side,
        side,
        cx - photoR,
        cy - photoR,
        photoR * 2,
        photoR * 2
      );
      // Verify canvas is not tainted before exporting
      canvas.toDataURL('image/png');
      drewPhoto = true;
    } catch {
      drewPhoto = false;
    }
  }

  if (!drewPhoto) {
    const bgGrad = ctx.createLinearGradient(cx - photoR, cy - photoR, cx + photoR, cy + photoR);
    bgGrad.addColorStop(0, params.fallbackStartHex);
    bgGrad.addColorStop(1, params.fallbackEndHex);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(cx - photoR, cy - photoR, photoR * 2, photoR * 2);

    // Subtle highlight sheen
    const sheen = ctx.createRadialGradient(
      cx - photoR * 0.3,
      cy - photoR * 0.35,
      photoR * 0.08,
      cx,
      cy,
      photoR
    );
    sheen.addColorStop(0, 'rgba(255,255,255,0.28)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(cx - photoR, cy - photoR, photoR * 2, photoR * 2);

    const initials = getLearnerInitials(params.fullName);
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 ${Math.round(photoR * 0.72)}px "Inter", "Kantumruy Pro", "Khmer OS Battambang", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(initials, cx, cy + 1 * scale, photoR * 1.6);
  }

  ctx.restore();

  try {
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

export const GlobalLeaderboard: React.FC<GlobalLeaderboardProps> = ({ progress }) => {
  const isEn = progress.appLanguage === 'en';
  const [sortMetric, setSortMetric] = useState<'xp' | 'streak'>('xp');
  const [levelFilter, setLevelFilter] = useState<'all' | DifficultyLevel>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);

  // Full multi-user leaderboard combining all members, registered accounts, and active signed-in user
  const leaderboardList = useMemo(() => {
    const members = loadMembers();
    const accounts = getRegisteredAccounts();

    const userMap = new Map<string, LeaderboardUser>();

    members.forEach((m, idx) => {
      const emailOrPhone = (m.email || m.phone || `student_${idx}@gmail.com`).trim();
      const stored = readRealStoredProgress([m.email, m.phone, m.id]);

      const baseXP =
        m.role === 'Developer'
          ? 5200
          : m.role === 'Admin'
          ? 4400
          : m.role === 'Teacher'
          ? 3850
          : 1200 + idx * 320;
      const baseStreak =
        m.role === 'Developer' ? 42 : m.role === 'Admin' ? 28 : 12 + idx * 3;

      const resolvedXp =
        typeof stored?.xp === 'number' && stored.xp > 0
          ? stored.xp
          : typeof m.xp === 'number' && m.xp > 0
          ? m.xp
          : baseXP;
      const resolvedStreak =
        typeof stored?.streakDays === 'number' && stored.streakDays > 0
          ? stored.streakDays
          : baseStreak;

      userMap.set(emailOrPhone.toLowerCase(), {
        id: m.id,
        fullName: (stored?.userName && stored.userName.trim()) || m.fullName,
        identifier: emailOrPhone,
        displayIdentifier: formatLeaderboardIdentifier(emailOrPhone),
        avatarUrl: sanitizeUserAvatarUrl(stored?.avatarUrl || m.avatarUrl),
        xp: resolvedXp,
        streakDays: resolvedStreak,
        level: stored?.currentLevel || m.level || 'intermediate',
        role: stored?.role || m.role || 'Student',
        isCurrentUser: false,
      });
    });

    accounts.forEach((acc) => {
      const idKey = (
        acc.email ||
        acc.phoneNumber ||
        acc.userIdentifier ||
        acc.userName ||
        ''
      )
        .trim()
        .toLowerCase();
      if (!idKey) return;

      // Avoid duplicating a member already matched by phone digits
      const accDigits = (acc.phoneNumber || acc.userIdentifier || '').replace(/[^0-9]/g, '');
      const existingPhoneMatch =
        accDigits.length >= 8 &&
        Array.from(userMap.values()).some(
          (u) => u.identifier.replace(/[^0-9]/g, '') === accDigits
        );

      if (!userMap.has(idKey) && !existingPhoneMatch) {
        const stored = readRealStoredProgress([
          acc.userIdentifier,
          acc.email,
          acc.phoneNumber,
          acc.id,
        ]);
        const resolvedXp =
          typeof stored?.xp === 'number' && stored.xp > 0
            ? stored.xp
            : typeof acc.xp === 'number' && acc.xp > 0
            ? acc.xp
            : 850;
        const resolvedStreak =
          typeof stored?.streakDays === 'number' && stored.streakDays > 0
            ? stored.streakDays
            : 5;

        userMap.set(idKey, {
          id: acc.id,
          fullName: (stored?.userName && stored.userName.trim()) || acc.userName || 'Learner',
          identifier: idKey,
          displayIdentifier: formatLeaderboardIdentifier(idKey),
          avatarUrl: sanitizeUserAvatarUrl(stored?.avatarUrl || acc.avatarUrl),
          xp: resolvedXp,
          streakDays: resolvedStreak,
          level: stored?.currentLevel || acc.level || 'beginner',
          role: stored?.role || acc.role || 'Student',
          isCurrentUser: false,
        });
      }
    });

    const currentRawId = (
      progress.email ||
      progress.phoneNumber ||
      progress.userIdentifier ||
      progress.userName ||
      'current_user'
    ).trim();
    const currentIdKey = currentRawId.toLowerCase();
    const currentDigits = (progress.phoneNumber || progress.userIdentifier || '').replace(
      /[^0-9]/g,
      ''
    );

    // If the signed-in user matches an existing directory entry (by email or phone), replace that key so there's no duplicate row
    let existingMatchedKey: string | null = userMap.has(currentIdKey) ? currentIdKey : null;
    if (!existingMatchedKey) {
      for (const [key, entry] of userMap.entries()) {
        const entryDigits = entry.identifier.replace(/[^0-9]/g, '');
        if (
          (progress.email && key === progress.email.trim().toLowerCase()) ||
          (progress.userIdentifier && key === progress.userIdentifier.trim().toLowerCase()) ||
          (currentDigits.length >= 8 && entryDigits === currentDigits)
        ) {
          existingMatchedKey = key;
          break;
        }
      }
    }

    const existingEntry = existingMatchedKey ? userMap.get(existingMatchedKey) : undefined;
    if (existingMatchedKey && existingMatchedKey !== currentIdKey) {
      userMap.delete(existingMatchedKey);
    }

    const liveUserXp =
      typeof progress.xp === 'number' && progress.xp > 0
        ? progress.xp
        : existingEntry && progress.xp === 0 && existingEntry.role === 'Developer'
        ? existingEntry.xp
        : progress.xp || 0;

    userMap.set(currentIdKey, {
      id: existingEntry?.id || 'current-active-user',
      fullName: progress.userName || existingEntry?.fullName || (isEn ? 'Learner' : 'អ្នកសិក្សា'),
      identifier: currentRawId,
      displayIdentifier: formatLeaderboardIdentifier(currentRawId),
      avatarUrl: sanitizeUserAvatarUrl(progress.avatarUrl || existingEntry?.avatarUrl),
      xp: liveUserXp,
      streakDays: Math.max(1, progress.streakDays || existingEntry?.streakDays || 1),
      level: progress.currentLevel || existingEntry?.level || 'beginner',
      role: progress.role || existingEntry?.role || 'Student',
      isCurrentUser: true,
    });

    let list = Array.from(userMap.values());

    if (levelFilter !== 'all') {
      list = list.filter((u) => u.level === levelFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (u) =>
          u.fullName.toLowerCase().includes(q) ||
          u.displayIdentifier.toLowerCase().includes(q)
      );
    }

    if (sortMetric === 'xp') {
      list.sort((a, b) => b.xp - a.xp || b.streakDays - a.streakDays);
    } else {
      list.sort((a, b) => b.streakDays - a.streakDays || b.xp - a.xp);
    }

    return list;
  }, [progress, sortMetric, levelFilter, searchQuery, isEn]);

  const currentUserRank = useMemo(() => {
    const idx = leaderboardList.findIndex((u) => u.isCurrentUser);
    return idx >= 0 ? idx + 1 : null;
  }, [leaderboardList]);

  const topOne = leaderboardList[0];
  const topTwo = leaderboardList[1];
  const topThreeUser = leaderboardList[2];

  const getLevelLabel = (lvl: DifficultyLevel) => {
    if (isEn) return lvl;
    if (lvl === 'beginner') return 'ដំបូង';
    if (lvl === 'intermediate') return 'មធ្យម';
    return 'ខ្ពស់';
  };

  const renderPodiumAvatar = (user: LeaderboardUser, ringClass: string, sizeClass: string) => (
    <div className={`${sizeClass} rounded-full p-0.5 bg-gradient-to-tr ${ringClass} shrink-0`}>
      {user.avatarUrl ? (
        <img
          src={user.avatarUrl}
          alt={user.fullName}
          className="w-full h-full object-cover rounded-full bg-slate-950"
          referrerPolicy="no-referrer"
        />
      ) : (
        <DefaultSilhouetteAvatar className="rounded-full" />
      )}
    </div>
  );

  const issuedDateLabel = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    []
  );

  const themeAccentHex = useMemo(() => {
    const defPrimary = getThemeColorDef(progress.themeColor || 'default').primary;
    if (/^#[0-9a-f]{3,8}$/i.test(defPrimary)) return defPrimary;
    if (typeof window !== 'undefined') {
      const cssVar = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();
      if (/^#[0-9a-f]{3,8}$/i.test(cssVar)) return cssVar;
    }
    return '#d97706';
  }, [progress.themeColor]);

  /**
   * Framed Top 3 Honor Roll PDF Export (A4 Portrait):
   * - Official "π Angkor English" mark/title
   * - Triple-bordered Royal Navy & Antique Gold frame
   * - Top 3 ONLY: Rank #1 centered on top; Rank #2 (left) & Rank #3 (right) side-by-side below
   * - Circular profile photo / initials monogram avatar, rank badge, name, level, streak, and XP on each card
   * - Secretary & Principal signature lines with Official Honor Roll seal
   */
  const downloadHonorRollPdf = async () => {
    if (!topOne || isExportingPdf) return;
    setIsExportingPdf(true);

    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'pt',
        format: 'a4',
      });

      const pageW = doc.internal.pageSize.getWidth(); // ~595.28 pt
      const pageH = doc.internal.pageSize.getHeight(); // ~841.89 pt
      const centerX = pageW / 2;
      const contentLeft = 44;
      const contentRight = pageW - 44;
      const contentW = contentRight - contentLeft;
      const piBrandLockup = renderPiBrandLockupPng();

      const [avatar1Png, avatar2Png, avatar3Png] = await Promise.all([
        renderCircularAvatarPng({
          avatarUrl: topOne.avatarUrl,
          fullName: topOne.fullName,
          rank: 1,
          ringOuterHex: '#b4831a',
          ringInnerHex: '#facc15',
          fallbackStartHex: '#1e3a8a',
          fallbackEndHex: '#b4831a',
          diameterPt: 86,
        }),
        topTwo
          ? renderCircularAvatarPng({
              avatarUrl: topTwo.avatarUrl,
              fullName: topTwo.fullName,
              rank: 2,
              ringOuterHex: '#475569',
              ringInnerHex: '#cbd5e1',
              fallbackStartHex: '#1e293b',
              fallbackEndHex: '#475569',
              diameterPt: 74,
            })
          : Promise.resolve(null),
        topThreeUser
          ? renderCircularAvatarPng({
              avatarUrl: topThreeUser.avatarUrl,
              fullName: topThreeUser.fullName,
              rank: 3,
              ringOuterHex: '#9a3412',
              ringInnerHex: '#f59e0b',
              fallbackStartHex: '#7c2d12',
              fallbackEndHex: '#b45309',
              diameterPt: 74,
            })
          : Promise.resolve(null),
      ]);

      const drawPageFrame = () => {
        doc.setFillColor(255, 255, 255);
        doc.rect(0, 0, pageW, pageH, 'F');

        doc.setFillColor(252, 251, 247);
        doc.rect(18, 18, pageW - 36, pageH - 36, 'F');

        // Outer Deep Royal Navy Border
        doc.setDrawColor(15, 36, 71);
        doc.setLineWidth(2.2);
        doc.rect(18, 18, pageW - 36, pageH - 36, 'S');

        // Middle Antique Gold Border
        doc.setDrawColor(197, 155, 39);
        doc.setLineWidth(0.95);
        doc.rect(23, 23, pageW - 46, pageH - 46, 'S');

        // Inner Crisp Navy Hairline Border
        doc.setDrawColor(30, 58, 138);
        doc.setLineWidth(0.5);
        doc.rect(27, 27, pageW - 54, pageH - 54, 'S');

        // Geometric Gold Corner Ornaments
        const drawCorner = (cx: number, cy: number, dx: number, dy: number) => {
          doc.setDrawColor(180, 131, 26);
          doc.setLineWidth(1.3);
          doc.line(cx, cy, cx + dx * 15, cy);
          doc.line(cx, cy, cx, cy + dy * 15);
          doc.setFillColor(197, 155, 39);
          doc.rect(cx - 1.8, cy - 1.8, 3.6, 3.6, 'F');
        };
        drawCorner(33, 33, 1, 1);
        drawCorner(pageW - 33, 33, -1, 1);
        drawCorner(33, pageH - 33, 1, -1);
        drawCorner(pageW - 33, pageH - 33, -1, -1);
      };

      const drawPodiumCard = (params: {
        rank: 1 | 2 | 3;
        user: LeaderboardUser;
        avatarPng: string | null;
        x: number;
        y: number;
        w: number;
        h: number;
      }) => {
        const { rank, user, avatarPng, x, y, w, h } = params;
        const cardCx = x + w / 2;
        const isFirst = rank === 1;

        const palette =
          rank === 1
            ? {
                border: [180, 131, 26] as [number, number, number],
                accent: [212, 175, 55] as [number, number, number],
                headerFill: [15, 36, 71] as [number, number, number],
                headerText: [253, 224, 71] as [number, number, number],
                cardFill: [255, 253, 244] as [number, number, number],
                statFill: [254, 249, 231] as [number, number, number],
                badgeFill: [254, 243, 199] as [number, number, number],
                badgeText: [146, 64, 14] as [number, number, number],
                bannerLabel: 'RANK #1  •  GOLD CHAMPION',
              }
            : rank === 2
            ? {
                border: [71, 85, 105] as [number, number, number],
                accent: [148, 163, 184] as [number, number, number],
                headerFill: [30, 41, 59] as [number, number, number],
                headerText: [226, 232, 240] as [number, number, number],
                cardFill: [255, 255, 255] as [number, number, number],
                statFill: [248, 250, 252] as [number, number, number],
                badgeFill: [241, 245, 249] as [number, number, number],
                badgeText: [30, 41, 59] as [number, number, number],
                bannerLabel: 'RANK #2  •  SILVER HONORS',
              }
            : {
                border: [154, 52, 18] as [number, number, number],
                accent: [217, 119, 6] as [number, number, number],
                headerFill: [67, 20, 7] as [number, number, number],
                headerText: [254, 215, 170] as [number, number, number],
                cardFill: [255, 255, 255] as [number, number, number],
                statFill: [255, 247, 237] as [number, number, number],
                badgeFill: [255, 237, 213] as [number, number, number],
                badgeText: [154, 52, 18] as [number, number, number],
                bannerLabel: 'RANK #3  •  BRONZE HONORS',
              };

        // Card Outer Frame
        doc.setFillColor(palette.cardFill[0], palette.cardFill[1], palette.cardFill[2]);
        doc.setDrawColor(palette.border[0], palette.border[1], palette.border[2]);
        doc.setLineWidth(isFirst ? 1.8 : 1.2);
        doc.roundedRect(x, y, w, h, 10, 10, 'FD');

        if (isFirst) {
          doc.setDrawColor(palette.accent[0], palette.accent[1], palette.accent[2]);
          doc.setLineWidth(0.6);
          doc.roundedRect(x + 3.5, y + 3.5, w - 7, h - 7, 7.5, 7.5, 'S');
        }

        // Top Rank Ribbon inside Card
        const ribbonX = x + 10;
        const ribbonY = y + 10;
        const ribbonW = w - 20;
        const ribbonH = isFirst ? 22 : 20;
        doc.setFillColor(palette.headerFill[0], palette.headerFill[1], palette.headerFill[2]);
        doc.roundedRect(ribbonX, ribbonY, ribbonW, ribbonH, 5, 5, 'F');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(isFirst ? 8.8 : 8.1);
        doc.setTextColor(palette.headerText[0], palette.headerText[1], palette.headerText[2]);
        doc.text(palette.bannerLabel, cardCx, ribbonY + ribbonH * 0.66, { align: 'center' });

        // Centered Circular Profile Photo / Initials Avatar
        const avatarSize = isFirst ? 86 : 74;
        const avatarX = cardCx - avatarSize / 2;
        const avatarY = ribbonY + ribbonH + (isFirst ? 14 : 13);

        if (avatarPng) {
          doc.addImage(avatarPng, 'PNG', avatarX, avatarY, avatarSize, avatarSize);
        } else {
          // Pure vector fallback circle with initials
          const avR = avatarSize / 2;
          const avCy = avatarY + avR;
          doc.setFillColor(palette.headerFill[0], palette.headerFill[1], palette.headerFill[2]);
          doc.setDrawColor(palette.border[0], palette.border[1], palette.border[2]);
          doc.setLineWidth(2);
          doc.circle(cardCx, avCy, avR, 'FD');
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(isFirst ? 22 : 18);
          doc.setTextColor(255, 255, 255);
          doc.text(getLearnerInitials(user.fullName), cardCx, avCy + 7, { align: 'center' });
        }

        // Rank Badge Medallion anchored on bottom-right edge of the circular avatar
        const badgeR = isFirst ? 13 : 11.5;
        const badgeCx = avatarX + avatarSize - badgeR * 0.72;
        const badgeCy = avatarY + avatarSize - badgeR * 0.72;
        doc.setFillColor(palette.badgeFill[0], palette.badgeFill[1], palette.badgeFill[2]);
        doc.setDrawColor(palette.border[0], palette.border[1], palette.border[2]);
        doc.setLineWidth(1.3);
        doc.circle(badgeCx, badgeCy, badgeR, 'FD');
        doc.setFont('times', 'bold');
        doc.setFontSize(isFirst ? 10.5 : 9.5);
        doc.setTextColor(palette.badgeText[0], palette.badgeText[1], palette.badgeText[2]);
        doc.text(`#${rank}`, badgeCx, badgeCy + 3.4, { align: 'center' });

        // Learner Full Name (centered, Unicode-safe for Khmer & English)
        const nameY = avatarY + avatarSize + (isFirst ? 21 : 19);
        const cleanName = (user.fullName || '').trim() || 'Learner';
        drawPdfUnicodeSafeText(doc, cleanName, cardCx, nameY, {
          align: 'center',
          fontSizePt: isFirst ? 14 : 12.2,
          fontStyle: 'bold',
          rgb: [15, 23, 42],
          hex: '#0f172a',
          maxWidthPt: w - 28,
        });

        // Masked Account Identifier
        const idY = nameY + 13;
        doc.setFont('courier', 'normal');
        doc.setFontSize(7.6);
        doc.setTextColor(100, 116, 139);
        let fittedId = user.displayIdentifier;
        while (fittedId.length > 8 && doc.getTextWidth(fittedId) > w - 28) {
          fittedId = `${fittedId.slice(0, -2).trim()}...`;
        }
        doc.text(fittedId, cardCx, idY, { align: 'center' });

        // Level Pill Badge
        const levelLabel = `${formatLevelShort(user.level)} LEVEL`;
        const levelPillW = Math.min(w - 44, isFirst ? 124 : 112);
        const levelPillH = 16;
        const levelPillY = idY + 7;
        const levelColors =
          user.level === 'advanced'
            ? { bg: [243, 232, 255] as [number, number, number], text: [109, 40, 217] as [number, number, number], border: [216, 180, 254] as [number, number, number] }
            : user.level === 'intermediate'
            ? { bg: [219, 234, 254] as [number, number, number], text: [29, 78, 216] as [number, number, number], border: [147, 197, 253] as [number, number, number] }
            : { bg: [209, 250, 229] as [number, number, number], text: [4, 120, 87] as [number, number, number], border: [110, 231, 183] as [number, number, number] };

        doc.setFillColor(levelColors.bg[0], levelColors.bg[1], levelColors.bg[2]);
        doc.setDrawColor(levelColors.border[0], levelColors.border[1], levelColors.border[2]);
        doc.setLineWidth(0.6);
        doc.roundedRect(cardCx - levelPillW / 2, levelPillY, levelPillW, levelPillH, 8, 8, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.2);
        doc.setTextColor(levelColors.text[0], levelColors.text[1], levelColors.text[2]);
        doc.text(levelLabel, cardCx, levelPillY + 10.6, { align: 'center' });

        // Bottom Framed XP & Streak Stat Boxes
        const statGap = 10;
        const statPadX = 12;
        const statW = (w - statPadX * 2 - statGap) / 2;
        const statH = isFirst ? 34 : 32;
        const statY = y + h - statH - 12;
        const xpX = x + statPadX;
        const streakX = xpX + statW + statGap;

        // XP Box
        doc.setFillColor(palette.statFill[0], palette.statFill[1], palette.statFill[2]);
        doc.setDrawColor(203, 213, 225);
        doc.setLineWidth(0.65);
        doc.roundedRect(xpX, statY, statW, statH, 6, 6, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.6);
        doc.setTextColor(100, 116, 139);
        doc.text('EARNED XP', xpX + statW / 2, statY + 11, { align: 'center' });

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(isFirst ? 10.5 : 9.5);
        doc.setTextColor(15, 23, 42);
        doc.text(`${user.xp.toLocaleString()} XP`, xpX + statW / 2, statY + (isFirst ? 25 : 24), {
          align: 'center',
        });

        // Streak Box
        doc.setFillColor(palette.statFill[0], palette.statFill[1], palette.statFill[2]);
        doc.setDrawColor(203, 213, 225);
        doc.setLineWidth(0.65);
        doc.roundedRect(streakX, statY, statW, statH, 6, 6, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.6);
        doc.setTextColor(100, 116, 139);
        doc.text('DAILY STREAK', streakX + statW / 2, statY + 11, { align: 'center' });

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(isFirst ? 10.5 : 9.5);
        doc.setTextColor(180, 83, 9);
        doc.text(
          `${user.streakDays} ${user.streakDays === 1 ? 'Day' : 'Days'}`,
          streakX + statW / 2,
          statY + (isFirst ? 25 : 24),
          { align: 'center' }
        );
      };

      const drawSignaturesFooter = () => {
        const footerTop = 716;
        doc.setDrawColor(203, 213, 225);
        doc.setLineWidth(0.7);
        doc.line(contentLeft, footerTop, contentRight, footerTop);

        const leftSigCx = contentLeft + 108;
        const rightSigCx = contentRight - 108;
        const sigLineY = 766;
        const sigHalfW = 86;

        // Secretary Line
        doc.setDrawColor(15, 36, 71);
        doc.setLineWidth(1.0);
        doc.line(leftSigCx - sigHalfW, sigLineY, leftSigCx + sigHalfW, sigLineY);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(15, 23, 42);
        doc.text('Secretary', leftSigCx, sigLineY + 14, { align: 'center' });

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(100, 116, 139);
        doc.text('Academic Registry & Verification', leftSigCx, sigLineY + 25, {
          align: 'center',
        });

        // Center Official Honor Roll Seal
        const sealCy = 761;
        doc.setFillColor(254, 249, 231);
        doc.setDrawColor(180, 131, 26);
        doc.setLineWidth(1.3);
        doc.circle(centerX, sealCy, 23, 'FD');

        doc.setDrawColor(15, 36, 71);
        doc.setLineWidth(0.6);
        doc.circle(centerX, sealCy, 19, 'S');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(5.8);
        doc.setTextColor(180, 131, 26);
        doc.text('OFFICIAL', centerX, sealCy - 6.5, { align: 'center' });

        doc.setFont('times', 'bold');
        doc.setFontSize(7.4);
        doc.setTextColor(15, 36, 71);
        doc.text('HONOR ROLL', centerX, sealCy + 2.2, { align: 'center' });

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(5.8);
        doc.setTextColor(71, 85, 105);
        doc.text(String(new Date().getFullYear()), centerX, sealCy + 10.5, { align: 'center' });

        // Principal Line
        doc.setDrawColor(15, 36, 71);
        doc.setLineWidth(1.0);
        doc.line(rightSigCx - sigHalfW, sigLineY, rightSigCx + sigHalfW, sigLineY);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(15, 23, 42);
        doc.text('Principal', rightSigCx, sigLineY + 14, { align: 'center' });

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(100, 116, 139);
        doc.text('School Principal / Academic Director', rightSigCx, sigLineY + 25, {
          align: 'center',
        });

        // Bottom Caption inside Frame
        drawPdfUnicodeSafeText(
          doc,
          `${PI_BRAND.name}  •  Official Top 3 Academic Honor Roll`,
          centerX,
          805,
          {
            align: 'center',
            fontSizePt: 7.4,
            fontStyle: 'normal',
            rgb: [148, 163, 184],
            hex: '#94a3b8',
            maxWidthPt: contentW,
          }
        );
      };

      // ==================== SINGLE-PAGE TOP 3 HONOR ROLL ====================
      drawPageFrame();

      // 1. "π Angkor English" Brand Mark & Title Header
      if (piBrandLockup) {
        doc.addImage(
          piBrandLockup.dataUrl,
          'PNG',
          centerX - piBrandLockup.widthPt / 2,
          40,
          piBrandLockup.widthPt,
          piBrandLockup.heightPt
        );
      } else {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(15, 36, 71);
        doc.text('Angkor English', centerX, 56, { align: 'center' });
      }

      doc.setFont('times', 'bold');
      doc.setFontSize(21);
      doc.setTextColor(11, 31, 68);
      doc.text('OFFICIAL STUDENT HONOR ROLL', centerX, 92, { align: 'center' });

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.8);
      doc.setTextColor(180, 131, 26);
      doc.text('TOP 3 HONORED LEARNERS', centerX, 108, { align: 'center' });

      const topCount = [topOne, topTwo, topThreeUser].filter(Boolean).length;
      const scopeText =
        levelFilter === 'all' ? 'All Levels (A1-C2)' : `${formatLevelShort(levelFilter)} Level`;
      const sortText = sortMetric === 'xp' ? 'Sorted by Earned XP' : 'Sorted by Daily Streak';
      const metaText = `Issued: ${issuedDateLabel}   |   Scope: ${scopeText}   |   ${sortText}   |   Top ${topCount} Honorees`;

      doc.setFillColor(241, 245, 249);
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.55);
      doc.roundedRect(contentLeft + 16, 117, contentW - 32, 18, 5.5, 5.5, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.6);
      doc.setTextColor(51, 65, 85);
      doc.text(metaText, centerX, 128.6, { align: 'center' });

      doc.setDrawColor(212, 175, 55);
      doc.setLineWidth(0.8);
      doc.line(contentLeft, 146, contentRight, 146);

      // 2. Top 3 Podium Pyramid ONLY (No lower #4+ rankings table):
      //    Rank #1 Centered Hero Card on Top; Rank #2 (Left) & Rank #3 (Right) Below
      const rank1W = 340;
      const rank1H = 252;
      const rank1X = centerX - rank1W / 2;
      const rank1Y = topTwo || topThreeUser ? 164 : 260;

      drawPodiumCard({
        rank: 1,
        user: topOne,
        avatarPng: avatar1Png,
        x: rank1X,
        y: rank1Y,
        w: rank1W,
        h: rank1H,
      });

      if (topTwo || topThreeUser) {
        const row2Y = rank1Y + rank1H + 22;
        const row2H = 244;
        const row2Gap = 17;
        const row2CardW = (contentW - row2Gap) / 2;

        if (topTwo && topThreeUser) {
          drawPodiumCard({
            rank: 2,
            user: topTwo,
            avatarPng: avatar2Png,
            x: contentLeft,
            y: row2Y,
            w: row2CardW,
            h: row2H,
          });
          drawPodiumCard({
            rank: 3,
            user: topThreeUser,
            avatarPng: avatar3Png,
            x: contentLeft + row2CardW + row2Gap,
            y: row2Y,
            w: row2CardW,
            h: row2H,
          });
        } else if (topTwo) {
          drawPodiumCard({
            rank: 2,
            user: topTwo,
            avatarPng: avatar2Png,
            x: centerX - row2CardW / 2,
            y: row2Y,
            w: row2CardW,
            h: row2H,
          });
        }
      }

      // 3. Secretary & Principal Signature Lines + Official Seal
      drawSignaturesFooter();

      const dateSlug = new Date().toISOString().split('T')[0];
      doc.save(`pi-angkor-english-honor-roll-${dateSlug}.pdf`);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const RankingPdfBtn = ({ accent = '#d97706' }: { accent?: string }) => {
    const safeHex = /^#[0-9a-f]{3,8}$/i.test(accent) ? accent : '#d97706';
    return (
      <button
        type="button"
        id="btn-download-ranking-pdf"
        disabled={!topOne || isExportingPdf}
        onClick={() => void downloadHonorRollPdf()}
        style={{ backgroundColor: safeHex }}
        className="px-4 py-2 rounded-xl text-white text-xs font-bold shadow-sm hover:brightness-110 active:scale-95 disabled:opacity-50 transition cursor-pointer inline-flex items-center gap-1.5"
      >
        <Download className="w-3.5 h-3.5" />
        <span>
          {isExportingPdf
            ? isEn
              ? 'Generating PDF...'
              : 'កំពុងបង្កើត PDF...'
            : isEn
            ? 'Download Ranking PDF'
            : 'ទាញយកតារាងកិត្តិយស PDF'}
        </span>
      </button>
    );
  };

  return (
    <div className={`space-y-5 ${isEn ? 'font-english' : 'font-khmer'}`}>
      <style>{`
        @media print {
          @page { size: A4 portrait; margin: 10mm; }
          body * { visibility: hidden !important; }
          #leaderboard-top3-print-sheet,
          #leaderboard-top3-print-sheet * { visibility: visible !important; }
          #leaderboard-top3-print-sheet {
            position: fixed !important;
            inset: 0 !important;
            width: 100% !important;
            background: #fcfbf7 !important;
            color: #0f172a !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: space-between !important;
            padding: 18px !important;
          }
        }
      `}</style>
      {/* Crisp Dark Header Banner */}
      <div className="bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 rounded-3xl p-5 sm:p-7 text-white shadow-lg border border-indigo-800/70">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 text-amber-300 text-xs font-bold mb-2 uppercase tracking-wider">
              <Crown className="w-4 h-4 shrink-0" />
              <span>{isEn ? 'π Angkor English Global Arena' : 'π Angkor English • តារាងកិត្តិយស'}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <span>{isEn ? 'Global Leaderboard & Competition' : 'តារាងកិត្តិយស និងការប្រកួតប្រជែង'}</span>
              <Trophy className="w-6 h-6 text-amber-400 shrink-0" />
            </h2>
            <p className={`text-xs sm:text-sm text-indigo-100 mt-1.5 max-w-xl leading-relaxed ${isEn ? 'font-english' : 'font-khmer'}`}>
              {isEn
                ? 'Ranked by total earned XP and consecutive daily study streaks. Keep learning every day to claim the #1 Champion spot.'
                : 'តារាងកិត្តិយសសកលផ្អែកលើពិន្ទុ XP និងថ្ងៃសិក្សាជាប់ៗគ្នា។ ប្រកួតប្រជែងដើម្បីដណ្តើមចំណាត់ថ្នាក់លេខ ១!'}
            </p>
          </div>

          {currentUserRank && (
            <div className="bg-slate-900 border border-indigo-500/60 rounded-2xl px-5 py-3.5 text-center shrink-0 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-200">
                {isEn ? 'Your Rank' : 'ចំណាត់ថ្នាក់របស់អ្នក'}
              </div>
              <div className="text-2xl sm:text-3xl font-black text-amber-300 font-mono tabular-nums mt-0.5">
                #{currentUserRank}
              </div>
              <div className="text-xs text-slate-200 mt-0.5 tabular-nums font-medium">
                {isEn
                  ? `${progress.xp.toLocaleString()} XP · ${progress.streakDays}d Streak`
                  : `${progress.xp.toLocaleString()} XP · ${progress.streakDays} ថ្ងៃ`}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Top 3 Podium: Row 1 Centered #1 Champion, Row 2 Side-by-Side #2 (Left) & #3 (Right) on Mobile + Desktop */}
      {topOne && !searchQuery && (
        <div id="leaderboard-top-three-podium" className="space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap px-1">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Crown className="w-4 h-4 text-amber-500" />
              <span>{isEn ? 'Top 3 Podium Rankings' : 'ចំណាត់ថ្នាក់កំពូលទាំង ៣'}</span>
            </div>

            <RankingPdfBtn accent={themeAccentHex} />
          </div>
          {/* Row 1: Centered Rank #1 Champion (Crimson-Gold Shield + Gold Crown Laurel Frame) */}
          <div className="flex justify-center">
            <div
              id="leaderboard-rank-1-card"
              className="w-full max-w-md rounded-2xl p-[2px] bg-gradient-to-br from-amber-200 via-red-600 to-amber-500 shadow-xl shadow-red-950/35"
            >
              <div className="relative overflow-hidden rounded-[14px] bg-gradient-to-b from-slate-900 via-[#221018] to-slate-950 p-4 sm:p-5 text-white">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-200/85 to-transparent" />
                <div className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 w-52 h-24 rounded-full bg-amber-400/15 blur-2xl" />

                <div className="relative flex flex-col items-center text-center gap-3">
                  {/* Shield Crest + Rank Header Lockup */}
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-gradient-to-r from-red-950/95 via-red-900/90 to-amber-950/90 border border-amber-400/60 shadow-sm">
                    <RankShieldCrestSvg rank={1} className="w-7 h-8 shrink-0 drop-shadow-xs" />
                    <span className="text-[11px] sm:text-xs font-black tracking-wider uppercase text-amber-200">
                      {isEn ? 'Rank #1 · Champion' : 'ចំណាត់ថ្នាក់ទី ១ · ជើងឯក'}
                    </span>
                  </div>

                  {/* Avatar with Crown & Laurel Medal #1 */}
                  <div className="relative pb-2">
                    <div className="rounded-full p-1 bg-amber-400/20 ring-2 ring-amber-300/60 shadow-md">
                      {renderPodiumAvatar(topOne, 'from-amber-200 via-yellow-400 to-red-600', 'w-18 h-18 sm:w-20 sm:h-20')}
                    </div>
                    <CrownLaurelMedalSvg
                      rank={1}
                      className="w-10 h-11 sm:w-11 sm:h-12 absolute -bottom-1.5 -right-2.5 z-10 drop-shadow-md pointer-events-none"
                    />
                  </div>

                  <div className="min-w-0 w-full">
                    <div className="flex items-center justify-center gap-1.5 flex-wrap">
                      <h3 className="font-black text-white text-base sm:text-lg tracking-tight truncate max-w-[240px]">
                        {formatLeaderboardName(topOne.fullName, isEn)}
                      </h3>
                      {topOne.isCurrentUser && (
                        <span className="px-2 py-0.5 rounded bg-indigo-600 text-white text-[10px] font-black uppercase tracking-wider shrink-0">
                          {isEn ? 'YOU' : 'អ្នក'}
                        </span>
                      )}
                      {topOne.role === 'Developer' && (
                        <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[10px] font-bold shrink-0">
                          {isEn ? 'Developer' : 'អ្នកអភិវឌ្ឍន៍'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-mono text-amber-200/80 truncate mt-0.5">
                      {topOne.displayIdentifier}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 w-full pt-2.5 border-t border-amber-400/25">
                    <div className="bg-slate-950/90 border border-amber-400/30 rounded-xl px-3 py-2 text-center">
                      <div className="text-[10px] font-semibold text-amber-200/80 uppercase tracking-wider">
                        {isEn ? 'Earned XP' : 'ពិន្ទុ XP'}
                      </div>
                      <div className="text-sm sm:text-base font-black font-mono tabular-nums text-amber-300 mt-0.5">
                        {topOne.xp.toLocaleString()} XP
                      </div>
                    </div>
                    <div className="bg-slate-950/90 border border-amber-400/30 rounded-xl px-3 py-2 text-center">
                      <div className="text-[10px] font-semibold text-amber-200/80 uppercase tracking-wider">
                        {isEn ? 'Streak' : 'ថ្ងៃជាប់គ្នា'}
                      </div>
                      <div className="text-sm sm:text-base font-black font-mono tabular-nums text-amber-300 mt-0.5 flex items-center justify-center gap-1">
                        <Flame className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
                        <span>{isEn ? `${topOne.streakDays}d` : `${topOne.streakDays} ថ្ងៃ`}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Side-by-Side 2-Column Grid (#2 Amber-Silver Left & #3 Sapphire-Bronze Right on BOTH Mobile and Desktop) */}
          {(topTwo || topThreeUser) && (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 max-w-3xl mx-auto items-stretch">
              {/* Rank #2 Card (Warm Amber-Silver Frame - Left) */}
              {topTwo && (
                <div
                  id="leaderboard-rank-2-card"
                  className="h-full rounded-2xl p-[1.5px] bg-gradient-to-br from-slate-100 via-amber-300 to-slate-500 shadow-lg shadow-slate-950/40 min-w-0"
                >
                  <div className="relative overflow-hidden h-full rounded-[14.5px] bg-gradient-to-b from-slate-900 via-[#1d202b] to-slate-950 p-3 sm:p-5 text-white flex flex-col items-center text-center justify-between gap-2.5 min-w-0">
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-slate-200/75 to-transparent" />
                    <div className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-32 h-20 rounded-full bg-amber-300/10 blur-xl" />

                    <div className="relative inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-950/90 border border-slate-300/45 shadow-xs">
                      <RankShieldCrestSvg rank={2} className="w-6 h-7 shrink-0" />
                      <span className="text-[10px] sm:text-xs font-black tracking-wide uppercase text-slate-100">
                        {isEn ? 'Rank #2 · Silver' : 'លេខ ២ · ប្រាក់'}
                      </span>
                    </div>

                    <div className="relative pb-1.5">
                      <div className="rounded-full p-0.5 bg-slate-200/15 ring-2 ring-slate-300/45">
                        {renderPodiumAvatar(topTwo, 'from-slate-100 via-amber-200 to-slate-500', 'w-13 h-13 sm:w-16 sm:h-16')}
                      </div>
                      <CrownLaurelMedalSvg
                        rank={2}
                        className="w-8 h-9 sm:w-9 sm:h-10 absolute -bottom-1 -right-2 z-10 drop-shadow-md pointer-events-none"
                      />
                    </div>

                    <div className="relative min-w-0 w-full">
                      <div className="flex items-center justify-center gap-1 flex-wrap">
                        <h3 className="font-bold text-white text-xs sm:text-base truncate max-w-full">
                          {formatLeaderboardName(topTwo.fullName, isEn)}
                        </h3>
                        {topTwo.isCurrentUser && (
                          <span className="px-1.5 py-0.5 rounded bg-indigo-600 text-white text-[9px] font-black uppercase tracking-wider shrink-0">
                            {isEn ? 'YOU' : 'អ្នក'}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] sm:text-xs font-mono text-slate-300 truncate mt-0.5">
                        {topTwo.displayIdentifier}
                      </p>
                    </div>

                    <div className="relative w-full pt-2 border-t border-slate-700/70 grid grid-cols-2 gap-1.5 text-[11px] sm:text-xs">
                      <div className="bg-slate-950/90 border border-slate-600/60 rounded-lg px-1.5 py-1.5">
                        <div className="text-[9px] font-semibold text-slate-300 uppercase tracking-wider">
                          {isEn ? 'XP' : 'ពិន្ទុ'}
                        </div>
                        <div className="font-black font-mono tabular-nums text-slate-100 mt-0.5 truncate">
                          {topTwo.xp.toLocaleString()}
                        </div>
                      </div>
                      <div className="bg-slate-950/90 border border-slate-600/60 rounded-lg px-1.5 py-1.5">
                        <div className="text-[9px] font-semibold text-slate-300 uppercase tracking-wider">
                          {isEn ? 'Streak' : 'ថ្ងៃ'}
                        </div>
                        <div className="font-bold font-mono tabular-nums text-amber-300 mt-0.5 inline-flex items-center justify-center gap-0.5">
                          <Flame className="w-3 h-3 fill-amber-400 text-amber-400 shrink-0" />
                          <span>{isEn ? `${topTwo.streakDays}d` : `${topTwo.streakDays}`}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Rank #3 Card (Royal Blue-Bronze Frame - Right) */}
              {topThreeUser && (
                <div
                  id="leaderboard-rank-3-card"
                  className="h-full rounded-2xl p-[1.5px] bg-gradient-to-br from-sky-300 via-amber-600 to-blue-900 shadow-lg shadow-blue-950/35 min-w-0"
                >
                  <div className="relative overflow-hidden h-full rounded-[14.5px] bg-gradient-to-b from-slate-900 via-[#0e1730] to-slate-950 p-3 sm:p-5 text-white flex flex-col items-center text-center justify-between gap-2.5 min-w-0">
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-300/70 to-transparent" />
                    <div className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-32 h-20 rounded-full bg-blue-500/15 blur-xl" />

                    <div className="relative inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-950/90 border border-amber-500/45 shadow-xs">
                      <RankShieldCrestSvg rank={3} className="w-6 h-7 shrink-0" />
                      <span className="text-[10px] sm:text-xs font-black tracking-wide uppercase text-orange-200">
                        {isEn ? 'Rank #3 · Bronze' : 'លេខ ៣ · សំរឹទ្ធ'}
                      </span>
                    </div>

                    <div className="relative pb-1.5">
                      <div className="rounded-full p-0.5 bg-blue-500/20 ring-2 ring-amber-500/45">
                        {renderPodiumAvatar(topThreeUser, 'from-orange-300 via-amber-500 to-blue-700', 'w-13 h-13 sm:w-16 sm:h-16')}
                      </div>
                      <CrownLaurelMedalSvg
                        rank={3}
                        className="w-8 h-9 sm:w-9 sm:h-10 absolute -bottom-1 -right-2 z-10 drop-shadow-md pointer-events-none"
                      />
                    </div>

                    <div className="relative min-w-0 w-full">
                      <div className="flex items-center justify-center gap-1 flex-wrap">
                        <h3 className="font-bold text-white text-xs sm:text-base truncate max-w-full">
                          {formatLeaderboardName(topThreeUser.fullName, isEn)}
                        </h3>
                        {topThreeUser.isCurrentUser && (
                          <span className="px-1.5 py-0.5 rounded bg-indigo-600 text-white text-[9px] font-black uppercase tracking-wider shrink-0">
                            {isEn ? 'YOU' : 'អ្នក'}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] sm:text-xs font-mono text-slate-300 truncate mt-0.5">
                        {topThreeUser.displayIdentifier}
                      </p>
                    </div>

                    <div className="relative w-full pt-2 border-t border-blue-800/60 grid grid-cols-2 gap-1.5 text-[11px] sm:text-xs">
                      <div className="bg-slate-950/90 border border-amber-500/30 rounded-lg px-1.5 py-1.5">
                        <div className="text-[9px] font-semibold text-orange-200/80 uppercase tracking-wider">
                          {isEn ? 'XP' : 'ពិន្ទុ'}
                        </div>
                        <div className="font-black font-mono tabular-nums text-orange-200 mt-0.5 truncate">
                          {topThreeUser.xp.toLocaleString()}
                        </div>
                      </div>
                      <div className="bg-slate-950/90 border border-amber-500/30 rounded-lg px-1.5 py-1.5">
                        <div className="text-[9px] font-semibold text-orange-200/80 uppercase tracking-wider">
                          {isEn ? 'Streak' : 'ថ្ងៃ'}
                        </div>
                        <div className="font-bold font-mono tabular-nums text-amber-300 mt-0.5 inline-flex items-center justify-center gap-0.5">
                          <Flame className="w-3 h-3 fill-amber-400 text-amber-400 shrink-0" />
                          <span>{isEn ? `${topThreeUser.streakDays}d` : `${topThreeUser.streakDays}`}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Filter & Search Bar (Crisp Dark Slate Card) */}
      <div className="bg-slate-900 rounded-2xl border border-slate-700/80 p-3 sm:p-4 shadow-md flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-xl w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setSortMetric('xp')}
            className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
              sortMetric === 'xp'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{isEn ? 'All XP' : 'ពិន្ទុ XP'}</span>
          </button>
          <button
            type="button"
            onClick={() => setSortMetric('streak')}
            className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
              sortMetric === 'streak'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
            <span>{isEn ? 'Daily Streak' : 'ថ្ងៃសិក្សាជាប់គ្នា'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap sm:flex-nowrap">
          <div className="relative flex-1 sm:w-52">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isEn ? 'Search name or account...' : 'ស្វែងរកឈ្មោះ ឬគណនី...'}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-700 text-xs text-white placeholder:text-slate-400 bg-slate-950 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-1">
            {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((lvl) => {
              const label = isEn
                ? (lvl === 'all' ? 'All' : lvl === 'beginner' ? 'Beg' : lvl === 'intermediate' ? 'Int' : 'Adv')
                : (lvl === 'all' ? 'ទាំងអស់' : lvl === 'beginner' ? 'ដំបូង' : lvl === 'intermediate' ? 'មធ្យម' : 'ខ្ពស់');
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevelFilter(lvl)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold uppercase transition cursor-pointer whitespace-nowrap ${
                    levelFilter === lvl
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Leaderboard Table (Crisp Dark Slate Surface, High-Contrast Text) */}
      <div className="bg-slate-900 rounded-2xl border border-slate-700/80 shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950 border-b border-slate-700/80 text-[11px] uppercase font-bold text-indigo-200 tracking-wider">
                <th className="py-3.5 px-3 sm:px-4 text-center w-14">
                  {isEn ? 'Rank' : 'ចំណាត់ថ្នាក់'}
                </th>
                <th className="py-3.5 px-3 sm:px-4">
                  {isEn ? 'Learner' : 'សិស្ស'}
                </th>
                <th className="py-3.5 px-3 sm:px-4 text-center">
                  {isEn ? 'Level' : 'កម្រិត'}
                </th>
                <th className="py-3.5 px-3 sm:px-4 text-center">
                  {isEn ? 'Streak' : 'ថ្ងៃជាប់គ្នា'}
                </th>
                <th className="py-3.5 px-3 sm:px-4 text-right">
                  {isEn ? 'Earned XP' : 'ពិន្ទុ XP'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-xs">
              {leaderboardList.map((user, index) => {
                const rankNumber = index + 1;
                const isTop1 = rankNumber === 1;
                const isTop2 = rankNumber === 2;
                const isTop3 = rankNumber === 3;

                return (
                  <tr
                    key={user.id}
                    className={`transition-colors ${
                      user.isCurrentUser
                        ? 'bg-indigo-950/90 hover:bg-indigo-900/80 font-semibold'
                        : 'bg-slate-900 hover:bg-slate-800/80'
                    }`}
                  >
                    <td className="py-3 px-3 sm:px-4 text-center font-bold">
                      {isTop1 ? (
                        <RankShieldCrestSvg rank={1} className="w-7 h-8 mx-auto drop-shadow-xs" />
                      ) : isTop2 ? (
                        <RankShieldCrestSvg rank={2} className="w-7 h-8 mx-auto drop-shadow-xs" />
                      ) : isTop3 ? (
                        <RankShieldCrestSvg rank={3} className="w-7 h-8 mx-auto drop-shadow-xs" />
                      ) : (
                        <span className="font-mono tabular-nums text-slate-300 text-xs font-bold">
                          #{rankNumber}
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-3 sm:px-4">
                      <div className="flex items-center gap-3">
                        <div className="relative shrink-0">
                          {user.avatarUrl ? (
                            <img
                              src={user.avatarUrl}
                              alt={user.fullName}
                              className="w-9 h-9 rounded-full object-cover border border-slate-600 bg-slate-950"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full overflow-hidden border border-slate-600">
                              <DefaultSilhouetteAvatar className="rounded-full" />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold truncate max-w-[140px] sm:max-w-[200px] text-white">
                              {formatLeaderboardName(user.fullName, isEn)}
                            </span>
                            {user.isCurrentUser && (
                              <span className="px-1.5 py-0.5 rounded bg-indigo-600 text-white text-[9px] font-black uppercase tracking-wider">
                                {isEn ? 'YOU' : 'អ្នក'}
                              </span>
                            )}
                            {user.role === 'Developer' && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[9px] font-bold">
                                Dev
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] font-mono text-slate-300 truncate">
                            {user.displayIdentifier}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-3 sm:px-4 text-center">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${
                          user.level === 'advanced'
                            ? 'bg-purple-950/90 border-purple-500/50 text-purple-200'
                            : user.level === 'intermediate'
                            ? 'bg-indigo-950/90 border-indigo-500/50 text-indigo-200'
                            : 'bg-emerald-950/90 border-emerald-500/50 text-emerald-200'
                        }`}
                      >
                        {getLevelLabel(user.level)}
                      </span>
                    </td>

                    <td className="py-3 px-3 sm:px-4 text-center">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 font-mono tabular-nums">
                        <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500 shrink-0" />
                        <span>{isEn ? `${user.streakDays}d` : `${user.streakDays} ថ្ងៃ`}</span>
                      </span>
                    </td>

                    <td className="py-3 px-3 sm:px-4 text-right whitespace-nowrap">
                      <span className="font-extrabold text-white font-mono tabular-nums text-xs sm:text-sm">
                        {user.xp.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-indigo-300 font-bold ml-1">
                        XP
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {leaderboardList.length === 0 && (
          <div className="py-12 text-center text-slate-300 text-xs">
            {isEn ? 'No learners match your search criteria.' : 'មិនមានទិន្នន័យសិស្សត្រូវនឹងការស្វែងរកនេះទេ។'}
          </div>
        )}
      </div>

      {/* Hidden A4 Portrait Framed Top 3 Honor Roll Print Sheet (Matches PDF Export Structure) */}
      {topOne && (
        <div
          id="leaderboard-top3-print-sheet"
          className="hidden print:flex flex-col justify-between bg-[#fcfbf7] text-slate-900 border-[3px] border-[#0f2447] ring-1 ring-inset ring-[#c59b27] p-6"
        >
          <div className="space-y-5">
            {/* Header with π Angkor English Mark */}
            <div className="text-center border-b border-amber-500/50 pb-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-amber-400 text-xs font-extrabold text-[#0f2447]">
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-indigo-700 text-white font-serif text-xs font-bold">
                  π
                </span>
                <span>{PI_BRAND.name}</span>
              </div>
              <h1 className="text-xl font-black text-[#0b1f44] font-serif tracking-wide mt-1.5">
                OFFICIAL STUDENT HONOR ROLL
              </h1>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Top 3 Honored Learners · Issued on {issuedDateLabel}
              </p>
            </div>

            {/* Podium Pyramid ONLY: Rank #1 Centered on Top, Rank #2 (Left) & Rank #3 (Right) Below */}
            <div className="space-y-4">
              <div className="max-w-sm mx-auto rounded-xl border-2 border-amber-600 bg-amber-50/50 p-4 text-center">
                <div className="py-1 px-2.5 rounded-md bg-[#0f2447] text-amber-300 text-[10px] font-extrabold uppercase tracking-wider">
                  RANK #1 • GOLD CHAMPION
                </div>
                <div className="relative w-20 h-20 mx-auto mt-3">
                  <div className="w-20 h-20 rounded-full p-0.5 bg-gradient-to-tr from-amber-600 to-yellow-300 overflow-hidden">
                    {topOne.avatarUrl ? (
                      <img
                        src={topOne.avatarUrl}
                        alt={topOne.fullName}
                        className="w-full h-full object-cover rounded-full bg-white"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full rounded-full bg-gradient-to-br from-[#1e3a8a] to-[#b4831a] text-white font-extrabold text-xl flex items-center justify-center">
                        {getLearnerInitials(topOne.fullName)}
                      </div>
                    )}
                  </div>
                  <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-amber-100 border border-amber-600 text-amber-900 font-serif font-bold text-[10px] flex items-center justify-center">
                    #1
                  </span>
                </div>
                <div className="font-black text-base text-slate-900 mt-2">{topOne.fullName}</div>
                <div className="text-[10px] font-mono text-slate-500">
                  {topOne.displayIdentifier} • {formatLevelShort(topOne.level)}
                </div>
                <div className="grid grid-cols-2 gap-2 mt-3 pt-2 border-t border-amber-300/60 text-[11px] font-bold">
                  <div className="rounded bg-white border border-slate-200 py-1.5">
                    XP: {topOne.xp.toLocaleString()}
                  </div>
                  <div className="rounded bg-white border border-slate-200 py-1.5 text-amber-800">
                    Streak: {topOne.streakDays} Days
                  </div>
                </div>
              </div>

              {(topTwo || topThreeUser) && (
                <div className="grid grid-cols-2 gap-4">
                  {topTwo && (
                    <div className="rounded-xl border border-slate-400 bg-white p-3.5 text-center">
                      <div className="py-1 px-2 rounded-md bg-slate-800 text-slate-100 text-[10px] font-extrabold uppercase">
                        RANK #2 • SILVER HONORS
                      </div>
                      <div className="relative w-16 h-16 mx-auto mt-2.5">
                        <div className="w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-slate-600 to-slate-300 overflow-hidden">
                          {topTwo.avatarUrl ? (
                            <img
                              src={topTwo.avatarUrl}
                              alt={topTwo.fullName}
                              className="w-full h-full object-cover rounded-full bg-white"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="w-full h-full rounded-full bg-gradient-to-br from-slate-800 to-slate-500 text-white font-extrabold text-lg flex items-center justify-center">
                              {getLearnerInitials(topTwo.fullName)}
                            </div>
                          )}
                        </div>
                        <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-slate-100 border border-slate-600 text-slate-800 font-serif font-bold text-[9px] flex items-center justify-center">
                          #2
                        </span>
                      </div>
                      <div className="font-bold text-sm text-slate-900 mt-2">{topTwo.fullName}</div>
                      <div className="text-[10px] font-mono text-slate-500">
                        {topTwo.displayIdentifier} • {formatLevelShort(topTwo.level)}
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 mt-2 pt-2 border-t border-slate-200 text-[10px] font-bold">
                        <div className="rounded bg-slate-50 border border-slate-200 py-1">
                          XP: {topTwo.xp.toLocaleString()}
                        </div>
                        <div className="rounded bg-slate-50 border border-slate-200 py-1 text-amber-800">
                          Streak: {topTwo.streakDays} Days
                        </div>
                      </div>
                    </div>
                  )}
                  {topThreeUser && (
                    <div className="rounded-xl border border-orange-800/70 bg-white p-3.5 text-center">
                      <div className="py-1 px-2 rounded-md bg-orange-950 text-orange-200 text-[10px] font-extrabold uppercase">
                        RANK #3 • BRONZE HONORS
                      </div>
                      <div className="relative w-16 h-16 mx-auto mt-2.5">
                        <div className="w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-orange-800 to-amber-400 overflow-hidden">
                          {topThreeUser.avatarUrl ? (
                            <img
                              src={topThreeUser.avatarUrl}
                              alt={topThreeUser.fullName}
                              className="w-full h-full object-cover rounded-full bg-white"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="w-full h-full rounded-full bg-gradient-to-br from-orange-900 to-amber-700 text-white font-extrabold text-lg flex items-center justify-center">
                              {getLearnerInitials(topThreeUser.fullName)}
                            </div>
                          )}
                        </div>
                        <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-orange-100 border border-orange-800 text-orange-900 font-serif font-bold text-[9px] flex items-center justify-center">
                          #3
                        </span>
                      </div>
                      <div className="font-bold text-sm text-slate-900 mt-2">
                        {topThreeUser.fullName}
                      </div>
                      <div className="text-[10px] font-mono text-slate-500">
                        {topThreeUser.displayIdentifier} • {formatLevelShort(topThreeUser.level)}
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 mt-2 pt-2 border-t border-slate-200 text-[10px] font-bold">
                        <div className="rounded bg-orange-50/40 border border-slate-200 py-1">
                          XP: {topThreeUser.xp.toLocaleString()}
                        </div>
                        <div className="rounded bg-orange-50/40 border border-slate-200 py-1 text-amber-800">
                          Streak: {topThreeUser.streakDays} Days
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Secretary & Principal Signature Lines */}
          <div className="grid grid-cols-3 items-end gap-6 pt-4 mt-4 border-t border-slate-300 text-center text-xs">
            <div>
              <div className="h-8 border-b border-[#0f2447] w-40 mx-auto" />
              <div className="font-bold text-slate-900 mt-1">Secretary</div>
              <div className="text-[9px] text-slate-500">Academic Registry & Verification</div>
            </div>
            <div className="text-[9px] font-bold uppercase tracking-widest text-amber-800 pb-1">
              {PI_BRAND.name} • Honor Roll
            </div>
            <div>
              <div className="h-8 border-b border-[#0f2447] w-40 mx-auto" />
              <div className="font-bold text-slate-900 mt-1">Principal</div>
              <div className="text-[9px] text-slate-500">School Principal / Academic Director</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
