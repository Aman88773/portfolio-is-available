const CHANNELS = {
  legend_history: {
    title: 'Legend — Қазақ және әлем тарихы (YouTube)',
    format: 'Long / Documentary script + visual prompt + voiceover cue'
  },
  legend_football: {
    title: 'Legend — Халықаралық футбол (TikTok)',
    format: 'Short hook (0-3s) + match timeline + fast cut montage plan'
  },
  cinevault: {
    title: 'CineVault — Халықаралық кино (TikTok)',
    format: 'Scene hook + plot twist/trivia + clip pacing & caption'
  }
};

function buildContentPack(channelKey, topic = '') {
  const channel = CHANNELS[channelKey] || CHANNELS.legend_history;
  const cleanTopic = String(topic || '').trim() || 'Бүгінгі басты сюжет';

  return {
    channelKey: CHANNELS[channelKey] ? channelKey : 'legend_history',
    channelTitle: channel.title,
    topic: cleanTopic,
    status: 'LIVE_PACK_READY',
    idea: `${cleanTopic} — нақты фактілер мен күтпеген бұрылыс арқылы көрерменді басынан аяғына дейін ұстап тұру.`,
    script: `Кіріспе (0-3 сек): "${cleanTopic}" туралы көпшілік біле бермейтін шындық. Негізгі бөлім: 3 нақты кезең. Қорытынды: қысқа түйін және пікірге сұрақ.`,
    prompt: `Cinematic realistic scene for "${cleanTopic}", dramatic lighting, crisp detail, clean framing, no watermark`,
    montage: `${channel.format}; әр 2-3 секунд сайын кадр ауыстыру, субтитр және дыбыс акценты.`
  };
}

if (require.main === module) {
  const packs = [
    buildContentPack('legend_history', 'Ұлы Дала тарихындағы шешуші бетбұрыс'),
    buildContentPack('legend_football', 'Халықаралық матчтағы шешуші гол'),
    buildContentPack('cinevault', 'Кино әлеміндегі күтпеген бұрылыс')
  ];
  console.log('Content Bot LIVE:', packs.map((p) => `${p.channelKey}:${p.status}`).join(' | '));
}

module.exports = { CHANNELS, buildContentPack };
