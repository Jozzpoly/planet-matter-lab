import assert from 'node:assert/strict';
import test from 'node:test';

import { GroundedExperimentSession } from '../src/playground/GroundedExperimentSession.js';

const draft = (hash, valid = true) => Object.freeze({
  valid,
  hash,
  canonical: JSON.stringify({ hash }),
  appliedConfig: Object.freeze({ hash }),
  errors: valid ? Object.freeze([]) : Object.freeze([{ code: 'invalid', field: 'x', message: 'invalid' }]),
  warnings: Object.freeze([]),
  role: Object.freeze({ role: 'candidate', label: 'Candidate' }),
});

const makeHarness = () => {
  let clock = 0;
  let nextHandle = 1;
  const tasks = new Map();
  const states = [];
  const session = new GroundedExperimentSession({
    resolveDraft: (raw) => draft(raw.hash, raw.valid),
    execute: (config) => ({ computedFrom: config.hash }),
    onState: (state) => states.push(state),
    now: () => ++clock,
    schedule: (callback) => { const handle = nextHandle++; tasks.set(handle, callback); return handle; },
    cancel: (handle) => tasks.delete(handle),
  });
  return {
    session,
    states,
    flush(handle = [...tasks.keys()][0]) {
      const callback = tasks.get(handle);
      assert.ok(callback, `missing scheduled task ${handle}`);
      tasks.delete(handle);
      callback();
    },
    taskCount: () => tasks.size,
  };
};

test('first valid draft becomes an immutable committed run', () => {
  const harness = makeHarness();
  harness.session.submit({ hash: 'a', valid: true }, { delay: 0, source: 'test' });
  const state = harness.session.snapshot();
  assert.equal(state.status, 'committed');
  assert.equal(state.committed.runSequence, 1);
  assert.equal(state.committed.configHash, 'a');
  assert.deepEqual(state.committed.result, { computedFrom: 'a' });
  assert.equal(state.stale, false);
  assert.ok(Object.isFrozen(state.committed));
});

test('invalid draft preserves and explicitly freezes the last committed run', () => {
  const harness = makeHarness();
  harness.session.submit({ hash: 'a', valid: true }, { delay: 0 });
  const committed = harness.session.committed;
  harness.session.submit({ hash: 'invalid', valid: false }, { delay: 0 });
  const state = harness.session.snapshot();
  assert.equal(state.status, 'editing-invalid');
  assert.equal(state.committed, committed);
  assert.equal(state.committed.runSequence, 1);
  assert.equal(state.stale, true);
  assert.equal(harness.session.runSequence, 1);
});

test('recovery from invalid input creates exactly one new committed run', () => {
  const harness = makeHarness();
  harness.session.submit({ hash: 'a', valid: true }, { delay: 0 });
  harness.session.submit({ hash: 'bad', valid: false }, { delay: 0 });
  harness.session.submit({ hash: 'b', valid: true }, { delay: 0 });
  const state = harness.session.snapshot();
  assert.equal(state.status, 'committed');
  assert.equal(state.committed.runSequence, 2);
  assert.equal(state.committed.configHash, 'b');
  assert.equal(harness.session.runSequence, 2);
});

test('newer queued draft cancels older work before it computes', () => {
  const harness = makeHarness();
  harness.session.submit({ hash: 'a', valid: true }, { delay: 100 });
  assert.equal(harness.taskCount(), 1);
  harness.session.submit({ hash: 'b', valid: true }, { delay: 100 });
  assert.equal(harness.taskCount(), 1);
  harness.flush();
  const state = harness.session.snapshot();
  assert.equal(state.status, 'committed');
  assert.equal(state.committed.configHash, 'b');
  assert.equal(state.committed.runSequence, 1);
});

test('queued and computing states retain prior evidence as stale without replacing it', () => {
  const harness = makeHarness();
  harness.session.submit({ hash: 'a', valid: true }, { delay: 0 });
  harness.session.submit({ hash: 'b', valid: true }, { delay: 100 });
  const queued = harness.session.snapshot();
  assert.equal(queued.status, 'queued');
  assert.equal(queued.committed.configHash, 'a');
  assert.equal(queued.stale, true);
  harness.flush();
  assert.equal(harness.session.snapshot().committed.configHash, 'b');
});

test('runtime error preserves the previous committed run and exposes error state', () => {
  let executions = 0;
  const states = [];
  const session = new GroundedExperimentSession({
    resolveDraft: (raw) => draft(raw.hash, true),
    execute: (config) => {
      executions += 1;
      if (config.hash === 'bad') throw new Error('boom');
      return { computedFrom: config.hash };
    },
    onState: (state) => states.push(state),
    now: () => executions,
    schedule: (callback) => { callback(); return 1; },
    cancel: () => {},
  });
  session.submit({ hash: 'a' }, { delay: 0 });
  session.submit({ hash: 'bad' }, { delay: 0 });
  const state = session.snapshot();
  assert.equal(state.status, 'error');
  assert.equal(state.committed.configHash, 'a');
  assert.equal(state.stale, true);
  assert.equal(state.error.message, 'boom');
});
