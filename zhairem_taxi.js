const BASE_FARE_KZT = 400;
const SETTLEMENT = 'Жәйрем кенті';

function normalizePhone(phone = '') {
  const digits = String(phone).replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('8')) {
    return '+7' + digits.slice(1);
  }
  if (digits.length === 11 && digits.startsWith('7')) {
    return '+' + digits;
  }
  if (digits.length === 10) {
    return '+7' + digits;
  }
  return null;
}

function createTaxiOrder({ phone, pickup, dropoff = '', extraStops = 0 }) {
  const cleanPhone = normalizePhone(phone);
  const cleanPickup = String(pickup || '').trim();
  const cleanDropoff = String(dropoff || '').trim() || 'Кент ішіндегі бағыт';

  if (!cleanPhone) {
    return { ok: false, error: 'Байланыс телефон нөмірін дұрыс енгізіңіз.' };
  }
  if (!cleanPickup) {
    return { ok: false, error: 'Алу нүктесін көрсетіңіз.' };
  }

  const stops = Math.max(0, Number(extraStops) || 0);
  const totalFareKZT = BASE_FARE_KZT + stops * 100;
  const orderId = `ZT-${Date.now().toString().slice(-6)}`;

  return {
    ok: true,
    orderId,
    settlement: SETTLEMENT,
    phone: cleanPhone,
    pickup: cleanPickup,
    dropoff: cleanDropoff,
    baseFareKZT: BASE_FARE_KZT,
    totalFareKZT,
    status: 'DISPATCH_READY',
    summary: `Zhairem Taxi (${SETTLEMENT}) | #${orderId} | ${cleanPhone} | ${cleanPickup} -> ${cleanDropoff} | ${totalFareKZT} ₸`
  };
}

if (require.main === module) {
  const testOrder = createTaxiOrder({
    phone: '87011234567',
    pickup: 'Орталық алаң',
    dropoff: 'Вокзал'
  });
  console.log('Zhairem Taxi LIVE:', testOrder.summary);
}

module.exports = { BASE_FARE_KZT, SETTLEMENT, normalizePhone, createTaxiOrder };
