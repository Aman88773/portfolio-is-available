const { createTaxiOrder, BASE_FARE_KZT, SETTLEMENT } = require('./zhairem_taxi');

function buildChannelPayload(channel, text = '', context = {}) {
  const cleanChannel = ['whatsapp', 'telegram'].includes(String(channel).toLowerCase())
    ? String(channel).toLowerCase()
    : 'telegram';
  const clean = String(text).trim();
  const lower = clean.toLowerCase();

  if (!clean) {
    return {
      channel: cleanChannel,
      intent: 'clarify',
      reply: 'Сәлеметсіз бе! Веб-сайт, WhatsApp/Telegram бот немесе Жәйрем кентіндегі такси бойынша қандай міндетті шешу керек?'
    };
  }

  if (lower.includes('такси') || lower.includes('400') || lower.includes('жәйрем') || lower.includes('жайрем')) {
    const order = context.phone && context.pickup
      ? createTaxiOrder({ phone: context.phone, pickup: context.pickup, dropoff: context.dropoff })
      : null;

    return {
      channel: cleanChannel,
      intent: 'zhairem_taxi',
      fareKZT: BASE_FARE_KZT,
      settlement: SETTLEMENT,
      order,
      reply: order && order.ok
        ? `Тапсырыс дайындалды (${order.orderId}): ${SETTLEMENT}, ${order.pickup} -> ${order.dropoff}, ${order.totalFareKZT} ₸.`
        : `${SETTLEMENT} бойынша Zhairem Taxi бастапқы тарифі — ${BASE_FARE_KZT} теңге. Алу нүктесі мен телефон нөміріңізді жазыңыз.`
    };
  }

  if (lower.includes('бот') || lower.includes('whatsapp') || lower.includes('telegram') || lower.includes('сайт')) {
    return {
      channel: cleanChannel,
      intent: 'client_service',
      reply: 'Сұранысыңыз қабылданды: веб-сайт, бот немесе автоматтандыру бойынша нақты міндетті және байланыс нөміріңізді жазыңыз.'
    };
  }

  return {
    channel: cleanChannel,
    intent: 'general_inquiry',
    reply: 'Хабарламаңыз қабылданды. Қандай бағытта көмек керек екенін қысқаша жазыңыз.'
  };
}

if (require.main === module) {
  const sample = buildChannelPayload('whatsapp', 'Жәйремде такси керек');
  console.log('Assistant Engine LIVE:', sample.channel, '|', sample.intent, '|', sample.reply);
}

module.exports = { buildChannelPayload };

