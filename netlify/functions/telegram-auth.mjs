import crypto from 'node:crypto';

const AUTH_MAX_AGE_SECONDS = 86400; // 24 hours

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

function sanitizeHttpsUrl(url) {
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

function timingSafeHexEqual(a, b) {
  if (!/^[a-f0-9]+$/i.test(a) || !/^[a-f0-9]+$/i.test(b) || a.length !== b.length) {
    return false;
  }
  const bufA = Buffer.from(a.toLowerCase(), 'hex');
  const bufB = Buffer.from(b.toLowerCase(), 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyWidgetPayload(body, botToken) {
  const hash = typeof body.hash === 'string' ? body.hash.trim() : '';
  const id = typeof body.id === 'number' ? body.id : Number(body.id);
  const authDate = typeof body.auth_date === 'number' ? body.auth_date : Number(body.auth_date);
  const firstName = typeof body.first_name === 'string' ? body.first_name.trim() : '';

  if (!hash || !Number.isSafeInteger(id) || id <= 0 || !Number.isSafeInteger(authDate) || !firstName) {
    return { ok: false, statusCode: 400, error: 'Invalid Telegram login payload.' };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (nowSec - authDate > AUTH_MAX_AGE_SECONDS || authDate - nowSec > 300) {
    return {
      ok: false,
      statusCode: 401,
      error: 'Telegram authentication payload expired. Please try again.',
    };
  }

  const checkEntries = [];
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
    return {
      ok: false,
      statusCode: 401,
      error: 'Invalid Telegram hash: signature verification failed.',
    };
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

function verifyWebAppInitData(initData, botToken) {
  if (!initData || typeof initData !== 'string' || initData.length > 8192) {
    return { ok: false, statusCode: 400, error: 'Invalid Telegram Mini App initData.' };
  }

  const params = new URLSearchParams(initData);
  const hash = (params.get('hash') || '').trim();
  const authDate = Number(params.get('auth_date'));
  const userRaw = params.get('user');

  if (!hash || !Number.isSafeInteger(authDate) || !userRaw) {
    return { ok: false, statusCode: 400, error: 'Missing required Telegram Mini App fields.' };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (nowSec - authDate > AUTH_MAX_AGE_SECONDS || authDate - nowSec > 300) {
    return { ok: false, statusCode: 401, error: 'Telegram Mini App session expired.' };
  }

  const pairs = [];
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
    return {
      ok: false,
      statusCode: 401,
      error: 'Invalid Telegram Mini App hash: signature verification failed.',
    };
  }

  try {
    const parsedUser = JSON.parse(userRaw);
    const id = typeof parsedUser.id === 'number' ? parsedUser.id : Number(parsedUser.id);
    const firstName = typeof parsedUser.first_name === 'string' ? parsedUser.first_name.trim() : '';
    if (!Number.isSafeInteger(id) || id <= 0 || !firstName) {
      return { ok: false, statusCode: 400, error: 'Invalid Telegram Mini App user object.' };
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
    return { ok: false, statusCode: 400, error: 'Unable to parse Telegram Mini App user.' };
  }
}

export const handler = async (event) => {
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
    return jsonResponse(405, { ok: false, error: 'Method Not Allowed. Use POST.' });
  }

  const token = getBotToken();
  if (!token) {
    return jsonResponse(503, {
      ok: false,
      configured: false,
      error: 'TELEGRAM_BOT_TOKEN is not configured on the server.',
    });
  }

  let body;
  try {
    body = event.body ? JSON.parse(event.body) : {};
  } catch {
    return jsonResponse(400, {
      ok: false,
      configured: true,
      error: 'Invalid JSON request body.',
    });
  }

  if (!body || typeof body !== 'object') {
    return jsonResponse(400, {
      ok: false,
      configured: true,
      error: 'Invalid Telegram auth request body.',
    });
  }

  const result =
    typeof body.initData === 'string' && body.initData.trim().length > 0
      ? verifyWebAppInitData(body.initData.trim(), token)
      : verifyWidgetPayload(body, token);

  if (!result.ok) {
    return jsonResponse(result.statusCode || 401, {
      ok: false,
      configured: true,
      error: result.error,
    });
  }

  const role = resolveTelegramRole(result.user);
  return jsonResponse(200, {
    ok: true,
    verified: true,
    role,
    isDeveloper: role === 'Developer',
    user: result.user,
  });
};
