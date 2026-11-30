const { initOrUpdateHub } = require('./control_hub');
const { analyzeClientMessage } = require('./assistant_engine');
const { createTaxiOrder } = require('./zhairem_taxi');
const { buildContentPack } = require('./content_bot');
const { evaluateDeviceHealth } = require('./iphone_guard');

function runFullEcosystemCheck() {
  const client = analyzeClientMessage('whatsapp', 'Маған Жәйремде такси керек');
  const taxi = createTaxiOrder({ phone: '87011234567', pickup: 'Орталық алаң' });
  const content = buildContentPack('legend_football', 'Әлем чемпионатының ең үздік сәті');
  const device = evaluateDeviceHealth({ device: 'iPhone 15 Pro Max', network: '4G', batteryPercent: 54, reachability: 'ONLINE' });

  const allOk = Boolean(client.reply && taxi.ok && taxi.baseFareKZT === 400 && content.idea && device.status === 'HEALTHY');
  const hubState = initOrUpdateHub({
    allOk,
    clientIntent: client.intent,
    taxiFareKZT: taxi.totalFareKZT,
    contentChannel: content.channelKey,
    deviceStatus: device.status
  });

  console.log('Full Ecosystem Check:', allOk ? 'ALL LIVE MODULES READY' : 'CHECK REQUIRED');
  console.log({ settlement: hubState.settlement, baseFareKZT: hubState.baseFareKZT, lastRun: hubState.lastRun });
}

runFullEcosystemCheck();

