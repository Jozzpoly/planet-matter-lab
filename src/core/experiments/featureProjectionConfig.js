// @ts-check

import {
  FEATURE_CERTIFICATE_PHASES,
  FEATURE_CERTIFICATE_TRANSFORMS,
} from './featureCertificate.js';
import { FEATURE_PROJECTION_RESOLUTIONS } from './featureProjection.js';
import { hashJson, stableStringify } from '../reports/stableHash.js';

export const FEATURE_PROJECTION_LAB_BUILD = 'feature-projection-lab-v0';

export const FEATURE_PROJECTION_DEFAULTS = Object.freeze({
  kind: 'crease',
  transformId: 'z37-shifted',
  resolution: 24,
  phase: Object.freeze([0, 0, 0]),
});

const finiteNumber = (value) => {
  if (typeof value === 'number') return value;
  if (typeof value !== 'string' || value.trim() === '') return Number.NaN;
  return Number(value);
};

const issue = (severity, code, field, message, details = {}) => Object.freeze({
  severity,
  code,
  field,
  message,
  ...details,
});

export const parseFeatureProjectionDraft = (raw = {}) => Object.freeze({
  kind: String(raw.kind ?? FEATURE_PROJECTION_DEFAULTS.kind),
  transformId: String(raw.transformId ?? FEATURE_PROJECTION_DEFAULTS.transformId),
  resolution: Number(raw.resolution ?? FEATURE_PROJECTION_DEFAULTS.resolution),
  phase: Object.freeze([
    finiteNumber(raw.phase?.[0] ?? raw.phaseX ?? FEATURE_PROJECTION_DEFAULTS.phase[0]),
    finiteNumber(raw.phase?.[1] ?? raw.phaseY ?? FEATURE_PROJECTION_DEFAULTS.phase[1]),
    finiteNumber(raw.phase?.[2] ?? raw.phaseZ ?? FEATURE_PROJECTION_DEFAULTS.phase[2]),
  ]),
});

export const validateFeatureProjectionConfig = (config) => {
  const errors = [];
  const warnings = [];
  if (!['plane', 'crease'].includes(config.kind)) errors.push(issue('error', 'kind-unknown', 'kind', 'Feature kind must be plane or crease.'));
  if (!FEATURE_CERTIFICATE_TRANSFORMS.some((entry) => entry.id === config.transformId)) {
    errors.push(issue('error', 'transform-unknown', 'transformId', 'Unknown frozen feature orientation.'));
  }
  if (!FEATURE_PROJECTION_RESOLUTIONS.includes(config.resolution)) {
    errors.push(issue('error', 'resolution-unsupported', 'resolution', `Resolution must be one of ${FEATURE_PROJECTION_RESOLUTIONS.join(', ')}.`));
  }
  config.phase.forEach((value, index) => {
    const field = `phase${'XYZ'[index]}`;
    if (!Number.isFinite(value)) errors.push(issue('error', 'phase-not-finite', field, 'Grid phase must be a finite number.'));
    else if (Math.abs(value) > 0.49) errors.push(issue('error', 'phase-out-of-domain', field, 'Grid phase must remain in [-0.49, 0.49].', { value }));
  });

  if (FEATURE_CERTIFICATE_PHASES.every((phase) => phase.some((value, index) => Math.abs(value - config.phase[index]) > 1e-12))) {
    warnings.push(issue('warning', 'phase-outside-frozen-sweep', 'phase', 'This phase is valid interactive evidence but lies outside the two frozen projection-sweep phases.'));
  }

  return Object.freeze({ errors: Object.freeze(errors), warnings: Object.freeze(warnings) });
};

export const resolveFeatureProjectionDraft = (raw = {}) => {
  const config = parseFeatureProjectionDraft(raw);
  const validation = validateFeatureProjectionConfig(config);
  const appliedConfig = Object.freeze({
    kind: config.kind,
    transformId: config.transformId,
    resolution: config.resolution,
    phase: Object.freeze([...config.phase]),
  });
  const canonical = stableStringify(appliedConfig);
  return Object.freeze({
    config,
    appliedConfig,
    errors: validation.errors,
    warnings: validation.warnings,
    valid: validation.errors.length === 0,
    canonical,
    hash: hashJson(appliedConfig),
    role: Object.freeze({
      role: 'projection-comparison',
      label: 'Scalar control vs constrained candidate',
    }),
  });
};
