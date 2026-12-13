// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCavePlanetSpecimen } from '../src/core/world/CavePlanetSpecimen.js';
import { sampleTrilinearScalarField } from '../src/core/fields/trilinearScalarSampler.js';
import { createTrilinearWorldQuery } from '../src/core/world/createTrilinearWorldQuery.js';

const ORIENTATIONS = [[3, 2, 6], [1, 3, 2], [6, 1, 2]];
const GRID_PHASES = [[0, 0, 0], [0.25, -0.2, 0.15], [-0.31, 0.27, -0.18]];
const AXES = ['x', 'y', 'z'];

const add = (a, b) => a.map((value, index) => value + b[index]);
const subtract = (a, b) => a.map((value, index) => value - b[index]);
const scale = (vector, amount) => vector.map((value) => value * amount);
const length = (vector) => Math.hypot(...vector);
const dot = (a, b) => a.reduce((sum, value, index) => sum + value * b[index], 0);
const asPoint = ([x, y, z]) => ({ x, y, z });

const makeFloorBoundaryPoint = (specimen, axisIndex) => {
  const { metadata, grid } = specimen;
  const floorLocalRadial = -(metadata.chamberHalfExtents[2] + metadata.chamberCornerRadius);
  const floorBase = add(metadata.chamberCenter, scale(metadata.radialDirection, floorLocalRadial));
  const boundaryIndex = Math.round(
    (floorBase[axisIndex] + grid.halfExtent) / grid.cellSize - grid.offsetFractions[axisIndex],
  );
  const boundaryCoordinate = -grid.halfExtent
    + (boundaryIndex + grid.offsetFractions[axisIndex]) * grid.cellSize;
  const tangentBasis = [metadata.tangentRight, metadata.tangentUp]
    .sort((a, b) => Math.abs(b[axisIndex]) - Math.abs(a[axisIndex]));
  const basis = tangentBasis[0];
  assert.ok(Math.abs(basis[axisIndex]) > 0.25, 'selected tangent can reach the chosen world-axis grid plane');
  const shift = (boundaryCoordinate - floorBase[axisIndex]) / basis[axisIndex];
  const position = add(floorBase, scale(basis, shift));
  const gridCoordinate = (position[axisIndex] + grid.halfExtent) / grid.cellSize
    - grid.offsetFractions[axisIndex];
  assert.ok(Math.abs(gridCoordinate - boundaryIndex) < 1e-8, 'point lies on the exact selected grid plane');
  return { position, boundaryIndex, shift };
};

test('walkable CAVE flat-floor normals are smooth across grid planes but World Query marks them unresolved', () => {
  let checkedBoundaries = 0;
  let maximumRelativeJump = 0;

  for (const radialDirection of ORIENTATIONS) {
    for (const offsetFractions of GRID_PHASES) {
      const specimen = createCavePlanetSpecimen({
        geometryProfile: 'walkable-room-v1',
        radialDirection,
        offsetFractions,
      });
      const { grid, metadata, analyticTruth } = specimen;
      const query = createTrilinearWorldQuery({ specimen });

      for (let axisIndex = 0; axisIndex < AXES.length; axisIndex += 1) {
        const { position } = makeFloorBoundaryPoint(specimen, axisIndex);
        const point = asPoint(position);
        const analytic = analyticTruth.sampleDetailed(point);
        const queryResult = query.samplePoint(point);

        assert.equal(analytic.gradientStatus, 'resolved');
        assert.ok(analytic.gradient);
        assert.ok(Math.abs(analytic.value) < 1e-9, 'the selected point lies on the analytic chamber floor');
        assert.ok(dot(analytic.gradient, metadata.radialDirection) > 0.999999);
        assert.equal(queryResult.status, 'resolved');
        assert.equal(queryResult.classification, 'boundary');
        assert.equal(queryResult.field.gradientStatus, 'unresolved-cell-boundary-gradient');
        assert.equal(queryResult.field.gradient, null);

        const epsilon = grid.cellSize * 1e-6;
        const before = [...position], after = [...position];
        before[axisIndex] -= epsilon;
        after[axisIndex] += epsilon;
        const gradientBefore = sampleTrilinearScalarField(grid, asPoint(before)).gradient;
        const gradientAfter = sampleTrilinearScalarField(grid, asPoint(after)).gradient;
        const scaleMagnitude = (length(gradientBefore) + length(gradientAfter)) * 0.5;
        const relativeJump = length(subtract(gradientAfter, gradientBefore)) / scaleMagnitude;

        assert.ok(relativeJump < 1e-8, 'one-sided stored gradients agree on this smooth flat-floor grid boundary');
        maximumRelativeJump = Math.max(maximumRelativeJump, relativeJump);
        checkedBoundaries += 1;
      }
    }
  }

  assert.equal(checkedBoundaries, 27);
  assert.ok(maximumRelativeJump < 1e-8);
});
