import { stableHash } from './stable.js';
import { normalizeConfig, runExperiment } from './run.js';

export class ExperimentSession {
  constructor(initialConfig) {
    this.draft = normalizeConfig(initialConfig);
    this.committed = null;
    this.runCount = 0;
    this.viewRevision = 0;
  }

  draftHash() { return stableHash(this.draft); }
  isStale() { return !this.committed || this.draftHash() !== this.committed.draftHash; }

  edit(patch) {
    this.draft = normalizeConfig({ ...this.draft, ...patch });
    return this.draft;
  }

  commit() {
    const result = runExperiment(this.draft);
    this.runCount += 1;
    this.committed = { ...result, sequence: this.runCount, draftHash: this.draftHash() };
    return this.committed;
  }

  touchView() { this.viewRevision += 1; return this.viewRevision; }
}
