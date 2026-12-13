import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePlanetViewerLink, serializePlanetViewerLink } from '../src/core/planetViewerLinkState.js';

const metadata = Object.freeze({
  radius: 10,
  tunnelRadius: 4 / 3,
  cellSize: 2 / 3,
  gridOrigin: Object.freeze({ x: -20, y: -20, z: -20 }),
  gridMax: Object.freeze({ x: 20, y: 20, z: 20 }),
});

test('ordinary audit and cache-busting parameters do not change the default specimen', () => {
  const result = parsePlanetViewerLink('?audit=20261206&cacheBust=1', metadata);
  assert.equal(result.status, 'default');
  assert.equal(result.state.mode, 'field');
  assert.equal(result.state.view, 'outside');
  assert.equal(result.state.clipEnabled, false);
});

test('a versioned link restores mode, camera, clipping, wall, side, samples and read-only probe', () => {
  const result = parsePlanetViewerLink(
    '?pml=1&mode=mesh&view=tunnel&clip=on&wall=0.1&end=negative&side=positive&samples=on&probe=1.5%2C0',
    metadata,
  );
  assert.equal(result.status, 'applied');
  assert.deepEqual(result.errors, []);
  assert.equal(result.state.mode, 'mesh');
  assert.equal(result.state.view, 'tunnel');
  assert.equal(result.state.clipEnabled, true);
  assert.equal(result.state.wallPreset, '0.1');
  assert.equal(result.state.end, 'negative');
  assert.equal(result.state.clipX, -Math.sqrt(100 - (4 / 3 + 0.1 * (2 / 3)) ** 2));
  assert.equal(result.state.side, 'positive');
  assert.equal(result.state.showSamples, true);
  assert.deepEqual(result.state.probeYZ, [1.5, 0]);
});

test('custom camera poses round-trip as a complete orbit and pan state', () => {
  const state = {
    mode: 'mesh',
    view: 'custom',
    camera: { yaw: 2.4, pitch: -0.65, distance: 7.25, target: [3.1, 0.4, -2.2] },
    radius: 10,
    clipEnabled: false,
    clipX: 9.724,
    side: 'positive',
    wallPreset: '1.5',
    end: 'negative',
    showSamples: true,
    probeYZ: null,
  };
  const search = serializePlanetViewerLink(state);
  assert.ok(search.includes('&view=custom&camera=2.4%2C-0.65%2C7.25%2C3.1%2C0.4%2C-2.2'));
  const restored = parsePlanetViewerLink(search, metadata);
  assert.equal(restored.status, 'applied');
  assert.equal(restored.state.view, 'custom');
  assert.deepEqual(restored.state.camera, state.camera);
  assert.equal(restored.state.wallPreset, '1.5');
  assert.equal(restored.state.clipEnabled, false);
});

test('custom view requires one valid bounded camera pose', () => {
  for (const search of [
    '?pml=1&view=custom',
    '?pml=1&view=custom&camera=1,0,2,0,0',
    '?pml=1&view=custom&camera=1,1.8,2,0,0,0',
    '?pml=1&view=custom&camera=1,0,200,0,0,0',
    '?pml=1&view=custom&camera=1,0,2,101,0,0',
    '?pml=1&view=outside&camera=1,0,2,0,0,0',
  ]) {
    const result = parsePlanetViewerLink(search, metadata);
    assert.equal(result.status, 'invalid', search);
  }
});


test('a manual world-space clipping coordinate can be linked at either tunnel end', () => {
  const positive = parsePlanetViewerLink('?pml=1&clip=on&x=9.724&side=negative', metadata);
  const negative = parsePlanetViewerLink('?pml=1&clip=on&x=-9.724&side=positive', metadata);
  assert.equal(positive.status, 'applied');
  assert.equal(positive.state.clipX, 9.724);
  assert.equal(negative.status, 'applied');
  assert.equal(negative.state.clipX, -9.724);
});

test('section wall presets preserve the measurement plane independently of render clipping', () => {
  const defaultClip = parsePlanetViewerLink('?pml=1&wall=1.5', metadata);
  const noCap = parsePlanetViewerLink('?pml=1&clip=off&wall=1.5', metadata);
  const visibleCap = parsePlanetViewerLink('?pml=1&clip=on&wall=1.5', metadata);
  assert.equal(defaultClip.status, 'applied');
  assert.equal(defaultClip.state.clipEnabled, false);
  assert.equal(noCap.status, 'applied');
  assert.equal(noCap.state.clipEnabled, false);
  assert.equal(visibleCap.status, 'applied');
  assert.equal(visibleCap.state.clipEnabled, true);
  assert.equal(defaultClip.state.clipX, noCap.state.clipX);
  assert.equal(noCap.state.clipX, visibleCap.state.clipX);
});
test('invalid or ambiguous links are rejected atomically', () => {
  for (const search of [
    '?pml=2&mode=mesh',
    '?pml=1&mode=voxel',
    '?pml=1&mode=mesh&mode=field',
    '?pml=1&wall=2',
    '?pml=1&clip=on&wall=0.5&x=9.8',
    '?pml=1&x=NaN&clip=on',
    '?pml=1&x=9.999&clip=on',
    '?pml=1&probe=1.5%2C0',
    '?pml=1&clip=on&x=9.8&probe=999%2C0',
  ]) {
    const result = parsePlanetViewerLink(search, metadata);
    assert.equal(result.status, 'invalid', search);
    assert.ok(result.errors.length > 0, search);
    assert.equal(result.state.mode, 'field', search);
    assert.equal(result.state.clipEnabled, false, search);
  }
});

test('a valid manual probe remains bound to the selected X clipping plane', () => {
  const result = parsePlanetViewerLink('?pml=1&clip=on&x=-9.86&probe=1.5%2C0', metadata);
  assert.equal(result.status, 'applied');
  assert.deepEqual(result.state.probeYZ, [1.5, 0]);
  assert.equal(result.state.clipX, -9.86);
});

test('serialization produces a deterministic round-trippable wall-preset link', () => {
  const state = {
    mode: 'mesh',
    view: 'outside',
    clipEnabled: true,
    clipX: 9.9,
    side: 'positive',
    wallPreset: '0.5',
    end: 'negative',
    showSamples: true,
    probeYZ: [1.5, 0],
  };
  const search = serializePlanetViewerLink(state);
  assert.equal(
    search,
    '?pml=1&mode=mesh&view=outside&clip=on&side=positive&samples=on&wall=0.5&end=negative&probe=1.5%2C0',
  );
  const restored = parsePlanetViewerLink(search, metadata);
  assert.equal(restored.status, 'applied');
  assert.equal(restored.state.mode, state.mode);
  assert.equal(restored.state.side, state.side);
  assert.equal(restored.state.wallPreset, state.wallPreset);
  assert.equal(restored.state.end, state.end);
  assert.deepEqual(restored.state.probeYZ, state.probeYZ);
});

test('serialization of a manual clipping coordinate does not invent a wall preset', () => {
  const state = {
    mode: 'truth',
    view: 'tunnel',
    clipEnabled: true,
    clipX: -2.123456789,
    side: 'negative',
    wallPreset: null,
    end: 'negative',
    showSamples: false,
    probeYZ: null,
  };
  const search = serializePlanetViewerLink(state);
  assert.ok(search.includes('&x=-2.1234568'));
  assert.ok(!search.includes('wall='));
  const restored = parsePlanetViewerLink(search, metadata);
  assert.equal(restored.status, 'applied');
  assert.equal(restored.state.clipX, -2.1234568);
});
