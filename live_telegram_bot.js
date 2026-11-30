const https = require("https");

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
if (!TOKEN) {
  console.error("TELEGRAM_BOT_TOKEN табылмады");
  process.exit(1);
}

const API_URL = `https://api.telegram.org/bot${TOKEN}`;
const sessions = new Map();

function requestTelegram(method, payload) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(payload);
    const url = new URL(`${API_URL}/${method}`);
    const req = https.request(
      {
        hostname: url.hostname,
        path: url.pathname + url.search,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(data),
        },
      },
      (res) => {
        let body = "";
        res.on("data", (chunk) => (body += chunk));
        res.on("end", () => {
          try {
            resolve(JSON.parse(body));
          } catch (err) {
            reject(err);
          }
        });
      }
    );
    req.on("error", reject);
    req.write(data);
    req.end();
  });
}

function getUpdates(offset) {
  return new Promise((resolve, reject) => {
    const query = offset ? `?timeout=20&offset=${offset}` : "?timeout=20";
    https
      .get(`${API_URL}/getUpdates${query}`, (res) => {
        let body = "";
        res.on("data", (chunk) => (body += chunk));
        res.on("end", () => {
          try {
            resolve(JSON.parse(body));
          } catch (err) {
            reject(err);
          }
        });
      })
      .on("error", reject);
  });
}

function buildHumanReply(chatId, text, firstName) {
  const clean = (text || "").trim();
  const lower = clean.toLowerCase();
  const name = firstName || "досым";

  const state = sessions.get(chatId) || { count: 0, introducedWork: false };
  state.count += 1;

  const wrappingUp =
    lower.includes("рақмет") ||
    lower.includes("рахмет") ||
    lower.includes("сау бол") ||
    lower.includes("көріскенше") ||
    lower.includes("жақсы") ||
    lower.includes("болды") ||
    lower.includes("такси") ||
    lower.includes("сайт") ||
    lower.includes("бот") ||
    lower.includes("қосымша") ||
    state.count >= 4;

  let reply = "";

  if (lower === "/start") {
    state.count = 1;
    state.introducedWork = false;
    reply = `Сәлем, ${name}! Қалайсың? Бүгін күн қалай өтіп жатыр, немен айналысып отырсың? Жай сөйлесейік десең де, бір ойыңды бөліскің келсе де тыңдауға дайынмын.`;
  } else if (wrappingUp && !state.introducedWork) {
    state.introducedWork = true;
    reply = `Әңгімеңе рақмет, ${name}. Айтпақшы, қажет болып жатса, мен көмектесетін Аман сайттар, қосымшалар мен автоматты боттар жасайды, ал Жәйрем кентінде бастапқы тарифі 400 теңгеден басталатын Zhairem Taxi бар. Керек кезде хабарласатын нөмірі — 77478632459.`;
  } else if (state.count === 2) {
    reply = `Түсіндім, ${name}. Кейде күнделікті күйбеңмен әңгімеге де уақыт таппай қаласың ғой. Қазір көңіл-күйің қалай, не нәрсе ойландырып жүр?`;
  } else {
    reply = `Иә, ${name}, сенің айтқаныңда жан бар. Өмірде сондай сәттер жиі болады — жай отырып ақылдасатын адам болса, бәрі жеңілдеп қалады. Әрі қарай не айтасың?`;
  }

  sessions.set(chatId, state);
  return reply;
}

async function pollLoop() {
  let offset = 0;
  console.log("Men_komekshi_bot тірі режимде іске қосылды...");
  while (true) {
    try {
      const res = await getUpdates(offset);
      if (res && res.ok && Array.isArray(res.result)) {
        for (const item of res.result) {
          offset = item.update_id + 1;
          const msg = item.message;
          if (msg && msg.chat && typeof msg.text === "string") {
            const chatId = msg.chat.id;
            const firstName = msg.from && msg.from.first_name;
            const replyText = buildHumanReply(chatId, msg.text, firstName);
            await requestTelegram("sendMessage", {
              chat_id: chatId,
              text: replyText,
            });
          }
        }
      }
    } catch (err) {
      console.error("Қателік:", err.message || err);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

pollLoop();
