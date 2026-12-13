import test from 'node:test';
import assert from 'node:assert/strict';
import { hashJson, stableStringify } from '../src/core/reports/stableHash.js';

test('stable JSON hashing sorts object keys recursively', () => {
  const first = { z: 2, a: { y: 1, b: true } };
  const second = { a: { b: true, y: 1 }, z: 2 };
  assert.equal(stableStringify(first), stableStringify(second));
  assert.equal(hashJson(first), hashJson(second));
});

test('stable JSON hashing changes when values change', () => {
  assert.notEqual(hashJson({ value: 1 }), hashJson({ value: 2 }));
});
