import { sanitizeSafeAvatarUrl } from './googleAuth';

export interface TelegramUserData {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date?: number;
  hash?: string;
}

export interface TelegramNormalizedProfile {
  id: number;
  fullName: string;
  username?: string;
  identifier: string;
  avatarUrl?: string;
  role?: 'Developer' | 'Admin' | 'Student';
  verifiedByServer?: boolean;
}

export interface TelegramBotConfig {
  botUsername: string;
  configured: boolean;
  botReachable?: boolean;
  httpStatus?: number;
  error?: string;
}

export interface TelegramVerifyResult {
  ok: boolean;
  configured?: boolean;
  httpStatus?: number;
  profile?: TelegramNormalizedProfile;
  error?: string;
}

export function formatTelegramVerificationError(result: {
  httpStatus?: number;
  error?: string;
}): string {
  const errText = (result.error || '').trim();
  const status = result.httpStatus;
  if (status && errText) {
    if (errText.toUpperCase().startsWith(`HTTP ${status}`)) {
      return errText;
    }
    return `HTTP ${status}: ${errText}`;
  }
  if (errText) return errText;
  if (status) return `HTTP ${status}: Telegram verification failed.`;
  return 'Telegram verification failed.';
}

export interface TelegramDeepLinkStartResult {
  ok: boolean;
  configured?: boolean;
  authToken?: string;
  botUsername?: string;
  deepLink?: string;
  expiresInSeconds?: number;
  error?: string;
}

export interface TelegramDeepLinkPollResult {
  ok: boolean;
  configured?: boolean;
  status: 'pending' | 'verified' | 'expired' | 'invalid' | 'unconfigured' | 'error';
  profile?: TelegramNormalizedProfile;
}

interface TelegramWebAppGlobal {
  initData?: string;
  initDataUnsafe?: {
    user?: TelegramUserData;
    auth_date?: number;
    hash?: string;
  };
  ready?: () => void;
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebAppGlobal;
    };
  }
}

const envBotUsername =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_TELEGRAM_BOT_USERNAME
    ? String(import.meta.env.VITE_TELEGRAM_BOT_USERNAME).trim().replace(/^@+/, '')
    : '';

export const TELEGRAM_BOT_USERNAME = envBotUsername || 'AngkorEnglishAuth_bot';
export const DEFAULT_TELEGRAM_BOT_USERNAME = 'AngkorEnglishAuth_bot';

export function getConfiguredTelegramBotUsername(): string {
  return TELEGRAM_BOT_USERNAME;
}

export function normalizeTelegramUser(user: TelegramUserData): TelegramNormalizedProfile {
  const fullName = [user.first_name, user.last_name]
    .map((part) => (typeof part === 'string' ? part.trim() : ''))
    .filter(Boolean)
    .join(' ');
  const cleanUsername =
    typeof user.username === 'string'
      ? user.username.trim().replace(/^@+/, '').toLowerCase()
      : '';
  const resolvedUsername = cleanUsername || undefined;
  const identifier = resolvedUsername ? `@${resolvedUsername}` : `tg_${user.id}`;

  return {
    id: user.id,
    fullName: fullName || (resolvedUsername ? `@${resolvedUsername}` : `Telegram ${user.id}`),
    username: resolvedUsername,
    identifier,
    avatarUrl: sanitizeSafeAvatarUrl(user.photo_url),
  };
}

/**
 * Returns raw Telegram Mini App initData string (for server-side HMAC verification).
 */
export function getTelegramMiniAppInitData(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const webApp = window.Telegram?.WebApp;
    const initData = typeof webApp?.initData === 'string' ? webApp.initData.trim() : '';
    if (!initData) return null;
    try {
      webApp?.ready?.();
    } catch {
      // ignore WebApp ready errors
    }
    return initData;
  } catch {
    return null;
  }
}

/**
 * Reads the Telegram Mini App user preview when running inside Telegram WebApp.
 */
export function getTelegramMiniAppUser(): TelegramNormalizedProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const webApp = window.Telegram?.WebApp;
    const user = webApp?.initDataUnsafe?.user;
    if (!user || typeof user.id !== 'number') {
      return null;
    }

    try {
      webApp?.ready?.();
    } catch {
      // ignore WebApp ready errors
    }

    return normalizeTelegramUser(user);
  } catch {
    return null;
  }
}

