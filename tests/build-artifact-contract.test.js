import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { access, readFile, rm } from 'node:fs/promises';
import { promisify } from 'node:util';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const execFileAsync = promisify(execFile);
const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const distDirectory = path.join(projectRoot, 'dist');
const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'));

test('production build contains every root-level machine-readable resource advertised by index.html', async () => {
  try {
    await execFileAsync(process.execPath, ['scripts/build.mjs'], { cwd: projectRoot });

    for (const file of ['index.html', 'agent-capabilities.json', 'pml-build.json', 'planet-viewer.html']) {
      await access(path.join(distDirectory, file));
    }

    const [sourceHtml, builtHtml] = await Promise.all([
      readFile(path.join(projectRoot, 'index.html'), 'utf8'),
      readFile(path.join(distDirectory, 'index.html'), 'utf8'),
    ]);
    assert.equal(builtHtml, sourceHtml);
    assert.match(builtHtml, /href="\.\/agent-capabilities\.json"/);

    assert.deepEqual(
      await readJson(path.join(distDirectory, 'agent-capabilities.json')),
      await readJson(path.join(projectRoot, 'agent-capabilities.json')),
      'the built capability map must match the source capability map',
    );
    const sourceCapabilities = await readJson(path.join(projectRoot, 'agent-capabilities.json'));
    const receiptPath = sourceCapabilities.currentEvidenceOverride.nativePackageGate.lastCompletedOwnerReceipt;
    assert.equal(typeof receiptPath, 'string');
    assert.ok(!path.isAbsolute(receiptPath) && !receiptPath.split(/[\\/]/).includes('..'));
    assert.deepEqual(
      await readJson(path.join(distDirectory, receiptPath)),
      await readJson(path.join(projectRoot, receiptPath)),
      'every evidence receipt referenced by the capability map must be available and unchanged in dist',
    );
    assert.deepEqual(
      await readJson(path.join(distDirectory, 'pml-build.json')),
      await readJson(path.join(projectRoot, 'pml-build.json')),
      'the built provenance manifest must match the source manifest',
    );
  } finally {
    await rm(distDirectory, { recursive: true, force: true });
  }
});
