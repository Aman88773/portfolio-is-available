const { analyzeClientMessage } = require('./assistant_engine');
const { createTaxiOrder } = require('./zhairem_taxi');
const { buildContentPack } = require('./content_bot');
const { evaluateDeviceHealth } = require('./iphone_guard');

function runFullEcosystemCheck() {
  const client = analyzeClientMessage('whatsapp', 'Маған Жәйремде такси керек');
  const taxi = createTaxiOrder({ phone: '87011234567', pickup: 'Орталық алаң' });
  const content = buildContentPack('legend_football', 'Әлем чемпионатының ең үздік сәті');
  const device = evaluateDeviceHealth({ device: 'iPhone 15 Pro Max', network: '4G', batteryPercent: 63, reachability: 'ONLINE' });

  const allOk = Boolean(client.reply && taxi.ok && taxi.baseFareKZT === 400 && content.idea && device.status === 'HEALTHY');
  console.log('Full Ecosystem Check:', allOk ? 'ALL LIVE MODULES READY' : 'CHECK REQUIRED');
  console.log({ clientIntent: client.intent, taxiFare: taxi.totalFareKZT, channel: content.channelKey, deviceStatus: device.status });
}

runFullEcosystemCheck();
