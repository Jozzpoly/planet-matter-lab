// @ts-check
import { ScalarVertexGrid } from './surface/ScalarVertexGrid.js';
import { extractMarchingTetrahedra } from './surface/marchingTetrahedra.js';
import { tunneledSphereSignedDistance } from './geometry/topologyTruth.js';

/**
 * Create the first bounded, data-backed planet specimen.
 * The analytic function owns truth; the grid owns sampled scalar evidence;
 * the triangle soup is only a derived projection.
 */
export const createPlanetSpecimen = (options = {}) => {
  const radius = options.radius ?? 10;
  const cellResolution = options.cellResolution ?? 40;
  const paddingCells = options.paddingCells ?? 5;
  const tunnelRadiusCells = options.tunnelRadiusCells ?? 2;
  const offsetFractions = [...(options.offsetFractions ?? [0, 0, 0])];

  if (!Number.isFinite(radius) || radius <= 0) throw new Error('Planet radius must be finite and positive.');
  if (!Number.isInteger(cellResolution) || cellResolution < 24 || cellResolution > 80) throw new Error('Cell resolution must be an integer from 24 to 80.');
  if (!Number.isInteger(paddingCells) || paddingCells < 4 || paddingCells * 2 >= cellResolution - 4) throw new Error('Padding cells are invalid for this resolution.');
  if (!Number.isFinite(tunnelRadiusCells) || tunnelRadiusCells <= 0.25 || tunnelRadiusCells >= (cellResolution - 2 * paddingCells) / 2) throw new Error('Tunnel radius must fit inside the host.');
  if (offsetFractions.length !== 3 || !offsetFractions.every((value) => Number.isFinite(value) && Math.abs(value) <= 0.49)) throw new Error('Grid offsets must be three finite values in [-0.49, 0.49].');

  const cellSize = (2 * radius) / (cellResolution - 2 * paddingCells);
  const tunnelRadius = tunnelRadiusCells * cellSize;
  const truth = (point) => tunneledSphereSignedDistance(point, radius, tunnelRadius);
  const grid = new ScalarVertexGrid({
    cellResolution,
    cellSize,
    offsetFractions,
    sampler: truth,
  });
  const mesh = extractMarchingTetrahedra(grid);

  // Once populated, the scalar snapshot and mesh are sufficient for this
  // viewer. Do not retain a callable truth source as an implicit data input.
  delete grid.sampler;

  const metadata = Object.freeze({
    specimenId: 'PLANET-001',
    specimenVersion: 1,
    truthId: 'sphere-with-x-axis-through-tunnel',
    radius,
    cellResolution,
    vertexResolution: grid.vertexResolution,
    cellSize,
    paddingCells,
    tunnelRadiusCells,
    tunnelRadius,
    offsetFractions: Object.freeze(offsetFractions),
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
    meshMethod: mesh.metadata.method,
    meshOrientation: mesh.metadata.orientation,
  });

  return Object.freeze({ metadata, grid, mesh, truth });
};
