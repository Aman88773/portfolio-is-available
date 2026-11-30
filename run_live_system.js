const { initOrUpdateHub } = require('./control_hub');
const { createLiveBotResponse } = require('./channel_connectors');
const { createTaxiOrder } = require('./zhairem_taxi');
const { buildContentPack } = require('./content_bot');
const { evaluateDeviceHealth } = require('./iphone_guard');

function runFullEcosystemCheck() {
  const taxi = createTaxiOrder({
    phone: '
