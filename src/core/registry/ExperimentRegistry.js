// @ts-check
import { cloneValue } from './valuePath.js';
import { createRunRecord, validateRunRecord } from './runRecord.js';

export class ExperimentRegistry {
  constructor() { this.descriptors = new Map(); }

  register(descriptor) {
    const key = `${descriptor.id}@${descriptor.version}`;
    if (descriptor.key !== key) throw new Error(`Descriptor key ${descriptor.key} must equal ${key}.`);
    if (this.descriptors.has(key)) throw new Error(`Experiment ${key} is already registered.`);
    for (const required of ['title', 'category', 'createManifest', 'validateManifest', 'run', 'evidenceKind']) {
      if (!descriptor[required]) throw new Error(`Experiment ${key} is missing ${required}.`);
    }
    if (!Array.isArray(descriptor.metrics) || !descriptor.metrics.length) throw new Error(`Experiment ${key} requires metric definitions.`);
    this.descriptors.set(key, Object.freeze({ ...descriptor }));
    return this;
  }

  list() { return [...this.descriptors.values()].sort((a, b) => a.order - b.order || a.key.localeCompare(b.key)); }

  get(key) {
    const descriptor = this.descriptors.get(key);
    if (!descriptor) throw new Error(`Unknown experiment ${key}.`);
    return descriptor;
  }

  createManifest(key) { return cloneValue(this.get(key).createManifest()); }
  validate(key, manifest) { return [...this.get(key).validateManifest(manifest)]; }

  run(key, manifest) {
    const descriptor = this.get(key);
    const errors = descriptor.validateManifest(manifest);
    if (errors.length) throw new Error(errors.join(' '));
    const rawReport = descriptor.run(cloneValue(manifest));
    const record = createRunRecord(descriptor, rawReport);
    const recordErrors = validateRunRecord(record);
    if (recordErrors.length) throw new Error(recordErrors.join(' '));
    return record;
  }
}
