// @ts-check

import {
  STRESS_HALF_EXTENT,
  STRESS_MODES,
  STRESS_PHASES,
  STRESS_RESOLUTIONS,
  STRESS_SCENES,
} from './transitionStress.js';

export const FOUNDATION_GROUNDING_BUILD = 'foundation-grounding-v0';

export const TRANSITION_STRESS_DEFAULTS = Object.freeze({
  scene: 'plane-cut',
  mode: 'transition-slab',
  fineResolution: 32,
  phase: Object.freeze([0, 0, 0]),
  splitOffsetCells: 0,
  radius: 10,
  shellThickness: 3.5,
  featureYawDegrees: 27.5,
  featurePitchDegrees: 13,
  cutOffset: 1.5,
  wedgeOpeningDegrees: 70,
});

export const TRANSITION_STRESS_MODE_ROLES = Object.freeze({
  'full-fine': Object.freeze({ role: 'reference-control', label: 'Reference control' }),
  'naive-split': Object.freeze({ role: 'negative-control', label: 'Negative control' }),
  'transition-slab': Object.freeze({ role: 'candidate', label: 'Candidate' }),
});

export const TRANSITION_STRESS_PARAMETER_SCHEMA = Object.freeze({
  scene: Object.freeze({ kind: 'enum', values: STRESS_SCENES, default: TRANSITION_STRESS_DEFAULTS.scene, affects: 'science' }),
  mode: Object.freeze({ kind: 'enum', values: STRESS_MODES, default: TRANSITION_STRESS_DEFAULTS.mode, affects: 'science' }),
  fineResolution: Object.freeze({ kind: 'enum-number', values: STRESS_RESOLUTIONS, default: TRANSITION_STRESS_DEFAULTS.fineResolution, unit: 'cells/axis', affects: 'science' }),
  radius: Object.freeze({ kind: 'number', min: 3, max: 12.5, step: 0.25, default: TRANSITION_STRESS_DEFAULTS.radius, unit: 'world units', affects: 'science' }),
  phaseX: Object.freeze({ kind: 'number', min: -0.49, max: 0.49, step: 0.01, default: 0, unit: 'fine-cell fraction', affects: 'science' }),
  phaseY: Object.freeze({ kind: 'number', min: -0.49, max: 0.49, step: 0.01, default: 0, unit: 'fine-cell fraction', affects: 'science' }),
  phaseZ: Object.freeze({ kind: 'number', min: -0.49, max: 0.49, step: 0.01, default: 0, unit: 'fine-cell fraction', affects: 'science' }),
  splitOffsetCells: Object.freeze({ kind: 'integer', step: 1, default: 0, unit: 'coarse cells', affects: 'science', appliesToModes: Object.freeze(['naive-split', 'transition-slab']) }),
  featureYawDegrees: Object.freeze({ kind: 'number', min: -180, max: 180, step: 2.5, default: TRANSITION_STRESS_DEFAULTS.featureYawDegrees, unit: 'degrees', affects: 'science', appliesToScenes: Object.freeze(['plane-cut', 'rotated-wedge']) }),
  featurePitchDegrees: Object.freeze({ kind: 'number', min: -80, max: 80, step: 2.5, default: TRANSITION_STRESS_DEFAULTS.featurePitchDegrees, unit: 'degrees', affects: 'science', appliesToScenes: Object.freeze(['plane-cut', 'rotated-wedge']) }),
  cutOffset: Object.freeze({ kind: 'number', min: -12, max: 12, step: 0.25, default: TRANSITION_STRESS_DEFAULTS.cutOffset, unit: 'world units', affects: 'science', appliesToScenes: Object.freeze(['plane-cut', 'rotated-wedge']) }),
  wedgeOpeningDegrees: Object.freeze({ kind: 'number', min: 15, max: 150, step: 2.5, default: TRANSITION_STRESS_DEFAULTS.wedgeOpeningDegrees, unit: 'degrees', affects: 'science', appliesToScenes: Object.freeze(['rotated-wedge']) }),
  shellThickness: Object.freeze({ kind: 'number', min: 0.1, max: 12, step: 0.1, default: TRANSITION_STRESS_DEFAULTS.shellThickness, unit: 'world units', affects: 'science', appliesToScenes: Object.freeze(['shell']) }),
});

