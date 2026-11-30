const sessions = new Map();

function pickOne(list, seed) {
  return list[Math.abs(seed) % list.length];
}

function buildWhatsAppReply(senderId, text) {
  const clean = (text || "").trim();
  const state = sessions.get(senderId) || { turns: 0 };
  state.turns += 1;
  sessions.set(senderId, state);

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
        "Аман негізі сайттар, мобильді қосымшалар мен автоматты боттар жасайды. Жәйрем кентінде 400 теңгеден басталатын Zhairem Taxi жобасы да бар, байланыс нөмірі — 77478632459. Қайсысы бойынша көмек керек?",
        "Ол сайт, қосымша және бот жасайды, әрі Жәйрем кентінде бастапқы 400 теңге тарифі бар Zhairem Taxi-ді дамытады. Хабарласатын нөмірі: 77478632459. Нақты не қажет болып тұр?",
      ],
      state.turns
    );
  }

  if (lower.includes("сәлем") || lower.includes("қалайсың") || lower.includes("хал")) {
    return pickOne(
      [
        "Жақсы, шүкір, өзіңде не жаңалық? Не істеп жатырсың?",
        "Аман-есенбіз, рақмет. Көңіл-күйің қалай, қайда жүрсің?",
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

  return pickOne(
    [
      "Иә, өмірде сондай да болады. Сосын не болды?",
      "Жайлап реттеледі ғой. Енді не істемексің?",
      "Қызық екен. Тағы не айтайын деп едің?",
    ],
    state.turns
  );
}

module.exports = { buildWhatsAppReply };
