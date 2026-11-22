import assert from 'node:assert/strict';
import test from 'node:test';
import {modelPowerGrid} from '../apps/public/assets/powergrid-experiment.mjs';

test('ten times the voltage gives one tenth the current and one hundredth the loss', () => {
  const base = modelPowerGrid(33);
  const high = modelPowerGrid(330);
  assert.ok(Math.abs(base.current / high.current - 10) < 1e-10);
  assert.ok(Math.abs(base.lossKw / high.lossKw - 100) < 1e-10);
  assert.ok(modelPowerGrid(132).lossKw < base.lossKw);
  assert.throws(() => modelPowerGrid(0), RangeError);
});
