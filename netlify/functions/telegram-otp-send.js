import crypto from "crypto";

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
    if (!botToken || !otpSecret) {
      return jsonResponse(503, { error: "Missing TELEGRAM_BOT_TOKEN" });
    }

    const { chatId } = JSON.parse(event.body || "{}");
    const cleanChatId = String(chatId || "").trim();
    if (!/^-?\d{4,20}$/.test(cleanChatId)) {
      return jsonResponse(400, { error: "Invalid Chat ID." });
    }

    const code = String(crypto.randomInt(10000, 100000));
    const expiresAt = Math.floor(Date.now() / 1000) + 300;
    const signature = signOtp(cleanChatId, code, expiresAt, otpSecret);

    const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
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
      return jsonResponse(400, {
        error: tgData.description || "Failed to send Telegram OTP.",
      });
    }

    const challenge = Buffer.from(
      JSON.stringify({ chatId: cleanChatId, expiresAt, signature })
    ).toString("base64");

    return jsonResponse(200, {
      sent: true,
      chatId: cleanChatId,
      challenge,
      expiresAt,
      expiresIn: 300,
    });
  } catch (err) {
    return jsonResponse(500, { error: err?.message || "Server error." });
  }
}
