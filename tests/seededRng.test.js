import test from 'node:test';
import assert from 'node:assert/strict';
import { createSeededRng } from '../src/core/math/seededRng.js';

test('seeded RNG repeats the same sequence for the same seed', () => {
  const first = createSeededRng('same-seed');
  const second = createSeededRng('same-seed');
  assert.deepEqual(Array.from({ length: 12 }, () => first()), Array.from({ length: 12 }, () => second()));
});

test('seeded RNG changes sequence when the seed changes', () => {
  const first = createSeededRng('seed-a');
  const second = createSeededRng('seed-b');
  assert.notDeepEqual(Array.from({ length: 8 }, () => first()), Array.from({ length: 8 }, () => second()));
});

test('seeded RNG returns values in the half-open unit interval', () => {
  const rng = createSeededRng('range-test');
  for (let index = 0; index < 1000; index += 1) {
    const value = rng();
    assert.ok(value >= 0 && value < 1);
  }
});
