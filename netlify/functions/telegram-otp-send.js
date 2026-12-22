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
    if (!BOT_TOKEN) {
      return {
        statusCode: 500,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "Missing TELEGRAM_BOT_TOKEN" }),
      };
    }

    const { chatId } = JSON.parse(event.body || "{}");
    const cleanChatId = String(chatId || "").trim();
    if (!/^-?\d+$/.test(cleanChatId)) {
      return {
        statusCode: 400,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "Invalid Chat ID." }),
      };
    }

    const code = String(crypto.randomInt(10000, 100000));
    const expiresAt = Math.floor(Date.now() / 1000) + 300;
    const signature = signOtp(cleanChatId, code, expiresAt);

    const tgRes = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: cleanChatId,
        text:
          `🔐 *Angkor English OTP*\n\n` +
          `លេខកូដ 5 ខ្ទង់របស់បងគឺ៖ *${code}*\n` +
          `ផុតកំណត់ក្នុងរយៈពេល 5 នាទី។`,
        parse_mode: "Markdown",
      }),
    });

    const tgData = await tgRes.json();
    if (!tgRes.ok || !tgData.ok) {
      return {
        statusCode: 400,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: tgData.description || "Failed to send Telegram OTP." }),
      };
    }

    const challenge = Buffer.from(
      JSON.stringify({ chatId: cleanChatId, expiresAt, signature })
    ).toString("base64");

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sent: true, challenge, expiresIn: 300 }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: err?.message || "Server error." }),
    };
  }
}
