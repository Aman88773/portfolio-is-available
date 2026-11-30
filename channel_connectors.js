const { buildChannelPayload } = require('./assistant_engine');

function buildDirectChannelLinks({ whatsappDigits = '77011234567', telegramBotUsername = 'AmanLiveBot', text = '' } = {}) {
  const cleanDigits = String(whatsappDigits).replace(/\D/g, '');
  const cleanBot = String(telegramBotUsername || 'AmanLiveBot').replace(/^@/, '').trim();
  const encodedText = encodeURIComponent(String(text || '').trim());

  return {
    whatsappUrl: `https://wa.me/${cleanDigits}${encodedText ? `?text=${encodedText}` : ''}`,
    telegramUrl: `https://t.me/${cleanBot}${encodedText ? `?start=${encodedText}` : ''}`
  };
}

function createLiveBotResponse(channel, message, options = {}) {
  const payload = buildChannelPayload(channel, message, options.context || {});
  const links = buildDirectChannelLinks({
    whatsappDigits: options.whatsappDigits || '77011234567',
    telegramBotUsername: options.telegramBotUsername || 'AmanLiveBot',
    text: payload.reply
  });

  return {
    ...payload,
    links,
    mode: 'LIVE_WEB_BOT'
  };
}

if (require.main === module) {
  const sample = createLiveBotResponse('whatsapp', 'Жәйремде такси керек');
  console.log('Channel Connectors LIVE:', sample.channel, '|', sample.intent, '|', sample.links.whatsappUrl);
}

module.exports = { buildDirectChannelLinks, createLiveBotResponse };
