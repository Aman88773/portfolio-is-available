const { createTaxiOrder, BASE_FARE_KZT, SETTLEMENT } = require('./zhairem_taxi');

function buildDirectChannelLinks(options = {}) {
  const digits = String(options.whatsappDigits || '77478632459').replace(/\D/g, '');
  const bot = String(options.telegramBotUsername || 'AmanLiveBot').replace(/^@/, '').trim();
  const encoded = encodeURIComponent(String(options.text || '').trim());

  return {
    whatsappUrl: `https://wa.me/${digits}${encoded ? `?text=${encoded}` : ''}`,
    telegramUrl: `https://t.me/${bot}${encoded ? `?start=${encoded}` : ''}`
  };
}

function createLiveBotResponse(channel, message, options = {}) {
  const ch = ['whatsapp', 'telegram'].includes(String(channel).toLowerCase())
    ? String(channel).toLowerCase()
    : 'telegram';
  const text = String(message || '').trim();
  const lower = text.toLowerCase();
  const ctx = options.context || {};

  let intent = 'general_inquiry';
  let reply = 'Хабарламаңыз қабылданды. Қандай бағытта көмек керек екенін қысқаша жазыңыз.';
  let order = null;

  if (!text) {
    intent = 'clarify';
    reply = 'Сәлеметсіз бе! Веб-сайт, WhatsApp/Telegram бот немесе Жәйрем кентіндегі такси бойынша қандай міндетті шешу керек?';
  } else if (lower.includes('такси') || lower.includes('400') || lower.includes('жәйрем') || lower.includes('жайрем')) {
    intent = 'zhairem_taxi';
    order = ctx.phone && ctx.pickup
      ? createTaxiOrder({ phone: ctx.phone, pickup: ctx.pickup, dropoff: ctx.dropoff })
      : null;
    reply = order && order.ok
      ? `Тапсырыс дайындалды (${order.orderId}): ${SETTLEMENT}, ${order.pickup} -> ${order.dropoff}, ${order.totalFareKZT} ₸.`
      : `${SETTLEMENT} бойынша Zhairem Taxi бастапқы тарифі — ${BASE_FARE_KZT} теңге. Алу нүктесі мен телефон нөміріңізді жазыңыз.`;
  } else if (lower.includes('бот') || lower.includes('whatsapp') || lower.includes('telegram') || lower.includes('сайт')) {
    intent = 'client_service';
    reply = 'Сұранысыңыз қабылданды: веб-сайт, бот немесе автоматтандыру бойынша нақты міндетті және байланыс нөміріңізді жазыңыз.';
  }

  return {
    channel: ch,
    intent,
    fareKZT: BASE_FARE_KZT,
    settlement: SETTLEMENT,
    order,
    reply,
    links: buildDirectChannelLinks({
      whatsappDigits: options.whatsappDigits,
      telegramBotUsername: options.telegramBotUsername,
      text: reply
    }),
    mode: 'LIVE_WEB_BOT'
  };
}

if (require.main === module) {
  const sample = createLiveBotResponse('whatsapp', 'Жәйремде такси керек');
  console.log('Channel Connectors LIVE:', sample.channel, '|', sample.intent, '|', sample.links.whatsappUrl);
}

module.exports = { buildDirectChannelLinks, createLiveBotResponse };