async function parseResponseBodySafe(res: Response): Promise<{
  json: Record<string, unknown> | null;
  rawText: string;
}> {
  try {
    const rawText = await res.text();
    if (!rawText) return { json: null, rawText: '' };
    try {
      const parsed = JSON.parse(rawText);
      if (parsed && typeof parsed === 'object') {
        return { json: parsed as Record<string, unknown>, rawText };
      }
      return { json: null, rawText };
    } catch {
      return { json: null, rawText };
    }
  } catch {
    return { json: null, rawText: '' };
  }
}

function buildHttpErrorDetail(
  endpoint: string,
  res: Response,
  json: Record<string, unknown> | null,
  rawText: string
): string {
  const jsonError = typeof json?.error === 'string' ? json.error.trim() : '';
  if (jsonError) return jsonError;
  const jsonMessage = typeof json?.message === 'string' ? json.message.trim() : '';
  if (jsonMessage) return jsonMessage;
  if (json && Object.keys(json).length > 0) {
    try {
      const compact = JSON.stringify(json);
      if (compact && compact.length <= 300) {
        return compact;
      }
    } catch {
      // ignore stringify errors
    }
  }
  const statusLabel = res.statusText ? ` ${res.statusText}` : '';
  const trimmedText = rawText.trim();
  if (trimmedText && !trimmedText.startsWith('<') && trimmedText.length <= 240) {
    return `${endpoint} returned HTTP ${res.status}${statusLabel}: ${trimmedText}`;
  }
  if (trimmedText.startsWith('<') && res.status === 200) {
    return `Endpoint ${endpoint} returned HTTP 200 HTML instead of JSON (Netlify function not deployed or redirected to index.html).`;
  }
  return `Endpoint ${endpoint} returned HTTP ${res.status}${statusLabel}.`;
}

function extractVerifiedTelegramUser(data: Record<string, unknown> | null): TelegramUserData | null {
  if (!data) return null;
  const candidate =
    (data.user && typeof data.user === 'object' ? (data.user as Record<string, unknown>) : null) ||
    (data.profile && typeof data.profile === 'object' ? (data.profile as Record<string, unknown>) : null) ||
    (typeof data.id === 'number' || typeof data.id === 'string' ? data : null);
  if (!candidate) return null;
  const id = typeof candidate.id === 'number' ? candidate.id : Number(candidate.id);
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  const firstName =
    typeof candidate.first_name === 'string'
      ? candidate.first_name
      : typeof candidate.fullName === 'string'
      ? candidate.fullName
      : '';
  return {
    id,
    first_name: firstName || (typeof candidate.username === 'string' ? candidate.username : `Telegram ${id}`),
    last_name: typeof candidate.last_name === 'string' ? candidate.last_name : undefined,
    username: typeof candidate.username === 'string' ? candidate.username : undefined,
    photo_url:
      typeof candidate.photo_url === 'string'
        ? candidate.photo_url
        : typeof candidate.avatarUrl === 'string'
        ? candidate.avatarUrl
        : undefined,
    auth_date: typeof candidate.auth_date === 'number' ? candidate.auth_date : undefined,
  };
}

