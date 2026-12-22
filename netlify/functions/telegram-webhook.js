const BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN || "").trim();

export async function handler(event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 200, body: "OK" };
  }

  try {
    const update = JSON.parse(event.body || "{}");
    const msg = update.message || update.edited_message;
    if (!msg?.chat?.id || !BOT_TOKEN) {
      return { statusCode: 200, body: "OK" };
    }

    const chatId = msg.chat.id;
    const text = String(msg.text || "").trim();

    if (text.startsWith("/start")) {
      await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text:
            `សួស្តី! នេះជា Chat ID របស់បងសម្រាប់ភ្ជាប់គណនី Angkor English៖\n\n` +
            `\`${chatId}\`\n\n` +
            `ចម្លងលេខនេះទៅដាក់ក្នុងវេបសាយ រួចចុចផ្ញើកូដ 5 ខ្ទង់។`,
          parse_mode: "Markdown",
        }),
      });
    }

    return { statusCode: 200, body: "OK" };
  } catch {
    return { statusCode: 200, body: "OK" };
  }
}
