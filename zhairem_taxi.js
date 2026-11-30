const SETTLEMENT = 'Жәйрем кенті';
const BASE_FARE_KZT = 400;

function normalizePhone(rawPhone = '') {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('8')) {
    return `7${digits.slice(1)}`;
  }
  if (digits.length === 10 && digits.startsWith('7')) {
    return `7${digits}`;
  }
  return digits;
}

function createTaxiOrder(input = {}) {
  const phone = normalizePhone(input.phone);
  const pickup = String(input.pickup || '').trim();
  const dropoff = String(input.dropoff || 'Кент іші').trim() || 'Кент іші';
  const extraKZT = Math.max(0, Number(input.extraKZT || 0));

  if (phone.length < 11 || !pickup) {
    return {
      ok: false,
      settlement: SETTLEMENT,
      baseFareKZT: BASE_FARE_KZT,
      error: 'Телефон нөмірі (11 цифр) және алу нүктесі қажет'
    };
  }

  const totalFareKZT = BASE_FARE_KZT + extraKZT;
  const orderId = `ZT-${phone.slice(-4)}-${totalFareKZT}`;

  return {
    ok: true,
    orderId,
    settlement: SETTLEMENT,
    phone: `+${phone}`,
    pickup,
    dropoff,
    baseFareKZT: BASE_FARE_KZT,
    extraKZT,
    totalFareKZT,
    status: 'READY_FOR_DISPATCH',
    summary: `${orderId} | ${SETTLEMENT} | +${phone} | ${pickup} -> ${dropoff} | ${totalFareKZT} ₸`
  };
}

if (require.main === module) {
  const testOrder = createTaxiOrder({
    phone: '77478632459',
    pickup: 'Орталық алаң',
    dropoff: 'Вокзал'
  });
  console.log('Zhairem Taxi LIVE:', testOrder.summary);
}

module.exports = { SETTLEMENT, BASE_FARE_KZT, normalizePhone, createTaxiOrder };