export async function fetchTelegramBotConfig(): Promise<TelegramBotConfig> {
  const endpoint = '/api/telegram/config';
  try {
    const res = await fetch(endpoint, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    const { json, rawText } = await parseResponseBodySafe(res);
    if (!res.ok) {
      return {
        botUsername: TELEGRAM_BOT_USERNAME,
        configured: false,
        httpStatus: res.status,
        error: buildHttpErrorDetail(endpoint, res, json, rawText),
      };
    }
    const data = (json || {}) as Partial<TelegramBotConfig>;
    const botUsername =
      typeof data.botUsername === 'string' && data.botUsername.trim()
        ? data.botUsername.trim().replace(/^@+/, '')
        : TELEGRAM_BOT_USERNAME;
    return {
      botUsername,
      configured: Boolean(data.configured),
      botReachable: Boolean(data.botReachable),
      httpStatus: res.status,
    };
  } catch (err) {
    return {
      botUsername: TELEGRAM_BOT_USERNAME,
      configured: false,
      error:
        err instanceof Error && err.message
          ? `Network error calling ${endpoint}: ${err.message}`
          : `Unable to reach ${endpoint}.`,
    };
  }
}

export const TELEGRAM_AUTH_ENDPOINT = '/.netlify/functions/telegram-auth';

export async function verifyTelegramWidgetPayload(
  user: TelegramUserData
): Promise<TelegramVerifyResult> {
  const endpoint = TELEGRAM_AUTH_ENDPOINT;
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(user),
    });
    const { json, rawText } = await parseResponseBodySafe(res);
    const data = (json || {}) as {
      ok?: boolean;
      configured?: boolean;
      role?: 'Developer' | 'Admin' | 'Student';
      isDeveloper?: boolean;
      user?: TelegramUserData;
      error?: string;
    };
    const verifiedUser = extractVerifiedTelegramUser(json);
    if (res.status !== 200 || data.ok === false || !verifiedUser) {
      return {
        ok: false,
        configured: data.configured,
        httpStatus: res.status,
        error: buildHttpErrorDetail(endpoint, res, json, rawText),
      };
    }
    const baseProfile = normalizeTelegramUser(verifiedUser);
    return {
      ok: true,
      configured: true,
      httpStatus: res.status,
      profile: {
        ...baseProfile,
        role: data.role || (data.isDeveloper ? 'Developer' : 'Student'),
        verifiedByServer: true,
      },
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error && err.message
          ? `Network error calling ${endpoint}: ${err.message}`
          : `Unable to reach Telegram verification endpoint (${endpoint}).`,
    };
  }
}

export async function verifyTelegramWebAppInitData(
  initData: string
): Promise<TelegramVerifyResult> {
  const endpoint = TELEGRAM_AUTH_ENDPOINT;
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ initData }),
    });
    const { json, rawText } = await parseResponseBodySafe(res);
    const data = (json || {}) as {
      ok?: boolean;
      configured?: boolean;
      role?: 'Developer' | 'Admin' | 'Student';
      isDeveloper?: boolean;
      user?: TelegramUserData;
      error?: string;
    };
    const verifiedUser = extractVerifiedTelegramUser(json);
    if (res.status !== 200 || data.ok === false || !verifiedUser) {
      return {
        ok: false,
        configured: data.configured,
        httpStatus: res.status,
        error: buildHttpErrorDetail(endpoint, res, json, rawText),
      };
    }
    const baseProfile = normalizeTelegramUser(verifiedUser);
    return {
      ok: true,
      configured: true,
      httpStatus: res.status,
      profile: {
        ...baseProfile,
        role: data.role || (data.isDeveloper ? 'Developer' : 'Student'),
        verifiedByServer: true,
      },
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error && err.message
          ? `Network error calling ${endpoint}: ${err.message}`
          : `Unable to reach Telegram verification endpoint (${endpoint}).`,
    };
  }
}

export const TELEGRAM_SEND_OTP_ENDPOINT = '/.netlify/functions/telegram-otp-send';
export const TELEGRAM_VERIFY_OTP_ENDPOINT = '/.netlify/functions/telegram-otp-verify';

export interface TelegramSendOtpResult {
  ok: boolean;
  sent?: boolean;
  chatId?: string;
  expiresAt?: number;
  expiresIn?: number;
  challenge?: string;
  httpStatus?: number;
  error?: string;
}

export interface TelegramOtpVerifyResult {
  ok: boolean;
  verified?: boolean;
  chatId?: string;
  httpStatus?: number;
  error?: string;
}

export async function sendTelegramOtp(chatId: string | number): Promise<TelegramSendOtpResult> {
  const endpoint = TELEGRAM_SEND_OTP_ENDPOINT;
  const trimmed = String(chatId ?? '').trim();
  if (!trimmed) {
    return {
      ok: false,
      httpStatus: 400,
      error: 'Missing Telegram Chat ID.',
    };
  }

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ chatId: trimmed }),
    });
    const { json, rawText } = await parseResponseBodySafe(res);
    const data = (json || {}) as {
      sent?: boolean;
      chatId?: string;
      expiresAt?: number;
      expiresIn?: number;
      challenge?: string;
      error?: string;
    };
    if (res.status !== 200 || !data.sent || !data.challenge) {
      return {
        ok: false,
        httpStatus: res.status,
        error: buildHttpErrorDetail(endpoint, res, json, rawText),
      };
    }
    const expiresInSec =
      typeof data.expiresIn === 'number' && Number.isFinite(data.expiresIn) && data.expiresIn > 0
        ? Math.floor(data.expiresIn)
        : 300;
    const resolvedExpiresAt =
      typeof data.expiresAt === 'number' && Number.isFinite(data.expiresAt)
        ? Math.floor(data.expiresAt)
        : Math.floor(Date.now() / 1000) + expiresInSec;
    return {
      ok: true,
      sent: true,
      chatId: data.chatId ? String(data.chatId) : trimmed,
      expiresAt: resolvedExpiresAt,
      expiresIn: expiresInSec,
      challenge: data.challenge,
      httpStatus: res.status,
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error && err.message
          ? `Network error calling ${endpoint}: ${err.message}`
          : `Unable to reach Telegram OTP endpoint (${endpoint}).`,
    };
  }
}

