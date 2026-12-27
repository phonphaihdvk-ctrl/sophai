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
import { loadBrandConfig } from '../utils/brandConfig';
import { getThemeColorDef } from '../utils/themeEngine';
import { DefaultSilhouetteAvatar } from './DefaultSilhouetteAvatar';
import { RankShieldCrestSvg, CrownLaurelMedalSvg } from './LeaderboardRankBadges';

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

interface HonorRollCardEntry {
  rankNumber: 1 | 2 | 3;
  rankTitle: string;
  tierLabel: string;
  user: LeaderboardUser | null;
}

// Static fictional demo seed IDs that should only appear if actually onboarded/played with real progress
const UNPLAYED_DEMO_SEED_IDS = new Set([
  'mem-admin-01',
  'mem-teach-02',
  'mem-edit-03',
  'mem-stud-04',
  'mem-stud-05',
  'acc-admin-alias',
  'acc-gmail-demo',
  'acc-phone-demo',
  'acc-teach-demo',
]);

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
        // ignore malformed storage item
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
  if (!rawIdentifier) return '—';
  const clean = rawIdentifier.trim();
  if (!clean) return '—';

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

function formatLevelDisplay(lvl: DifficultyLevel): string {
  if (lvl === 'advanced') return 'ADVANCED (CEFR C1-C2)';
  if (lvl === 'intermediate') return 'INTERMEDIATE (CEFR B1-B2)';
  return 'BEGINNER (CEFR A1-A2)';
}

/**
 * Renders non-ASCII (e.g. Khmer Unicode) text onto a high-DPI transparent canvas
 * so jsPDF embeds real Khmer student names sharply instead of stripping characters.
 */
function renderUnicodeTextToPng(params: {
  text: string;
  fontSizePt: number;
  colorHex: string;
  maxWidthPt: number;
  fontWeight?: string;
}): { dataUrl: string; widthPt: number; heightPt: number } | null {
  if (typeof document === 'undefined') return null;
  const scale = 4;
  const lineHeightPt = Math.ceil(params.fontSizePt * 1.45);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const fontSpec = `${params.fontWeight || '700'} ${params.fontSizePt * scale}px "Inter", "Kantumruy Pro", "Khmer OS Battambang", "Battambang", sans-serif`;
  ctx.font = fontSpec;
  const measuredPx = ctx.measureText(params.text).width;
  const maxPx = Math.ceil(params.maxWidthPt * scale);
  const targetWidthPx = Math.max(24, Math.min(maxPx, Math.ceil(measuredPx + 16 * scale)));
  const targetHeightPx = Math.ceil(lineHeightPt * scale);

  canvas.width = targetWidthPx;
  canvas.height = targetHeightPx;

  const drawCtx = canvas.getContext('2d');
  if (!drawCtx) return null;
  drawCtx.clearRect(0, 0, canvas.width, canvas.height);
  drawCtx.font = fontSpec;
  drawCtx.fillStyle = params.colorHex;
  drawCtx.textAlign = 'center';
  drawCtx.textBaseline = 'middle';
  drawCtx.fillText(params.text, canvas.width / 2, canvas.height / 2, canvas.width - 8 * scale);

  return {
    dataUrl: canvas.toDataURL('image/png'),
    widthPt: targetWidthPx / scale,
    heightPt: targetHeightPx / scale,
  };
}

function drawPdfCenteredText(
  doc: jsPDF,
  text: string,
  centerX: number,
  baselineY: number,
  options: {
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
      fontWeight: options.fontStyle === 'normal' ? '600' : '800',
    });
    if (rendered) {
      const topY = baselineY - rendered.heightPt * 0.72;
      doc.addImage(
        rendered.dataUrl,
        'PNG',
        centerX - rendered.widthPt / 2,
        topY,
        rendered.widthPt,
        rendered.heightPt
      );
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
  doc.text(fitted, centerX, baselineY, { align: 'center' });
}

