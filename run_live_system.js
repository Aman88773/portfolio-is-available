const { initOrUpdateHub } = require('./control_hub');
const { createLiveBotResponse } = require('./channel_connectors');
const { createTaxiOrder } = require('./zhairem_taxi');
const { buildContentPack } = require('./content_bot');
const { evaluateDeviceHealth } = require('./iphone_guard');

function runFullEcosystemCheck() {
  const taxi = createTaxiOrder({
    phone: '87011234567',
    pickup: 'Орталық алаң',
    dropoff: 'Вокзал'
  });

  const channelFlow = createLiveBotResponse('whatsapp', 'Маған Жәйремде такси керек', {
    context: {
      phone: '87011234567',
      pickup: 'Орталық алаң',
      dropoff: 'Вокзал'
    }
  });

  const content = buildContentPack('legend_football', 'Әлем чемпионатының ең үздік сәті');
  const device = evaluateDeviceHealth({
    device: 'iPhone 15 Pro Max',
    network: '4G',
    batteryPercent: 43,
    reachability: 'ONLINE'
  });

  const allOk = Boolean(
    taxi.ok &&
    taxi.baseFareKZT === 400 &&
    channelFlow.reply &&
    channelFlow.links &&
    content.idea &&
    device.status === 'HEALTHY'
  );

  const hubState = initOrUpdateHub({
    allOk,
    taxiOrderId: taxi.orderId,
    taxiFareKZT: taxi.totalFareKZT,
    channelIntent: channelFlow.intent,
    contentChannel: content.channelKey,
    deviceStatus: device.status
  });

  console.log('Full Ecosystem Check:', allOk ? 'ALL LIVE MODULES READY' : 'CHECK REQUIRED');
  console.log({
    settlement: hubState.settlement,
    baseFareKZT: hubState.baseFareKZT,
    taxiSummary: taxi.summary,
    lastRun: hubState.lastRun
  });
}

runFullEcosystemCheck();