export async function verifyTelegramOtpCode(
  code: string,
  challenge: string
): Promise<TelegramOtpVerifyResult> {
  const endpoint = TELEGRAM_VERIFY_OTP_ENDPOINT;
  const cleanCode = String(code ?? '').trim();
  if (!/^\d{5}$/.test(cleanCode)) {
    return {
      ok: false,
      httpStatus: 400,
      error: 'Please enter a valid 5-digit OTP code.',
    };
  }
  if (!challenge) {
    return {
      ok: false,
      httpStatus: 400,
      error: 'Missing OTP challenge. Please resend the 5-digit code.',
    };
  }

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ challenge, code: cleanCode }),
    });
    const { json, rawText } = await parseResponseBodySafe(res);
    const data = (json || {}) as {
      ok?: boolean;
      verified?: boolean;
      chatId?: string | number;
      error?: string;
    };
    const verifiedChatId =
      data.chatId !== undefined && data.chatId !== null ? String(data.chatId).trim() : '';
    if (res.status !== 200 || data.verified !== true || !verifiedChatId) {
      return {
        ok: false,
        httpStatus: res.status,
        error: buildHttpErrorDetail(endpoint, res, json, rawText),
      };
    }
    return {
      ok: true,
      verified: true,
      chatId: verifiedChatId,
      httpStatus: res.status,
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error && err.message
          ? `Network error calling ${endpoint}: ${err.message}`
          : `Unable to reach Telegram OTP verification endpoint (${endpoint}).`,
    };
  }
}

export async function verifyTelegramOtp(
  code: string,
  challenge: string
): Promise<TelegramOtpVerifyResult> {
  return verifyTelegramOtpCode(code, challenge);
}

export async function startTelegramBotDeepLinkAuth(): Promise<TelegramDeepLinkStartResult> {
  try {
    const res = await fetch('/api/telegram/auth/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    });
    const data = (await res.json()) as TelegramDeepLinkStartResult;
    if (!res.ok || !data.ok || !data.authToken || !data.deepLink) {
      return {
        ok: false,
        configured: data.configured,
        botUsername: data.botUsername || TELEGRAM_BOT_USERNAME,
        error: data.error || 'Could not start Telegram bot login.',
      };
    }
    return {
      ok: true,
      configured: true,
      authToken: data.authToken,
      botUsername: data.botUsername || TELEGRAM_BOT_USERNAME,
      deepLink: data.deepLink,
      expiresInSeconds: data.expiresInSeconds,
    };
  } catch {
    return {
      ok: false,
      botUsername: TELEGRAM_BOT_USERNAME,
      error: 'Unable to reach Telegram authentication server.',
    };
  }
}

export async function pollTelegramBotAuthStatus(
  authToken: string
): Promise<TelegramDeepLinkPollResult> {
  try {
    const res = await fetch(`/api/telegram/auth/status/${encodeURIComponent(authToken)}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    const data = (await res.json()) as {
      ok?: boolean;
      configured?: boolean;
      status?: TelegramDeepLinkPollResult['status'];
      user?: TelegramUserData;
    };
    if (data.status === 'verified' && data.user) {
      return {
        ok: true,
        configured: true,
        status: 'verified',
        profile: normalizeTelegramUser(data.user),
      };
    }
    return {
      ok: Boolean(data.ok),
      configured: data.configured,
      status: data.status || (res.status === 404 ? 'expired' : 'error'),
    };
  } catch {
    return { ok: false, status: 'error' };
  }
}
