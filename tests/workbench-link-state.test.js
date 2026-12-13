import test from 'node:test';
import assert from 'node:assert/strict';
import { parseWorkbenchLink, serializeWorkbenchLink } from '../src/core/workbenchLinkState.js';

const template = Object.freeze({
  schemaVersion: 1,
  experimentId: 'TEST-001',
  experimentVersion: 1,
  title: 'Link fixture',
  candidateId: 'fixture-candidate',
  candidateVersion: '1.0.0',
  seed: 'fixture-seed',
  scaleClass: 'local-use',
  parameters: Object.freeze({
    resolution: 32,
    active: true,
    angles: Object.freeze([0, 15, 30]),
    offsets: Object.freeze([[0, 0, 0], [0.25, -0.25, 0.1]]),
  }),
  tolerances: Object.freeze({ maximumError: 0.01 }),
});

const descriptor = Object.freeze({
  key: 'TEST-001@1',
  layers: Object.freeze([
    Object.freeze({ id: 'truth' }),
    Object.freeze({ id: 'candidate' }),
    Object.freeze({ id: 'samples' }),
  ]),
});

const clone = (value) => JSON.parse(JSON.stringify(value));
const registry = {
  list: () => [descriptor],
  get: (key) => {
    if (key !== descriptor.key) throw new Error('Unknown experiment');
    return descriptor;
  },
  createManifest: (key) => {
    if (key !== descriptor.key) throw new Error('Unknown experiment');
    return clone(template);
  },
  validate: (_key, manifest) => manifest.parameters.resolution < 8 ? ['Resolution too small.'] : [],
};

test('legacy experiment links remain compatible and select the registered default manifest', () => {
  const result = parseWorkbenchLink('?experiment=TEST-001%401', registry);
  assert.equal(result.status, 'legacy-or-default');
  assert.equal(result.key, 'TEST-001@1');
  assert.deepEqual(result.manifest, template);
  assert.equal(result.layers, null);
  assert.equal(result.section, null);
});

test('a complete manifest, evidence-layer set and section coordinate round-trip through one link', () => {
  const manifest = clone(template);
  manifest.parameters.resolution = 48;
  manifest.parameters.angles = [0, 20, 40, 60];
  const search = serializeWorkbenchLink({
    key: 'TEST-001@1',
    manifest,
    layers: ['candidate', 'samples'],
    section: -3.125,
    camera: { yaw: 2.4, pitch: -0.65, zoom: 1.25 },
  }, registry);

  const result = parseWorkbenchLink(search, registry);
  assert.equal(result.status, 'applied');
  assert.equal(result.key, 'TEST-001@1');
  assert.deepEqual(result.manifest, manifest);
  assert.deepEqual(result.layers, ['candidate', 'samples']);
  assert.equal(result.section, -3.125);
  assert.deepEqual(result.camera, { yaw: 2.4, pitch: -0.65, zoom: 1.25 });
});

test('manifest validation runs after structural validation and invalid manifests are rejected atomically', () => {
  const manifest = clone(template);
  manifest.parameters.resolution = 4;
  const search = '?pmlw=1&experiment=TEST-001%401&manifest=' + encodeURIComponent(JSON.stringify(manifest));
  const result = parseWorkbenchLink(search, registry);
  assert.equal(result.status, 'invalid');
  assert.deepEqual(result.manifest, template);
  assert.match(result.errors.join(' '), /Resolution too small/);
});

test('unknown experiment keys and duplicate control parameters are rejected', () => {
  for (const search of [
    '?pmlw=1&experiment=UNKNOWN%401',
    '?pmlw=1&experiment=TEST-001%401&camera=0,0,1&camera=1,0,1',
    '?pmlw=1&experiment=TEST-001%401&experiment=TEST-001%401',
    '?pmlw=1&experiment=TEST-001%401&layers=truth&layers=candidate',
  ]) {
    const result = parseWorkbenchLink(search, registry);
    assert.equal(result.status, 'invalid', search);
    assert.deepEqual(result.manifest, template);
    assert.ok(result.errors.length > 0);
  }
});

test('unsupported versions and versionless state parameters are rejected while versioned state is accepted', () => {
  for (const search of [
    '?pmlw=2&experiment=TEST-001%401',
    '?experiment=TEST-001%401&manifest=%7B%7D',
    '?experiment=TEST-001%401&layers=truth&section=0',
  ]) {
    const result = parseWorkbenchLink(search, registry);
    assert.equal(result.status, 'invalid', search);
  }

  const versionedState = parseWorkbenchLink(
    '?pmlw=1&experiment=TEST-001%401&layers=truth&section=0',
    registry,
  );
  assert.equal(versionedState.status, 'applied');
  assert.deepEqual(versionedState.layers, ['truth']);
  assert.equal(versionedState.section, 0);
});

