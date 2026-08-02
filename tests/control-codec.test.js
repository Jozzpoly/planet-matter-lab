import test from 'node:test';
import assert from 'node:assert/strict';
import { coerceControlValue, parseNumberList, parseVector3 } from '../src/app/controlCodec.js';

test('control codec parses vectors and numeric lists deterministically', () => {
  assert.deepEqual(parseVector3(['1', '2.5', '-3']), [1, 2.5, -3]);
  assert.deepEqual(parseNumberList('0, 15,30, 45'), [0, 15, 30, 45]);
  assert.equal(coerceControlValue({ type: 'number', integer: true, label: 'n' }, '12.9'), 12);
});
