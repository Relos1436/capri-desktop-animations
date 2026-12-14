import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { gazeOffset } from './gaze.mjs';

const origin = { x: 180, y: 100 };
const approx = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-12);
test('neutral for center, absent input, reduced motion and disabled tracking', () => {
  for (const args of [
    { origin }, { origin, pointer: origin },
    { origin, pointer: { x: 0, y: 0 }, reducedMotion: true },
    { origin, pointer: { x: 0, y: 0 }, enabled: false }
  ]) assert.deepEqual(gazeOffset(args), { x: 0, y: 0 });
});
test('nearby pointer moves proportionately and far pointer stays within unit radius', () => {
  assert.deepEqual(gazeOffset({ origin, pointer: { x: 190, y: 100 }, responseRadius: 20 }), { x: .5, y: 0 });
  const { x, y } = gazeOffset({ origin, pointer: { x: 900, y: 540 } });
  approx(Math.hypot(x, y), 1);
});
test('a rotated head uses local position', () => {
  const { x, y } = gazeOffset({ origin, pointer: { x: 180, y: 425 }, angle: Math.PI / 2 });
  approx(x, 1); approx(y, 0);
});
test('invalid and overflowing values do not move the pupils', () => {
  for (const args of [
    { origin, pointer: { x: Infinity, y: 0 } },
    { origin, pointer: { x: 0, y: 0 }, responseRadius: 0 },
    { origin: { x: -1e308, y: 0 }, pointer: { x: 1e308, y: 0 } }
  ]) assert.deepEqual(gazeOffset(args), { x: 0, y: 0 });
});