const finiteNumber = (value) => {
  if (typeof value === 'number') return value;
  if (typeof value !== 'string' || value.trim() === '') return Number.NaN;
  return Number(value);
};

const integer = (value) => {
  const parsed = finiteNumber(value);
  return Number.isInteger(parsed) ? parsed : parsed;
};

const issue = (severity, code, field, message, details = {}) => Object.freeze({ severity, code, field, message, ...details });

export const deriveSplitOffsetBounds = (fineResolution) => {
  if (!Number.isInteger(fineResolution) || fineResolution < 4 || fineResolution % 4 !== 0) {
    return Object.freeze({ min: 0, max: 0, centre: 0, coarseResolution: Number.NaN });
  }
  const coarseResolution = fineResolution / 2;
  const centre = coarseResolution / 2;
  return Object.freeze({
    min: 1 - centre,
    max: coarseResolution - 2 - centre,
    centre,
    coarseResolution,
  });
};

export const transitionStressApplicability = (config) => Object.freeze({
  splitOffsetCells: config.mode !== 'full-fine',
  featureYawDegrees: config.scene === 'plane-cut' || config.scene === 'rotated-wedge',
  featurePitchDegrees: config.scene === 'plane-cut' || config.scene === 'rotated-wedge',
  cutOffset: config.scene === 'plane-cut' || config.scene === 'rotated-wedge',
  wedgeOpeningDegrees: config.scene === 'rotated-wedge',
  shellThickness: config.scene === 'shell',
  coarseLayer: config.mode !== 'full-fine',
  transitionLayer: config.mode === 'transition-slab',
  transitionCellsLayer: config.mode === 'transition-slab',
  interfacePlaneLayer: config.mode !== 'full-fine',
  exitEvidence: config.mode === 'transition-slab',
});

export const parseTransitionStressDraft = (raw = {}) => Object.freeze({
  scene: String(raw.scene ?? TRANSITION_STRESS_DEFAULTS.scene),
  mode: String(raw.mode ?? TRANSITION_STRESS_DEFAULTS.mode),
  fineResolution: integer(raw.fineResolution ?? TRANSITION_STRESS_DEFAULTS.fineResolution),
  phase: Object.freeze([
    finiteNumber(raw.phase?.[0] ?? raw.phaseX ?? TRANSITION_STRESS_DEFAULTS.phase[0]),
    finiteNumber(raw.phase?.[1] ?? raw.phaseY ?? TRANSITION_STRESS_DEFAULTS.phase[1]),
    finiteNumber(raw.phase?.[2] ?? raw.phaseZ ?? TRANSITION_STRESS_DEFAULTS.phase[2]),
  ]),
  splitOffsetCells: integer(raw.splitOffsetCells ?? TRANSITION_STRESS_DEFAULTS.splitOffsetCells),
  radius: finiteNumber(raw.radius ?? TRANSITION_STRESS_DEFAULTS.radius),
  shellThickness: finiteNumber(raw.shellThickness ?? TRANSITION_STRESS_DEFAULTS.shellThickness),
  featureYawDegrees: finiteNumber(raw.featureYawDegrees ?? TRANSITION_STRESS_DEFAULTS.featureYawDegrees),
  featurePitchDegrees: finiteNumber(raw.featurePitchDegrees ?? TRANSITION_STRESS_DEFAULTS.featurePitchDegrees),
  cutOffset: finiteNumber(raw.cutOffset ?? TRANSITION_STRESS_DEFAULTS.cutOffset),
  wedgeOpeningDegrees: finiteNumber(raw.wedgeOpeningDegrees ?? TRANSITION_STRESS_DEFAULTS.wedgeOpeningDegrees),
});

