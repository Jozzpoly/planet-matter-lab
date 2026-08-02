// @ts-check

export const GROUNDED_SESSION_STATES = Object.freeze([
  'boot',
  'editing-valid',
  'editing-invalid',
  'queued',
  'computing',
  'committed',
  'error',
]);

const immutableSnapshot = (snapshot) => Object.freeze({ ...snapshot });

export class GroundedExperimentSession {
  constructor({ resolveDraft, execute, onState, now = () => performance.now(), schedule = (callback, delay) => window.setTimeout(callback, delay), cancel = (handle) => window.clearTimeout(handle) }) {
    if (typeof resolveDraft !== 'function') throw new TypeError('GroundedExperimentSession requires resolveDraft.');
    if (typeof execute !== 'function') throw new TypeError('GroundedExperimentSession requires execute.');
    if (typeof onState !== 'function') throw new TypeError('GroundedExperimentSession requires onState.');
    this.resolveDraft = resolveDraft;
    this.execute = execute;
    this.onState = onState;
    this.now = now;
    this.schedule = schedule;
    this.cancel = cancel;
    this.timer = null;
    this.revision = 0;
    this.runSequence = 0;
    this.committed = null;
    this.state = immutableSnapshot({
      status: 'boot',
      revision: 0,
      draft: null,
      committed: null,
      stale: false,
      error: null,
    });
    this.publish(this.state);
  }

  publish(next) {
    if (!GROUNDED_SESSION_STATES.includes(next.status)) throw new Error(`Unknown grounded session state ${next.status}.`);
    this.state = immutableSnapshot(next);
    this.onState(this.state);
  }

  cancelQueued() {
    if (this.timer !== null) {
      this.cancel(this.timer);
      this.timer = null;
    }
  }

  submit(rawDraft, { delay = 140, source = 'input' } = {}) {
    this.cancelQueued();
    const revision = ++this.revision;
    const draft = this.resolveDraft(rawDraft);
    const base = {
      revision,
      source,
      draft,
      committed: this.committed,
      stale: Boolean(this.committed),
      error: null,
    };

    if (!draft.valid) {
      this.publish({ ...base, status: 'editing-invalid' });
      return this.state;
    }

    this.publish({ ...base, status: delay > 0 ? 'queued' : 'editing-valid', stale: Boolean(this.committed && this.committed.configHash !== draft.hash) });
    if (delay > 0) {
      this.timer = this.schedule(() => {
        this.timer = null;
        this.compute(revision, draft, source);
      }, delay);
    } else {
      this.compute(revision, draft, source);
    }
    return this.state;
  }

  compute(revision, draft, source) {
    if (revision !== this.revision) return;
    const previous = this.committed;
    this.publish({
      status: 'computing',
      revision,
      source,
      draft,
      committed: previous,
      stale: Boolean(previous && previous.configHash !== draft.hash),
      error: null,
    });

    const started = this.now();
    try {
      const result = this.execute(draft.appliedConfig);
      if (revision !== this.revision) return;
      const committed = immutableSnapshot({
        runSequence: ++this.runSequence,
        revision,
        source,
        configHash: draft.hash,
        canonicalConfig: draft.canonical,
        appliedConfig: draft.appliedConfig,
        role: draft.role,
        warnings: draft.warnings,
        durationMs: this.now() - started,
        result,
      });
      this.committed = committed;
      this.publish({
        status: 'committed',
        revision,
        source,
        draft,
        committed,
        stale: false,
        error: null,
      });
    } catch (error) {
      if (revision !== this.revision) return;
      this.publish({
        status: 'error',
        revision,
        source,
        draft,
        committed: previous,
        stale: Boolean(previous),
        error: error instanceof Error ? error : new Error(String(error)),
      });
    }
  }

  snapshot() {
    return this.state;
  }

  dispose() {
    this.cancelQueued();
  }
}
