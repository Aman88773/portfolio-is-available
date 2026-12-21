"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const { normalizeSmsPhone, createSmsAuth } = require("../sms-auth.js");

const projectUrl = "https://abcdefghijklmnopqrst.supabase.co";
const publishableKey = "sb_publishable_for_test_only";
const config = { projectUrl, publishableKey };
const phone = "+77001234567";
const code = "123456";
const ok = () => new Response("{}");

test("accepts international format and local Kazakhstan prefixes", () => {
  assert.equal(normalizeSmsPhone("+7 (700) 123-45-67"), phone);
  assert.equal(normalizeSmsPhone("8 (700) 123-45-67"), phone);
  assert.equal(normalizeSmsPhone("+1 202 555 0100"), "+12025550100");
  assert.equal(normalizeSmsPhone("+7 123"), null);
  assert.equal(normalizeSmsPhone("abc +77001234567"), null);
});

test("unconfigured or non-publishable keys fail before any request", async () => {
  for (const options of [{}, { ...config, publishableKey: "sb_secret_do_not_use" },
    { ...config, projectUrl: projectUrl + ".invalid" }, { ...config, projectUrl: projectUrl.replace("https", "http") }]) {
    const auth = createSmsAuth(options, () => assert.fail("must not send"));
    await assert.rejects(auth.send(phone), { code: "unconfigured" });
  }
});

test("requests SMS from the configured provider only", async () => {
  const auth = createSmsAuth(config, async (url, req) => {
    assert.equal(url, projectUrl + "/auth/v1/otp");
    assert.equal(req.method, "POST");
    assert.equal(req.headers.apikey, publishableKey);
    assert.equal(req.redirect, "error");
    assert.equal(req.credentials, "omit");
    assert.deepEqual(JSON.parse(req.body), { phone, channel: "sms" });
    return ok();
  });
  assert.equal(await auth.send(phone), phone);
});

test("server verification validates a successful matching phone response", async () => {
  const auth = createSmsAuth(config, async (url, req) => {
    assert.equal(url, projectUrl + "/auth/v1/verify");
    assert.deepEqual(JSON.parse(req.body), { phone, token: code, type: "sms" });
    return Response.json({ access_token: "mock", user: { id: "mock", phone: phone.slice(1) } });
  });
  await auth.verify(phone, code);
});

test("rejects wrong-length code without a request and refuses mismatched user", async () => {
  const auth = createSmsAuth(config, async () => Response.json({
    access_token: "mock", user: { id: "mock", phone: "+77001234568" },
  }));
  await assert.rejects(auth.verify(phone, "1234"), { code: "invalid_code" });
  await assert.rejects(auth.verify(phone, code), { code: "service" });
});

test("does not treat rejection, rate limiting, or network failure as success", async () => {
  for (const [status, error] of [[403, "invalid_code"], [429, "rate"], [503, "service"]]) {
    const auth = createSmsAuth(config, async () => new Response("{}", { status }));
    await assert.rejects(auth.verify(phone, code), { code: error });
  }
  const auth = createSmsAuth(config, async () => { throw new Error("offline"); });
  await assert.rejects(auth.send(phone), { code: "network" });
});
