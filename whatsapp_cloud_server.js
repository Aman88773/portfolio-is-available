'use strict';

const http = require('node:http');
const { createHmac, timingSafeEqual } = require('node:crypto');
const { buildWhatsAppReply } = require('./live_whatsapp_bot');

const PATH = '/webhooks/whatsapp';
const MAX_BODY = 256 * 1024;
const MESSAGE_ID = /^wamid\.[A-Za-z0-9_.+=/-]{1,250}$/;
const PHONE = /^[1-9]\d{6,14}$/;
const DEDUP_MS = 7 * 86400_000;
const MAX_DEDUP = 4096;
const MAX_AGE_SECONDS = 20 * 3600;

function readConfig(env) {
  const read = key => (env[key] || '').trim();
  const appSecret = read('WHATSAPP_APP_SECRET');
  const verifyToken = read('WHATSAPP_VERIFY_TOKEN');
  const accessToken = read('WHATSAPP_ACCESS_TOKEN');
  const phoneNumberId = read('WHATSAPP_PHONE_NUMBER_ID');
  const version = read('WHATSAPP_GRAPH_API_VERSION');
  const testers = read('WHATSAPP_TEST_SENDERS').split(',').map(x => x.trim());
  if (!appSecret || verifyToken.length < 24 || !accessToken ||
      !/^\d{5,30}$/.test(phoneNumberId) || !/^v\d{1,3}\.\d{1,2}$/.test(version) ||
      testers.length > 5 || testers.some(x => !PHONE.test(x))) {
    throw new Error('Configure all WhatsApp Cloud API settings and 1–5 authorized test senders.');
  }
  return { appSecret, verifyToken, accessToken, phoneNumberId, version, testers: new Set(testers) };
}

function equal(a, b) {
  return a.length === b.length && timingSafeEqual(a, b);
}

function send(res, status, content = '') {
  res.writeHead(status, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' });
  res.end(content);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (size > MAX_BODY) reject(Object.assign(new Error('Payload too large'), { status: 413 }));
      else chunks.push(chunk);
    });
    req.on('end', () => { if (size <= MAX_BODY) resolve(Buffer.concat(chunks, size)); });
    req.on('aborted', reject);
    req.on('error', reject);
  });
}

const list = value => Array.isArray(value) ? value : [];

function getMessages(body, config, now) {
  if (body?.object !== 'whatsapp_business_account') return [];
  const result = [];
  for (const entry of list(body.entry)) {
    for (const change of list(entry?.changes)) {
      const v = change?.value;
      if (change?.field !== 'messages' || v?.messaging_product !== 'whatsapp' ||
          v?.metadata?.phone_number_id !== config.phoneNumberId) continue;
      for (const m of list(v.messages)) {
        const text = m?.text?.body;
        const age = Math.floor(now / 1000) - Number(m?.timestamp);
        if (m?.type === 'text' && typeof text === 'string' && text.trim() && text.length <= 4096 &&
            typeof m.id === 'string' && MESSAGE_ID.test(m.id) && config.testers.has(m.from) &&
            typeof m.timestamp === 'string' && /^\d{10}$/.test(m.timestamp) &&
            age >= -60 && age <= MAX_AGE_SECONDS) result.push(m);
      }
    }
  }
  return result;
}

function createWhatsAppServer({ env = process.env, fetchImpl = fetch, reply = buildWhatsAppReply, logger = console, clock = Date.now } = {}) {
  const config = readConfig(env);
  const attempted = new Map();
  const endpoint = 'https://graph.facebook.com/' + config.version + '/' + config.phoneNumberId + '/messages';
  async function handle(req, res) {
    let route;
    try { route = new URL(req.url, 'http://localhost'); }
    catch { return send(res, 400); }
    if (route.pathname !== PATH) return send(res, 404);

    if (req.method === 'GET') {
      const params = route.searchParams;
      const token = params.get('hub.verify_token') || '';
      const challenge = params.get('hub.challenge') || '';
      if (params.get('hub.mode') !== 'subscribe' || !/^\d{1,64}$/.test(challenge) ||
          !equal(Buffer.from(token), Buffer.from(config.verifyToken))) return send(res, 403);
      return send(res, 200, challenge);
    }
    if (req.method !== 'POST') return send(res, 405);
    const signature = req.headers['x-hub-signature-256'];
    if (typeof signature !== 'string' || !/^sha256=[a-f0-9]{64}$/i.test(signature)) return send(res, 401);
    if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) return send(res, 415);
    if (Number(req.headers['content-length']) > MAX_BODY) return send(res, 413);
    let raw;
    try { raw = await readBody(req); }
    catch (err) { return send(res, err?.status === 413 ? 413 : 400); }
    const expected = createHmac('sha256', config.appSecret).update(raw).digest();
    if (!equal(expected, Buffer.from(signature.slice(7), 'hex'))) return send(res, 401);
    let event;
    try { event = JSON.parse(raw.toString('utf8')); }
    catch { return send(res, 400); }

    const now = clock();
    const messages = getMessages(event, config, now);
    if (messages.length > 5) {
      logger.warn('WhatsApp test webhook exceeded its per-event message limit.');
      return send(res, 429);
    }
    for (const [id, seen] of attempted) {
      if (now - seen <= DEDUP_MS) break;
      attempted.delete(id);
    }
    for (const m of messages) {
      if (attempted.has(m.id)) continue;
      if (attempted.size >= MAX_DEDUP) {
        logger.warn('WhatsApp test message limit reached; no new reply sent.');
        return send(res, 429);
      }
      attempted.set(m.id, now);
      try {
        const body = reply(m.from, m.text.body);
        if (typeof body !== 'string' || !body.trim() || body.length > 4096) {
          logger.warn('WhatsApp bot returned an invalid reply.');
          continue;
        }
        const response = await fetchImpl(endpoint, {
          method: 'POST',
          headers: { authorization: 'Bearer ' + config.accessToken, 'content-type': 'application/json' },
          body: JSON.stringify({
            messaging_product: 'whatsapp', recipient_type: 'individual', to: m.from,
            type: 'text', text: { preview_url: false, body }
          }),
          signal: AbortSignal.timeout(3500),
          redirect: 'error'
        });
        if (!response.ok) logger.warn('WhatsApp Graph API declined a test reply: HTTP ' + response.status);
        await response.body?.cancel();
      } catch {
        // The request may already have reached Meta: do not resend automatically if outcome is unknown.
        logger.warn('WhatsApp test reply did not confirm; review app configuration.');
      }
    }
    return send(res, 200);
  }
  const server = http.createServer((req, res) => {
    handle(req, res).catch(() => {
      logger.warn('Unexpected WhatsApp webhook error.');
      if (!res.headersSent) send(res, 503);
      else res.end();
    });
  });
  server.requestTimeout = 10_000;
  server.headersTimeout = 5_000;
  return server;
}

if (require.main === module) {
  try {
    if (process.env.WHATSAPP_TEST_MODE !== 'true') throw new Error('WhatsApp test mode is off.');
    const port = Number(process.env.PORT || 3090);
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid port.');
    const server = createWhatsAppServer();
    server.on('error', () => {
      console.error('WhatsApp test server could not listen.');
      process.exitCode = 1;
    });
    server.listen(port, '0.0.0.0', () => console.log('WhatsApp Cloud API test listener ready.'));
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}

module.exports = { createWhatsAppServer };
