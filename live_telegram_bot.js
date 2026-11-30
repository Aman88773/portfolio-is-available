function buildReply(chatId, text) {
  const clean = (text || "").trim();
  const state = sessions.get(chatId) || { turns: 0, introduced: false };
  state.turns += 1;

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
      "Аман сайттар, мобильді қосымшалар және автоматты боттар жасайды. " +
      "Сондай-ақ Жәйрем кентінде бастапқы 400 теңге тарифімен жұмыс істейтін Zhairem Taxi жобасын дамытады. " +
      "Тікелей байланыс нөмірі: 77478632459. Қай бағыт бойынша нақтырақ айтайын?"
    );
  }

  sessions.set(chatId, state);

  if (clean === "/start") {
    return "Сәлем! Қал-жағдайың қалай? Бүгін күн қалай өтті?";
  }

  if (lower.includes("сәлем") || lower.includes("қалайсың") || lower.includes("хал")) {
    return "Өзім жақсымын, рақмет! Сенде қандай жаңалық, немен айналысып жүрсің?";
  }

  if (
    lower.includes("сау бол") ||
    lower.includes("көріскенше") ||
    lower.includes("рақмет") ||
    lower.includes("рахмет")
  ) {
    return "Жарайды, аман бол! Тағы сөйлескенше.";
  }

  if (clean.endsWith("?")) {
    return "Қызық сұрақ екен. Өзің қалай ойлайсың?";
  }

  return "Түсіндім, қызық екен. Әрі қарай не болып жатыр?";
}


         
