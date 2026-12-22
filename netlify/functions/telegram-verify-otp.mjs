import crypto from 'node:crypto';

const TELEGRAM_API_ORIGIN = 'https://api.telegram.org';
const MAX_VERIFY_ATTEMPTS = 5;
const failedAttemptsByChallenge = new Map();

function jsonResponse(statusCode, payload) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
    body: JSON.stringify(payload),
  };
}

function getBotToken() {
  return (process.env.TELEGRAM_BOT_TOKEN || '').trim().replace(/^['"]|['"]$/g, '');
}

function getOtpSecret(botToken) {
  const custom = (process.env.OTP_SIGNING_SECRET || '').trim().replace(/^['"]|['"]$/g, '');
  return custom || botToken;
}

function normalizeTelegramUsername(raw) {
  return typeof raw === 'string' ? raw.trim().replace(/^@+/, '').toLowerCase() : '';
}

function getDeveloperTelegramUsernames() {
  const configured = (process.env.TELEGRAM_DEVELOPER_USERNAMES || 'phai_edu')
    .split(',')
    .map((entry) => normalizeTelegramUsername(entry))
    .filter(Boolean);
  return new Set(['phai_edu', ...configured]);
}

function getDeveloperTelegramUserIds() {
  const raw = (process.env.TELEGRAM_DEVELOPER_USER_IDS || '').trim();
  const ids = new Set();
  if (!raw) return ids;
  for (const part of raw.split(',')) {
    const parsed = Number(part.trim());
    if (Number.isSafeInteger(parsed) && parsed > 0) {
      ids.add(parsed);
    }
  }
  return ids;
}

function resolveTelegramRole(user) {
  const normalizedUsername = normalizeTelegramUsername(user.username);
  if (normalizedUsername && getDeveloperTelegramUsernames().has(normalizedUsername)) {
    return 'Developer';
  }
  if (Number.isSafeInteger(user.id) && getDeveloperTelegramUserIds().has(user.id)) {
    return 'Developer';
  }
  return 'Student';
}

function signOtp(chatId, code, expiresAt, secret) {
  return crypto
    .createHmac('sha256', secret)
    .update(`${chatId}:${code}:${expiresAt}`)
    .digest('hex');
}

function timingSafeHexEqual(a, b) {
  if (!/^[a-f0-9]+$/i.test(a) || !/^[a-f0-9]+$/i.test(b) || a.length !== b.length) {
    return false;
  }
  const bufA = Buffer.from(a.toLowerCase(), 'hex');
  const bufB = Buffer.from(b.toLowerCase(), 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function pruneAttemptCache() {
  const nowSec = Math.floor(Date.now() / 1000);
  for (const [key, entry] of failedAttemptsByChallenge.entries()) {
    if (entry.expiresAt < nowSec) {
      failedAttemptsByChallenge.delete(key);
    }
  }
}

export async function handler(event) {
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: {
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Accept',
      },
      body: '',
    };
  }

  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { ok: false, error: 'Method not allowed' });
  }

  const BOT_TOKEN = getBotToken();
  if (!BOT_TOKEN) {
    return jsonResponse(503, {
      ok: false,
      configured: false,
      error: 'TELEGRAM_BOT_TOKEN is not configured.',
    });
  }

  try {
    let parsedBody;
    try {
      parsedBody = JSON.parse(event.body || '{}');
    } catch {
      return jsonResponse(400, { ok: false, error: 'Invalid JSON request body.' });
    }

    const code = String(parsedBody.code || '').trim();
    const challenge = String(parsedBody.challenge || '').trim();

    if (!/^\d{5}$/.test(code)) {
      return jsonResponse(400, { ok: false, error: 'Please enter the 5-digit OTP code.' });
    }
    if (!challenge) {
      return jsonResponse(400, {
        ok: false,
        error: 'Missing OTP challenge. Please request a new code.',
      });
    }

    let decoded;
    try {
      decoded = JSON.parse(Buffer.from(challenge, 'base64').toString('utf8'));
    } catch {
      return jsonResponse(400, { ok: false, error: 'Invalid OTP challenge token.' });
    }

    const chatId = String(decoded?.chatId ?? '').trim();
    const expiresAt = Number(decoded?.expiresAt);
    const signature = typeof decoded?.signature === 'string' ? decoded.signature.trim() : '';

    if (!/^-?\d{4,20}$/.test(chatId) || !Number.isSafeInteger(expiresAt) || !signature) {
      return jsonResponse(400, { ok: false, error: 'Malformed OTP challenge payload.' });
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (nowSec > expiresAt) {
      return jsonResponse(401, {
        ok: false,
        error: 'OTP code expired. Please request a new 5-digit code.',
      });
    }

    pruneAttemptCache();
    const attemptEntry = failedAttemptsByChallenge.get(signature);
    if (attemptEntry && attemptEntry.count >= MAX_VERIFY_ATTEMPTS) {
      return jsonResponse(429, {
        ok: false,
        error: 'Too many invalid OTP attempts. Please request a new code.',
      });
    }

    const OTP_SECRET = getOtpSecret(BOT_TOKEN);
    const expectedSignature = signOtp(chatId, code, expiresAt, OTP_SECRET);
    if (!timingSafeHexEqual(expectedSignature, signature)) {
      const nextCount = (attemptEntry?.count || 0) + 1;
      failedAttemptsByChallenge.set(signature, { count: nextCount, expiresAt });
      return jsonResponse(401, {
        ok: false,
        error: 'Invalid 5-digit OTP code. Please check Telegram and try again.',
      });
    }

    // Consume challenge on successful verification
    failedAttemptsByChallenge.delete(signature);

    // Fetch authoritative Telegram user info directly from Telegram Bot API
    let user = {
      id: Number(chatId),
      first_name: `Telegram ${chatId}`,
      last_name: undefined,
      username: undefined,
      photo_url: undefined,
      auth_date: nowSec,
    };

    try {
      const chatRes = await fetch(
        `${TELEGRAM_API_ORIGIN}/bot${BOT_TOKEN}/getChat?chat_id=${encodeURIComponent(chatId)}`
      );
      const chatData = await chatRes.json();
      if (chatRes.ok && chatData?.ok && chatData.result) {
        const tgChat = chatData.result;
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
          photo_url: undefined,
          auth_date: nowSec,
        };
      }
    } catch {
      // Fallback to verified numeric chatId if getChat network lookup fails
    }

    const role = resolveTelegramRole(user);
    return jsonResponse(200, {
      ok: true,
      verified: true,
      role,
      isDeveloper: role === 'Developer',
      user,
    });
  } catch (err) {
    return jsonResponse(500, { ok: false, error: err?.message || 'Failed to verify OTP' });
  }
}
