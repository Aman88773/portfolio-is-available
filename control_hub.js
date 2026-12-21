const { SETTLEMENT, BASE_FARE_KZT, createTaxiOrder } = require('./zhairem_taxi');
const { createLiveBotResponse } = require('./channel_connectors');
const { evaluateDeviceHealth } = require('./iphone_guard');

function initOrUpdateHub(patch = {}) {
  const taxi = createTaxiOrder({
    phone: '77478632459',
    pickup: 'Орталық алаң',
    dropoff: 'Вокзал'
  });
  const bot = createLiveBotResponse('whatsapp', 'Жәйремде такси керек', {
    context: { phone: '77478632459', pickup: 'Орталық алаң', dropoff: 'Вокзал' }
  });
  const device = evaluateDeviceHealth({
    device: 'iPhone 15 Pro Max',
    network: '4G',
    batteryPercent: 39,
    reachability: 'ONLINE'
  });

  return {
    owner: 'Аманжол Темешалиев',
    settlement: SETTLEMENT,
    baseFareKZT: BASE_FARE_KZT,
    allOk: Boolean(patch.allOk !== undefined ? patch.allOk : (taxi.ok && bot.reply && device.status === 'HEALTHY')),
    taxiOrderId: patch.taxiOrderId || taxi.orderId,
    taxiFareKZT: patch.taxiFareKZT || taxi.totalFareKZT,
    deviceStatus: patch.deviceStatus || device.status,
    lastRun: new Date().toISOString()
  };
}

if (require.main === module) {
  const state = initOrUpdateHub();
  console.log('Control Hub LIVE:', state.settlement, state.baseFareKZT, state.taxiOrderId, state.deviceStatus);
}

module.exports = { initOrUpdateHub };


