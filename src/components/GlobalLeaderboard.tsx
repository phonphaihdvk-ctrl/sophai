import React, { useState, useMemo } from 'react';
import {
  Trophy,
  Flame,
  Sparkles,
  Crown,
  Medal,
  Award,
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

/**
 * Format user identities clearly via Phone Number (e.g., "092 *** 1234")
 * or Gmail Username (e.g., "phonphai***@gmail.com")
 */
export function formatLeaderboardIdentifier(rawIdentifier?: string): string {
  if (!rawIdentifier) return 'student***@gmail.com';
  const clean = rawIdentifier.trim();

  const digits = clean.replace(/[^0-9]/g, '');
  if (digits.length >= 8) {
    const prefix = digits.slice(0, 3);
    const suffix = digits.slice(-4);
    return `${prefix} *** ${suffix}`;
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
  // Strip parenthetical Khmer script or trailing Khmer blocks when in pure English mode
  const stripped = clean
    .replace(/\s*\([^)]*[\u1780-\u17FF][^)]*\)/g, '')
    .replace(/[\u1780-\u17FF\u19E0-\u19FF]+/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return stripped || 'Learner';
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

    members.forEach((m, idx) => {
      const emailOrPhone = m.email || m.phone || `student_${idx}@gmail.com`;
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

      userMap.set(emailOrPhone.toLowerCase(), {
        id: m.id,
        fullName: m.fullName,
        identifier: emailOrPhone,
        displayIdentifier: formatLeaderboardIdentifier(emailOrPhone),
        avatarUrl: sanitizeUserAvatarUrl(m.avatarUrl),
        xp: baseXP,
        streakDays: baseStreak,
        level: m.level || 'intermediate',
        role: m.role || 'Student',
        isCurrentUser: false,
      });
    });

    accounts.forEach((acc) => {
      const idKey = (acc.email || acc.phoneNumber || acc.userIdentifier || acc.userName).toLowerCase();
      if (!userMap.has(idKey)) {
        userMap.set(idKey, {
          id: acc.id,
          fullName: acc.userName || 'Learner',
          identifier: idKey,
          displayIdentifier: formatLeaderboardIdentifier(idKey),
          avatarUrl: sanitizeUserAvatarUrl(acc.avatarUrl),
          xp: 850,
          streakDays: 5,
          level: 'beginner',
          role: acc.role || 'Student',
          isCurrentUser: false,
        });
      }
    });

    const currentIdKey = (
      progress.email ||
      progress.phoneNumber ||
      progress.userIdentifier ||
      progress.userName ||
      'current_user'
    ).toLowerCase();

    userMap.set(currentIdKey, {
      id: 'current-active-user',
      fullName: progress.userName || (isEn ? 'Learner' : 'អ្នកសិក្សា'),
      identifier: currentIdKey,
      displayIdentifier: formatLeaderboardIdentifier(currentIdKey),
      avatarUrl: sanitizeUserAvatarUrl(progress.avatarUrl),
      xp: progress.xp,
      streakDays: Math.max(1, progress.streakDays),
      level: progress.currentLevel,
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

  const topThreeWinners = useMemo(
    () =>
      [topOne, topTwo, topThreeUser]
        .map((u, idx) => (u ? { rank: idx + 1, user: u } : null))
        .filter((item): item is { rank: number; user: LeaderboardUser } => item !== null),
    [topOne, topTwo, topThreeUser]
  );

  const brandConfig = useMemo(() => loadBrandConfig(), []);
  const schoolProgramTitle = formatLeaderboardName(brandConfig.appName || 'Angkor English Academy', true) || 'Angkor English Academy';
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

  const rankingPdfTop3 = useMemo(
    () =>
      topThreeWinners.map(({ rank, user }) => ({
        rank: rank === 1 ? 'Rank #1 - Champion' : rank === 2 ? 'Rank #2 - Silver' : 'Rank #3 - Bronze',
        name: formatLeaderboardName(user.fullName, true),
        xp: user.xp.toLocaleString(),
        streak: `${user.streakDays} Days`,
      })),
    [topThreeWinners]
  );

  const downloadTop3Pdf = (
    school: string,
    top3: { rank: string; name: string; xp: string; streak?: string }[]
  ) => {
    const esc = (s: string) =>
      (s || '')
        .replace(/[^\x20-\x7E]/g, ' ')
        .replace(/([()\\])/g, '\\$1')
        .replace(/\s{2,}/g, ' ')
        .trim();

    const lines = [
      `BT /F1 16 Tf 40 530 Td (${esc(school)} - TOP 3 RANKING) Tj`,
      `/F1 12 Tf 0 -28 Td (Official Student Ranking) Tj`,
      ...top3.map(
        (w, i) =>
          `0 ${i === 0 ? -36 : -26} Td (${esc(
            `${w.rank}: ${w.name} | XP: ${w.xp}${w.streak ? ` | Streak: ${w.streak}` : ''}`
          )}) Tj`
      ),
      `0 -48 Td (Secretary: ____________________     Principal: ____________________) Tj`,
      'ET',
    ].join('\n');

    const stream = `stream\n${lines}\nendstream`;
    const header = '%PDF-1.4\n';
    const objects = [
      '1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n',
      '2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n',
      '3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 842 595]/Resources<</Font<</F1 4 0 R>>>>/Contents 5 0 R>>endobj\n',
      '4 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold>>endobj\n',
      `5 0 obj<</Length ${stream.length}>>\n${stream}\nendobj\n`,
    ];

    let offset = header.length;
    const offsets: number[] = [];
    const body = objects
      .map((obj) => {
        offsets.push(offset);
        offset += obj.length;
        return obj;
      })
      .join('');

    const xrefStart = offset;
    const xrefEntries = offsets
      .map((off) => `${String(off).padStart(10, '0')} 00000 n \n`)
      .join('');
    const pdf = `${header}${body}xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${xrefEntries}trailer<</Size ${
      objects.length + 1
    }/Root 1 0 R>>\nstartxref\n${xrefStart}\n%%EOF`;

    const url = URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'top-3-ranking.pdf';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const RankingPdfBtn = ({
    accent = '#d97706',
    school = 'Angkor English',
    top3,
  }: {
    accent?: string;
    school?: string;
    top3: { rank: string; name: string; xp: string; streak?: string }[];
  }) => {
    const safeHex = /^#[0-9a-f]{3,8}$/i.test(accent) ? accent : '#d97706';
    return (
      <button
        type="button"
        id="btn-download-ranking-pdf"
        onClick={() => top3.length > 0 && downloadTop3Pdf(school, top3)}
        style={{ backgroundColor: safeHex }}
        className="px-4 py-2 rounded-xl text-white text-xs font-bold shadow-sm hover:brightness-110 active:scale-95 transition cursor-pointer inline-flex items-center gap-1.5"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Download Ranking PDF</span>
      </button>
    );
  };

  return (
    <div className={`space-y-5 ${isEn ? 'font-english' : 'font-khmer'}`}>
      <style>{`
        @media print {
          @page { size: A4 landscape; margin: 14mm; }
          body * { visibility: hidden !important; }
          #leaderboard-top3-print-sheet,
          #leaderboard-top3-print-sheet * { visibility: visible !important; }
          #leaderboard-top3-print-sheet {
            position: fixed !important;
            inset: 0 !important;
            width: 100% !important;
            background: #ffffff !important;
            color: #0f172a !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: space-between !important;
            padding: 12px !important;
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
      {topOne && !searchQuery && levelFilter === 'all' && (
        <div id="leaderboard-top-three-podium" className="space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap px-1">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Crown className="w-4 h-4 text-amber-500" />
              <span>{isEn ? 'Top 3 Podium Rankings' : 'ចំណាត់ថ្នាក់កំពូលទាំង ៣'}</span>
            </div>

            <RankingPdfBtn
              accent={themeAccentHex}
              school={schoolProgramTitle}
              top3={rankingPdfTop3}
            />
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

      {/* Hidden A4 Landscape Print Sheet for Browser Print */}
      {topThreeWinners.length > 0 && (
        <div
          id="leaderboard-top3-print-sheet"
          className="hidden print:flex flex-col justify-between bg-white text-slate-900 border-2 border-slate-800 rounded-2xl p-8"
        >
          <div className="text-center border-b border-slate-300 pb-4">
            <div className="text-xs font-extrabold tracking-widest uppercase text-indigo-700">
              {schoolProgramTitle}
            </div>
            <h1 className="text-2xl font-black text-slate-900 mt-1">
              OFFICIAL TOP 3 STUDENT RANKING
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              Academic Excellence Leaderboard · Issued on {issuedDateLabel}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-5 my-6">
            {topThreeWinners.map(({ rank, user }) => (
              <div
                key={user.id}
                className="rounded-xl border-2 border-slate-300 bg-slate-50 p-5 text-center flex flex-col justify-between gap-3"
              >
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
                  {rank === 1 ? 'Rank #1 · Champion' : rank === 2 ? 'Rank #2 · Silver' : 'Rank #3 · Bronze'}
                </div>
                <div>
                  <div className="text-lg font-black text-slate-900">
                    {formatLeaderboardName(user.fullName, true)}
                  </div>
                  <div className="text-xs font-mono text-slate-500 mt-0.5">{user.displayIdentifier}</div>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-200 text-xs">
                  <div>
                    <div className="text-[10px] font-bold text-slate-500 uppercase">Earned XP</div>
                    <div className="font-black text-slate-900">{user.xp.toLocaleString()} XP</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-500 uppercase">Streak</div>
                    <div className="font-black text-amber-700">{user.streakDays} Days</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-16 pt-6 border-t border-slate-300 text-center text-xs">
            <div>
              <div className="h-10 border-b border-slate-700 w-56 mx-auto" />
              <div className="font-bold text-slate-900 mt-2">Secretary</div>
            </div>
            <div>
              <div className="h-10 border-b border-slate-700 w-56 mx-auto" />
              <div className="font-bold text-slate-900 mt-2">Principal / Director</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
