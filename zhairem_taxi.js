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

  if (!cleanPhone) {
    return { ok: false, error: 'Байланыс телефон нөмірін дұрыс енгізіңіз.' };
  }
  if (!cleanPickup) {
    return { ok: false, error: 'Алу нүктесін көрсетіңіз.' };
  }

  const stops = Math.max(0, Number(extraStops) || 0);
  const totalFareKZT = BASE_FARE_KZT + stops * 100;

  return {
    ok: true,
    settlement: SETTLEMENT,
    phone: cleanPhone,
    pickup: cleanPickup,
    dropoff: String(dropoff || '').trim() || 'Кент ішіндегі бағыт',
    baseFareKZT: BASE_FARE_KZT,
    totalFareKZT,
    status: 'ACTIVE'
  };
}

const testOrder = createTaxiOrder({
  phone: '87011234567',
  pickup: 'Орталық алаң'
});

console.log('Zhairem Taxi OK:', testOrder.settlement, '|', testOrder.phone, '|', `${testOrder.totalFareKZT} ₸`);

module.exports = { BASE_FARE_KZT, SETTLEMENT, normalizePhone, createTaxiOrder };
