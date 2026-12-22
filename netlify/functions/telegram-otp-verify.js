import crypto from "crypto";

const BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
const OTP_SECRET = (process.env.OTP_SIGNING_SECRET || BOT_TOKEN).trim();

function signOtp(chatId, code, expiresAt) {
  return crypto
    .createHmac("sha256", OTP_SECRET)
    .update(`${chatId}:${code}:${expiresAt}`)
    .digest("hex");
}

export async function handler(event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  try {
    const { challenge, code } = JSON.parse(event.body || "{}");
    const cleanCode = String(code || "").trim();
    if (!challenge || !/^\d{5}$/.test(cleanCode)) {
      return {
        statusCode: 400,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "Invalid 5-digit code format." }),
      };
    }

    const decoded = JSON.parse(Buffer.from(challenge, "base64").toString("utf8"));
    const { chatId, expiresAt, signature } = decoded || {};
    const now = Math.floor(Date.now() / 1000);

    if (!chatId || !expiresAt || now > Number(expiresAt)) {
      return {
        statusCode: 400,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "OTP code expired. Please request a new one." }),
      };
    }

    const expected = signOtp(String(chatId), cleanCode, expiresAt);
    const a = Buffer.from(expected, "hex");
    const b = Buffer.from(String(signature || ""), "hex");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return {
        statusCode: 401,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "Incorrect 5-digit code." }),
      };
    }

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ verified: true, chatId: String(chatId) }),
    };
  } catch (err) {
    return {
      statusCode: 400,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: err?.message || "Verification failed." }),
    };
  }
}
