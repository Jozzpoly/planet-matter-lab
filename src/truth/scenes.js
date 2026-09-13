import { dot, length, normalize, sub, transformPointWorldToLocal } from '../core/math.js';
import { TRANSFORMS } from './transforms.js';

const sphereScalar = (p, center, radius) => length(sub(p, center)) - radius;
const cylinderXScalar = (p, center, radius) => Math.hypot(p[1] - center[1], p[2] - center[2]) - radius;
const planeEval = (p, plane) => dot(plane.normal, p) - plane.offset;
const intersect = (...values) => Math.max(...values);
const subtractSolid = (base, ...subtractors) => Math.max(base, ...subtractors.map((v) => -v));

function baseScene(id, version, bounds, scalarLocal, metadata = {}) {
  return { id, version, scalarContractVersion: 1, bounds, scalarLocal, containsLocal: (p) => scalarLocal(p) <= 0, ...metadata };
}

const planeA = { id: 'feature/plane-a', normal: normalize([0.7, 0.25, -0.35]), offset: 0.35 };
const planeB = { id: 'feature/plane-b', normal: normalize([-0.1, 0.85, 0.42]), offset: -0.1 };

const sphere4 = (p) => sphereScalar(p, [0, 0, 0], 4);

const sceneDefs = {
  'TRUTH-001': baseScene('TRUTH-001', 1, 8, (p) => sphere4(p), {
    expectedTopology: { components: 1, genus: 0 }, featurePrimitives: [],
  }),
  'TRUTH-002': baseScene('TRUTH-002', 1, 8, (p) => subtractSolid(sphere4(p), cylinderXScalar(p, [0, 0, 0], 0.85)), {
    expectedTopology: { components: 1, genus: 1 }, featurePrimitives: [],
  }),
  'TRUTH-003': baseScene('TRUTH-003', 1, 8, (p) => intersect(sphere4(p), 3.35 - length(p)), {
    expectedTopology: { components: 2, genus: 0 }, featurePrimitives: [],
  }),
  'TRUTH-004': baseScene('TRUTH-004', 1, 8, (p) => subtractSolid(
    sphere4(p), sphereScalar(p, [-1.3, 0.4, 0.2], 0.72), sphereScalar(p, [1.2, -0.5, -0.1], 0.68),
  ), { expectedTopology: { components: 3, genus: 0 }, featurePrimitives: [] }),
  'TRUTH-005': baseScene('TRUTH-005', 1, 8, (p) => intersect(sphere4(p), planeEval(p, planeA)), {
    expectedTopology: { components: 1, genus: 0 }, featurePrimitives: [planeA],
  }),
  'TRUTH-006': baseScene('TRUTH-006', 1, 8, (p) => intersect(sphere4(p), planeEval(p, planeA), planeEval(p, planeB)), {
    expectedTopology: { components: 1, genus: 0 }, featurePrimitives: [planeA, planeB],
    featureRelations: [{ id: 'feature/crease-ab', kind: 'crease', surfaceIds: [planeA.id, planeB.id] }],
  }),
  'TRUTH-007': baseScene('TRUTH-007', 1, 8, (p) => subtractSolid(
    sphere4(p),
    sphereScalar(p, [-1.8, 0.2, 0.1], 0.85),
    sphereScalar(p, [0, 0, 0], 0.72),
    sphereScalar(p, [1.6, -0.35, 0.25], 0.92),
  ), {
    expectedTopology: { components: 4, genus: 0 },
    operations: [
      { id: 'op/sub-1', kind: 'subtract-sphere', center: [-1.8, 0.2, 0.1], radius: 0.85 },
      { id: 'op/sub-2', kind: 'subtract-sphere', center: [0, 0, 0], radius: 0.72 },
      { id: 'op/sub-3', kind: 'subtract-sphere', center: [1.6, -0.35, 0.25], radius: 0.92 },
    ],
    featurePrimitives: [],
  }),
};

export function getTruthScene(sceneId, transformId = 'identity') {
  const definition = sceneDefs[sceneId];
  const transform = TRANSFORMS[transformId];
  if (!definition) throw new Error(`unknown truth scene ${sceneId}`);
  if (!transform) throw new Error(`unknown transform ${transformId}`);
  const toLocal = (pointWorld) => transformPointWorldToLocal(pointWorld, transform);
  return {
    ...definition,
    transform,
    contains(pointWorld) { return definition.containsLocal(toLocal(pointWorld)); },
    scalar(pointWorld) { return definition.scalarLocal(toLocal(pointWorld)); },
  };
}

export const TRUTH_SCENE_IDS = Object.freeze(Object.keys(sceneDefs));
