import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = parseInt(process.env.PORT || '3000', 10);
const HOST = '0.0.0.0';
const distDir = path.resolve(__dirname, 'dist');
const publicDir = path.resolve(__dirname, 'public');

const DEFAULT_BOT_USERNAME = 'AngkorEnglishAuth_bot';
const AUTH_MAX_AGE_SECONDS = 86400; // 24 hours
const PENDING_LOGIN_TTL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_PENDING_LOGINS = 500;
const TELEGRAM_API_ORIGIN = 'https://api.telegram.org';

interface VerifiedTelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
}

interface PendingBotLogin {
  createdAt: number;
  status: 'pending' | 'verified';
  user?: VerifiedTelegramUser;
}

const pendingBotLogins = new Map<string, PendingBotLogin>();
let lastUpdateOffset = 0;
let cachedBotUsername: string | null = null;
let lastGetMeCheckedAt = 0;
let lastGetUpdatesAt = 0;
let webhookActive = false;

function getBotToken(): string {
  return (process.env.TELEGRAM_BOT_TOKEN || '').trim().replace(/^['"]|['"]$/g, '');
}

function normalizeTelegramUsername(raw?: string): string {
  return typeof raw === 'string' ? raw.trim().replace(/^@+/, '').toLowerCase() : '';
}

function getDeveloperTelegramUsernames(): Set<string> {
  const configured = (process.env.TELEGRAM_DEVELOPER_USERNAMES || 'phai_edu')
    .split(',')
    .map((entry) => normalizeTelegramUsername(entry))
    .filter(Boolean);
  return new Set(['phai_edu', ...configured]);
}

function getDeveloperTelegramUserIds(): Set<number> {
  const raw = (process.env.TELEGRAM_DEVELOPER_USER_IDS || '').trim();
  const ids = new Set<number>();
  if (!raw) return ids;
  for (const part of raw.split(',')) {
    const parsed = Number(part.trim());
    if (Number.isSafeInteger(parsed) && parsed > 0) {
      ids.add(parsed);
    }
  }
  return ids;
}

function resolveTelegramRole(user: VerifiedTelegramUser): 'Developer' | 'Student' {
  const normalizedUsername = normalizeTelegramUsername(user.username);
  if (normalizedUsername && getDeveloperTelegramUsernames().has(normalizedUsername)) {
    return 'Developer';
  }
  if (Number.isSafeInteger(user.id) && getDeveloperTelegramUserIds().has(user.id)) {
    return 'Developer';
  }
  return 'Student';
}

function getConfiguredBotUsername(): string {
  const raw =
    cachedBotUsername ||
    process.env.TELEGRAM_BOT_USERNAME ||
    process.env.VITE_TELEGRAM_BOT_USERNAME ||
    DEFAULT_BOT_USERNAME;
  const cleaned = raw.trim().replace(/^@+/, '');
  return cleaned || DEFAULT_BOT_USERNAME;
}

function sanitizeHttpsUrl(url: unknown): string | undefined {
  if (typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function timingSafeHexEqual(a: string, b: string): boolean {
  if (!/^[a-f0-9]+$/i.test(a) || !/^[a-f0-9]+$/i.test(b) || a.length !== b.length) {
    return false;
  }
  const bufA = Buffer.from(a.toLowerCase(), 'hex');
  const bufB = Buffer.from(b.toLowerCase(), 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getExpectedWebhookSecret(token: string): string {
  const explicit = (process.env.TELEGRAM_WEBHOOK_SECRET || '').trim();
  if (explicit) return explicit;
  return crypto
    .createHmac('sha256', token)
    .update('angkor-telegram-webhook-secret')
    .digest('hex')
    .slice(0, 48);
}

function prunePendingLogins(): void {
  const now = Date.now();
  for (const [token, entry] of pendingBotLogins.entries()) {
    if (now - entry.createdAt > PENDING_LOGIN_TTL_MS) {
      pendingBotLogins.delete(token);
    }
  }
  if (pendingBotLogins.size > MAX_PENDING_LOGINS) {
    const entries = Array.from(pendingBotLogins.entries()).sort(
      (a, b) => a[1].createdAt - b[1].createdAt
    );
    const removeCount = pendingBotLogins.size - MAX_PENDING_LOGINS;
    for (let i = 0; i < removeCount; i += 1) {
      pendingBotLogins.delete(entries[i][0]);
    }
  }
}

async function callTelegramBotApi<T = unknown>(
  method: string,
  payload?: Record<string, unknown>
): Promise<{ ok: boolean; result?: T; description?: string; error_code?: number }> {
  const token = getBotToken();
  if (!token) {
    return { ok: false, description: 'TELEGRAM_BOT_TOKEN is not configured' };
  }
  if (!/^[a-zA-Z]+$/.test(method)) {
    return { ok: false, description: 'Invalid Telegram API method' };
  }

  try {
    const response = await fetch(`${TELEGRAM_API_ORIGIN}/bot${token}/${method}`, {
      method: payload ? 'POST' : 'GET',
      headers: payload ? { 'Content-Type': 'application/json' } : undefined,
      body: payload ? JSON.stringify(payload) : undefined,
    });
    const data = (await response.json()) as {
      ok?: boolean;
      result?: T;
      description?: string;
      error_code?: number;
    };
    return {
      ok: Boolean(data.ok),
      result: data.result,
      description: data.description,
      error_code: data.error_code,
    };
  } catch {
    return { ok: false, description: 'Unable to reach Telegram API' };
  }
}

async function resolveBotInfoIfNeeded(): Promise<{ username: string; botReachable: boolean }> {
  const token = getBotToken();
  if (!token) {
    return { username: getConfiguredBotUsername(), botReachable: false };
  }
  const now = Date.now();
  if (cachedBotUsername && now - lastGetMeCheckedAt < 5 * 60 * 1000) {
    return { username: cachedBotUsername, botReachable: true };
  }
  const res = await callTelegramBotApi<{ username?: string }>('getMe');
  lastGetMeCheckedAt = now;
  if (res.ok && res.result?.username) {
    cachedBotUsername = res.result.username.trim().replace(/^@+/, '');
    return { username: cachedBotUsername, botReachable: true };
  }
  return { username: getConfiguredBotUsername(), botReachable: false };
}

function processIncomingTelegramUpdate(update: Record<string, unknown>): void {
  const message = update.message as Record<string, unknown> | undefined;
  if (!message || typeof message !== 'object') return;

  const text = typeof message.text === 'string' ? message.text.trim() : '';
  const from = message.from as Record<string, unknown> | undefined;
  const chat = message.chat as Record<string, unknown> | undefined;
  if (!from || typeof from.id !== 'number') return;

  const match = text.match(/^\/start(?:@[A-Za-z0-9_]+)?\s+auth_([a-f0-9]{48})$/i);
  if (!match) return;

  const authToken = match[1].toLowerCase();
  const pending = pendingBotLogins.get(authToken);
  if (!pending || Date.now() - pending.createdAt > PENDING_LOGIN_TTL_MS) {
    return;
  }

  pending.status = 'verified';
  pending.user = {
    id: from.id,
    first_name: typeof from.first_name === 'string' ? from.first_name.slice(0, 128) : 'Telegram User',
    last_name: typeof from.last_name === 'string' ? from.last_name.slice(0, 128) : undefined,
    username: typeof from.username === 'string' ? from.username.slice(0, 64) : undefined,
    auth_date: Math.floor(Date.now() / 1000),
  };

  if (chat && typeof chat.id === 'number') {
    void callTelegramBotApi('sendMessage', {
      chat_id: chat.id,
      text: '✅ Verified! You are now signed in to Angkor English. You may return to the app.',
    });
  }
}

async function pollBotUpdatesIfNeeded(): Promise<void> {
  if (webhookActive || !getBotToken()) return;
  const now = Date.now();
  if (now - lastGetUpdatesAt < 1500) return;
  lastGetUpdatesAt = now;

  const res = await callTelegramBotApi<Array<Record<string, unknown>>>('getUpdates', {
    offset: lastUpdateOffset > 0 ? lastUpdateOffset : undefined,
    limit: 25,
    timeout: 0,
    allowed_updates: ['message'],
  });

  if (!res.ok) {
    // Error 409 means a webhook is currently configured on this bot; stop calling getUpdates
    if (res.error_code === 409) {
      webhookActive = true;
    }
    return;
  }

  const updates = Array.isArray(res.result) ? res.result : [];
  for (const update of updates) {
    const updateId = typeof update.update_id === 'number' ? update.update_id : 0;
    if (updateId >= lastUpdateOffset) {
      lastUpdateOffset = updateId + 1;
    }
    processIncomingTelegramUpdate(update);
  }
}

function verifyTelegramLoginWidgetPayload(
  body: Record<string, unknown>,
  botToken: string
): { ok: true; user: VerifiedTelegramUser } | { ok: false; error: string } {
  const hash = typeof body.hash === 'string' ? body.hash.trim() : '';
  const id = typeof body.id === 'number' ? body.id : Number(body.id);
  const authDate = typeof body.auth_date === 'number' ? body.auth_date : Number(body.auth_date);
  const firstName = typeof body.first_name === 'string' ? body.first_name.trim() : '';

  if (!hash || !Number.isSafeInteger(id) || id <= 0 || !Number.isSafeInteger(authDate) || !firstName) {
    return { ok: false, error: 'Invalid Telegram login payload.' };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (nowSec - authDate > AUTH_MAX_AGE_SECONDS || authDate - nowSec > 300) {
    return { ok: false, error: 'Telegram authentication payload expired. Please try again.' };
  }

  const checkEntries: string[] = [];
  for (const [key, val] of Object.entries(body)) {
    if (key === 'hash' || val === undefined || val === null) continue;
    if (typeof val === 'object') continue;
    const strVal = String(val);
    if (strVal !== '') {
      checkEntries.push(`${key}=${strVal}`);
    }
  }
  checkEntries.sort();
  const dataCheckString = checkEntries.join('\n');

  const secretKey = crypto.createHash('sha256').update(botToken).digest();
  const expectedHash = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

  if (!timingSafeHexEqual(expectedHash, hash)) {
    return { ok: false, error: 'Invalid Telegram hash: signature verification failed.' };
  }

  return {
    ok: true,
    user: {
      id,
      first_name: firstName.slice(0, 128),
      last_name: typeof body.last_name === 'string' ? body.last_name.trim().slice(0, 128) : undefined,
      username: typeof body.username === 'string' ? body.username.trim().slice(0, 64) : undefined,
      photo_url: sanitizeHttpsUrl(body.photo_url),
      auth_date: authDate,
    },
  };
}

function verifyTelegramWebAppInitData(
  initData: string,
  botToken: string
): { ok: true; user: VerifiedTelegramUser } | { ok: false; error: string } {
  if (!initData || initData.length > 8192) {
    return { ok: false, error: 'Invalid Telegram Mini App initData.' };
  }

  const params = new URLSearchParams(initData);
  const hash = (params.get('hash') || '').trim();
  const authDateRaw = params.get('auth_date');
  const userRaw = params.get('user');

  const authDate = Number(authDateRaw);
  if (!hash || !Number.isSafeInteger(authDate) || !userRaw) {
    return { ok: false, error: 'Missing required Telegram Mini App fields.' };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (nowSec - authDate > AUTH_MAX_AGE_SECONDS || authDate - nowSec > 300) {
    return { ok: false, error: 'Telegram Mini App session expired.' };
  }

  const pairs: string[] = [];
  params.forEach((value, key) => {
    if (key !== 'hash') {
      pairs.push(`${key}=${value}`);
    }
  });
  pairs.sort();
  const dataCheckString = pairs.join('\n');

  const secretKey = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
  const expectedHash = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

  if (!timingSafeHexEqual(expectedHash, hash)) {
    return { ok: false, error: 'Invalid Telegram Mini App hash: signature verification failed.' };
  }

  try {
    const parsedUser = JSON.parse(userRaw) as Record<string, unknown>;
    const id = typeof parsedUser.id === 'number' ? parsedUser.id : Number(parsedUser.id);
    const firstName = typeof parsedUser.first_name === 'string' ? parsedUser.first_name.trim() : '';
    if (!Number.isSafeInteger(id) || id <= 0 || !firstName) {
      return { ok: false, error: 'Invalid Telegram Mini App user object.' };
    }
    return {
      ok: true,
      user: {
        id,
        first_name: firstName.slice(0, 128),
        last_name:
          typeof parsedUser.last_name === 'string'
            ? parsedUser.last_name.trim().slice(0, 128)
            : undefined,
        username:
          typeof parsedUser.username === 'string'
            ? parsedUser.username.trim().slice(0, 64)
            : undefined,
        photo_url: sanitizeHttpsUrl(parsedUser.photo_url),
        auth_date: authDate,
      },
    };
  } catch {
    return { ok: false, error: 'Unable to parse Telegram Mini App user.' };
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '32kb' }));

  // Health check endpoint
  app.get('/healthz', (_req: Request, res: Response) => {
    res.status(200).send('OK');
  });

  // Public Telegram bot configuration (never exposes bot token)
  app.get('/api/telegram/config', async (_req: Request, res: Response) => {
    const configured = Boolean(getBotToken());
    const info = await resolveBotInfoIfNeeded();
    res.json({
      botUsername: info.username,
      configured,
      botReachable: configured ? info.botReachable : false,
    });
  });

  // Unified Telegram verification endpoint matching Netlify Functions path (/.netlify/functions/telegram-auth)
  app.post('/.netlify/functions/telegram-auth', (req: Request, res: Response) => {
    const token = getBotToken();
    if (!token) {
      res.status(503).json({
        ok: false,
        configured: false,
        error: 'TELEGRAM_BOT_TOKEN is not configured on the server.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const initData = typeof body.initData === 'string' ? body.initData.trim() : '';
    const result = initData
      ? verifyTelegramWebAppInitData(initData, token)
      : verifyTelegramLoginWidgetPayload(body, token);

    if ('error' in result) {
      res.status(401).json({ ok: false, configured: true, error: result.error });
      return;
    }

    const role = resolveTelegramRole(result.user);
    res.json({ ok: true, verified: true, role, isDeveloper: role === 'Developer', user: result.user });
  });

  // 5-digit Telegram OTP endpoints matching Netlify Functions (/.netlify/functions/telegram-otp-send & telegram-otp-verify)
  const otpFailedAttempts = new Map<string, { count: number; expiresAt: number }>();
  const getOtpSecret = (botToken: string): string => {
    const custom = (process.env.OTP_SIGNING_SECRET || '').trim().replace(/^['"]|['"]$/g, '');
    return custom || botToken;
  };
  const signTelegramOtp = (chatId: string, code: string, expiresAt: number, secret: string): string =>
    crypto.createHmac('sha256', secret).update(`${chatId}:${code}:${expiresAt}`).digest('hex');

  app.post('/.netlify/functions/telegram-otp-send', async (req: Request, res: Response) => {
    const token = getBotToken();
    const otpSecret = getOtpSecret(token);
    if (!token || !otpSecret) {
      res.status(503).json({ error: 'Missing TELEGRAM_BOT_TOKEN' });
      return;
    }

    try {
      const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
      const cleanChatId = String(body.chatId ?? '').trim();
      if (!/^-?\d{4,20}$/.test(cleanChatId)) {
        res.status(400).json({ error: 'Invalid Chat ID.' });
        return;
      }

      const code = String(crypto.randomInt(10000, 100000));
      const expiresAt = Math.floor(Date.now() / 1000) + 300;
      const signature = signTelegramOtp(cleanChatId, code, expiresAt, otpSecret);

      const tgRes = await callTelegramBotApi('sendMessage', {
        chat_id: cleanChatId,
        text:
          `🔐 *Angkor English OTP*\n\n` +
          `លេខកូដ 5 ខ្ទង់របស់បងគឺ៖ *${code}*\n` +
          `ផុតកំណត់ក្នុងរយៈពេល 5 នាទី។`,
        parse_mode: 'Markdown',
      });

      if (!tgRes.ok) {
        res.status(400).json({
          error: tgRes.description || 'Failed to send Telegram OTP.',
        });
        return;
      }

      const challenge = Buffer.from(
        JSON.stringify({ chatId: cleanChatId, expiresAt, signature })
      ).toString('base64');

      res.setHeader('Cache-Control', 'no-store');
      res.json({
        sent: true,
        chatId: cleanChatId,
        challenge,
        expiresAt,
        expiresIn: 300,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Server error.',
      });
    }
  });

  app.post('/.netlify/functions/telegram-otp-verify', (req: Request, res: Response) => {
    const token = getBotToken();
    const otpSecret = getOtpSecret(token);
    if (!otpSecret) {
      res.status(503).json({ error: 'Missing TELEGRAM_BOT_TOKEN' });
      return;
    }

    try {
      const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
      const challenge = typeof body.challenge === 'string' ? body.challenge.trim() : '';
      const cleanCode = String(body.code ?? '').trim();

      if (!challenge || !/^\d{5}$/.test(cleanCode)) {
        res.status(400).json({ error: 'Invalid 5-digit code format.' });
        return;
      }

      let decoded: Record<string, unknown>;
      try {
        decoded = JSON.parse(Buffer.from(challenge, 'base64').toString('utf8')) as Record<string, unknown>;
      } catch {
        res.status(400).json({ error: 'Invalid OTP challenge payload.' });
        return;
      }

      const cleanChatId = String(decoded?.chatId ?? '').trim();
      const expiresAt = Number(decoded?.expiresAt);
      const signature = typeof decoded?.signature === 'string' ? decoded.signature.trim() : '';
      const nowSec = Math.floor(Date.now() / 1000);

      if (!/^-?\d{4,20}$/.test(cleanChatId) || !Number.isSafeInteger(expiresAt) || !/^[a-f0-9]{64}$/i.test(signature)) {
        res.status(400).json({ error: 'Invalid OTP challenge payload.' });
        return;
      }

      if (nowSec > expiresAt) {
        res.status(400).json({ error: 'OTP code expired. Please request a new one.' });
        return;
      }

      for (const [sigKey, entry] of otpFailedAttempts.entries()) {
        if (entry.expiresAt < nowSec) otpFailedAttempts.delete(sigKey);
      }
      const attempt = otpFailedAttempts.get(signature);
      if (attempt && attempt.count >= 5) {
        res.status(429).json({
          error: 'Too many incorrect attempts. Please request a new 5-digit OTP.',
        });
        return;
      }

      const expected = signTelegramOtp(cleanChatId, cleanCode, expiresAt, otpSecret);
      if (!timingSafeHexEqual(expected, signature)) {
        otpFailedAttempts.set(signature, { count: (attempt?.count || 0) + 1, expiresAt });
        res.status(401).json({ error: 'Incorrect 5-digit code.' });
        return;
      }

      otpFailedAttempts.delete(signature);
      res.setHeader('Cache-Control', 'no-store');
      res.json({ ok: true, verified: true, chatId: cleanChatId });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Verification failed.',
      });
    }
  });

  // Legacy 5-digit Telegram OTP send endpoint alias (matches /.netlify/functions/telegram-send-otp)
  app.post('/.netlify/functions/telegram-send-otp', async (req: Request, res: Response) => {
    const token = getBotToken();
    if (!token) {
      res.status(503).json({ error: 'TELEGRAM_BOT_TOKEN is not configured.' });
      return;
    }

    try {
      const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
      const rawInput = String(body.chatId ?? body.username ?? '').trim();
      if (!rawInput) {
        res.status(400).json({
          error: 'Missing Telegram chatId. Ask user to press Start on the bot first.',
        });
        return;
      }

      let resolvedChatId = '';
      if (/^-?\d{4,20}$/.test(rawInput)) {
        resolvedChatId = rawInput;
      } else {
        const targetUsername = rawInput.replace(/^@+/, '').toLowerCase();
        const updatesRes = await callTelegramBotApi<Array<Record<string, unknown>>>('getUpdates', {
          limit: 50,
          timeout: 0,
        });
        if (updatesRes.ok && Array.isArray(updatesRes.result)) {
          for (let i = updatesRes.result.length - 1; i >= 0; i -= 1) {
            const upd = updatesRes.result[i];
            const msg = (upd.message || upd.edited_message) as Record<string, unknown> | undefined;
            const from = msg?.from as Record<string, unknown> | undefined;
            const chat = msg?.chat as Record<string, unknown> | undefined;
            const fromUser = typeof from?.username === 'string' ? from.username.trim().toLowerCase() : '';
            const chatUser = typeof chat?.username === 'string' ? chat.username.trim().toLowerCase() : '';
            if (fromUser === targetUsername || chatUser === targetUsername) {
              const idCandidate = chat?.id ?? from?.id;
              if (idCandidate !== undefined && Number.isSafeInteger(Number(idCandidate))) {
                resolvedChatId = String(idCandidate);
                break;
              }
            }
          }
        }
        if (!resolvedChatId) {
          res.status(400).json({
            error:
              'Could not find Telegram chat for that username. Please open @AngkorEnglishAuth_bot, press Start, or enter your numeric Telegram Chat ID.',
          });
          return;
        }
      }

      const code = String(crypto.randomInt(10000, 100000));
      const expiresAt = Math.floor(Date.now() / 1000) + 300;
      const signature = signTelegramOtp(resolvedChatId, code, expiresAt, getOtpSecret(token));

      const text =
        `លេខកូដភ្ជាប់គណនី Angkor English៖ ${code}\n\n` +
        `⚠️ កុំផ្ដល់លេខកូដនេះឱ្យអ្នកផ្សេង។\n` +
        `លេខកូដនេះផុតកំណត់ក្នុងរយៈពេល 5 នាទី។`;

      const tgRes = await callTelegramBotApi('sendMessage', {
        chat_id: resolvedChatId,
        text,
      });

      if (!tgRes.ok) {
        res.status(400).json({
          error:
            tgRes.description ||
            'Telegram could not send OTP. User may need to press Start on the bot.',
        });
        return;
      }

      res.json({
        sent: true,
        chatId: resolvedChatId,
        expiresAt,
        challenge: Buffer.from(
          JSON.stringify({ chatId: resolvedChatId, expiresAt, signature })
        ).toString('base64'),
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to send OTP',
      });
    }
  });

  // 5-digit Telegram OTP verify endpoint (matches /.netlify/functions/telegram-verify-otp)
  app.post('/.netlify/functions/telegram-verify-otp', async (req: Request, res: Response) => {
    const token = getBotToken();
    if (!token) {
      res.status(503).json({
        ok: false,
        configured: false,
        error: 'TELEGRAM_BOT_TOKEN is not configured.',
      });
      return;
    }

    try {
      const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
      const code = String(body.code ?? '').trim();
      const challenge = String(body.challenge ?? '').trim();

      if (!/^\d{5}$/.test(code)) {
        res.status(400).json({ ok: false, error: 'Please enter the 5-digit OTP code.' });
        return;
      }
      if (!challenge) {
        res.status(400).json({ ok: false, error: 'Missing OTP challenge. Please request a new code.' });
        return;
      }

      let decoded: Record<string, unknown>;
      try {
        decoded = JSON.parse(Buffer.from(challenge, 'base64').toString('utf8')) as Record<string, unknown>;
      } catch {
        res.status(400).json({ ok: false, error: 'Invalid OTP challenge token.' });
        return;
      }

      const chatId = String(decoded.chatId ?? '').trim();
      const expiresAt = Number(decoded.expiresAt);
      const signature = typeof decoded.signature === 'string' ? decoded.signature.trim() : '';

      if (!/^-?\d{4,20}$/.test(chatId) || !Number.isSafeInteger(expiresAt) || !signature) {
        res.status(400).json({ ok: false, error: 'Malformed OTP challenge payload.' });
        return;
      }

      const nowSec = Math.floor(Date.now() / 1000);
      if (nowSec > expiresAt) {
        res.status(401).json({ ok: false, error: 'OTP code expired. Please request a new 5-digit code.' });
        return;
      }

      for (const [sigKey, entry] of otpFailedAttempts.entries()) {
        if (entry.expiresAt < nowSec) otpFailedAttempts.delete(sigKey);
      }
      const attempt = otpFailedAttempts.get(signature);
      if (attempt && attempt.count >= 5) {
        res.status(429).json({ ok: false, error: 'Too many invalid OTP attempts. Please request a new code.' });
        return;
      }

      const expectedSignature = signTelegramOtp(chatId, code, expiresAt, getOtpSecret(token));
      if (!timingSafeHexEqual(expectedSignature, signature)) {
        otpFailedAttempts.set(signature, { count: (attempt?.count || 0) + 1, expiresAt });
        res.status(401).json({
          ok: false,
          error: 'Invalid 5-digit OTP code. Please check Telegram and try again.',
        });
        return;
      }

      otpFailedAttempts.delete(signature);

      let user: VerifiedTelegramUser = {
        id: Number(chatId),
        first_name: `Telegram ${chatId}`,
        auth_date: nowSec,
      };

      const chatRes = await callTelegramBotApi<Record<string, unknown>>('getChat', {
        chat_id: chatId,
      });
      if (chatRes.ok && chatRes.result) {
        const tgChat = chatRes.result;
        const resolvedId = Number(tgChat.id);
        user = {
          id: Number.isSafeInteger(resolvedId) && resolvedId > 0 ? resolvedId : Number(chatId),
          first_name:
            typeof tgChat.first_name === 'string' && tgChat.first_name.trim()
              ? tgChat.first_name.trim().slice(0, 128)
              : typeof tgChat.username === 'string' && tgChat.username.trim()
              ? tgChat.username.trim().slice(0, 64)
              : `Telegram ${chatId}`,
          last_name:
            typeof tgChat.last_name === 'string' && tgChat.last_name.trim()
              ? tgChat.last_name.trim().slice(0, 128)
              : undefined,
          username:
            typeof tgChat.username === 'string' && tgChat.username.trim()
              ? tgChat.username.trim().slice(0, 64)
              : undefined,
          auth_date: nowSec,
        };
      }

      const role = resolveTelegramRole(user);
      res.json({ ok: true, verified: true, role, isDeveloper: role === 'Developer', user });
    } catch (err) {
      res.status(500).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to verify OTP',
      });
    }
  });

  // Official Telegram Login Widget cryptographic verification
  app.post('/api/telegram/verify-widget', (req: Request, res: Response) => {
    const token = getBotToken();
    if (!token) {
      res.status(503).json({
        ok: false,
        configured: false,
        error: 'TELEGRAM_BOT_TOKEN is not configured on the server.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const result = verifyTelegramLoginWidgetPayload(body, token);
    if ('error' in result) {
      res.status(401).json({ ok: false, configured: true, error: result.error });
      return;
    }

    const role = resolveTelegramRole(result.user);
    res.json({ ok: true, verified: true, role, isDeveloper: role === 'Developer', user: result.user });
  });

  // Official Telegram Mini App initData cryptographic verification
  app.post('/api/telegram/verify-webapp', (req: Request, res: Response) => {
    const token = getBotToken();
    if (!token) {
      res.status(503).json({
        ok: false,
        configured: false,
        error: 'TELEGRAM_BOT_TOKEN is not configured on the server.',
      });
      return;
    }

    const initData =
      req.body && typeof req.body === 'object' && typeof (req.body as Record<string, unknown>).initData === 'string'
        ? ((req.body as Record<string, unknown>).initData as string)
        : '';

    const result = verifyTelegramWebAppInitData(initData, token);
    if ('error' in result) {
      res.status(401).json({ ok: false, configured: true, error: result.error });
      return;
    }

    const role = resolveTelegramRole(result.user);
    res.json({ ok: true, verified: true, role, isDeveloper: role === 'Developer', user: result.user });
  });

  // Start a Bot Deep-Link sign-in session (works across mobile, desktop & iframe previews)
  app.post('/api/telegram/auth/start', async (_req: Request, res: Response) => {
    const token = getBotToken();
    if (!token) {
      res.status(503).json({
        ok: false,
        configured: false,
        botUsername: getConfiguredBotUsername(),
        error: 'TELEGRAM_BOT_TOKEN is not configured on the server.',
      });
      return;
    }

    prunePendingLogins();
    const info = await resolveBotInfoIfNeeded();
    const authToken = crypto.randomBytes(24).toString('hex');
    pendingBotLogins.set(authToken, {
      createdAt: Date.now(),
      status: 'pending',
    });

    res.json({
      ok: true,
      authToken,
      botUsername: info.username,
      deepLink: `https://t.me/${info.username}?start=auth_${authToken}`,
      expiresInSeconds: Math.floor(PENDING_LOGIN_TTL_MS / 1000),
    });
  });

  // Poll Bot Deep-Link sign-in status (consumes token on success)
  app.get('/api/telegram/auth/status/:token', async (req: Request, res: Response) => {
    const token = getBotToken();
    if (!token) {
      res.status(503).json({ ok: false, configured: false, status: 'unconfigured' });
      return;
    }

    const authToken = (req.params.token || '').trim().toLowerCase();
    if (!/^[a-f0-9]{48}$/.test(authToken)) {
      res.status(400).json({ ok: false, status: 'invalid' });
      return;
    }

    prunePendingLogins();
    const entry = pendingBotLogins.get(authToken);
    if (!entry) {
      res.status(404).json({ ok: false, status: 'expired' });
      return;
    }

    if (entry.status === 'pending') {
      await pollBotUpdatesIfNeeded();
    }

    const refreshed = pendingBotLogins.get(authToken);
    if (!refreshed) {
      res.status(404).json({ ok: false, status: 'expired' });
      return;
    }

    if (refreshed.status === 'verified' && refreshed.user) {
      pendingBotLogins.delete(authToken);
      const role = resolveTelegramRole(refreshed.user);
      res.json({
        ok: true,
        status: 'verified',
        role,
        isDeveloper: role === 'Developer',
        user: refreshed.user,
      });
      return;
    }

    res.json({ ok: true, status: 'pending' });
  });

  // Optional Telegram Bot Webhook receiver (verified via secret token header)
  app.post('/api/telegram/webhook', (req: Request, res: Response) => {
    const token = getBotToken();
    if (!token) {
      res.status(503).json({ ok: false });
      return;
    }

    const providedSecret = String(req.header('x-telegram-bot-api-secret-token') || '');
    const expectedSecret = getExpectedWebhookSecret(token);
    const providedBuf = Buffer.from(providedSecret, 'utf8');
    const expectedBuf = Buffer.from(expectedSecret, 'utf8');
    if (
      providedBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(providedBuf, expectedBuf)
    ) {
      res.status(403).json({ ok: false });
      return;
    }

    webhookActive = true;
    if (req.body && typeof req.body === 'object') {
      processIncomingTelegramUpdate(req.body as Record<string, unknown>);
    }
    res.json({ ok: true });
  });

  // Return structured JSON 404 for any unmatched /api/* route instead of falling through to HTML
  app.all('/api/*', (req: Request, res: Response) => {
    res.status(404).json({
      ok: false,
      error: `Endpoint not found (${req.method} ${req.originalUrl}).`,
    });
  });

  // Mount Vite middleware in development; serve compiled dist/ in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(
      express.static(distDir, {
        maxAge: '1h',
        setHeaders: (res, filePath) => {
          if (
            filePath.endsWith('sw.js') ||
            filePath.endsWith('manifest.webmanifest') ||
            filePath.endsWith('registerSW.js')
          ) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          }
        },
      })
    );

    if (fs.existsSync(publicDir)) {
      app.use(express.static(publicDir));
    }

    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Application build not found. Please run npm run build.');
      }
    });
  }

  const server = app.listen(PORT, HOST, () => {
    console.log(`Server listening on http://${HOST}:${PORT}`);
  });

  process.on('SIGTERM', () => {
    server.close(() => {
      console.log('HTTP server closed');
    });
  });

  process.on('SIGINT', () => {
    server.close(() => {
      console.log('HTTP server closed');
    });
  });
}

void startServer();
