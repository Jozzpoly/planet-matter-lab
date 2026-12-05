import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('every fragment shader that samples the 3D field declares sampler precision', async () => {
  const source = await readFile(new URL('../src/render/PlanetVolumeViewport.js', import.meta.url), 'utf8');
  const fragments = [...source.matchAll(/const (\\w+_FRAGMENT) = `([\\s\\S]*?)`;/g)];
  const samplingFragments = fragments.filter(([, , shader]) => /\\bsampler3D\\b/.test(shader));

  assert.deepEqual(
    samplingFragments.map(([ , name ]) => name).sort(),
    ['CAP_FRAGMENT', 'RAY_FRAGMENT'],
  );

  for (const [ , name, shader ] of samplingFragments) {
    assert.match(shader, /precision highp sampler3D;/, name + ' must declare sampler3D precision');
    assert.match(shader, /uniform sampler3D uField;/, name + ' must retain the 3D field binding');
  }
});
