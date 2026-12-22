import crypto from 'node:crypto';

const TELEGRAM_API_ORIGIN = 'https://api.telegram.org';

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

function signOtp(chatId, code, expiresAt, secret) {
  return crypto
    .createHmac('sha256', secret)
    .update(`${chatId}:${code}:${expiresAt}`)
    .digest('hex');
}

async function resolveChatIdFromUsername(rawUsername, botToken) {
  const target = rawUsername.trim().replace(/^@+/, '').toLowerCase();
  if (!target || !/^[a-z0-9_]{3,64}$/i.test(target)) {
    return null;
  }

  try {
    const res = await fetch(`${TELEGRAM_API_ORIGIN}/bot${botToken}/getUpdates?limit=50&timeout=0`);
    const data = await res.json();
    if (!res.ok || !data?.ok || !Array.isArray(data.result)) {
      return null;
    }

    for (let i = data.result.length - 1; i >= 0; i -= 1) {
      const update = data.result[i];
      const msg = update?.message || update?.edited_message || update?.callback_query?.message;
      const from = update?.message?.from || update?.callback_query?.from || msg?.from;
      const chat = msg?.chat;
      const fromUser = typeof from?.username === 'string' ? from.username.trim().toLowerCase() : '';
      const chatUser = typeof chat?.username === 'string' ? chat.username.trim().toLowerCase() : '';
      if ((fromUser && fromUser === target) || (chatUser && chatUser === target)) {
        const resolvedId = chat?.id ?? from?.id;
        if (resolvedId !== undefined && Number.isSafeInteger(Number(resolvedId))) {
          return String(resolvedId);
        }
      }
    }
  } catch {
    return null;
  }
  return null;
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
    return jsonResponse(405, { error: 'Method not allowed' });
  }

  const BOT_TOKEN = getBotToken();
  if (!BOT_TOKEN) {
    return jsonResponse(503, { error: 'TELEGRAM_BOT_TOKEN is not configured.' });
  }

  try {
    let parsedBody;
    try {
      parsedBody = JSON.parse(event.body || '{}');
    } catch {
      return jsonResponse(400, { error: 'Invalid JSON request body.' });
    }

    const rawInput = String(parsedBody.chatId ?? parsedBody.username ?? '').trim();
    if (!rawInput) {
      return jsonResponse(400, {
        error: 'Missing Telegram chatId. Ask user to press Start on the bot first.',
      });
    }

    let resolvedChatId = '';
    if (/^-?\d{4,20}$/.test(rawInput)) {
      resolvedChatId = rawInput;
    } else {
      const foundId = await resolveChatIdFromUsername(rawInput, BOT_TOKEN);
      if (!foundId) {
        return jsonResponse(400, {
          error:
            'Could not find Telegram chat for that username. Please open @AngkorEnglishAuth_bot, press Start, or enter your numeric Telegram Chat ID.',
        });
      }
      resolvedChatId = foundId;
    }

    const code = String(crypto.randomInt(10000, 100000)); // 5-digit OTP (10000-99999)
    const expiresAt = Math.floor(Date.now() / 1000) + 300; // 5 minutes
    const OTP_SECRET = getOtpSecret(BOT_TOKEN);
    const signature = signOtp(resolvedChatId, code, expiresAt, OTP_SECRET);

    const text =
      `លេខកូដភ្ជាប់គណនី Angkor English៖ ${code}\n\n` +
      `⚠️ កុំផ្ដល់លេខកូដនេះឱ្យអ្នកផ្សេង។\n` +
      `លេខកូដនេះផុតកំណត់ក្នុងរយៈពេល 5 នាទី។`;

    const tgRes = await fetch(`${TELEGRAM_API_ORIGIN}/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: resolvedChatId,
        text,
      }),
    });

    const tgData = await tgRes.json();
    if (!tgRes.ok || !tgData.ok) {
      return jsonResponse(400, {
        error:
          tgData.description ||
          'Telegram could not send OTP. User may need to press Start on the bot.',
      });
    }

    return jsonResponse(200, {
      sent: true,
      chatId: resolvedChatId,
      expiresAt,
      challenge: Buffer.from(
        JSON.stringify({ chatId: resolvedChatId, expiresAt, signature })
      ).toString('base64'),
    });
  } catch (err) {
    return jsonResponse(500, { error: err?.message || 'Failed to send OTP' });
  }
}
