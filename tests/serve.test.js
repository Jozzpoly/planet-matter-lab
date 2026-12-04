import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStaticServer, PROJECT_ROOT } from '../scripts/serve.mjs';

test('local server opens the research index and the feature projection instrument', async () => {
  const server = createStaticServer({ root: PROJECT_ROOT });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });

  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    const indexResponse = await fetch(`${baseUrl}/`);
    assert.equal(indexResponse.status, 200);
    assert.match(indexResponse.headers.get('content-type') ?? '', /^text\/html/);
    assert.match(await indexResponse.text(), /Planet Matter Lab/);

    const projectionResponse = await fetch(`${baseUrl}/feature-projection.html`);
    assert.equal(projectionResponse.status, 200);
    assert.match(await projectionResponse.text(), /Feature Projection Lab/);

    const moduleResponse = await fetch(`${baseUrl}/src/main.js`);
    assert.equal(moduleResponse.status, 200);
    assert.match(moduleResponse.headers.get('content-type') ?? '', /^text\/javascript/);
  } finally {
    server.closeAllConnections?.();
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});

test('local server rejects unsupported methods and private repository internals', async () => {
  const server = createStaticServer({ root: PROJECT_ROOT });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });

  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    const postResponse = await fetch(`${baseUrl}/`, { method: 'POST' });
    assert.equal(postResponse.status, 405);
    assert.match(postResponse.headers.get('allow') ?? '', /GET, HEAD/);

    const gitResponse = await fetch(`${baseUrl}/.git/config`);
    assert.equal(gitResponse.status, 404);

    const missingResponse = await fetch(`${baseUrl}/not-a-real-instrument.html`);
    assert.equal(missingResponse.status, 404);
  } finally {
    server.closeAllConnections?.();
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});
