const SUPPORTED_LANGS = ['kk', 'ru', 'en'];
const CHANNELS = {
  legend_history: { title: 'Legend History', format: '9:16 vertical short / AI visual story' },
  legend_football: { title: 'Legend Football', format: '9:16 vertical short / dynamic match edit' },
  cinevault: { title: 'CineVault Studio', format: '9:16 vertical / CapCut AI Preset & Reel' }
};
function detectLanguage(text = '', explicitLang = '') {
  const n = String(explicitLang || '').toLowerCase();
  if (SUPPORTED_LANGS.includes(n)) return n;
  if (/[әіңғүұқөһ]/i.test(text)) return 'kk';
  if (/[а-яё]/i.test(text)) return 'ru';
  return 'en';
}
async function generateWithOptionalLLM(systemPrompt, userPrompt) {
  const gKey = process.env.GEMINI_API_KEY;
  const oKey = process.env.OPENAI_API_KEY;
  try {
    if (gKey) {
      const m = process.env.AI_MODEL || 'gemini-2.5-flash';
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + m + ':generateContent?key=' + encodeURIComponent(gKey), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: systemPrompt + '\n\n' + userPrompt }] }] })
      });
      const j = await r.json();
      return j?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
    }
    const m = process.env.AI_MODEL || 'gpt-4o-mini';
    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + oKey },
      body: JSON.stringify({ model: m, messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }], temperature: 0.7 })
    });
    const j = await r.json();
    return j?.choices?.[0]?.message?.content?.trim() || null;
  } catch { return null; }
}
async function buildContentPack(channelKey, topic, options = {}) {
  const validKey = CHANNELS[channelKey] ? channelKey : 'cinevault';
  const channel = CHANNELS[validKey];
  const cleanTopic = String(topic || '').trim() || 'Визуальная студия ИИ-пресетов #templatesai';
  const lang = detectLanguage(cleanTopic, options.lang);
  const copy = {
    kk: {
      idea: 'Бір басу арқылы бастапқы кадрды GTA кинематографиялық стиліне және таза пресетке айналдыру (#templatesai).',
      script: '0.0-2.5с: Бастапқы кадр -> 2.5-6.0с: GTA жарығы мен контраст -> 6.0-8.0с: Неон екпіні -> 8.0-10.0с: Дайын нәтиже (#templatesai).',
      caption: 'Қарапайым кадрдан кинематографиялық GTA стиліне дейін бірнеше секундта. Шаблонды сынап көр! #templatesai #capcut #capcuttemplate #aitemplate #gtastyle',
      labels: ['Идея', 'Таймлайн / Сценарий', 'Сурет / Пресет промпті', 'Видео промпті (Sora / Motion)', 'Жариялау мәтіні мен тегтер', 'Монтаж және баптаулар']
    },
    ru: {
      idea: 'Быстрая стилизация фото или короткого видео под кинематографичный GTA-образ и аккуратный пресет (#templatesai).',
      script: '0.0-2.5с: Исходный кадр -> 2.5-6.0с: Кинематографичный GTA-стиль -> 6.0-8.0с: Акцент света/неона -> 8.0-10.0с: Финал (#templatesai).',
      caption: 'POV: Обычный кадр превращается в кинематографичный GTA-стиль за секунды. Попробуй шаблон и оцени результат! #templatesai #capcut #capcuttemplate #aitemplate #gtastyle',
      labels: ['Идея', 'Таймлайн / Сценарий', 'Промпт фото / пресета', 'Промпт видео (Sora / Motion)', 'Текст публикации и теги', 'Монтаж и настройки']
    },
    en: {
      idea: 'One-tap transformation of a photo or short clip into a cinematic GTA-inspired look and clean preset (#templatesai).',
      script: '0.0-2.5s: Original shot -> 2.5-6.0s: Cinematic GTA lighting & contrast -> 6.0-8.0s: Light/neon accent -> 8.0-10.0s: Final result (#templatesai).',
      caption: 'POV: Turning a simple shot into a cinematic GTA look in seconds. Try the template and check the result! #templatesai #capcut #capcuttemplate #aitemplate #gtastyle',
      labels: ['Concept', 'Timeline / Script', 'Image / Preset Prompt', 'Video Prompt (Sora / Motion)', 'Publish Caption & Tags', 'Edit & Settings']
    }
  }[lang];
  const values = [
    copy.idea,
    copy.script,
    'Transform the subject photo into a cinematic GTA-inspired visual preset while preserving facial identity, natural expression, and pose. Warm golden rim light with deep cool shadows, rich contrast, subtle neon accents, crisp detail, clean 9:16 framing, no unwanted face swap.',
    'Smooth 10-second vertical 9:16 cinematic shot inspired by GTA visual aesthetics, natural camera push-in, warm highlights and deep cool shadows, subtle atmospheric haze and crisp motion, no watermarks.',
    copy.caption,
    '9:16, 10.0s (4 segments: 2.5s / 3.5s / 2.0s / 2.0s); clear placeholder slot + adjustable intensity + consent-safe styling.'
  ];
  const blocks = Object.fromEntries(copy.labels.map((l, i) => [l, values[i]]));
  const aiHook = await generateWithOptionalLLM('You are a trilingual AI creative studio assistant.', 'Topic: ' + cleanTopic + ' | Lang: ' + lang);
  if (aiHook) blocks.AI_Hook = aiHook;
  return { app: 'AI Content Studio App', uiLanguage: lang, supportedLanguages: SUPPORTED_LANGS, status: 'READY', channel: channel.title, topic: cleanTopic, blocks };
}
if (require.main === module) {
  (async () => {
    for (const lang of SUPPORTED_LANGS) {
      const p = await buildContentPack('cinevault', 'Визуальная студия ИИ-пресетов #templatesai', { lang });
      console.log(lang, '->', p.status, '|', Object.keys(p.blocks).join(', '));
    }
  })();
}
module.exports = { CHANNELS, SUPPORTED_LANGS, detectLanguage, buildContentPack };
