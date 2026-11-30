function evaluateDeviceHealth({
  device = 'iPhone 15 Pro Max',
  network = '4G',
  batteryPercent = 48,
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
    mode: 'LIVE_DEVICE_GUARD',
    status: alerts.length === 0 ? 'HEALTHY' : 'ATTENTION',
    alerts
  };
}

if (require.main === module) {
  const currentCheck = evaluateDeviceHealth({
    device: 'iPhone 15 Pro Max',
    network: '4G',
    batteryPercent: 48,
    lowPowerMode: false,
    reachability: 'ONLINE'
  });
  console.log('iPhone Guard LIVE:', currentCheck.device, '|', currentCheck.mode, '|', currentCheck.status, '|', `${currentCheck.batteryPercent}%`);
}

module.exports = { evaluateDeviceHealth };