test('unknown object keys, prototype keys and wrong value types are rejected', () => {
  const unknownKey = clone(template);
  unknownKey.parameters.execute = 'not-allowed';

  const wrongType = clone(template);
  wrongType.parameters.resolution = '48';

  const prototypeKey = '{"schemaVersion":1,"experimentId":"TEST-001","experimentVersion":1,"title":"Link fixture","candidateId":"fixture-candidate","candidateVersion":"1.0.0","seed":"fixture-seed","scaleClass":"local-use","parameters":{"resolution":32,"active":true,"angles":[0,15,30],"offsets":[[0,0,0],[0.25,-0.25,0.1]],"__proto__":{"polluted":true}},"tolerances":{"maximumError":0.01}}';

  for (const manifest of [unknownKey, wrongType]) {
    const search = '?pmlw=1&experiment=TEST-001%401&manifest=' + encodeURIComponent(JSON.stringify(manifest));
    const result = parseWorkbenchLink(search, registry);
    assert.equal(result.status, 'invalid');
  }
  const polluted = parseWorkbenchLink(
    '?pmlw=1&experiment=TEST-001%401&manifest=' + encodeURIComponent(prototypeKey),
    registry,
  );
  assert.equal(polluted.status, 'invalid');
});

test('registered experiment and candidate identity fields cannot be overridden by a link', () => {
  for (const [field, value] of [
    ['experimentId', 'MAT-002'],
    ['experimentVersion', 99],
    ['candidateId', 'unregistered-candidate'],
    ['candidateVersion', '9.9.9'],
    ['title', 'Forged experiment title'],
  ]) {
    const manifest = clone(template);
    manifest[field] = value;
    const search = '?pmlw=1&experiment=TEST-001%401&manifest=' + encodeURIComponent(JSON.stringify(manifest));
    const result = parseWorkbenchLink(search, registry);
    assert.equal(result.status, 'invalid', field);
    assert.deepEqual(result.manifest, template);
  }

  const manifest = clone(template);
  manifest.candidateId = 'unregistered-candidate';
  assert.throws(() => serializeWorkbenchLink({ key: 'TEST-001@1', manifest }, registry), /cannot change registered/);
});

test('oversized, malformed and non-finite manifest payloads are rejected', () => {
  for (const raw of [
    'x'.repeat(8193),
    '{not-json}',
    '{"x":1e999}',
  ]) {
    const result = parseWorkbenchLink(
      '?pmlw=1&experiment=TEST-001%401&manifest=' + encodeURIComponent(raw),
      registry,
    );
    assert.equal(result.status, 'invalid');
  }
});

test('layer lists reject unknown or duplicate IDs but permit an explicit empty set', () => {
  const empty = parseWorkbenchLink('?pmlw=1&experiment=TEST-001%401&layers=', registry);
  const unknown = parseWorkbenchLink('?pmlw=1&experiment=TEST-001%401&layers=truth%2Chidden', registry);
  const duplicate = parseWorkbenchLink('?pmlw=1&experiment=TEST-001%401&layers=truth%2Ctruth', registry);
  assert.equal(empty.status, 'applied');
  assert.deepEqual(empty.layers, []);
  assert.equal(unknown.status, 'invalid');
  assert.equal(duplicate.status, 'invalid');
});

test('Workbench camera pose is finite, bounded and versioned', () => {
  const valid = parseWorkbenchLink('?pmlw=1&experiment=TEST-001%401&camera=2.4%2C-0.65%2C1.25', registry);
  assert.equal(valid.status, 'applied');
  assert.deepEqual(valid.camera, { yaw: 2.4, pitch: -0.65, zoom: 1.25 });

  for (const search of [
    '?pmlw=1&experiment=TEST-001%401&camera=NaN,0,1',
    '?pmlw=1&experiment=TEST-001%401&camera=0,1.5,1',
    '?pmlw=1&experiment=TEST-001%401&camera=0,0,2',
    '?experiment=TEST-001%401&camera=0,0,1',
  ]) {
    assert.equal(parseWorkbenchLink(search, registry).status, 'invalid', search);
  }

  assert.throws(() => serializeWorkbenchLink({
    key: 'TEST-001@1',
    manifest: clone(template),
    camera: { yaw: 0, pitch: 0, zoom: 2 },
  }, registry), /camera pose/i);
});

test('section coordinates must be finite and bounded', () => {
  const valid = parseWorkbenchLink('?pmlw=1&experiment=TEST-001%401&section=-5.25', registry);
  assert.equal(valid.status, 'applied');
  assert.equal(valid.section, -5.25);

  for (const search of [
    '?pmlw=1&experiment=TEST-001%401&section=NaN',
    '?pmlw=1&experiment=TEST-001%401&section=1000001',
  ]) {
    assert.equal(parseWorkbenchLink(search, registry).status, 'invalid');
  }
});

test('serialization rejects invalid manifests and emits canonical sorted layer IDs', () => {
  const manifest = clone(template);
  manifest.parameters.resolution = 48;
  const search = serializeWorkbenchLink({
    key: 'TEST-001@1',
    manifest,
    layers: ['samples', 'candidate'],
    section: 0,
  }, registry);
  assert.ok(search.includes('&layers=candidate%2Csamples&section=0'));

  const invalid = clone(template);
  invalid.parameters.resolution = 4;
  assert.throws(() => serializeWorkbenchLink({
    key: 'TEST-001@1',
    manifest: invalid,
  }, registry), /Resolution too small/);
});
