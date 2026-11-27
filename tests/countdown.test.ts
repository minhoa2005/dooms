import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ANNOUNCED_TIMESTAMP,
  RELEASE_TIMESTAMP,
  getCountdownParts,
  getCountdownState,
  getThreatPercent,
  padTwo,
} from '../src/utils/countdown.ts';

test('getCountdownParts splits 1d 1h 1m 1s accurately', () => {
  assert.deepEqual(getCountdownParts(90061000), {
    d: 1,
    h: 1,
    m: 1,
    s: 1,
    total: 90061,
  });
});

test('getCountdownParts clamps negative durations to zero', () => {
  assert.deepEqual(getCountdownParts(-5000), {
    d: 0,
    h: 0,
    m: 0,
    s: 0,
    total: 0,
  });
});

test('padTwo pads single digits and preserves multi-digit counts', () => {
  assert.equal(padTwo(0), '00');
  assert.equal(padTwo(7), '07');
  assert.equal(padTwo(21), '21');
  assert.equal(padTwo(145), '145');
});

test('getThreatPercent clamps between 0 and 100', () => {
  assert.equal(getThreatPercent(ANNOUNCED_TIMESTAMP - 10_000), 0);
  assert.equal(getThreatPercent(RELEASE_TIMESTAMP + 10_000), 100);

  const midpoint = ANNOUNCED_TIMESTAMP + (RELEASE_TIMESTAMP - ANNOUNCED_TIMESTAMP) / 2;
  assert.ok(Math.abs(getThreatPercent(midpoint) - 50) < 0.0001);
});

test('getCountdownState transitions cleanly between counting, final, and arrived', () => {
  assert.equal(getCountdownState(RELEASE_TIMESTAMP - 11_000).phase, 'counting');
  assert.equal(getCountdownState(RELEASE_TIMESTAMP - 10_000).phase, 'final');
  assert.equal(getCountdownState(RELEASE_TIMESTAMP - 1_000).phase, 'final');
  assert.equal(getCountdownState(RELEASE_TIMESTAMP).phase, 'arrived');
  assert.equal(getCountdownState(RELEASE_TIMESTAMP + 5_000).phase, 'arrived');
});
