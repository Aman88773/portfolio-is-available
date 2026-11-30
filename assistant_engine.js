function analyzeClientMessage(channel, text = '') {
  const clean = String(text).trim();
  const lower = clean.toLowerCase();

  if (!clean) {
    return {
      channel,
      intent: 'clarify',
      reply: 'Сәлеметсіз бе! Қандай міндетті шешу керек: веб-сайт, бот немесе Жәйрем кентіндегі такси қызметі ме?'
    };
  }

  if (lower.includes('такси') || lower.includes('400') || lower.includes('жәйрем') || lower.includes('жайрем')) {
    return {
      channel,
      intent: 'zhairem_taxi',
      fareKZT: 400,
      reply: 'Zhairem Taxi (Жәйрем кенті): бастапқы тариф — 400 теңге. Байланыс телефон нөміріңізді және алу нүктесін жазыңыз.'
    };
  }

  if (lower.includes('бот') || lower.includes('whatsapp') || lower.includes('telegram')) {
    return {
      channel,
      intent: 'bot_solution',
      reply: 'Автоматты бот құру үшін: бот қай платформада (WhatsApp немесе Telegram Web) жұмыс істейді және клиенттің қандай сұрағын жабуы керек?'
    };
  }

  return {
    channel,
    intent: 'web_or_custom',
    reply: 'Сұранысыңыз қабылданды. Нақты шешім шығару үшін қысқаша мақсат пен байланыс нөміріңізді қалдырыңыз.'
  };
}

const sampleCheck = analyzeClientMessage('telegram', 'Жәйремде такси керек');
console.log('Assistant Engine OK:', sampleCheck.intent, '|', sampleCheck.reply);

module.exports = { analyzeClientMessage };
