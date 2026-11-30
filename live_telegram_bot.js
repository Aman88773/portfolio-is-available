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
  ;

         
