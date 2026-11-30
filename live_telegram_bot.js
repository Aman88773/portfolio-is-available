const https = require("https");
const http = require("http");

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
if (!TOKEN) {
  console.error("TELEGRAM_BOT_TOKEN табылмады");
  process.exit(1);
}

const PORT = process.env.PORT || 3000;
http
  .createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Men_komekshi_bot is alive");
  })
  .listen(PORT, () => {
    console.log(`HTTP health server listening on port ${PORT}`);
  });

const BOT_API = `https://api.telegram.org/bot${TOKEN}`;
const sessions = new Map();

function tgRequest(method, payload = {}) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(payload);
    const req = https.request(
      `${BOT_API}/${method}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(body),
        },
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          try {
            resolve(JSON.parse(data));
          } catch (err) {
            reject(err);
          }
        });
      }
    );
    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

function buildReply(chatId, text) {
  const clean = (text || "").trim();
  const state = sessions.get(chatId) || { turns: 0, introduced: false };
  state.turns += 1;

  const lower = clean.toLowerCase();
  const asksWork =
    lower.includes("жұмыс") ||
    lower.includes("такси") ||
    lower.includes("сайт") ||
    lower.includes("бот") ||
    lower.includes("қызмет") ||
    lower.includes("қосымша");
  const endsChat =
    lower.includes("сау бол") ||
    lower.includes("көріскенше") ||
    lower.includes("рақмет") ||
    lower.includes("рахмет");

  if (clean === "/start") {
    state.turns = 1;
    sessions.set(chatId, state);
    return "Сәлем! Қал-жағдайың қалай? Бүгін көңіл-күйің мен істерің қалай жүріп жатыр?";
  }

  if (!state.introduced && (asksWork || endsChat || state.turns >= 4)) {
    state.introduced = true;
    sessions.set(chatId, state);
    return (
      "Айтпақшы, мен Аманның көмекшісімін. Ол сайттар, мобильді қосымшалар және автоматты боттар жасайды, " +
      "сондай-ақ Жәйрем кентінде бастапқы 400 теңге тарифімен жұмыс істейтін Zhairem Taxi жобасын дамытады. " +
      "Байланыс нөмірі: 77478632459. Қандай да бір сұрағың немесе тапсырысың болса, емін-еркін айта бер!"
    );
  }

  sessions.set(chatId, state);

  if (lower.includes("сәлем") || lower.includes("қалайсың") || lower.includes("хал")) {
    return "Өзім жақсымын, рақмет! Сенде қандай жаңалық, немен айналысып жүрсің?";
  }

  return `«${clean}» дегенің қызық екен. Тағы не жайында сөйлескің келеді?`;
}

let offset = 0;

async function poll() {
  while (true) {
    try {
      const res = await tgRequest("getUpdates", {
        offset,
        timeout: 25,
      });
      if (res && res.ok && Array.isArray(res.result)) {
        for (const update of res.result) {
          offset = update.update_id + 1;
          const msg = update.message;
          if (msg && msg.chat && typeof msg.text === "string") {
            const reply = buildReply(msg.chat.id, msg.text);
            await tgRequest("sendMessage", {
              chat_id: msg.chat.id,
              text: reply,
            });
          }
        }
      }
    } catch (err) {
      console.error("Polling error:", err.message || err);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

console.log("Men_komekshi_bot тірі режимде іске қосылды");
poll();

         
