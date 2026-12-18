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
const legacySessions = new Map();
const seenUpdates = new Set();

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

function pickOne(list, seed) {
  return list[Math.abs(seed) % list.length];
}


function buildGreetingAndIntro(state) {
  state.turns = (state.turns || 0) + 1;
  state.greeted = true;

  if (state.turns === 1) {
    return pickOne([
      "Сәлем! Қалайсың? Күн қалай өтіп жатыр?",
      "Сәлем, амансың ба? Не жаңалық, қалай жүрсің?"
    ]);
  }

  if (!state.introduced) {
    state.introduced = true;
    return pickOne([
      "Жақсы, рақмет. Айтпақшы, мен — Аманның көмекшісімін. Өзіңде не істер болып жатыр?",
      "Түсінікті. Мен Аманның көмекшісімін, қазірше жай сөйлесіп отырмыз — неден бастаймыз?"
    ]);
  }

  return pickOne([
    "Иә, тыңдап тұрмын. Қандай ой келіп тұр?",
    "Жақсы, әрі қарай қалай ойлайсың?"
  ]);
}

function buildReply(chatId, text) {
  const clean = (text || "").trim();
  const state = legacySessions.get(chatId) || { turns: 0 };
  state.turns += 1;
  legacySessions.set(chatId, state);

  const lower = clean.toLowerCase();

  const askedWork =
    lower.includes("жұмыс") ||
    lower.includes("қызмет") ||
    lower.includes("тапсырыс") ||
    lower.includes("жасайды") ||
    lower.includes("не істейді") ||
    lower.includes("немен айналысады") ||
    lower.includes("сайт") ||
    lower.includes("бот") ||
    lower.includes("қосымша") ||
    lower.includes("такси") ||
    lower.includes("баға") ||
    lower.includes("тариф") ||
    lower.includes("нөмір") ||
    lower.includes("байланыс");

  if (askedWork) {
    return pickOne(
      [
        "Аман негізі сайттар, мобильді қосымшалар мен автоматты боттар жасайды. Жәйрем кентінде 400 теңгеден басталатын Zhairem Taxi жобасы да бар, өзіне хабарласқың келсе нөмірі — 77478632459. Саған нақты қайсысы керек болып тұр?",
        "Ол сайт, қосымша және бот жасаумен айналысады, әрі Жәйрем кентінде бастапқы 400 теңге тарифі бар Zhairem Taxi-ді дамытады. Байланыс нөмірі: 77478632459. Қай бағыт бойынша айтайын?",
      ],
      state.turns
    );
  }

  if (clean === "/start") {
    return "Сәлем! Қал-жағдай қалай, күн қалай өтті?";
  }

  if (false /* handled by buildGreetingAndIntro */ || lower.includes("қалайсың") || lower.includes("хал")) {
    return pickOne(
      [
        "Жақсы, шүкір, өзіңде не жаңалық? Не істеп жатырсың?",
        "Аман-есенбіз, рақмет. Өзіңнің көңіл-күйің қалай, қайда жүрсің?",
        "Жақсымын, өзің қалайсың? Бүгін қандай ойлар, қандай істер болып жатыр?",
      ],
      state.turns
    );
  }

  if (
    lower.includes("сау бол") ||
    lower.includes("көріскенше") ||
    lower.includes("рақмет") ||
    lower.includes("рахмет")
  ) {
    return pickOne(
      [
        "Жарайды, жақсы демал! Кейін тағы хабарласарсың.",
        "Оқасы жоқ, аман бол. Жақсы демал!",
      ],
      state.turns
    );
  }

  if (lower.includes("жақсы") || lower.includes("шүкір") || lower.includes("бәрі ойдағыдай")) {
    return pickOne(
      [
        "Ең бастысы сол ғой. Жоспарларың қалай жүріп жатыр?",
        "Керемет екен. Бүгін не бітірдің?",
      ],
      state.turns
    );
  }

  if (lower.includes("жұмыста") || lower.includes("шарша") || lower.includes("ұйқы") || lower.includes("түн")) {
    return pickOne(
      [
        "Уақыт та біраз болып қалыпты, шамалы тынығып алсаң да болады.",
        "Шаршасаң көп отырма, ертең де іс бітпейді ғой.",
      ],
      state.turns
    );
  }

  return pickOne(
    [
      "Иә, өмірде сондай да болады. Сосын не болды?",
      "Бұл жағын да түсінуге болады. Өзің қалай қабылдадың?",
      "Жайлап реттеледі ғой. Енді не істемексің?",
      "Қызық екен. Тағы не айтайын деп едің?",
    ],
    state.turns
  );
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
          if (seenUpdates.has(update.update_id)) {
            continue;
          }
          seenUpdates.add(update.update_id);
          if (seenUpdates.size > 500) {
            const firstKey = seenUpdates.values().next().value;
            seenUpdates.delete(firstKey);
          }

          const msg = update.message;
          if (msg && msg.chat && typeof msg.text === "string") {
        const addonBot = {
          sendMessage: (chat_id, text) => tgRequest("sendMessage", { chat_id, text })
        };
        if (await handleAddonFlow(addonBot, msg)) {
          continue;
        }
            const st = legacySessions.get(msg.chat.id) || { turns: 0, greeted: false, introduced: false };
    const txt = (msg.text || "").trim().toLowerCase();
    const isGreet = txt === "/start" || ["сәлем","салем","салам","привет","hello","hi","сәлеметсіз бе"].some(g => txt.startsWith(g));
    let reply;
    if (isGreet) {
      reply = buildGreetingAndIntro(st);
      legacySessions.set(msg.chat.id, st);
    } else {
      reply = buildReply(msg.chat.id, msg.text);
    }
            await tgRequest("sendMessage", {
              chat_id: msg.chat.id,
              text: reply,
            });
          }
        }
      }
    } catch (err) {
      console.error("Polling error:", err.messageн || err);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

console.log("Men_komekshi_bot тірі режимде іске қосылды");
poll();





         

const { createSessionStore, detectTopic, saveLead, formatAdminLeadCard } = require("./bot_addons");
const addonSessions = createSessionStore();
const ADMIN_CHAT_ID = process.env.ADMIN_CHAT_ID || "";
async function handleAddonFlow(bot, msg) {
  const chatId = msg.chat && msg.chat.id;
  const text = (msg.text || "").trim();
  if (!chatId || !text) return false;
  const s = legacySessions.get(chatId);
  sessions.pushTurn(chatId, "user", text);
  if (text === "/reset") { addonSessions.reset(chatId); await bot.sendMessage(chatId, "Диалог тазаланды. Қайта бастайық."); return true; }
  if (text === "/lead") { s.leadStep = "budget"; s.lead = { chatId, topic: detectTopic(text) }; await bot.sendMessage(chatId, "Мерзімі немесе шамамен бюджеті қандай?"); return true; }
  if (s.leadStep === "budget") { s.lead.budget = text; s.leadStep = "contact"; await bot.sendMessage(chatId, "Байланыс үшін телефон немесе @username қалдырыңыз."); return true; }
  if (s.leadStep === "contact") {
    s.lead.contact = text; s.leadStep = null;
    const saved = saveLead(s.lead);
    await bot.sendMessage(chatId, "Рақмет, өтінім қабылданды. Аман жақын арада хабарласады.");
    if (ADMIN_CHAT_ID) await bot.sendMessage(ADMIN_CHAT_ID, formatAdminLeadCard(saved));
    return true;
  }
  const lower = text.toLowerCase();
  if (lower.includes("тапсырыс") || lower.includes("баға") || lower.includes("өтінім")) {
    s.lead = { chatId, topic: detectTopic(text) };
  }
  return false;
}
