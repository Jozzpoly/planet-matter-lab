// @ts-check
import { createCavePlanetTruth } from '../geometry/caveWorldTruth.js';
import { ScalarVertexGrid } from '../surface/ScalarVertexGrid.js';

const length = (v) => Math.hypot(v[0], v[1], v[2]);
const normalize = (v, label) => {
  const magnitude = length(v);
  if (!(magnitude > 1e-10) || !Number.isFinite(magnitude)) throw new Error(`${label} must be non-zero and finite.`);
  return v.map((component) => component / magnitude);
};
const vector = (value, label) => {
  if (!Array.isArray(value) || value.length !== 3 || !value.every(Number.isFinite)) {
    throw new Error(`${label} must contain three finite coordinates.`);
  }
  return [...value];
};

/**
 * Creates a bounded data-backed CAVE-001 specimen. Analytic truth remains a
 * separate reference; the populated Float64 grid is the sampled backend.
 * No mesh is generated here: every visible/collision surface remains a
 * disposable projection to be derived by a later consumer.
 */
export const createCavePlanetSpecimen = (options = {}) => {
  const planetRadius = options.planetRadius ?? 10;
  const chamberRadius = options.chamberRadius ?? 1.4;
  const passageRadius = options.passageRadius ?? 0.5;
  const chamberDistance = options.chamberDistance ?? 7.8;
  const passageEndRadius = options.passageEndRadius ?? 10.7;
  const cellResolution = options.cellResolution ?? 56;
  const halfExtent = options.halfExtent ?? 11;
  const offsetFractions = vector(options.offsetFractions ?? [0, 0, 0], 'Grid offsets');
  const radial = normalize(vector(options.radialDirection ?? [3, 2, 6], 'Radial direction'), 'Radial direction');

  if (!(planetRadius > 0) || !Number.isFinite(planetRadius)) throw new Error('Planet radius must be finite and positive.');
  if (!(chamberRadius > 0) || !Number.isFinite(chamberRadius)) throw new Error('Chamber radius must be finite and positive.');
  if (!(passageRadius > 0) || !Number.isFinite(passageRadius)) throw new Error('Passage radius must be finite and positive.');
  if (!(chamberDistance > 0) || !Number.isFinite(chamberDistance)) throw new Error('Chamber distance must be finite and positive.');
  if (!(passageEndRadius > planetRadius + passageRadius) || !Number.isFinite(passageEndRadius)) {
    throw new Error('Passage end must extend beyond the exterior by more than its radius.');
  }
  if (!Number.isInteger(cellResolution) || cellResolution < 40 || cellResolution > 80) {
    throw new Error('CAVE-001 cell resolution must be an integer from 40 to 80.');
  }
  if (!(halfExtent > planetRadius + 0.25) || !Number.isFinite(halfExtent)) {
    throw new Error('Grid half extent must contain the planet and a positive exterior margin.');
  }
  if (offsetFractions.some((value) => Math.abs(value) > 0.49)) throw new Error('Grid offsets must be within [-0.49, 0.49].');

  const cellSize = (2 * halfExtent) / cellResolution;
  const chamberCenter = radial.map((component) => component * chamberDistance);
  const passageEnd = radial.map((component) => component * passageEndRadius);
  const truth = createCavePlanetTruth({
    planetRadius,
    chamberCenter,
    chamberRadius,
    passageStart: chamberCenter,
    passageEnd,
    passageRadius,
  });
  const grid = new ScalarVertexGrid({
    cellResolution,
    cellSize,
    offsetFractions,
    sampler: truth.sample,
  });

  // Sampling is complete. Future queries use the immutable-by-contract values,
  // not a retained callable sampler or a second live truth evaluation.
  delete grid.sampler;

  const metadata = Object.freeze({
    specimenId: 'CAVE-001',
    specimenVersion: 1,
    truthId: truth.metadata.truthId,
    planetRadius,
    chamberCenter: Object.freeze([...chamberCenter]),
    chamberRadius,
    passageStart: Object.freeze([...chamberCenter]),
    passageEnd: Object.freeze([...passageEnd]),
    passageRadius,
    radialDirection: Object.freeze([...radial]),
    cellResolution,
    vertexResolution: grid.vertexResolution,
    cellSize,
    halfExtent: grid.halfExtent,
    offsetFractions: Object.freeze([...offsetFractions]),
    gridOrigin: Object.freeze({
      x: -grid.halfExtent + offsetFractions[0] * cellSize,
      y: -grid.halfExtent + offsetFractions[1] * cellSize,
      z: -grid.halfExtent + offsetFractions[2] * cellSize,
    }),
    gridMax: Object.freeze({
      x: grid.halfExtent + offsetFractions[0] * cellSize,
      y: grid.halfExtent + offsetFractions[1] * cellSize,
      z: grid.halfExtent + offsetFractions[2] * cellSize,
    }),
    fieldValueSemantics: 'signed-implicit-not-distance',
    fieldSignConvention: 'positive-air-negative-solid',
    samplingMethod: 'uniform-cartesian-vertex-samples-f64',
    meshStatus: 'not-generated',
    gravityStatus: 'not-defined-by-geometry',
  });

  return Object.freeze({ metadata, grid, analyticTruth: truth });
};
