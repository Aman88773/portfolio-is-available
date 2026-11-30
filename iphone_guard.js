function evaluateDeviceHealth(d = {}) {
  const device = d.device || 'iPhone 15 Pro Max';
  const network = d.network || '4G';
  const batteryPercent = Number(d.batteryPercent ?? 23);
  const reachability = d.reachability || 'ONLINE';
  const alerts = [];
  if (reachability !== 'ONLINE') alerts.push('OFFLINE');
  if (batteryPercent <= 20) alerts.push(`LOW ${batteryPercent}%`);
  const status = alerts.length === 0 ? 'HEALTHY' : 'ATTENTION';
  return { device, network, batteryPercent, reachability, mode: 'LIVE_DEVICE_GUARD', status, alerts, summary: `${device} | ${reachability} | ${network} | ${batteryPercent}% | ${status}` };
}
if (require.main === module) {
  console.log('iPhone Guard LIVE:', evaluateDeviceHealth().summary);
}
module.exports = { evaluateDeviceHealth };
