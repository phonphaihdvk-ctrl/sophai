import crypto from "crypto";

const failedAttempts = new Map();
const MAX_FAILED_ATTEMPTS = 5;

function getBotToken() {
  return (process.env.TELEGRAM_BOT_TOKEN || "").trim().replace(/^['"]|['"]$/g, "");
}

function getOtpSecret(botToken) {
  const custom = (process.env.OTP_SIGNING_SECRET || "").trim().replace(/^['"]|['"]$/g, "");
  return custom || botToken;
}

function signOtp(chatId, code, expiresAt, secret) {
  return crypto
    .createHmac("sha256", secret)
    .update(`${chatId}:${code}:${expiresAt}`)
    .digest("hex");
}

function jsonResponse(statusCode, payload) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
    body: JSON.stringify(payload),
  };
}

export async function handler(event) {
  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 204,
      headers: {
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Accept",
      },
      body: "",
    };
  }

  if (event.httpMethod !== "POST") {
    return jsonResponse(405, { error: "Method not allowed" });
  }

  try {
    const botToken = getBotToken();
    const otpSecret = getOtpSecret(botToken);
    if (!otpSecret) {
      return jsonResponse(503, { error: "Missing TELEGRAM_BOT_TOKEN" });
    }

    const { challenge, code } = JSON.parse(event.body || "{}");
    const cleanCode = String(code || "").trim();
    if (!challenge || typeof challenge !== "string" || !/^\d{5}$/.test(cleanCode)) {
      return jsonResponse(400, { error: "Invalid 5-digit code format." });
    }

    const decoded = JSON.parse(Buffer.from(challenge, "base64").toString("utf8"));
    const cleanChatId = String(decoded?.chatId || "").trim();
    const expiresAt = Number(decoded?.expiresAt);
    const signature = typeof decoded?.signature === "string" ? decoded.signature.trim() : "";
    const now = Math.floor(Date.now() / 1000);

    if (!/^-?\d{4,20}$/.test(cleanChatId) || !Number.isSafeInteger(expiresAt) || !/^[a-f0-9]{64}$/i.test(signature)) {
      return jsonResponse(400, { error: "Invalid OTP challenge payload." });
    }

    if (now > expiresAt) {
      return jsonResponse(400, { error: "OTP code expired. Please request a new one." });
    }

    for (const [sigKey, entry] of failedAttempts.entries()) {
      if (entry.expiresAt < now) failedAttempts.delete(sigKey);
    }
    const existingAttempts = failedAttempts.get(signature);
    if (existingAttempts && existingAttempts.count >= MAX_FAILED_ATTEMPTS) {
      return jsonResponse(429, {
        error: "Too many incorrect attempts. Please request a new 5-digit OTP.",
      });
    }

    const expected = signOtp(cleanChatId, cleanCode, expiresAt, otpSecret);
    const a = Buffer.from(expected, "hex");
    const b = Buffer.from(signature.toLowerCase(), "hex");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      failedAttempts.set(signature, {
        count: (existingAttempts?.count || 0) + 1,
        expiresAt,
      });
      return jsonResponse(401, { error: "Incorrect 5-digit code." });
    }

    failedAttempts.delete(signature);
    return jsonResponse(200, {
      ok: true,
      verified: true,
      chatId: cleanChatId,
    });
  } catch (err) {
    return jsonResponse(400, { error: err?.message || "Verification failed." });
  }
}
