// @ts-check
import { ExperimentRegistry } from './ExperimentRegistry.js';
import { DEFAULT_GEO001_MANIFEST, cloneGeo001Manifest, runGeo001, validateGeo001Manifest } from '../experiments/geo001.js';
import { DEFAULT_GEO002_MANIFEST, cloneGeo002Manifest, runGeo002, validateGeo002Manifest } from '../experiments/geo002.js';
import { DEFAULT_GEO003_MANIFEST, runGeo003 } from '../experiments/geo003.js';
import { DEFAULT_MAT001_MANIFEST, runMat001 } from '../experiments/mat001.js';
import { DEFAULT_MAT002_MANIFEST, cloneMat002Manifest, runMat002, validateMat002Manifest } from '../experiments/mat002.js';
import { DEFAULT_CAR001_MANIFEST, cloneCar001Manifest, runCar001, validateCar001Manifest } from '../experiments/car001.js';
import { DEFAULT_CAR002_MANIFEST, cloneCar002Manifest, runCar002, validateCar002Manifest } from '../experiments/car002.js';
import { DEFAULT_SUR001_MANIFEST, cloneSur001Manifest, runSur001, validateSur001Manifest } from '../experiments/sur001.js';
import { DEFAULT_SUR002_MANIFEST, cloneSur002Manifest, runSur002, validateSur002Manifest } from '../experiments/sur002.js';
import { DEFAULT_TOP001_MANIFEST, cloneTop001Manifest, runTop001, validateTop001Manifest } from '../experiments/top001.js';
import { DEFAULT_TOP002_MANIFEST, cloneTop002Manifest, runTop002, validateTop002Manifest } from '../experiments/top002.js';
import { DEFAULT_TOP003_MANIFEST, cloneTop003Manifest, runTop003, validateTop003Manifest } from '../experiments/top003.js';
import { DEFAULT_TOP004_MANIFEST, cloneTop004Manifest, runTop004, validateTop004Manifest } from '../experiments/top004.js';
import { DEFAULT_TOP005_MANIFEST, cloneTop005Manifest, runTop005, validateTop005Manifest } from '../experiments/top005.js';
import { DEFAULT_TOP006_MANIFEST, cloneTop006Manifest, runTop006, validateTop006Manifest } from '../experiments/top006.js';

const cloneManifest = (manifest) => ({ ...manifest, parameters: { ...manifest.parameters }, tolerances: { ...manifest.tolerances } });
const numberControl = (section, label, path, options = {}) => ({ section, label, path, type: 'number', ...options });
const common = (id, version, title, category, order, candidateId, evidenceKind) => ({ key: `${id}@${version}`, id, version, title, category, order, candidateId, evidenceKind });

