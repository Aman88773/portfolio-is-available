"use strict";

function normalizeSmsPhone(input) {
  const value = String(input ?? "").trim();
  if (!/^\+?[\d ()-]+$/.test(value)) return null;
  const digits = value.replace(/\D/g, "");
  if (!value.startsWith("+") && /^[78]\d{10}$/.test(digits)) {
    return "+7" + digits.slice(1);
  }
  if (!value.startsWith("+") && !/^\d{11,15}$/.test(digits)) return null;
  return /^[1-9]\d{9,14}$/.test(digits) ? "+" + digits : null;
}

function createSmsAuth(options, transport = (...args) => fetch(...args)) {
  const projectUrl = String(options?.projectUrl ?? "").trim().replace(/\/$/, "");
  const publishableKey = String(options?.publishableKey ?? "").trim();
  const configured = /^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(projectUrl)
    && /^sb_publishable_[A-Za-z0-9_-]+$/.test(publishableKey);

  function failure(code) {
    return Object.assign(new Error(code), { code });
  }

  async function post(action, body) {
    if (!configured) throw failure("unconfigured");
    let response;
    try {
      response = await transport(projectUrl + "/auth/v1/" + action, {
        method: "POST",
        headers: { apikey: publishableKey, "Content-Type": "application/json" },
        body: JSON.stringify(body),
        credentials: "omit",
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      });
    } catch {
      throw failure("network");
    }
    if (response.status === 429) throw failure("rate");
    if (!response.ok) {
      throw failure(action === "verify" && [400, 403, 422].includes(response.status)
        ? "invalid_code" : "service");
    }
    return response;
  }

  function checkedPhone(input) {
    const phone = normalizeSmsPhone(input);
    if (!phone) throw failure("invalid_phone");
    return phone;
  }

  return Object.freeze({
    async send(input) {
      const phone = checkedPhone(input);
      await post("otp", { phone, channel: "sms" });
      return phone;
    },
    async verify(input, rawToken) {
      const phone = checkedPhone(input);
      const token = String(rawToken ?? "").trim();
      if (!/^\d{6}$/.test(token)) throw failure("invalid_code");
      const response = await post("verify", { phone, token, type: "sms" });
      const data = await response.json().catch(() => null);
      if (!data?.access_token || !data?.user?.id || normalizeSmsPhone(data.user.phone) !== phone) {
        throw failure("service");
      }
    },
  });
}

if (typeof module !== "undefined") module.exports = { normalizeSmsPhone, createSmsAuth };