const stableObject = (value) => {
  if (Array.isArray(value)) return value.map(stableObject);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.keys(value).sort().map((key) => [key, stableObject(value[key])]));
};

export const stableConfigString = (value) => JSON.stringify(stableObject(value));

export const hashConfigString = (text) => {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
};

export const projectAppliedTransitionStressConfig = (config) => {
  const output = {
    scene: config.scene,
    mode: config.mode,
    fineResolution: config.fineResolution,
    phase: [...config.phase],
    radius: config.radius,
  };
  if (config.mode !== 'full-fine') output.splitOffsetCells = config.splitOffsetCells;
  if (config.scene === 'shell') output.shellThickness = config.shellThickness;
  if (config.scene === 'plane-cut' || config.scene === 'rotated-wedge') {
    output.featureYawDegrees = config.featureYawDegrees;
    output.featurePitchDegrees = config.featurePitchDegrees;
    output.cutOffset = config.cutOffset;
  }
  if (config.scene === 'rotated-wedge') output.wedgeOpeningDegrees = config.wedgeOpeningDegrees;
  return Object.freeze(output);
};

export const validateTransitionStressConfig = (config) => {
  const errors = [];
  const warnings = [];
  if (!STRESS_SCENES.includes(config.scene)) errors.push(issue('error', 'scene-unknown', 'scene', 'Unknown stress scene.'));
  if (!STRESS_MODES.includes(config.mode)) errors.push(issue('error', 'mode-unknown', 'mode', 'Unknown comparison mode.'));
  if (!STRESS_RESOLUTIONS.includes(config.fineResolution)) errors.push(issue('error', 'resolution-unsupported', 'fineResolution', `Resolution must be one of ${STRESS_RESOLUTIONS.join(', ')}.`));

  config.phase.forEach((value, index) => {
    if (!Number.isFinite(value)) errors.push(issue('error', 'phase-not-finite', `phase${'XYZ'[index]}`, 'Grid phase must be a finite number.'));
    else if (Math.abs(value) > 0.49) errors.push(issue('error', 'phase-out-of-domain', `phase${'XYZ'[index]}`, 'Grid phase must remain in [-0.49, 0.49].', { value }));
  });

  if (!Number.isFinite(config.radius)) errors.push(issue('error', 'radius-not-finite', 'radius', 'Radius must be a finite number.'));
  else if (config.radius < 3 || config.radius > 12.5) errors.push(issue('error', 'radius-out-of-domain', 'radius', 'Radius must remain in [3, 12.5] world units.', { value: config.radius }));

  const splitBounds = deriveSplitOffsetBounds(config.fineResolution);
  if (config.mode !== 'full-fine') {
    if (!Number.isInteger(config.splitOffsetCells)) errors.push(issue('error', 'split-not-integer', 'splitOffsetCells', 'LOD split must be an integer number of coarse cells.'));
    else if (config.splitOffsetCells < splitBounds.min || config.splitOffsetCells > splitBounds.max) errors.push(issue('error', 'split-out-of-domain', 'splitOffsetCells', `At resolution ${config.fineResolution}, LOD split must remain in [${splitBounds.min}, ${splitBounds.max}].`, { min: splitBounds.min, max: splitBounds.max, value: config.splitOffsetCells }));
  }

  if ((config.scene === 'plane-cut' || config.scene === 'rotated-wedge') && Number.isFinite(config.radius)) {
    if (!Number.isFinite(config.featureYawDegrees) || config.featureYawDegrees < -180 || config.featureYawDegrees > 180) errors.push(issue('error', 'yaw-out-of-domain', 'featureYawDegrees', 'Feature yaw must remain in [-180°, 180°].'));
    if (!Number.isFinite(config.featurePitchDegrees) || config.featurePitchDegrees < -80 || config.featurePitchDegrees > 80) errors.push(issue('error', 'pitch-out-of-domain', 'featurePitchDegrees', 'Feature pitch must remain in [-80°, 80°].'));
    if (!Number.isFinite(config.cutOffset)) errors.push(issue('error', 'cut-not-finite', 'cutOffset', 'Cut offset must be a finite number.'));
    else if (Math.abs(config.cutOffset) >= config.radius) errors.push(issue('error', 'cut-misses-domain', 'cutOffset', 'Cut offset must intersect the sphere: |offset| must be smaller than radius.', { radius: config.radius, value: config.cutOffset }));
    else if (config.fineResolution && config.radius - Math.abs(config.cutOffset) < (2 * STRESS_HALF_EXTENT / config.fineResolution) * 1.5) warnings.push(issue('warning', 'cut-near-tangent', 'cutOffset', 'The exact feature is nearly tangent to the sphere and lies outside the central stress contract.'));
  }

  if (config.scene === 'rotated-wedge') {
    if (!Number.isFinite(config.wedgeOpeningDegrees) || config.wedgeOpeningDegrees < 15 || config.wedgeOpeningDegrees > 150) errors.push(issue('error', 'wedge-opening-out-of-domain', 'wedgeOpeningDegrees', 'Wedge opening must remain in [15°, 150°].'));
  }

  if (config.scene === 'shell' && Number.isFinite(config.radius)) {
    if (!Number.isFinite(config.shellThickness)) errors.push(issue('error', 'shell-not-finite', 'shellThickness', 'Shell thickness must be a finite number.'));
    else if (!(config.shellThickness > 0 && config.shellThickness < config.radius * 2)) errors.push(issue('error', 'shell-out-of-domain', 'shellThickness', 'Shell thickness must be greater than zero and smaller than the sphere diameter.'));
    else if (STRESS_RESOLUTIONS.includes(config.fineResolution)) {
      const coarseCellSize = (4 * STRESS_HALF_EXTENT) / config.fineResolution;
      const thicknessInCoarseCells = config.shellThickness / coarseCellSize;
      if (thicknessInCoarseCells < 1.75) warnings.push(issue('warning', 'shell-below-certified-width', 'shellThickness', `Shell is only ${thicknessInCoarseCells.toFixed(3)} coarse cells thick; topology collapse is an intentional out-of-contract stress case.`, { thicknessInCoarseCells }));
    }
  }

  if (config.fineResolution === 48) warnings.push(issue('warning', 'resolution-outside-frozen-stress-sweep', 'fineResolution', 'Resolution 48 is interactive evidence but is outside the frozen 36-scenario sharp-feature sweep.'));
  if (STRESS_PHASES.every((phase) => phase.some((value, index) => Math.abs(value - config.phase[index]) > 1e-12))) warnings.push(issue('warning', 'phase-outside-frozen-sweep', 'phase', 'This grid phase is interactive evidence outside the two frozen stress-sweep phases.'));

  return Object.freeze({ errors: Object.freeze(errors), warnings: Object.freeze(warnings), splitBounds });
};

export const resolveTransitionStressDraft = (raw = {}) => {
  const config = parseTransitionStressDraft(raw);
  const validation = validateTransitionStressConfig(config);
  const applicability = transitionStressApplicability(config);
  const appliedConfig = projectAppliedTransitionStressConfig(config);
  const canonical = stableConfigString(appliedConfig);
  return Object.freeze({
    config,
    appliedConfig,
    applicability,
    errors: validation.errors,
    warnings: validation.warnings,
    splitBounds: validation.splitBounds,
    canonical,
    hash: hashConfigString(canonical),
    valid: validation.errors.length === 0,
    role: TRANSITION_STRESS_MODE_ROLES[config.mode] ?? Object.freeze({ role: 'unknown', label: 'Unknown' }),
  });
};
