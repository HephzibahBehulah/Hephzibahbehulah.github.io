const loadWatts = 5_000_000;
const powerFactor = 0.95;
const resistancePerPhase = 5;
const voltages = new Set([33, 132, 330]);

export function modelPowerGrid(voltageKv) {
  if (!voltages.has(voltageKv)) throw new RangeError('Choose a supported transmission voltage');
  const current = loadWatts / (Math.sqrt(3) * voltageKv * 1_000 * powerFactor);
  return {current, lossKw:3 * current ** 2 * resistancePerPhase / 1_000};
}

export function mountPowerGrid(panel) {
  const select = panel.querySelector('#grid-voltage');
  const current = panel.querySelector('#grid-current');
  const loss = panel.querySelector('#grid-loss');
  const comparison = panel.querySelector('#grid-comparison');
  const meter = panel.querySelector('#grid-loss-meter');
  const transmission = panel.querySelector('#grid-stage-voltage');
  const baseline = modelPowerGrid(33).lossKw;
  const update = () => {
    const voltage = Number(select.value);
    const estimate = modelPowerGrid(voltage);
    const percent = 100 * estimate.lossKw / baseline;
    const format = new Intl.NumberFormat(panel.ownerDocument.documentElement.lang || 'en', {maximumFractionDigits:2});
    current.textContent = format.format(estimate.current) + ' A';
    loss.textContent = format.format(estimate.lossKw) + ' kW';
    comparison.textContent = percent < 100 ? format.format(100 - percent) + '% lower than at 33 kV' : '33 kV baseline';
    meter.value = percent;
    transmission.textContent = format.format(voltage) + ' kV';
  };
  select.addEventListener('change', update);
  update();
}

if (typeof document !== 'undefined') {
  const panel = document.getElementById('powergrid-experiment');
  if (panel) mountPowerGrid(panel);
}
