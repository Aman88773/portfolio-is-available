const DEFAULT_TIMEOUT_MS = 12000;

export function isTtsEnabled() {
  const flag = String(process.env.TTS_ENABLED || 'false').toLowerCase();
  const url = (process.env.TTS_PROVIDER_URL || process.env.COSYVOICE_API_URL || '').trim();
  return (flag === 'true' || flag === '1') && Boolean(url);
}

export async function synthesizeSpeech(text, options = {}) {
  if (!isTtsEnabled()) {
    return { ok: false, reason: 'disabled' };
  }

  const cleanText = String(text || '').trim();
  if (!cleanText) {
    return { ok: false, reason: 'empty_text' };
  }

  const url = (process.env.TTS_PROVIDER_URL || process.env.COSYVOICE_API_URL || '').trim();
  const apiKey = (process.env.TTS_API_KEY || '').trim();
  const configuredTimeoutMs = Number(process.env.TTS_TIMEOUT_MS);
  const timeoutMs = Number.isFinite(configuredTimeoutMs) && configuredTimeoutMs > 0
    ? configuredTimeoutMs
    : DEFAULT_TIMEOUT_MS;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const headers = { 'Content-Type': 'application/json' };
    if (apiKey) {
      headers.Authorization = `Bearer ${apiKey}`;
    }

    const res = await fetch(url, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        text: cleanText,
        lang: options.lang || 'kk',
        voice: options.voice || process.env.TTS_VOICE || 'default',
        bot: options.bot || 'unknown',
      }),
    });

    if (!res.ok) {
      return { ok: false, reason: `http_${res.status}` };
    }

    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const data = await res.json();
      if (data.audio_base64) {
        return {
          ok: true,
          buffer: Buffer.from(data.audio_base64, 'base64'),
          mime: data.mime || 'audio/ogg',
          filename: data.filename || 'reply.ogg',
        };
      }
      return { ok: false, reason: 'missing_audio_base64' };
    }

    const arrayBuf = await res.arrayBuffer();
    return {
      ok: true,
      buffer: Buffer.from(arrayBuf),
      mime: contentType || 'audio/wav',
      filename: options.filename || 'reply.wav',
    };
  } catch (err) {
    const reason = err?.name === 'AbortError' ? 'timeout' : 'network_error';
    return { ok: false, reason };
  } finally {
    clearTimeout(timer);
  }
}
