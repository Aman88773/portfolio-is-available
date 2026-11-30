const seenUpdates = new Set();

function buildReply(chatId, text) {
  const clean = (text || "").trim();
  const state = sessions.get(chatId) || { turns: 0, introduced: false };
  state.turns += 1;
  sessions.set(chatId, state);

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
    state.introduced = true;
    sessions.set(chatId, state);
    return (
      "Аман негізі сайттар, мобильді қосымшалар мен боттар жасайды. " +
      "Жәйрем кентінде 400 теңгеден басталатын Zhairem Taxi де бар, хабарласатын нөмірі — 77478632459. " +
      "Саған нақты қайсысы керек болып тұр?"
    );
  }

  if (clean === "/start") {
    return "Сәлем! Қалайсың, күн қалай өтті?";
  }

  if (lower.includes("сәлем") || lower.includes("қалайсың") || lower.includes("хал")) {
    return "Жақсы, шүкір, өзіңде не жаңалық? Не істеп жатырсың?";
  }

  if (
    lower.includes("сау бол") ||
    lower.includes("көріскенше") ||
    lower.includes("рақмет") ||
    lower.includes("рахмет")
  ) {
    return "Жарайды, жақсы демал! Тағы сөйлесерміз.";
  }

  if (lower.includes("жақсы") || lower.includes("шүкір") || lower.includes("бәрі ойдағыдай")) {
    return "Оған не жетсін. Жоспарларың қалай жүріп жатыр?";
  }

  if (lower.includes("жұмыста") || lower.includes("шарша") || lower.includes("ұйқы")) {
    return "Түн ортасы ауып кетіпті ғой, шамалы тынығып алсаң да болады.";
  }

  const naturalReplies = [
    "Иә, солай екен. Сосын не болды?",
    "Ол жағы да бар. Өзіңнің көңіл-күйің қалай?",
    "Түсінікті, біртіндеп реттеледі ғой.",
    "Бүгін ең бастысы не бітірдің?"
  ];
  return naturalReplies[state.turns % naturalReplies.length];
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



         