export const GlobalLeaderboard: React.FC<GlobalLeaderboardProps> = ({ progress }) => {
  const isEn = progress.appLanguage === 'en';
  const [sortMetric, setSortMetric] = useState<'xp' | 'streak'>('xp');
  const [levelFilter, setLevelFilter] = useState<'all' | DifficultyLevel>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const leaderboardList = useMemo(() => {
    const members = loadMembers();
    const accounts = getRegisteredAccounts();

    const userMap = new Map<string, LeaderboardUser>();

    const currentCandidates = [
      progress.email,
      progress.phoneNumber,
      progress.userIdentifier,
    ]
      .filter((v): v is string => Boolean(v && v.trim()))
      .map((v) => v.trim().toLowerCase());

    const currentDigits = (progress.phoneNumber || progress.userIdentifier || '').replace(/[^0-9]/g, '');

    const matchesCurrentUser = (idOrEmail?: string, phone?: string): boolean => {
      const cleanA = (idOrEmail || '').trim().toLowerCase();
      const cleanB = (phone || '').trim().toLowerCase();
      if (cleanA && currentCandidates.includes(cleanA)) return true;
      if (cleanB && currentCandidates.includes(cleanB)) return true;
      const d = (phone || idOrEmail || '').replace(/[^0-9]/g, '');
      if (currentDigits.length >= 8 && d.length >= 8 && d === currentDigits) return true;
      return false;
    };

    members.forEach((m) => {
      const emailOrPhone = (m.email || m.phone || '').trim();
      if (!emailOrPhone) return;
      if (matchesCurrentUser(m.email, m.phone)) return;

      const stored = readRealStoredProgress([m.email, m.phone, m.id]);
      const hasRealStoredActivity =
        Boolean(stored?.hasCompletedOnboarding) ||
        (typeof stored?.xp === 'number' && stored.xp > 0) ||
        (typeof m.xp === 'number' && m.xp > 0);

      // Skip unplayed fictional demo seeds so only real app accounts/members appear
      if (UNPLAYED_DEMO_SEED_IDS.has(m.id) && !hasRealStoredActivity) {
        return;
      }

      const realXp =
        typeof stored?.xp === 'number'
          ? stored.xp
          : typeof stored?.totalPoints === 'number'
          ? stored.totalPoints
          : typeof m.xp === 'number'
          ? m.xp
          : 0;
      const realStreak =
        typeof stored?.streakDays === 'number'
          ? stored.streakDays
          : realXp > 0 || Boolean(m.lastActiveDate)
          ? 1
          : 0;
      const realLevel: DifficultyLevel = stored?.currentLevel || m.level || 'beginner';
      const realName = (stored?.userName && stored.userName.trim()) || m.fullName;
      const realAvatar = sanitizeUserAvatarUrl(stored?.avatarUrl || m.avatarUrl);

      userMap.set(emailOrPhone.toLowerCase(), {
        id: m.id,
        fullName: realName,
        identifier: emailOrPhone,
        displayIdentifier: formatLeaderboardIdentifier(emailOrPhone),
        avatarUrl: realAvatar,
        xp: Math.max(0, realXp),
        streakDays: Math.max(0, realStreak),
        level: realLevel,
        role: stored?.role || m.role || 'Student',
        isCurrentUser: false,
      });
    });

    accounts.forEach((acc) => {
      const idKey = (acc.email || acc.phoneNumber || acc.userIdentifier || '').trim();
      if (!idKey) return;
      const lowerKey = idKey.toLowerCase();
      if (matchesCurrentUser(acc.email || acc.userIdentifier, acc.phoneNumber)) return;
      if (userMap.has(lowerKey)) return;

      const stored = readRealStoredProgress([
        acc.userIdentifier,
        acc.email,
        acc.phoneNumber,
        acc.id,
        acc.linkedProviders?.gmail?.email,
        acc.linkedProviders?.telegram?.identifier,
      ]);
      const hasRealStoredActivity =
        Boolean(stored?.hasCompletedOnboarding) ||
        (typeof stored?.xp === 'number' && stored.xp > 0) ||
        (typeof acc.xp === 'number' && acc.xp > 0);

      if (UNPLAYED_DEMO_SEED_IDS.has(acc.id) && !hasRealStoredActivity) {
        return;
      }

      const realXp =
        typeof stored?.xp === 'number'
          ? stored.xp
          : typeof stored?.totalPoints === 'number'
          ? stored.totalPoints
          : typeof acc.xp === 'number'
          ? acc.xp
          : 0;
      const realStreak =
        typeof stored?.streakDays === 'number'
          ? stored.streakDays
          : realXp > 0 || Boolean(acc.lastActiveDate)
          ? 1
          : 0;
      const realLevel: DifficultyLevel = stored?.currentLevel || acc.level || 'beginner';
      const realName = (stored?.userName && stored.userName.trim()) || acc.userName || 'Learner';
      const realAvatar = sanitizeUserAvatarUrl(stored?.avatarUrl || acc.avatarUrl);

      userMap.set(lowerKey, {
        id: acc.id,
        fullName: realName,
        identifier: idKey,
        displayIdentifier: formatLeaderboardIdentifier(idKey),
        avatarUrl: realAvatar,
        xp: Math.max(0, realXp),
        streakDays: Math.max(0, realStreak),
        level: realLevel,
        role: stored?.role || acc.role || 'Student',
        isCurrentUser: false,
      });
    });

    const currentRawId =
      progress.email ||
      progress.phoneNumber ||
      progress.userIdentifier ||
      progress.userName ||
      'active_learner';
    const currentIdKey = currentRawId.trim().toLowerCase();
    const currentLiveXp =
      typeof progress.xp === 'number'
        ? progress.xp
        : typeof progress.totalPoints === 'number'
        ? progress.totalPoints
        : 0;

    userMap.set(currentIdKey, {
      id: 'current-active-user',
      fullName: progress.userName || (isEn ? 'Learner' : 'អ្នកសិក្សា'),
      identifier: currentRawId,
      displayIdentifier: formatLeaderboardIdentifier(currentRawId),
      avatarUrl: sanitizeUserAvatarUrl(progress.avatarUrl),
      xp: Math.max(0, currentLiveXp),
      streakDays: Math.max(0, progress.streakDays || 0),
      level: progress.currentLevel || 'beginner',
      role: progress.role || 'Student',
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

  const honorRollSlots: HonorRollCardEntry[] = useMemo(
    () => [
      {
        rankNumber: 1,
        rankTitle: 'RANK #1',
        tierLabel: 'GOLD CHAMPION',
        user: topOne || null,
      },
      {
        rankNumber: 2,
        rankTitle: 'RANK #2',
        tierLabel: 'SILVER HONORS',
        user: topTwo || null,
      },
      {
        rankNumber: 3,
        rankTitle: 'RANK #3',
        tierLabel: 'BRONZE HONORS',
        user: topThreeUser || null,
      },
    ],
    [topOne, topTwo, topThreeUser]
  );

  const brandConfig = useMemo(() => loadBrandConfig(), []);
  const schoolProgramTitle = useMemo(() => {
    const cleaned = (brandConfig.appName || '')
      .replace(/[^\x20-\x7E]/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
    return cleaned || 'Angkor English Academy';
  }, [brandConfig.appName]);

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
   * Generates a crisp A4 Landscape Framed Honor Roll PDF using real app data only
   * (zero sample/mock photos and zero placeholder avatars).
   */
  const downloadHonorRollPdf = () => {
    if (!topOne) return;

    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'pt',
      format: 'a4',
    });

    const pageW = doc.internal.pageSize.getWidth(); // ~841.89 pt
    const pageH = doc.internal.pageSize.getHeight(); // ~595.28 pt
    const centerX = pageW / 2;

    // 1. Clean Warm Ivory Paper & Architectural Triple-Border Honor Frame
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, pageW, pageH, 'F');

    doc.setFillColor(252, 251, 247);
    doc.rect(24, 24, pageW - 48, pageH - 48, 'F');

    // Outer Deep Royal Navy Frame
    doc.setDrawColor(15, 36, 71);
    doc.setLineWidth(2.4);
    doc.rect(24, 24, pageW - 48, pageH - 48, 'S');

    // Middle Antique Gold Accent Frame
    doc.setDrawColor(197, 155, 39);
    doc.setLineWidth(1.0);
    doc.rect(29.5, 29.5, pageW - 59, pageH - 59, 'S');

    // Inner Crisp Navy Hairline Frame
    doc.setDrawColor(30, 58, 138);
    doc.setLineWidth(0.5);
    doc.rect(34, 34, pageW - 68, pageH - 68, 'S');

    // Geometric Gold Corner Ornaments (all 4 corners)
    const drawCornerOrnament = (cx: number, cy: number, dx: number, dy: number) => {
      doc.setDrawColor(180, 131, 26);
      doc.setLineWidth(1.4);
      doc.line(cx, cy, cx + dx * 18, cy);
      doc.line(cx, cy, cx, cy + dy * 18);
      doc.setFillColor(197, 155, 39);
      doc.rect(cx - 2, cy - 2, 4, 4, 'F');
    };
    drawCornerOrnament(41, 41, 1, 1);
    drawCornerOrnament(pageW - 41, 41, -1, 1);
    drawCornerOrnament(41, pageH - 41, 1, -1);
    drawCornerOrnament(pageW - 41, pageH - 41, -1, -1);

    // 2. Honor Roll Title & Official Header Block
    doc.setDrawColor(197, 155, 39);
    doc.setLineWidth(0.8);
    doc.line(centerX - 210, 55, centerX - 125, 55);
    doc.line(centerX + 125, 55, centerX + 210, 55);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(180, 131, 26);
    doc.text(schoolProgramTitle.toUpperCase(), centerX, 58.5, { align: 'center' });

    doc.setFont('times', 'bold');
    doc.setFontSize(24);
    doc.setTextColor(11, 31, 68);
    doc.text('OFFICIAL STUDENT HONOR ROLL', centerX, 85, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    doc.text(
      'Distinguished Top 3 Academic Standing  |  Verified Real Learner XP & Consecutive Study Streak',
      centerX,
      103,
      { align: 'center' }
    );

    // Metadata Summary Pill
    const scopeLabel =
      levelFilter === 'all' ? 'All Levels (A1-C2)' : formatLevelDisplay(levelFilter);
    const metricLabel = sortMetric === 'xp' ? 'Ranked by Earned XP' : 'Ranked by Study Streak';
    const metaString = `Issued: ${issuedDateLabel}    |    Scope: ${scopeLabel}    |    ${metricLabel}    |    Active Learners: ${leaderboardList.length}`;

    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.6);
    doc.roundedRect(centerX - 250, 113, 500, 20, 6, 6, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(30, 41, 59);
    doc.text(metaString, centerX, 126, { align: 'center' });

    // Gold Header Rule
    doc.setDrawColor(212, 175, 55);
    doc.setLineWidth(0.75);
    doc.line(56, 145, pageW - 56, 145);

    // 3. Framed Top 3 Honor Roll Cards (Pure Vector Typography & Geometric Rank Emblem — Zero Photos/Avatars)
    const gridLeft = 56;
    const gridRight = pageW - 56;
    const gap = 18;
    const cardW = (gridRight - gridLeft - gap * 2) / 3;
    const cardY = 160;
    const cardH = 270;

    const paletteByRank: Record<
      1 | 2 | 3,
      {
        borderRgb: [number, number, number];
        accentRgb: [number, number, number];
        headerFillRgb: [number, number, number];
        cardFillRgb: [number, number, number];
        statFillRgb: [number, number, number];
        badgeFillRgb: [number, number, number];
        badgeTextRgb: [number, number, number];
      }
    > = {
      1: {
        borderRgb: [180, 131, 26],
        accentRgb: [212, 175, 55],
        headerFillRgb: [15, 36, 71],
        cardFillRgb: [255, 253, 245],
        statFillRgb: [254, 249, 231],
        badgeFillRgb: [254, 243, 199],
        badgeTextRgb: [146, 64, 14],
      },
      2: {
        borderRgb: [71, 85, 105],
        accentRgb: [148, 163, 184],
        headerFillRgb: [30, 41, 59],
        cardFillRgb: [255, 255, 255],
        statFillRgb: [248, 250, 252],
        badgeFillRgb: [241, 245, 249],
        badgeTextRgb: [30, 41, 59],
      },
      3: {
        borderRgb: [154, 52, 18],
        accentRgb: [217, 119, 6],
        headerFillRgb: [67, 20, 7],
        cardFillRgb: [255, 255, 255],
        statFillRgb: [255, 247, 237],
        badgeFillRgb: [255, 237, 213],
        badgeTextRgb: [154, 52, 18],
      },
    };

    honorRollSlots.forEach((slot, idx) => {
      const x = gridLeft + idx * (cardW + gap);
      const cardCenterX = x + cardW / 2;
      const p = paletteByRank[slot.rankNumber];

      // Card Outer Surface & Border
      doc.setFillColor(p.cardFillRgb[0], p.cardFillRgb[1], p.cardFillRgb[2]);
      doc.setDrawColor(p.borderRgb[0], p.borderRgb[1], p.borderRgb[2]);
      doc.setLineWidth(slot.rankNumber === 1 ? 1.8 : 1.2);
      doc.roundedRect(x, cardY, cardW, cardH, 10, 10, 'FD');

      // Inner Accent Hairline for Rank #1 Champion
      if (slot.rankNumber === 1) {
        doc.setDrawColor(p.accentRgb[0], p.accentRgb[1], p.accentRgb[2]);
        doc.setLineWidth(0.6);
        doc.roundedRect(x + 3.5, cardY + 3.5, cardW - 7, cardH - 7, 7.5, 7.5, 'S');
      }

      // Top Rank Banner inside Card
      const bannerX = x + 10;
      const bannerY = cardY + 10;
      const bannerW = cardW - 20;
      const bannerH = 26;
      doc.setFillColor(p.headerFillRgb[0], p.headerFillRgb[1], p.headerFillRgb[2]);
      doc.roundedRect(bannerX, bannerY, bannerW, bannerH, 6, 6, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      if (slot.rankNumber === 1) {
        doc.setTextColor(253, 224, 71);
      } else if (slot.rankNumber === 2) {
        doc.setTextColor(226, 232, 240);
      } else {
        doc.setTextColor(254, 215, 170);
      }
      doc.text(`${slot.rankTitle}  •  ${slot.tierLabel}`, cardCenterX, bannerY + 16.5, {
        align: 'center',
      });

      // Clean Vector Geometric Rank Medallion (No Photo, No Placeholder Avatar)
      const medalCy = cardY + 67;
      doc.setFillColor(p.badgeFillRgb[0], p.badgeFillRgb[1], p.badgeFillRgb[2]);
      doc.setDrawColor(p.borderRgb[0], p.borderRgb[1], p.borderRgb[2]);
      doc.setLineWidth(1.4);
      doc.circle(cardCenterX, medalCy, 20, 'FD');

      doc.setDrawColor(p.accentRgb[0], p.accentRgb[1], p.accentRgb[2]);
      doc.setLineWidth(0.6);
      doc.circle(cardCenterX, medalCy, 16, 'S');

      doc.setFont('times', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(p.badgeTextRgb[0], p.badgeTextRgb[1], p.badgeTextRgb[2]);
      doc.text(`#${slot.rankNumber}`, cardCenterX, medalCy + 5, { align: 'center' });

      if (slot.user) {
        const u = slot.user;
        const cleanDisplayName = (u.fullName || '').trim() || 'Learner';

        // Real Student Name (supports both English & Khmer Unicode cleanly)
        drawPdfCenteredText(doc, cleanDisplayName, cardCenterX, cardY + 114, {
          fontSizePt: 13.5,
          fontStyle: 'bold',
          rgb: [15, 23, 42],
          hex: '#0f172a',
          maxWidthPt: cardW - 28,
        });

        // Real Masked Account Identifier
        doc.setFont('courier', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(100, 116, 139);
        doc.text(u.displayIdentifier, cardCenterX, cardY + 131, { align: 'center' });

        // Real Curriculum Level Pill (Beginner / Intermediate / Advanced)
        const lvlText = formatLevelDisplay(u.level);
        const pillW = Math.min(cardW - 32, Math.max(128, doc.getTextWidth(lvlText) + 22));
        doc.setFillColor(p.badgeFillRgb[0], p.badgeFillRgb[1], p.badgeFillRgb[2]);
        doc.setDrawColor(p.borderRgb[0], p.borderRgb[1], p.borderRgb[2]);
        doc.setLineWidth(0.5);
        doc.roundedRect(cardCenterX - pillW / 2, cardY + 142, pillW, 18, 9, 9, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(p.badgeTextRgb[0], p.badgeTextRgb[1], p.badgeTextRgb[2]);
        doc.text(lvlText, cardCenterX, cardY + 154, { align: 'center' });

        // Internal Card Divider
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.6);
        doc.line(x + 16, cardY + 174, x + cardW - 16, cardY + 174);

        // Framed XP & Streak Stat Boxes
        const statGap = 10;
        const statBoxW = (cardW - 28 - statGap) / 2;
        const statBoxY = cardY + 186;
        const statBoxH = 68;
        const xpBoxX = x + 14;
        const streakBoxX = xpBoxX + statBoxW + statGap;

        // XP Box
        doc.setFillColor(p.statFillRgb[0], p.statFillRgb[1], p.statFillRgb[2]);
        doc.setDrawColor(203, 213, 225);
        doc.setLineWidth(0.7);
        doc.roundedRect(xpBoxX, statBoxY, statBoxW, statBoxH, 7, 7, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(100, 116, 139);
        doc.text('EARNED XP', xpBoxX + statBoxW / 2, statBoxY + 21, { align: 'center' });

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12.5);
        doc.setTextColor(15, 23, 42);
        doc.text(`${u.xp.toLocaleString()} XP`, xpBoxX + statBoxW / 2, statBoxY + 45, {
          align: 'center',
        });

        // Streak Box
        doc.setFillColor(p.statFillRgb[0], p.statFillRgb[1], p.statFillRgb[2]);
        doc.setDrawColor(203, 213, 225);
        doc.setLineWidth(0.7);
        doc.roundedRect(streakBoxX, statBoxY, statBoxW, statBoxH, 7, 7, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(100, 116, 139);
        doc.text('STUDY STREAK', streakBoxX + statBoxW / 2, statBoxY + 21, { align: 'center' });

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12.5);
        doc.setTextColor(180, 83, 9);
        doc.text(
          `${u.streakDays} ${u.streakDays === 1 ? 'Day' : 'Days'}`,
          streakBoxX + statBoxW / 2,
          statBoxY + 45,
          { align: 'center' }
        );
      } else {
        // Unclaimed rank slot when fewer than 3 real learners exist (zero fake/mock data)
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(148, 163, 184);
        doc.text('Open Honor Slot', cardCenterX, cardY + 122, { align: 'center' });

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(148, 163, 184);
        doc.text('Awaiting next ranked learner', cardCenterX, cardY + 140, { align: 'center' });

        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.6);
        doc.line(x + 16, cardY + 174, x + cardW - 16, cardY + 174);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(148, 163, 184);
        doc.text('XP: —    |    Streak: —', cardCenterX, cardY + 220, { align: 'center' });
      }
    });

    // 4. Official Verification Footer: Secretary & Principal Signature Lines + Vector Honor Seal
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.75);
    doc.line(56, 448, pageW - 56, 448);

    const leftSigCenter = 196;
    const rightSigCenter = pageW - 196;
    const sigLineY = 504;
    const sigHalfW = 105;

    // Secretary Signature Line
    doc.setDrawColor(15, 36, 71);
    doc.setLineWidth(1.0);
    doc.line(leftSigCenter - sigHalfW, sigLineY, leftSigCenter + sigHalfW, sigLineY);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text('Secretary', leftSigCenter, sigLineY + 16, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('Academic Registry & Verification', leftSigCenter, sigLineY + 28, {
      align: 'center',
    });

    // Center Vector Official Honor Roll Seal
    const sealCy = 498;
    doc.setFillColor(254, 249, 231);
    doc.setDrawColor(180, 131, 26);
    doc.setLineWidth(1.5);
    doc.circle(centerX, sealCy, 28, 'FD');

    doc.setDrawColor(15, 36, 71);
    doc.setLineWidth(0.7);
    doc.circle(centerX, sealCy, 23.5, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(180, 131, 26);
    doc.text('OFFICIAL', centerX, sealCy - 8, { align: 'center' });

    doc.setFont('times', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 36, 71);
    doc.text('HONOR ROLL', centerX, sealCy + 2.5, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(71, 85, 105);
    doc.text(String(new Date().getFullYear()), centerX, sealCy + 12.5, { align: 'center' });

    // Principal Signature Line
    doc.setDrawColor(15, 36, 71);
    doc.setLineWidth(1.0);
    doc.line(rightSigCenter - sigHalfW, sigLineY, rightSigCenter + sigHalfW, sigLineY);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text('Principal', rightSigCenter, sigLineY + 16, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('School Principal / Academic Director', rightSigCenter, sigLineY + 28, {
      align: 'center',
    });

    // Bottom Document Caption inside Frame
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `${schoolProgramTitle}  •  Official Honor Roll Transcript (Real App Records Only)`,
      centerX,
      551,
      { align: 'center' }
    );

    const dateSlug = new Date().toISOString().split('T')[0];
    doc.save(`angkor-honor-roll-ranking-${dateSlug}.pdf`);
  };

  const RankingPdfBtn = ({ accent = '#d97706' }: { accent?: string }) => {
    const safeHex = /^#[0-9a-f]{3,8}$/i.test(accent) ? accent : '#d97706';
    return (
      <button
        type="button"
        id="btn-download-ranking-pdf"
        disabled={!topOne}
        onClick={downloadHonorRollPdf}
        style={{ backgroundColor: safeHex }}
        className="px-4 py-2 rounded-xl text-white text-xs font-bold shadow-sm hover:brightness-110 active:scale-95 disabled:opacity-50 transition cursor-pointer inline-flex items-center gap-1.5"
      >
        <Download className="w-3.5 h-3.5" />
        <span>{isEn ? 'Download Ranking PDF' : 'ទាញយកតារាងកិត្តិយស PDF'}</span>
      </button>
    );
  };

  return (
    <div className={`space-y-5 ${isEn ? 'font-english' : 'font-khmer'}`}>
      <style>{`
        @media print {
          @page { size: A4 landscape; margin: 10mm; }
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
            padding: 20px !important;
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

      {/* Hidden A4 Landscape Framed Honor Roll Print Sheet (Zero Photos / Zero Placeholder Avatars) */}
      {topOne && (
        <div
          id="leaderboard-top3-print-sheet"
          className="hidden print:flex flex-col justify-between bg-[#fcfbf7] text-slate-900 border-[3px] border-[#0f2447] ring-1 ring-inset ring-[#c59b27] rounded-none p-7"
        >
          {/* Header */}
          <div className="text-center border-b border-amber-500/50 pb-4">
            <div className="text-[11px] font-extrabold tracking-[0.2em] uppercase text-amber-700">
              {schoolProgramTitle}
            </div>
            <h1 className="text-2xl font-black text-[#0b1f44] font-serif tracking-wide mt-1">
              OFFICIAL STUDENT HONOR ROLL
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              Distinguished Top 3 Academic Standing · Issued on {issuedDateLabel}
            </p>
          </div>

          {/* Framed Top 3 Cards (Real App Data Only, Zero Avatars/Photos) */}
          <div className="grid grid-cols-3 gap-5 my-5">
            {honorRollSlots.map((slot) => (
              <div
                key={slot.rankNumber}
                className={`rounded-xl border-2 p-5 text-center flex flex-col justify-between gap-3 ${
                  slot.rankNumber === 1
                    ? 'border-amber-600 bg-amber-50/40'
                    : slot.rankNumber === 2
                    ? 'border-slate-500 bg-white'
                    : 'border-orange-800 bg-white'
                }`}
              >
                <div
                  className={`py-1.5 px-3 rounded-lg text-[11px] font-extrabold uppercase tracking-wider text-white ${
                    slot.rankNumber === 1
                      ? 'bg-[#0f2447] text-amber-300'
                      : slot.rankNumber === 2
                      ? 'bg-slate-800 text-slate-100'
                      : 'bg-orange-950 text-orange-200'
                  }`}
                >
                  {slot.rankTitle} • {slot.tierLabel}
                </div>

                <div className="mx-auto w-11 h-11 rounded-full border-2 border-amber-600/70 bg-amber-50 flex items-center justify-center font-serif font-black text-base text-[#0f2447]">
                  #{slot.rankNumber}
                </div>

                {slot.user ? (
                  <>
                    <div>
                      <div className="text-base font-black text-slate-900">
                        {slot.user.fullName}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                        {slot.user.displayIdentifier}
                      </div>
                      <div className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full border border-slate-300 bg-slate-100 text-[10px] font-bold text-slate-700 uppercase">
                        {formatLevelDisplay(slot.user.level)}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-200 text-xs">
                      <div className="rounded-lg border border-slate-200 bg-white py-2 px-2">
                        <div className="text-[9px] font-bold text-slate-500 uppercase">Earned XP</div>
                        <div className="font-black text-slate-900 mt-0.5">
                          {slot.user.xp.toLocaleString()} XP
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-200 bg-white py-2 px-2">
                        <div className="text-[9px] font-bold text-slate-500 uppercase">Study Streak</div>
                        <div className="font-black text-amber-700 mt-0.5">
                          {slot.user.streakDays} {slot.user.streakDays === 1 ? 'Day' : 'Days'}
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="py-6 text-xs text-slate-400 font-semibold">
                    Open Honor Slot — Awaiting Qualifier
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Secretary & Principal Verification Lines */}
          <div className="grid grid-cols-3 items-end gap-8 pt-4 border-t border-slate-300 text-center text-xs">
            <div>
              <div className="h-9 border-b border-[#0f2447] w-48 mx-auto" />
              <div className="font-bold text-slate-900 mt-1.5">Secretary</div>
              <div className="text-[10px] text-slate-500">Academic Registry & Verification</div>
            </div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-amber-800 pb-1">
              Official Honor Roll • {new Date().getFullYear()}
            </div>
            <div>
              <div className="h-9 border-b border-[#0f2447] w-48 mx-auto" />
              <div className="font-bold text-slate-900 mt-1.5">Principal</div>
              <div className="text-[10px] text-slate-500">School Principal / Academic Director</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
