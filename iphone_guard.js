function evaluateDeviceHealth({
  device = 'iPhone 15 Pro Max',
  network = '4G/5G',
  batteryPercent = 64,
  lowPowerMode = false,
  reachability = 'ONLINE'
} = {}) {
  const alerts = [];

  if (reachability !== 'ONLINE') {
    alerts.push('Байланыс үзілді (OFFLINE)');
  }
  if (Number(batteryPercent) <= 20) {
    alerts.push(`Батарея төмен (${batteryPercent}%)`);
  }
  if (!network) {
    alerts.push('Желі анықталмады');
  }

  return {
    device,
    network,
    batteryPercent: Number(batteryPercent),
    lowPowerMode: Boolean(lowPowerMode),
    reachability,
    status: alerts.length === 0 ? 'HEALTHY' : 'ATTENTION',
    alerts
  };
}

const currentCheck = evaluateDeviceHealth({
  device: 'iPhone 15 Pro Max',
  network: '4G',
  batteryPercent: 64,
  lowPowerMode: false,
  reachability: 'ONLINE'
});

console.log('iPhone Guard OK:', currentCheck.device, '|', currentCheck.status, '|', `${currentCheck.batteryPercent}%`);

module.exports = { evaluateDeviceHealth };
