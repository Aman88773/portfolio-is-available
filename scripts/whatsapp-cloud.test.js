'use strict';
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { createHmac } = require('node:crypto');
const { test } = require('node:test');
const { createWhatsAppServer } = require('../whatsapp_cloud_server');

const env = {
  WHATSAPP_APP_SECRET: 'fixture-app-secret',
  WHATSAPP_VERIFY_TOKEN: 'fixture-verify-token-at-least-24',
  WHATSAPP_ACCESS_TOKEN: 'fixture-access-token',
  WHATSAPP_PHONE_NUMBER_ID: '987654321',
  WHATSAPP_GRAPH_API_VERSION: 'v26.0',
  WHATSAPP_TEST_SENDERS: '15005550006'
};
const now = 1811000000000;
const base = {
  object: 'whatsapp_business_account',
  entry: [{ changes: [{ field: 'messages', value: {
    messaging_product: 'whatsapp', metadata: { phone_number_id: env.WHATSAPP_PHONE_NUMBER_ID },
    messages: [{ id: 'wamid.fixture', from: '15005550006', timestamp: String(now / 1000),
      type: 'text', text: { body: 'Сәлем' } }]
  } }] }]
};

function mockRequest(server, method, url, { bytes = [], headers = {} } = {}) {
  const request = new EventEmitter();
  Object.assign(request, { method, url, headers });
  return new Promise(resolve => {
    const response = {
      writeHead(status) { this.status = status; this.headersSent = true; },
      end(content) { resolve([this.status, content]); }
    };
    server.emit('request', request, response);
    for (const chunk of bytes) request.emit('data', chunk);
    request.emit('end');
  });
}

function post(server, opts = {}) {
  const raw = opts.raw ?? Buffer.from(JSON.stringify(opts.event ?? base));
  const signature = opts.signature ?? 'sha256=' + createHmac('sha256', env.WHATSAPP_APP_SECRET).update(raw).digest('hex');
  return mockRequest(server, 'POST', '/webhooks/whatsapp', {
    bytes: opts.bytes ?? [raw], headers: { 'content-type': 'application/json', 'x-hub-signature-256': signature }
  });
}

test('missing or unsafe configuration fails closed', () => {
  assert.throws(() => createWhatsAppServer({ env: {} }), /Configure/);
  assert.throws(() => createWhatsAppServer({ env: { ...env, WHATSAPP_TEST_SENDERS: '' } }), /Configure/);
  assert.throws(() => createWhatsAppServer({ env: { ...env, WHATSAPP_GRAPH_API_VERSION: 'https://other.example' } }), /Configure/);
});

test('verification echoes a valid challenge and rejects the wrong token', async () => {
  const server = createWhatsAppServer({ env });
  const url = '/webhooks/whatsapp?hub.mode=subscribe&hub.challenge=1234&hub.verify_token=';
  assert.deepEqual(await mockRequest(server, 'GET', url + env.WHATSAPP_VERIFY_TOKEN), [200, '1234']);
  assert.equal((await mockRequest(server, 'GET', url + 'wrong'))[0], 403);
});

test('rejects invalid signatures, malformed JSON, and excess body size', async () => {
  const server = createWhatsAppServer({ env, fetchImpl: async () => { assert.fail('no outbound'); } });
  assert.equal((await post(server, { signature: 'sha256=' + '0'.repeat(64) }))[0], 401);
  assert.equal((await post(server, { raw: Buffer.from('{') }))[0], 400);
  assert.equal((await post(server, { bytes: [Buffer.alloc(262145)] }))[0], 413);
});

test('replies once to an authenticated, recent, approved test sender only', async () => {
  let call;
  let count = 0;
  const server = createWhatsAppServer({
    env, clock: () => now, fetchImpl: async (url, init) => {
      call = { url, init };
      count++;
      return { ok: true };
    }
  });
  assert.equal((await post(server))[0], 200);
  assert.equal((await post(server))[0], 200);
  for (const kind of ['sender', 'recipient', 'status', 'expired']) {
    const ev = structuredClone(base);
    const v = ev.entry[0].changes[0].value;
    const m = v.messages[0];
    m.id = 'wamid.' + kind;
    if (kind === 'sender') m.from = '15005550007';
    if (kind === 'recipient') v.metadata.phone_number_id = '123456789';
    if (kind === 'status') delete v.messages;
    if (kind === 'expired') m.timestamp = String(now / 1000 - 24 * 3600);
    assert.equal((await post(server, { event: ev }))[0], 200);
  }
  assert.equal(count, 1);
  assert.equal(call.url, 'https://graph.facebook.com/v26.0/987654321/messages');
  assert.equal(call.init.headers.authorization, 'Bearer fixture-access-token');
  const outgoing = JSON.parse(call.init.body);
  assert.equal(outgoing.to, '15005550006');
  assert.equal(outgoing.type, 'text');
  assert.ok(outgoing.text.body.trim());
});

test('an ambiguous send error is not automatically retried', async () => {
  let calls = 0;
  const warnings = [];
  const server = createWhatsAppServer({
    env, clock: () => now, fetchImpl: async () => { calls++; throw new Error('simulated timeout'); },
    logger: { warn: x => warnings.push(x) }
  });
  assert.equal((await post(server))[0], 200);
  assert.equal((await post(server))[0], 200);
  assert.equal(calls, 1);
  assert.equal(warnings.length, 1);
});
