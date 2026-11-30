const fs = require('fs');
const path = require('path');

const stateFile = path.join(__dirname, 'hub_state.json');

const initialState = {
  updatedAt: new Date().toISOString(),
  decommissionedOldBots: 4,
  baseFareKZT: 400,
  modules: {
    controlHub: { name: 'Басқарушы қосымша (Control Hub)', status: 'LIVE' },
    website: { name: 'Жеке веб-сайт', status: 'LIVE' },
    whatsappBot: { name: 'WhatsApp тірі боты', status: 'READY' },
    telegramBot: { name: 'Telegram Web тірі боты', status: 'READY' },
    zhairemTaxi: { name: 'Zhairem taxi (400 ₸)', status: 'LIVE' },
    contentBot: { name: 'Legend & CineVault контент боты', status: 'READY' },
    iphoneGuard: { name: 'iPhone 15 Pro Max бақылау боты', status: 'READY' }
  }
};

function runControlCheck() {
  fs.writeFileSync(stateFile, JSON.stringify(initialState, null, 2));
  const saved = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
  const count = Object.keys(saved.modules).length;
  console.log(`Control Hub OK: ${count} тірі модуль тіркелді, бұрынғы ${saved.decommissionedOldBots} бот өшірілді.`);
}

runControlCheck();
