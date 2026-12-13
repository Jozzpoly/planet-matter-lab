// @ts-check
import { getPath, cloneValue } from './valuePath.js';

export const RUN_RECORD_SCHEMA_VERSION = 1;

const metricValue = (rawMetric) => rawMetric && typeof rawMetric === 'object' && 'value' in rawMetric ? rawMetric.value : rawMetric;

const resolveTolerance = (rawMetric, definition, rawReport) => {
  if (rawMetric && typeof rawMetric === 'object' && 'tolerance' in rawMetric) return rawMetric.tolerance;
  if (definition.tolerancePath) return getPath(rawReport, definition.tolerancePath);
  return undefined;
};

const resolvePass = (rawMetric, value, tolerance, definition) => {
  if (rawMetric && typeof rawMetric === 'object' && typeof rawMetric.pass === 'boolean') return rawMetric.pass;
  if (definition.pass) return definition.pass(value, tolerance);
  if (tolerance === undefined) return undefined;
  if (definition.comparison === 'min') return value >= tolerance;
  if (definition.comparison === 'equal') return value === tolerance;
  return value <= tolerance;
};

export const createRunRecord = (descriptor, rawReport) => {
  const metrics = descriptor.metrics.map((definition) => {
    const rawMetric = getPath(rawReport, definition.path ?? `metrics.${definition.id}`);
    const value = metricValue(rawMetric);
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      throw new Error(`${descriptor.key} metric ${definition.id} is not a finite number.`);
    }
    const tolerance = resolveTolerance(rawMetric, definition, rawReport);
    return Object.freeze({
      id: definition.id,
      label: definition.label ?? rawMetric?.label ?? definition.id,
      value,
      unit: definition.unit ?? rawMetric?.unit ?? '',
      ...(tolerance === undefined ? {} : { tolerance }),
      ...(resolvePass(rawMetric, value, tolerance, definition) === undefined ? {} : { pass: resolvePass(rawMetric, value, tolerance, definition) }),
    });
  });

  const record = {
    schemaVersion: RUN_RECORD_SCHEMA_VERSION,
    experimentKey: descriptor.key,
    experimentId: descriptor.id,
    experimentVersion: descriptor.version,
    title: descriptor.title,
    category: descriptor.category,
    candidateId: rawReport.manifest?.candidateId ?? descriptor.candidateId,
    manifest: cloneValue(rawReport.manifest),
    manifestHash: rawReport.manifestHash,
    reportId: rawReport.reportId,
    durationMs: rawReport.durationMs,
    integrityStatus: rawReport.status,
    candidateAssessment: rawReport.assessment ?? (rawReport.status === 'fail' ? 'fail' : 'neutral'),
    metrics,
    invariantViolations: [...(rawReport.invariantViolations ?? [])],
    failures: [...(rawReport.failures ?? [])],
    steps: cloneValue(rawReport.steps ?? []),
    evidenceKind: descriptor.evidenceKind,
    evidence: rawReport.evidence,
    rawReport,
  };
  return Object.freeze(record);
};

export const validateRunRecord = (record) => {
  const errors = [];
  if (record.schemaVersion !== RUN_RECORD_SCHEMA_VERSION) errors.push('Unsupported run-record schema version.');
  if (!record.experimentKey || !record.reportId || !record.manifestHash) errors.push('Run identity is incomplete.');
  if (!['pass', 'fail'].includes(record.integrityStatus)) errors.push('Integrity status must be pass or fail.');
  if (!['neutral', 'pass', 'warning', 'fail'].includes(record.candidateAssessment)) errors.push('Candidate assessment is invalid.');
  if (!Array.isArray(record.metrics) || record.metrics.length === 0) errors.push('Run record must contain metrics.');
  return errors;
};
