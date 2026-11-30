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

  const lower = 
