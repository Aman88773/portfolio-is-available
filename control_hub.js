const fs = require('fs');
const path = require('path');

const stateFile = path.join(__dirname, 'live_system_state.json');

function initOrUpdateHub(modulesSummary = {}) {
  const state = {
    updatedAt: new Date().toISOString(),
    decommissionedOldBots: 4,
    settlement: 'Жәйрем кенті',
    baseFareKZT: 400,
    ownerDevice: 'iPhone 15 Pro Max',
    channels: {
      website: 'index.html',
      assistant: 'assistant_engine.js',
      taxi: 'zhairem_taxi.js',
      content: 'content_bot.js',
      deviceGuard: 'iphone_guard.js'
    },
    lastRun: modulesSummary
  };

  fs.writeFileSync(stateFile, JSON.stringify(state, null, 2), 'utf8');
  return state;
}

if (require.main === module) {
  const saved = initOrUpdateHub({ mode: 'LIVE_HUB_READY' });
  console.log('Control Hub LIVE:', saved.settlement, '|', `${saved.baseFareKZT} ₸`, '|', saved.ownerDevice);
}

module.exports = { initOrUpdateHub };

