const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "data");
const LEADS_FILE = path.join(DATA_DIR, "leads.jsonl");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function createSessionStore(ttlMs = 6 * 60 * 60 * 1000) {
  const sessions = new Map();

  function get(chatId) {
    const now = Date.now();
    const item = sessions.get(chatId);
    if (!item || now - item.updatedAt > ttlMs) {
      const fresh = {
        updatedAt: now,
        turns: [],
        leadStep: null,
        lead: {}
      };
      sessions.set(chatId, fresh);
      return fresh;
    }
    item.updatedAt = now;
    return item;
  }

  function pushTurn(chatId, role, text) {
    const s = get(chatId);
    s.turns.push({ role, text: String(text || "").slice(0, 500), at: Date.now() });
    if (s.turns.length > 12) s.turns.shift();
  }

  function reset(chatId) {
    sessions.delete(chatId);
  }

  return { get, pushTurn, reset };
}

function detectTopic(text = "") {
  const t = String(text).toLowerCase();
  if (t.includes("такси") || t.includes("жайрем") || t.includes("жәйрем")) return "Жәйрем Такси";
  if (t.includes("tiktok") || t.includes("тикток") || t.includes("youtube") || t.includes("capcut")) return "Контент / Content_bot.js";
  if (t.includes("whatsapp") || t.includes("telegram") || t.includes("бот")) return "Бот әзірлеу";
  if (t.includes("сайт") || t.includes("лендинг")) return "Сайт әзірлеу";
  return "Жалпы сұрау";
}

function saveLead(lead) {
  ensureDataDir();
  const record = { ...lead, createdAt: new Date().toISOString() };
  fs.appendFileSync(LEADS_FILE, JSON.stringify(record) + "\n", "utf8");
  return record;
}

function formatAdminLeadCard(record) {
  return [
    "Жаңа өтінім (@Men_komekshi_bot)",
    `Бағыт: ${record.topic || "Көрсетілмеген"}`,
    `Мерзім/Бюджет: ${record.budget || "Көрсетілмеген"}`,
    `Байланыс: ${record.contact || "Көрсетілмеген"}`,
    `Чат ID: ${record.chatId || "-"}`
  ].join("\n");
}

module.exports = {
  createSessionStore,
  detectTopic,
  saveLead,
  formatAdminLeadCard
};
