import { isTtsEnabled, synthesizeSpeech } from './tts_client.js';

export async function trySynthesizeReply(text, options = {}) {
  if (!isTtsEnabled()) {
    return { ok: false, reason: 'disabled' };
  }
  try {
    return await synthesizeSpeech(text, options);
  } catch {
    return { ok: false, reason: 'helper_error' };
  }
}