export const experimentRegistry = new ExperimentRegistry()
  .register({
    ...common('GEO-001', 1, 'Analytic sphere sampling', 'Geometry controls', 10, 'analytic-sphere-truth', 'sphere-samples'),
    summary: 'Analytic signed-distance and normal reference for later discretized candidates.',
    createManifest: () => cloneGeo001Manifest(DEFAULT_GEO001_MANIFEST), validateManifest: validateGeo001Manifest, run: runGeo001,
    controls: [numberControl('Truth body', 'Sphere radius', 'parameters.radius', { min: 0.1, step: 0.1, unit: 'wu' }), numberControl('Truth body', 'Sample count', 'parameters.sampleCount', { min: 16, max: 100000, step: 16, integer: true }), numberControl('Truth body', 'Radial jitter', 'parameters.radialJitter', { min: 0, step: 0.05, unit: 'wu' })],
    layers: [{ id: 'truthSurface', label: 'truth surface', default: true }, { id: 'samples', label: 'samples', default: true }, { id: 'normals', label: 'normals', default: false }, { id: 'axes', label: 'axes', default: true }],
    metrics: [
      { id: 'meanSignedDistanceError', label: 'Mean signed-distance error', unit: 'wu' },
      { id: 'maxSignedDistanceError', label: 'Maximum signed-distance error', unit: 'wu' },
      { id: 'maxNormalAngleRadians', label: 'Maximum normal-angle error', unit: 'rad' },
      { id: 'analyticVolume', label: 'Analytic sphere volume', unit: 'wu³' },
      { id: 'sampleCount', label: 'Sample count', unit: 'samples' },
    ],
  })
  .register({
    ...common('GEO-002', 1, 'Great-circle closure', 'Geometry controls', 20, 'analytic-great-circle', 'great-circle'),
    summary: 'A global-space geodesic control that closes one full orbit without patch transitions.',
    createManifest: () => cloneGeo002Manifest(DEFAULT_GEO002_MANIFEST), validateManifest: validateGeo002Manifest, run: runGeo002,
    controls: [numberControl('Path', 'Sphere radius', 'parameters.radius', { min: 0.1, step: 0.1, unit: 'wu' }), numberControl('Path', 'Segment count', 'parameters.segmentCount', { min: 8, max: 100000, step: 8, integer: true }), { section: 'Path', label: 'Rotation axis', path: 'parameters.axis', type: 'vector3', step: 0.01 }],
    layers: [{ id: 'truthSurface', label: 'truth surface', default: true }, { id: 'path', label: 'great-circle path', default: true }, { id: 'axes', label: 'axes', default: true }],
    metrics: [
      { id: 'closureError', label: 'Full-orbit closure error', unit: 'wu', tolerancePath: 'manifest.tolerances.closureError' },
      { id: 'maxRadialError', label: 'Maximum radial drift', unit: 'wu', tolerancePath: 'manifest.tolerances.maxRadialError' },
      { id: 'relativeLengthError', label: 'Relative length error', unit: 'ratio', tolerancePath: 'manifest.tolerances.relativeLengthError' },
      { id: 'segmentCount', label: 'Segment count', unit: 'segments' },
    ],
  })
  .register({
    ...common('GEO-003', 1, 'Local-frame round trip', 'Geometry controls', 30, 'stable-tangent-frame', 'frame-cloud'),
    summary: 'Tests local frames as numerical projections on one global planet, including pole cases.',
    createManifest: () => cloneManifest(DEFAULT_GEO003_MANIFEST),
    validateManifest: (manifest) => {
      const p = manifest.parameters; const errors = [];
      if (!(p.radius > 0)) errors.push('Radius must be positive.');
      if (!Number.isInteger(p.sampleCount) || p.sampleCount < 4 || p.sampleCount > 100000) errors.push('Sample count must be an integer from 4 to 100000.');
      if (!(p.localSpan > 0)) errors.push('Local span must be positive.');
      return errors;
    },
    run: runGeo003,
    controls: [numberControl('Cross-scale frame', 'Planet radius', 'parameters.radius', { min: 1, step: 1000, unit: 'wu' }), numberControl('Cross-scale frame', 'Sample count', 'parameters.sampleCount', { min: 4, max: 100000, integer: true, step: 4 }), numberControl('Cross-scale frame', 'Local span', 'parameters.localSpan', { min: 0.001, step: 1, unit: 'wu' })],
    layers: [{ id: 'truthSurface', label: 'planet reference', default: true }, { id: 'frames', label: 'local frames', default: true }, { id: 'axes', label: 'global axes', default: false }],
    metrics: [
      { id: 'maxRoundTripError', label: 'Maximum round-trip error', unit: 'wu', tolerancePath: 'manifest.tolerances.maxRoundTripError' },
      { id: 'maxOrthogonalityError', label: 'Maximum orthogonality error', unit: 'ratio', tolerancePath: 'manifest.tolerances.maxOrthogonalityError' },
      { id: 'maxDeterminantError', label: 'Maximum handedness error', unit: 'ratio', tolerancePath: 'manifest.tolerances.maxDeterminantError' },
      { id: 'sampleCount', label: 'Frame sample count', unit: 'frames' },
    ],
  })
  .register({
    ...common('MAT-001', 1, 'Authoritative ownership transfer', 'Matter controls', 40, 'transactional-ownership-ledger', 'ownership-ledger'),
    summary: 'Transfers static matter to fragment and granular states without duplicate ownership.',
    createManifest: () => cloneManifest(DEFAULT_MAT001_MANIFEST),
    validateManifest: (manifest) => { const { initialMass, extractedMass, granularMass } = manifest.parameters; return initialMass > extractedMass && extractedMass > granularMass && granularMass > 0 ? [] : ['Mass sequence must satisfy initial > extracted > granular > 0.']; },
    run: runMat001,
    controls: [numberControl('Matter transfer', 'Initial mass', 'parameters.initialMass', { min: 0.001, step: 1, unit: 'mass' }), numberControl('Matter transfer', 'Extracted mass', 'parameters.extractedMass', { min: 0.001, step: 0.5, unit: 'mass' }), numberControl('Matter transfer', 'Granular mass', 'parameters.granularMass', { min: 0.001, step: 0.5, unit: 'mass' })],
    layers: [],
    metrics: [
      { id: 'initialMass', label: 'Initial mass', unit: 'mass' }, { id: 'finalMass', label: 'Final mass', unit: 'mass' },
      { id: 'massError', label: 'Mass error', unit: 'mass', tolerancePath: 'manifest.tolerances.massError' },
      { id: 'materialError', label: 'Material error', unit: 'mass', tolerancePath: 'manifest.tolerances.materialError' },
      { id: 'ownershipViolations', label: 'Ownership violations', unit: 'count', tolerancePath: 'manifest.tolerances.ownershipViolations', comparison: 'equal' },
      { id: 'batchCount', label: 'Authoritative batches', unit: 'batches' },
    ],
  })
  .register({
    ...common('MAT-002', 1, 'Recoverable ownership transactions', 'Matter controls', 50, 'write-ahead-ownership-ledger', 'ownership-recovery'),
    summary: 'Simulates crashes before and after batch application, then replays durable transaction intent exactly once.',
    createManifest: () => cloneMat002Manifest(DEFAULT_MAT002_MANIFEST), validateManifest: validateMat002Manifest, run: runMat002,
    controls: [numberControl('Recovery scenarios', 'Initial mass', 'parameters.initialMass', { min: 0.001, step: 1, unit: 'mass' }), numberControl('Recovery scenarios', 'Transfer mass', 'parameters.transferMass', { min: 0.001, step: 0.5, unit: 'mass' })],
    layers: [],
    metrics: [
      { id: 'scenarioCount', label: 'Crash scenarios', unit: 'scenarios' }, { id: 'recoveryCommitCount', label: 'Recovered commits', unit: 'transactions' },
      { id: 'maxMassError', label: 'Maximum mass error', unit: 'mass', tolerancePath: 'manifest.tolerances.massError' },
      { id: 'maxCompositionError', label: 'Maximum material error', unit: 'mass', tolerancePath: 'manifest.tolerances.materialError' },
      { id: 'ownershipViolations', label: 'Ownership violations', unit: 'count', tolerancePath: 'manifest.tolerances.ownershipViolations', comparison: 'equal' },
      { id: 'unresolvedCommitting', label: 'Unresolved committing transactions', unit: 'count', tolerancePath: 'manifest.tolerances.unresolvedCommitting', comparison: 'equal' },
      { id: 'idempotentRecoveryMassDelta', label: 'Repeated recovery mass delta', unit: 'mass', tolerancePath: 'manifest.tolerances.massError' },
    ],
  })
  .register({
    ...common('CAR-001', 1, 'Cartesian sphere volume baseline', 'Volume candidates', 60, 'uniform-cartesian-cell-center', 'cartesian-slice'),
    summary: 'First raw cubic-cell representation of analytic planetary matter, including grid-phase sensitivity.',
    createManifest: () => cloneCar001Manifest(DEFAULT_CAR001_MANIFEST), validateManifest: validateCar001Manifest, run: runCar001,
    controls: [
      numberControl('Volume grid', 'Sphere radius', 'parameters.radius', { min: 0.1, step: 0.5, unit: 'wu' }), numberControl('Volume grid', 'Resolution', 'parameters.resolution', { min: 12, max: 128, step: 2, integer: true }), numberControl('Volume grid', 'Padding cells', 'parameters.paddingCells', { min: 2, max: 32, step: 1, integer: true }), numberControl('Volume grid', 'Chunk size', 'parameters.chunkSize', { min: 2, max: 64, step: 1, integer: true }),
      { section: 'Volume grid', label: 'Grid offset', path: 'parameters.offsetFractions', type: 'vector3', step: 0.05 },
      { section: 'Evidence slice', label: 'Slice axis', path: 'parameters.sliceAxis', type: 'select', options: ['x', 'y', 'z'] }, numberControl('Evidence slice', 'Slice index', 'parameters.sliceIndex', { min: 0, maxPath: 'parameters.resolution', step: 1, integer: true }),
      { section: 'Phase suite', label: 'Run phase suite', path: 'parameters.runPhaseSuite', type: 'boolean' },
    ],
    layers: [{ id: 'analyticBoundary', label: 'analytic boundary', default: true }, { id: 'cells', label: 'occupied cells', default: true }, { id: 'boundaryCells', label: 'boundary cells', default: true }, { id: 'grid', label: 'cell grid', default: true }, { id: 'chunks', label: 'chunk boundaries', default: true }],
    metrics: [
      { id: 'relativeVolumeError', label: 'Relative volume error', unit: 'ratio', tolerancePath: 'manifest.tolerances.relativeVolumeError' },
      { id: 'relativeSurfaceAreaError', label: 'Euclidean surface error', unit: 'ratio' },
      { id: 'relativeCartesianMetricError', label: 'Cartesian L1 surface error', unit: 'ratio' },
      { id: 'maxBoundaryDistanceCells', label: 'Maximum boundary depth', unit: 'cells', tolerancePath: 'manifest.tolerances.maxBoundaryDistanceCells' },
      { id: 'phaseVolumeSpread', label: 'Grid-phase volume spread', unit: 'ratio', tolerancePath: 'manifest.tolerances.phaseVolumeSpread' },
      { id: 'occupiedCount', label: 'Occupied cells', unit: 'cells' }, { id: 'boundaryCellCount', label: 'Boundary cells', unit: 'cells' }, { id: 'cellSize', label: 'Cell size', unit: 'wu' },
    ],
  })
  .register({
    ...common('CAR-002', 1, 'Rotated sharp-cube anisotropy', 'Volume candidates', 70, 'uniform-cartesian-cell-center', 'cartesian-slice'),
    summary: 'Rotates one exact sharp solid against a cubic lattice and measures orientation-dependent volume and face area.',
    createManifest: () => cloneCar002Manifest(DEFAULT_CAR002_MANIFEST), validateManifest: validateCar002Manifest, run: runCar002,
    controls: [numberControl('Sharp solid', 'Cube side length', 'parameters.sideLength', { min: 0.1, step: 0.5, unit: 'wu' }), numberControl('Volume grid', 'Resolution', 'parameters.resolution', { min: 16, max: 128, step: 2, integer: true }), numberControl('Volume grid', 'Padding cells', 'parameters.paddingCells', { min: 2, max: 32, step: 1, integer: true }), numberControl('Volume grid', 'Chunk size', 'parameters.chunkSize', { min: 2, max: 64, step: 1, integer: true }), { section: 'Orientation suite', label: 'Angles', path: 'parameters.anglesDegrees', type: 'numberList', step: 1 }, numberControl('Orientation suite', 'Evidence angle', 'parameters.evidenceAngleDegrees', { step: 1, unit: 'deg' }), { section: 'Evidence slice', label: 'Slice axis', path: 'parameters.sliceAxis', type: 'select', options: ['x', 'y', 'z'] }],
    layers: [{ id: 'analyticBoundary', label: 'analytic cross-section', default: true }, { id: 'cells', label: 'occupied cells', default: true }, { id: 'boundaryCells', label: 'boundary cells', default: true }, { id: 'grid', label: 'cell grid', default: true }, { id: 'chunks', label: 'chunk boundaries', default: true }],
    metrics: [
      { id: 'maximumRelativeVolumeError', label: 'Maximum relative volume error', unit: 'ratio', tolerancePath: 'manifest.tolerances.maximumRelativeVolumeError' },
      { id: 'volumeOrientationSpread', label: 'Volume orientation spread', unit: 'ratio', tolerancePath: 'manifest.tolerances.volumeOrientationSpread' },
      { id: 'maximumRelativeSurfaceAreaError', label: 'Maximum Euclidean surface error', unit: 'ratio' },
      { id: 'maximumRelativeCartesianMetricError', label: 'Maximum Cartesian L1 metric error', unit: 'ratio' },
      { id: 'surfaceOrientationSpread', label: 'Surface orientation spread', unit: 'ratio' },
      { id: 'orientationCount', label: 'Orientations tested', unit: 'orientations' },
    ],
  })
  .register({
    ...common('SUR-001', 1, 'Smooth sphere isosurface baseline', 'Surface candidates', 80, 'cartesian-marching-tetrahedra', 'triangle-mesh'),
    summary: 'Tests whether a non-authoritative reconstructed surface removes cubic L1 bias for smooth Euclidean geometry.',
    createManifest: () => cloneSur001Manifest(DEFAULT_SUR001_MANIFEST), validateManifest: validateSur001Manifest, run: runSur001,
    controls: [
      numberControl('Truth body', 'Sphere radius', 'parameters.radius', { min: 0.1, step: 0.5, unit: 'wu' }),
      numberControl('Scalar grid', 'Cells per axis', 'parameters.cellResolution', { min: 10, max: 96, step: 2, integer: true }),
      numberControl('Scalar grid', 'Padding cells', 'parameters.paddingCells', { min: 2, max: 20, step: 1, integer: true }),
      { section: 'Scalar grid', label: 'Grid offset', path: 'parameters.offsetFractions', type: 'vector3', step: 0.05 },
      { section: 'Phase suite', label: 'Run phase suite', path: 'parameters.runPhaseSuite', type: 'boolean' },
    ],
    layers: [{ id: 'truthSurface', label: 'analytic truth', default: true }, { id: 'meshFill', label: 'reconstructed fill', default: true }, { id: 'meshWireframe', label: 'triangle wireframe', default: true }, { id: 'axes', label: 'global axes', default: false }],
    metrics: [
      { id: 'relativeVolumeError', label: 'Relative volume error', unit: 'ratio', tolerancePath: 'manifest.tolerances.relativeVolumeError' },
      { id: 'relativeSurfaceAreaError', label: 'Relative surface-area error', unit: 'ratio', tolerancePath: 'manifest.tolerances.relativeSurfaceAreaError' },
      { id: 'maxTruthDistanceCells', label: 'Maximum truth distance', unit: 'cells', tolerancePath: 'manifest.tolerances.maxTruthDistanceCells' },
      { id: 'meanNormalErrorRadians', label: 'Mean normal error', unit: 'rad', tolerancePath: 'manifest.tolerances.meanNormalErrorRadians' },
      { id: 'phaseAreaSpread', label: 'Grid-phase area spread', unit: 'ratio', tolerancePath: 'manifest.tolerances.phaseAreaSpread' },
      { id: 'triangleCount', label: 'Triangle count', unit: 'count' },
      { id: 'boundaryEdgeCount', label: 'Boundary edges', unit: 'count', tolerancePath: 'manifest.tolerances.boundaryEdgeCount', comparison: 'equal' },
      { id: 'nonManifoldEdgeCount', label: 'Non-manifold edges', unit: 'count', tolerancePath: 'manifest.tolerances.nonManifoldEdgeCount', comparison: 'equal' },
    ],
  })
  .register({
    ...common('SUR-002', 1, 'Sharp cube isosurface reconstruction', 'Surface candidates', 90, 'cartesian-marching-tetrahedra', 'triangle-mesh'),
    summary: 'Measures whether smooth isosurface reconstruction preserves exact planes and sharp edges under rotation.',
    createManifest: () => cloneSur002Manifest(DEFAULT_SUR002_MANIFEST), validateManifest: validateSur002Manifest, run: runSur002,
    controls: [
      numberControl('Truth solid', 'Cube side length', 'parameters.sideLength', { min: 0.1, step: 0.5, unit: 'wu' }),
      numberControl('Scalar grid', 'Cells per axis', 'parameters.cellResolution', { min: 12, max: 80, step: 2, integer: true }),
      numberControl('Scalar grid', 'Padding cells', 'parameters.paddingCells', { min: 2, max: 20, step: 1, integer: true }),
      { section: 'Orientation suite', label: 'Angles', path: 'parameters.anglesDegrees', type: 'numberList', step: 1 },
      numberControl('Orientation suite', 'Evidence angle', 'parameters.evidenceAngleDegrees', { step: 1, unit: 'deg' }),
    ],
    layers: [{ id: 'truthSurface', label: 'exact cube edges', default: true }, { id: 'meshFill', label: 'reconstructed fill', default: true }, { id: 'meshWireframe', label: 'triangle wireframe', default: true }, { id: 'axes', label: 'global axes', default: false }],
    metrics: [
      { id: 'maximumRelativeVolumeError', label: 'Maximum volume error', unit: 'ratio', tolerancePath: 'manifest.tolerances.maximumRelativeVolumeError' },
      { id: 'maximumRelativeSurfaceAreaError', label: 'Maximum area error', unit: 'ratio', tolerancePath: 'manifest.tolerances.maximumRelativeSurfaceAreaError' },
      { id: 'volumeOrientationSpread', label: 'Volume orientation spread', unit: 'ratio', tolerancePath: 'manifest.tolerances.volumeOrientationSpread' },
      { id: 'surfaceOrientationSpread', label: 'Area orientation spread', unit: 'ratio', tolerancePath: 'manifest.tolerances.surfaceOrientationSpread' },
      { id: 'maximumDeviatingAreaFraction', label: 'Area off exact face normals', unit: 'ratio', tolerancePath: 'manifest.tolerances.deviatingAreaFraction' },
      { id: 'maximumTruthDistanceCells', label: 'Maximum truth distance', unit: 'cells' },
      { id: 'boundaryEdgeCount', label: 'Boundary edges', unit: 'count' },
      { id: 'nonManifoldEdgeCount', label: 'Non-manifold edges', unit: 'count' },
    ],
  })
  .register({
    ...common('TOP-001', 2, 'Thin spherical shell topology', 'Volumetric topology', 100, 'cartesian-marching-tetrahedra', 'triangle-mesh'),
    summary: 'Tests whether a discretized thin spherical shell preserves two closed surface components. The extracted triangle mesh is evidence only, not authoritative matter.',
    createManifest: () => cloneTop001Manifest(DEFAULT_TOP001_MANIFEST), validateManifest: validateTop001Manifest, run: runTop001,
    controls: [
      numberControl('Truth geometry', 'Sphere radius', 'parameters.radius', { min: 0.1, step: 0.5, unit: 'wu' }),
      numberControl('Scalar grid', 'Cells per axis', 'parameters.cellResolution', { min: 16, max: 96, step: 2, integer: true }),
      numberControl('Scalar grid', 'Padding cells', 'parameters.paddingCells', { min: 2, step: 1, integer: true }),
      { section: 'Scalar grid', label: 'Grid offset', path: 'parameters.offsetFractions', type: 'vector3', min: -0.49, max: 0.49, step: 0.05 },
      numberControl('Shell geometry', 'Thickness', 'parameters.thicknessCells', { min: 0.3, max: 8, step: 0.1, unit: 'cells' }),
    ],
    layers: [
      { id: 'meshFill', label: 'reconstructed shell', default: true },
      { id: 'meshWireframe', label: 'triangle edges', default: false },
      { id: 'axes', label: 'global axes', default: true },
      { id: 'sectionTruth', label: 'analytic section', default: true },
      { id: 'sectionCandidate', label: 'reconstructed section', default: true },
    ],
    metrics: [
      { id: 'sectionClosedLoopCount', label: 'Closed section contours', unit: 'loops', tolerancePath: 'manifest.tolerances.sectionClosedLoopCount', comparison: 'equal' },
      { id: 'sectionOpenComponentCount', label: 'Open section components', unit: 'components', tolerancePath: 'manifest.tolerances.sectionOpenComponentCount', comparison: 'equal' },
      { id: 'sectionBranchPointCount', label: 'Section branch points', unit: 'points', tolerancePath: 'manifest.tolerances.sectionBranchPointCount', comparison: 'equal' },

      { id: 'connectedComponentCount', label: 'Surface components', unit: 'components', tolerancePath: 'manifest.tolerances.componentCount', comparison: 'equal' },
      { id: 'eulerCharacteristic', label: 'Total Euler characteristic', unit: 'χ', tolerancePath: 'manifest.tolerances.eulerCharacteristic', comparison: 'equal' },
      { id: 'relativeVolumeError', label: 'Relative shell-volume error', unit: 'ratio', tolerancePath: 'manifest.tolerances.relativeVolumeError' },
      { id: 'maxTruthDistanceCells', label: 'Maximum truth distance', unit: 'cells' },
      { id: 'triangleCount', label: 'Extracted triangles', unit: 'triangles' },
      { id: 'boundaryEdgeCount', label: 'Boundary edges', unit: 'edges', tolerancePath: 'manifest.tolerances.boundaryEdgeCount', comparison: 'equal' },
      { id: 'nonManifoldEdgeCount', label: 'Non-manifold edges', unit: 'edges', tolerancePath: 'manifest.tolerances.nonManifoldEdgeCount', comparison: 'equal' },
    ],
  })
  .register({
    ...common('TOP-002', 2, 'Narrow tunnel topology', 'Volumetric topology', 110, 'cartesian-marching-tetrahedra', 'triangle-mesh'),
    summary: 'Cuts a through-tunnel across a spherical host and measures whether its closed surface retains one connected component and genus one. Surface triangles remain non-authoritative.',
    createManifest: () => cloneTop002Manifest(DEFAULT_TOP002_MANIFEST), validateManifest: validateTop002Manifest, run: runTop002,
    controls: [
      numberControl('Truth geometry', 'Sphere radius', 'parameters.radius', { min: 0.1, step: 0.5, unit: 'wu' }),
      numberControl('Scalar grid', 'Cells per axis', 'parameters.cellResolution', { min: 16, max: 96, step: 2, integer: true }),
      numberControl('Scalar grid', 'Padding cells', 'parameters.paddingCells', { min: 2, step: 1, integer: true }),
      { section: 'Scalar grid', label: 'Grid offset', path: 'parameters.offsetFractions', type: 'vector3', min: -0.49, max: 0.49, step: 0.05 },
      numberControl('Tunnel geometry', 'Tunnel radius', 'parameters.tunnelRadiusCells', { min: 0.3, step: 0.1, unit: 'cells' }),
    ],
    layers: [
      { id: 'meshFill', label: 'reconstructed host boundary', default: true },
      { id: 'meshWireframe', label: 'triangle edges', default: false },
      { id: 'axes', label: 'global axes', default: true },
      { id: 'sectionTruth', label: 'analytic section', default: true },
      { id: 'sectionCandidate', label: 'reconstructed section', default: true },
    ],
    metrics: [
      { id: 'sectionClosedLoopCount', label: 'Closed section contours', unit: 'loops', tolerancePath: 'manifest.tolerances.sectionClosedLoopCount', comparison: 'equal' },
      { id: 'sectionOpenComponentCount', label: 'Open section components', unit: 'components', tolerancePath: 'manifest.tolerances.sectionOpenComponentCount', comparison: 'equal' },
      { id: 'sectionBranchPointCount', label: 'Section branch points', unit: 'points', tolerancePath: 'manifest.tolerances.sectionBranchPointCount', comparison: 'equal' },

      { id: 'connectedComponentCount', label: 'Surface components', unit: 'components', tolerancePath: 'manifest.tolerances.componentCount', comparison: 'equal' },
      { id: 'eulerCharacteristic', label: 'Euler characteristic', unit: 'χ', tolerancePath: 'manifest.tolerances.eulerCharacteristic', comparison: 'equal' },
      { id: 'genus', label: 'Surface genus', unit: 'genus', tolerancePath: 'manifest.tolerances.genus', comparison: 'equal' },
      { id: 'tunnelRadiusCells', label: 'Tunnel radius', unit: 'cells' },
      { id: 'triangleCount', label: 'Extracted triangles', unit: 'triangles' },
      { id: 'boundaryEdgeCount', label: 'Boundary edges', unit: 'edges', tolerancePath: 'manifest.tolerances.boundaryEdgeCount', comparison: 'equal' },
      { id: 'nonManifoldEdgeCount', label: 'Non-manifold edges', unit: 'edges', tolerancePath: 'manifest.tolerances.nonManifoldEdgeCount', comparison: 'equal' },
    ],
  })
  .register({
    ...common('TOP-003', 2, 'Disconnected cavity topology', 'Volumetric topology', 120, 'cartesian-marching-tetrahedra', 'triangle-mesh'),
    summary: 'Subtracts two enclosed spherical cavities from one spherical host and checks the resulting three disconnected boundary surfaces. The volume itself remains one connected solid.',
    createManifest: () => cloneTop003Manifest(DEFAULT_TOP003_MANIFEST), validateManifest: validateTop003Manifest, run: runTop003,
    controls: [
      numberControl('Truth geometry', 'Sphere radius', 'parameters.radius', { min: 0.1, step: 0.5, unit: 'wu' }),
      numberControl('Scalar grid', 'Cells per axis', 'parameters.cellResolution', { min: 16, max: 96, step: 2, integer: true }),
      numberControl('Scalar grid', 'Padding cells', 'parameters.paddingCells', { min: 2, step: 1, integer: true }),
      { section: 'Scalar grid', label: 'Grid offset', path: 'parameters.offsetFractions', type: 'vector3', min: -0.49, max: 0.49, step: 0.05 },
      numberControl('Cavity geometry', 'Cavity radius', 'parameters.cavityRadiusCells', { min: 0.6, step: 0.1, unit: 'cells' }),
      numberControl('Cavity geometry', 'Centre offset fraction', 'parameters.cavityOffsetFraction', { min: 0.01, max: 0.9, step: 0.01 }),
    ],
    layers: [
      { id: 'meshFill', label: 'reconstructed boundary surfaces', default: true },
      { id: 'meshWireframe', label: 'triangle edges', default: false },
      { id: 'axes', label: 'global axes', default: true },
      { id: 'sectionTruth', label: 'analytic section', default: true },
      { id: 'sectionCandidate', label: 'reconstructed section', default: true },
    ],
    metrics: [
      { id: 'sectionClosedLoopCount', label: 'Closed section contours', unit: 'loops', tolerancePath: 'manifest.tolerances.sectionClosedLoopCount', comparison: 'equal' },
      { id: 'sectionOpenComponentCount', label: 'Open section components', unit: 'components', tolerancePath: 'manifest.tolerances.sectionOpenComponentCount', comparison: 'equal' },
      { id: 'sectionBranchPointCount', label: 'Section branch points', unit: 'points', tolerancePath: 'manifest.tolerances.sectionBranchPointCount', comparison: 'equal' },

      { id: 'connectedComponentCount', label: 'Surface components', unit: 'components', tolerancePath: 'manifest.tolerances.componentCount', comparison: 'equal' },
      { id: 'eulerCharacteristic', label: 'Euler characteristic', unit: 'χ', tolerancePath: 'manifest.tolerances.eulerCharacteristic', comparison: 'equal' },
      { id: 'cavityRadiusCells', label: 'Cavity radius', unit: 'cells' },
      { id: 'triangleCount', label: 'Extracted triangles', unit: 'triangles' },
      { id: 'boundaryEdgeCount', label: 'Boundary edges', unit: 'edges', tolerancePath: 'manifest.tolerances.boundaryEdgeCount', comparison: 'equal' },
      { id: 'nonManifoldEdgeCount', label: 'Non-manifold edges', unit: 'edges', tolerancePath: 'manifest.tolerances.nonManifoldEdgeCount', comparison: 'equal' },
    ],
  })
  .register({
    ...common('TOP-004', 2, 'Extraction partition independence', 'Volumetric topology', 130, 'cartesian-marching-tetrahedra', 'triangle-mesh'),
    summary: 'Compares whole-grid extraction with aligned and shifted extraction regions. Equal canonical hashes test partition-independent output on one shared scalar grid; this is not yet a multi-owner or independently sampled chunk test.',
    createManifest: () => cloneTop004Manifest(DEFAULT_TOP004_MANIFEST), validateManifest: validateTop004Manifest, run: runTop004,
    controls: [
      numberControl('Truth geometry', 'Sphere radius', 'parameters.radius', { min: 0.1, step: 0.5, unit: 'wu' }),
      numberControl('Scalar grid', 'Cells per axis', 'parameters.cellResolution', { min: 16, max: 96, step: 2, integer: true }),
      numberControl('Scalar grid', 'Padding cells', 'parameters.paddingCells', { min: 2, step: 1, integer: true }),
      numberControl('Tunnel geometry', 'Tunnel radius', 'parameters.tunnelRadiusCells', { min: 0.3, step: 0.1, unit: 'cells' }),
      numberControl('Partitioning', 'Region size', 'parameters.chunkSize', { min: 2, step: 1, integer: true }),
      numberControl('Partitioning', 'Shifted boundary', 'parameters.shiftedBoundary', { min: 1, step: 1, integer: true }),
    ],
    layers: [
      { id: 'meshFill', label: 'partitioned mesh', default: true },
      { id: 'meshWireframe', label: 'triangle edges', default: false },
      { id: 'axes', label: 'global axes', default: true },
      { id: 'sectionTruth', label: 'analytic section', default: true },
      { id: 'sectionCandidate', label: 'reconstructed section', default: true },
      { id: 'sectionPartitions', label: 'partition section comparison', default: true },
    ],
    metrics: [
      { id: 'sectionClosedLoopCount', label: 'Closed section contours', unit: 'loops', tolerancePath: 'manifest.tolerances.sectionClosedLoopCount', comparison: 'equal' },
      { id: 'sectionOpenComponentCount', label: 'Open section components', unit: 'components', tolerancePath: 'manifest.tolerances.sectionOpenComponentCount', comparison: 'equal' },
      { id: 'sectionBranchPointCount', label: 'Section branch points', unit: 'points', tolerancePath: 'manifest.tolerances.sectionBranchPointCount', comparison: 'equal' },

      { id: 'triangleCountDelta', label: 'Triangle-count delta', unit: 'triangles', tolerancePath: 'manifest.tolerances.triangleCountDelta', comparison: 'equal' },
      { id: 'hashMismatchCount', label: 'Canonical hash mismatches', unit: 'mismatches', tolerancePath: 'manifest.tolerances.hashMismatchCount', comparison: 'equal' },
      { id: 'sectionSegmentMismatchCount', label: 'Section contour mismatches', unit: 'segments', tolerancePath: 'manifest.tolerances.sectionSegmentMismatchCount', comparison: 'equal' },
      { id: 'boundaryEdgeCount', label: 'Boundary edges', unit: 'edges', tolerancePath: 'manifest.tolerances.boundaryEdgeCount', comparison: 'equal' },
      { id: 'nonManifoldEdgeCount', label: 'Non-manifold edges', unit: 'edges', tolerancePath: 'manifest.tolerances.nonManifoldEdgeCount', comparison: 'equal' },
      { id: 'wholeTriangleCount', label: 'Whole-grid triangles', unit: 'triangles' },
      { id: 'alignedRegionCount', label: 'Aligned regions', unit: 'regions' },
      { id: 'shiftedRegionCount', label: 'Shifted regions', unit: 'regions' },
    ],
  })
  .register({
    ...common('TOP-005', 1, 'Tunnel axial section fidelity sweep', 'Volumetric topology', 140, 'cartesian-marching-tetrahedra', 'triangle-mesh'),
    summary: 'Sweeps both axial ends of a spherical tunnel across controlled remaining-wall thicknesses and grid phases. It deliberately exposes cases where a globally closed genus-one surface has extra or missing local section contours.',
    createManifest: () => cloneTop005Manifest(DEFAULT_TOP005_MANIFEST), validateManifest: validateTop005Manifest, run: runTop005,
    controls: [
      numberControl('Truth geometry', 'Sphere radius', 'parameters.radius', { min: 0.1, step: 0.5, unit: 'wu' }),
      numberControl('Scalar grid', 'Cells per axis', 'parameters.cellResolution', { min: 16, max: 96, step: 2, integer: true }),
      numberControl('Scalar grid', 'Padding cells', 'parameters.paddingCells', { min: 2, step: 1, integer: true }),
      numberControl('Tunnel geometry', 'Tunnel radius', 'parameters.tunnelRadiusCells', { min: 0.3, step: 0.1, unit: 'cells' }),
      { section: 'Section sweep', label: 'Remaining wall thicknesses', path: 'parameters.annularThicknessCells', type: 'numberList' },
    ],
    layers: [
      { id: 'meshFill', label: 'tunnel surface', default: true },
      { id: 'meshWireframe', label: 'triangle edges', default: false },
      { id: 'axes', label: 'global axes', default: true },
      { id: 'sectionTruth', label: 'analytic section', default: true },
      { id: 'sectionCandidate', label: 'reconstructed section', default: true },
    ],
    metrics: [
      { id: 'sectionMismatchCount', label: 'Section topology mismatches', unit: 'sections', tolerancePath: 'manifest.tolerances.sectionMismatchCount', comparison: 'equal' },
      { id: 'sectionMismatchFraction', label: 'Mismatched section fraction', unit: 'ratio' },
      { id: 'globalTopologyMismatchCount', label: 'Global topology mismatches', unit: 'phases', tolerancePath: 'manifest.tolerances.globalTopologyMismatchCount', comparison: 'equal' },
      { id: 'maximumExtraLoopCount', label: 'Maximum extra loops', unit: 'loops' },
      { id: 'maximumMissingLoopCount', label: 'Maximum missing loops', unit: 'loops' },
      { id: 'maximumOpenComponentCount', label: 'Maximum open section components', unit: 'components' },
      { id: 'maximumBranchPointCount', label: 'Maximum section branch points', unit: 'points' },
      { id: 'phaseCount', label: 'Grid phases tested', unit: 'phases' },
      { id: 'sectionCount', label: 'Axial sections tested', unit: 'sections' },
      { id: 'minimumTestedAnnularThicknessCells', label: 'Minimum tested wall thickness', unit: 'cells' },
      { id: 'maximumTestedAnnularThicknessCells', label: 'Maximum tested wall thickness', unit: 'cells' },
      { id: 'connectedComponentCount', label: 'Selected phase surface components', unit: 'components' },
      { id: 'eulerCharacteristic', label: 'Selected phase Euler characteristic', unit: 'χ' },
      { id: 'genus', label: 'Selected phase surface genus', unit: 'genus' },
      { id: 'triangleCount', label: 'Selected phase triangles', unit: 'triangles' },
      { id: 'boundaryEdgeCount', label: 'Selected phase boundary edges', unit: 'edges' },
      { id: 'nonManifoldEdgeCount', label: 'Selected phase non-manifold edges', unit: 'edges' },
    ],
  })
  .register({
    ...common('TOP-006', 1, 'Tunnel field-to-mesh section fidelity', 'Volumetric topology', 150, 'cartesian-marching-tetrahedra', 'triangle-mesh'),
    summary: 'Separates analytic tunnel truth, the trilinear interpolant of the stored scalar samples, and the same grid’s extracted triangle mesh on identical axial planes.',
    createManifest: () => cloneTop006Manifest(DEFAULT_TOP006_MANIFEST), validateManifest: validateTop006Manifest, run: runTop006,
    controls: [
      numberControl('Truth geometry', 'Sphere radius', 'parameters.radius', { min: 0.1, step: 0.5, unit: 'wu' }),
      numberControl('Scalar grid', 'Cells per axis', 'parameters.cellResolution', { min: 16, max: 96, step: 2, integer: true }),
      numberControl('Scalar grid', 'Padding cells', 'parameters.paddingCells', { min: 2, step: 1, integer: true }),
      numberControl('Tunnel geometry', 'Tunnel radius', 'parameters.tunnelRadiusCells', { min: 0.3, step: 0.1, unit: 'cells' }),
      { section: 'Section sweep', label: 'Remaining wall thicknesses', path: 'parameters.annularThicknessCells', type: 'numberList' },
    ],
    layers: [
      { id: 'meshFill', label: 'tunnel surface', default: true },
      { id: 'meshWireframe', label: 'triangle edges', default: false },
      { id: 'axes', label: 'global axes', default: true },
      { id: 'sectionTruth', label: 'analytic truth', default: true },
      { id: 'sectionField', label: 'stored trilinear field', default: true },
      { id: 'sectionCandidate', label: 'extracted mesh', default: true },
    ],
    metrics: [
      { id: 'sampledFieldMismatchCount', label: 'Stored-field topology mismatches', unit: 'sections', tolerancePath: 'manifest.tolerances.sampledFieldMismatchCount', comparison: 'equal' },
      { id: 'sampledFieldMismatchFraction', label: 'Stored-field topology mismatch fraction', unit: 'ratio' },
      { id: 'meshMismatchCount', label: 'Extracted-mesh topology mismatches', unit: 'sections', tolerancePath: 'manifest.tolerances.meshMismatchCount', comparison: 'equal' },
      { id: 'meshMismatchFraction', label: 'Mesh topology mismatch fraction', unit: 'ratio' },
      { id: 'meshVsFieldMismatchCount', label: 'Mesh-versus-field topology mismatches', unit: 'sections', tolerancePath: 'manifest.tolerances.meshVsFieldMismatchCount', comparison: 'equal' },
      { id: 'meshIntroducedMismatchCount', label: 'Mesh-only introduced topology mismatches', unit: 'sections' },
      { id: 'meshRemovedMismatchCount', label: 'Mesh-only removed topology mismatches', unit: 'sections' },
      { id: 'globalTopologyMismatchCount', label: 'Global topology mismatches', unit: 'phases', tolerancePath: 'manifest.tolerances.globalTopologyMismatchCount', comparison: 'equal' },
      { id: 'sampledFieldMissingContourCount', label: 'Missing contours in stored field', unit: 'contours' },
      { id: 'sampledFieldExtraContourCount', label: 'Extra contours in stored field', unit: 'contours' },
      { id: 'meshMissingContourCount', label: 'Missing contours in mesh', unit: 'contours' },
      { id: 'meshExtraContourCount', label: 'Extra contours in mesh', unit: 'contours' },
      { id: 'meshVsFieldExtraContourCount', label: 'Mesh contours beyond stored field', unit: 'contours' },
      { id: 'maximumFieldOpenComponentCount', label: 'Maximum open field components', unit: 'components' },
      { id: 'maximumMeshOpenComponentCount', label: 'Maximum open mesh components', unit: 'components' },
      { id: 'maximumFieldBranchPointCount', label: 'Maximum field branch points', unit: 'points' },
      { id: 'maximumMeshBranchPointCount', label: 'Maximum mesh branch points', unit: 'points' },
      { id: 'phaseCount', label: 'Grid phases tested', unit: 'phases' },
      { id: 'sectionCount', label: 'Axial sections tested', unit: 'sections' },
      { id: 'connectedComponentCount', label: 'Selected phase surface components', unit: 'components' },
      { id: 'eulerCharacteristic', label: 'Selected phase Euler characteristic', unit: 'χ' },
      { id: 'genus', label: 'Selected phase surface genus', unit: 'genus' },
      { id: 'triangleCount', label: 'Selected phase triangles', unit: 'triangles' },
    ],
  });
