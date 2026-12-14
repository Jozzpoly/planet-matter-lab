import test from 'node:test';
import assert from 'node:assert/strict';

const gcd = (a, b) => {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
};
const Q = (numerator, denominator = 1n) => {
  let n = BigInt(numerator), d = BigInt(denominator);
  if (d === 0n) throw new Error('Rational denominator must be non-zero.');
  if (d < 0n) { n = -n; d = -d; }
  const divisor = gcd(n, d);
  return { n: n / divisor, d: d / divisor };
};
const qAdd = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
const qSub = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
const qMul = (a, b) => Q(a.n * b.n, a.d * b.d);
const qDiv = (a, b) => {
  if (b.n === 0n) throw new Error('Division by zero.');
  return Q(a.n * b.d, a.d * b.n);
};
const qAbs = (a) => Q(a.n < 0n ? -a.n : a.n, a.d);
const qNeg = (a) => Q(-a.n, a.d);
const qCmp = (a, b) => {
  const delta = a.n * b.d - b.n * a.d;
  return delta < 0n ? -1 : delta > 0n ? 1 : 0;
};
const qEq = (a, b) => qCmp(a, b) === 0;
const qString = (a) => a.d === 1n ? String(a.n) : String(a.n) + '/' + String(a.d);
const qNumber = (a) => Number(a.n) / Number(a.d);
const qFixed = (a, digits = 12) => qNumber(a).toFixed(digits);
const ZERO = Q(0n);
const ONE = Q(1n);

const vAdd = (a, b) => a.map((v, i) => qAdd(v, b[i]));
const vSub = (a, b) => a.map((v, i) => qSub(v, b[i]));
const vScale = (v, s) => v.map((x) => qMul(x, s));
const vDot = (a, b) => a.reduce((sum, x, i) => qAdd(sum, qMul(x, b[i])), ZERO);
const vCross = (a, b) => [
  qSub(qMul(a[1], b[2]), qMul(a[2], b[1])),
  qSub(qMul(a[2], b[0]), qMul(a[0], b[2])),
  qSub(qMul(a[0], b[1]), qMul(a[1], b[0])),
];
const vZero = (v) => v.every((x) => x.n === 0n);
const vEqual = (a, b) => a.every((x, i) => qEq(x, b[i]));
const vSum = (vectors) => vectors.reduce(vAdd, [ZERO, ZERO, ZERO]);
const outer = (a, b) => a.map((x) => b.map((y) => qMul(x, y)));
const mAdd = (a, b) => a.map((row, i) => row.map((x, j) => qAdd(x, b[i][j])));
const mScale = (a, s) => a.map((row) => row.map((x) => qMul(x, s)));
const mTranspose = (a) => a[0].map((_, j) => a.map((row) => row[j]));
const mMultiply = (a, b) => a.map((row) => b[0].map((_, j) =>
  row.reduce((sum, x, k) => qAdd(sum, qMul(x, b[k][j])), ZERO)));
const det3 = (a, b, c) => vDot(a, vCross(b, c));
const vectorKey = (v) => v.map(qString).join('|');

const makePlane = (a, b) => ({ a, b });
const planeValues = (plane) => [...plane.a, plane.b];
const planeKey = (plane) => {
  const values = planeValues(plane);
  const pivot = values.find((x) => x.n !== 0n);
  if (!pivot) throw new Error('A half-space plane cannot have all-zero coefficients.');
  const positiveScale = qAbs(pivot);
  return values.map((x) => qString(qDiv(x, positiveScale))).join('|');
};
const uniquePlanes = (planes) => {
  const map = new Map();
  for (const plane of planes) {
    if (vZero(plane.a)) throw new Error('Half-space normal must be non-zero.');
    map.set(planeKey(plane), plane);
  }
  return [...map.values()];
};
const complement = (plane) => makePlane(plane.a.map(qNeg), qNeg(plane.b));

const sourcePlanes = [
  makePlane([ONE, ZERO, ZERO], Q(4)),
  makePlane([Q(-1), ZERO, ZERO], Q(4)),
  makePlane([ZERO, ONE, ZERO], Q(3)),
  makePlane([ZERO, Q(-1), ZERO], Q(3)),
  makePlane([ZERO, ZERO, ONE], Q(2)),
  makePlane([ZERO, ZERO, Q(-1)], Q(2)),
];
const materialAPlane = makePlane([ONE, Q(2), Q(-1)], Q(15, 4));
const materialBPlane = complement(materialAPlane);
const cutterCenter = [Q(1, 4), Q(9, 5), ZERO];
const cutterAxes = [
  [Q(-3, 13), Q(12, 13), Q(4, 13)],
  [Q(4, 13), Q(-3, 13), Q(12, 13)],
  [Q(12, 13), Q(4, 13), Q(-3, 13)],
];
const cutterHalfExtents = [Q(6, 5), Q(9, 10), Q(7, 10)];
const cutterPlanes = cutterAxes.flatMap((axis, i) => [
  makePlane(axis, qAdd(cutterHalfExtents[i], vDot(axis, cutterCenter))),
  makePlane(axis.map(qNeg), qSub(cutterHalfExtents[i], vDot(axis, cutterCenter))),
]);

const determinantSolve = (p, q, r) => {
  const matrix = [p.a, q.a, r.a], rhs = [p.b, q.b, r.b];
  const determinant = det3(...matrix);
  if (determinant.n === 0n) return null;
  const coordinate = (column) => {
    const replaced = matrix.map((row, i) => row.map((value, j) => j === column ? rhs[i] : value));
    return qDiv(det3(...replaced), determinant);
  };
  return [coordinate(0), coordinate(1), coordinate(2)];
};
const enumerateVertices = (inputPlanes) => {
  const planes = uniquePlanes(inputPlanes), vertices = new Map();
  for (let i = 0; i < planes.length - 2; i += 1) {
    for (let j = i + 1; j < planes.length - 1; j += 1) {
      for (let k = j + 1; k < planes.length; k += 1) {
        const point = determinantSolve(planes[i], planes[j], planes[k]);
        if (!point) continue;
        if (!planes.every((plane) => qCmp(vDot(plane.a, point), plane.b) <= 0)) continue;
        vertices.set(vectorKey(point), point);
      }
    }
  }
  return [...vertices.values()];
};
const affineDimension = (points) => {
  if (points.length === 0) return -1;
  const origin = points[0];
  const first = points.find((point) => !vEqual(point, origin));
  if (!first) return 0;
  let normal = null;
  for (const point of points) {
    const candidate = vCross(vSub(first, origin), vSub(point, origin));
    if (!vZero(candidate)) { normal = candidate; break; }
  }
  if (!normal) return 1;
  return points.some((point) => vDot(normal, vSub(point, origin)).n !== 0n) ? 3 : 2;
};
const normalizeFeasibilityConstraints = (constraints) => {
  const unique = new Map();
  for (const constraint of constraints) {
    const pivot = constraint.a.find((value) => value.n !== 0n);
    if (!pivot) {
      if (qCmp(constraint.b, ZERO) < 0) return null;
      continue;
    }
    const positiveScale = qAbs(pivot);
    const canonical = {
      a: constraint.a.map((value) => qDiv(value, positiveScale)),
      b: qDiv(constraint.b, positiveScale),
    };
    const key = [...canonical.a, canonical.b].map(qString).join('|');
    unique.set(key, canonical);
  }
  return [...unique.values()];
};

// Exact Fourier–Motzkin elimination decides feasibility without requiring a
// vertex. This matters because a non-empty unbounded half-space may have none.
const isFeasible = (inputPlanes) => {
  let constraints = normalizeFeasibilityConstraints(
    uniquePlanes(inputPlanes).map((plane) => ({ a: plane.a, b: plane.b })),
  );
  if (!constraints) return false;

  for (let dimension = 0; dimension < 3; dimension += 1) {
    const positive = [], negative = [], independent = [];
    for (const constraint of constraints) {
      const sign = qCmp(constraint.a[0], ZERO);
      if (sign > 0) positive.push(constraint);
      else if (sign < 0) negative.push(constraint);
      else independent.push({ a: constraint.a.slice(1), b: constraint.b });
    }

    const projected = [...independent];
    for (const upper of positive) {
      for (const lower of negative) {
        const upperWeight = qNeg(lower.a[0]);
        const lowerWeight = upper.a[0];
        const coefficients = upper.a.slice(1).map((value, index) =>
          qAdd(qMul(upperWeight, value), qMul(lowerWeight, lower.a[index + 1])));
        const bound = qAdd(
          qMul(upperWeight, upper.b),
          qMul(lowerWeight, lower.b),
        );
        projected.push({ a: coefficients, b: bound });
      }
    }

    constraints = normalizeFeasibilityConstraints(projected);
    if (!constraints) return false;
  }

  return true;
};

const isBounded = (inputPlanes) => {
  const normals = uniquePlanes(inputPlanes).map((plane) => plane.a);
  let rankThree = false;
  for (let i = 0; i < normals.length - 2 && !rankThree; i += 1) {
    for (let j = i + 1; j < normals.length - 1 && !rankThree; j += 1) {
      for (let k = j + 1; k < normals.length; k += 1) {
        if (det3(normals[i], normals[j], normals[k]).n !== 0n) { rankThree = true; break; }
      }
    }
  }
  if (!rankThree) return false;
  for (let i = 0; i < normals.length - 1; i += 1) {
    for (let j = i + 1; j < normals.length; j += 1) {
      const direction = vCross(normals[i], normals[j]);
      if (vZero(direction)) continue;
      if (normals.every((normal) => qCmp(vDot(normal, direction), ZERO) <= 0)) return false;
      if (normals.every((normal) => qCmp(vDot(normal, direction), ZERO) >= 0)) return false;
    }
  }
  return true;
};

const orient2 = (o, a, b) => qSub(
  qMul(qSub(a.u, o.u), qSub(b.v, o.v)),
  qMul(qSub(a.v, o.v), qSub(b.u, o.u)),
);
const convexHull2 = (points) => {
  const map = new Map();
  for (const point of points) map.set(vectorKey(point.p), point);
  const sorted = [...map.values()].sort((a, b) => qCmp(a.u, b.u) || qCmp(a.v, b.v));
  if (sorted.length <= 1) return sorted;
  const lower = [];
  for (const point of sorted) {
    while (lower.length >= 2 && qCmp(orient2(lower[lower.length - 2], lower[lower.length - 1], point), ZERO) <= 0) lower.pop();
    lower.push(point);
  }
  const upper = [];
  for (let i = sorted.length - 1; i >= 0; i -= 1) {
    const point = sorted[i];
    while (upper.length >= 2 && qCmp(orient2(upper[upper.length - 2], upper[upper.length - 1], point), ZERO) <= 0) upper.pop();
    upper.push(point);
  }
  return lower.slice(0, -1).concat(upper.slice(0, -1));
};

const ZERO_MEASURE = {
  volume: ZERO,
  firstMoment: [ZERO, ZERO, ZERO],
  secondMoment: [[ZERO, ZERO, ZERO], [ZERO, ZERO, ZERO], [ZERO, ZERO, ZERO]],
  vertices: [],
};
const addMeasures = (a, b) => ({
  volume: qAdd(a.volume, b.volume),
  firstMoment: vAdd(a.firstMoment, b.firstMoment),
  secondMoment: mAdd(a.secondMoment, b.secondMoment),
  vertices: [],
});
const scaleMeasure = (measure, scale) => ({
  volume: qMul(measure.volume, scale),
  firstMoment: vScale(measure.firstMoment, scale),
  secondMoment: mScale(measure.secondMoment, scale),
  vertices: measure.vertices,
});
const sumMeasures = (measures) => measures.reduce(addMeasures, ZERO_MEASURE);
const tetraMeasure = (vertices) => {
  const determinant = qAbs(det3(
    vSub(vertices[1], vertices[0]),
    vSub(vertices[2], vertices[0]),
    vSub(vertices[3], vertices[0]),
  ));
  const volume = qDiv(determinant, Q(6));
  if (volume.n === 0n) return ZERO_MEASURE;
  const sum = vSum(vertices);
  const firstMoment = vScale(sum, qDiv(volume, Q(4)));
  let second = outer(sum, sum);
  for (const vertex of vertices) second = mAdd(second, outer(vertex, vertex));
  return { volume, firstMoment, secondMoment: mScale(second, qDiv(volume, Q(20))), vertices: [] };
};
const polyhedronMeasure = (inputPlanes) => {
  const planes = uniquePlanes(inputPlanes);
  if (!isFeasible(planes)) return { ...ZERO_MEASURE, vertices: [] };
  if (!isBounded(planes)) throw new Error('Reference oracle encountered an unbounded non-empty region.');
  const vertices = enumerateVertices(planes);
  if (vertices.length === 0) {
    throw new Error('Reference oracle found a bounded feasible region without a vertex.');
  }
  if (affineDimension(vertices) !== 3) return { ...ZERO_MEASURE, vertices };
  const center = vScale(vSum(vertices), qDiv(ONE, Q(vertices.length)));
  let result = ZERO_MEASURE;
  for (const plane of planes) {
    const faceVertices = vertices.filter((point) => qEq(vDot(plane.a, point), plane.b));
    if (faceVertices.length < 3) continue;
    let dropAxis = 0;
    for (let axis = 1; axis < 3; axis += 1) {
      if (qCmp(qAbs(plane.a[axis]), qAbs(plane.a[dropAxis])) > 0) dropAxis = axis;
    }
    const keptAxes = [0, 1, 2].filter((axis) => axis !== dropAxis);
    const hull = convexHull2(faceVertices.map((point) => ({
      p: point, u: point[keptAxes[0]], v: point[keptAxes[1]],
    })));
    if (hull.length < 3) continue;
    for (let i = 1; i < hull.length - 1; i += 1) {
      result = addMeasures(result, tetraMeasure([center, hull[0].p, hull[i].p, hull[i + 1].p]));
    }
  }
  return { ...result, vertices };
};
// Independent surface-flux integration. Unlike polyhedronMeasure(), this path
// never forms tetrahedra from an interior point. For each outward face triangle
// with vector area A and plane a·x=b, the divergence theorem reduces volume and
// first/second volume moments to exact surface integrals.
const polyhedronSurfaceMeasure = (inputPlanes) => {
  const planes = uniquePlanes(inputPlanes);
  if (!isFeasible(planes)) return { ...ZERO_MEASURE, vertices: [] };
  if (!isBounded(planes)) throw new Error('Surface oracle encountered an unbounded non-empty region.');
  const vertices = enumerateVertices(planes);
  if (affineDimension(vertices) !== 3) return { ...ZERO_MEASURE, vertices };

  let volume = ZERO;
  let firstMoment = [ZERO, ZERO, ZERO];
  let secondMoment = [[ZERO, ZERO, ZERO], [ZERO, ZERO, ZERO], [ZERO, ZERO, ZERO]];

  for (const plane of planes) {
    const faceVertices = vertices.filter((point) => qEq(vDot(plane.a, point), plane.b));
    if (faceVertices.length < 3) continue;
    let dropAxis = 0;
    for (let axis = 1; axis < 3; axis += 1) {
      if (qCmp(qAbs(plane.a[axis]), qAbs(plane.a[dropAxis])) > 0) dropAxis = axis;
    }
    const keptAxes = [0, 1, 2].filter((axis) => axis !== dropAxis);
    const hull = convexHull2(faceVertices.map((point) => ({
      p: point, u: point[keptAxes[0]], v: point[keptAxes[1]],
    })));
    if (hull.length < 3) continue;

    const normalSquared = vDot(plane.a, plane.a);
    for (let index = 1; index < hull.length - 1; index += 1) {
      const triangle = [hull[0].p, hull[index].p, hull[index + 1].p];
      let areaVector = vScale(
        vCross(vSub(triangle[1], triangle[0]), vSub(triangle[2], triangle[0])),
        Q(1, 2),
      );
      const orientation = qCmp(vDot(plane.a, areaVector), ZERO);
      if (orientation < 0) {
        [triangle[1], triangle[2]] = [triangle[2], triangle[1]];
        areaVector = vScale(
          vCross(vSub(triangle[1], triangle[0]), vSub(triangle[2], triangle[0])),
          Q(1, 2),
        );
      }
      const projectedArea = vDot(plane.a, areaVector);
      if (qCmp(projectedArea, ZERO) <= 0) continue;

      // (a·A) / |a|² is the oriented scalar area divided by |a|.
      const fluxScale = qDiv(qMul(plane.b, projectedArea), normalSquared);
      volume = qAdd(volume, qDiv(fluxScale, Q(3)));

      const vertexSum = vSum(triangle);
      const centroid = vScale(vertexSum, Q(1, 3));
      for (let row = 0; row < 3; row += 1) {
        firstMoment[row] = qAdd(firstMoment[row], qDiv(qMul(fluxScale, centroid[row]), Q(4)));
        for (let column = 0; column < 3; column += 1) {
          let vertexProducts = ZERO;
          for (const point of triangle) {
            vertexProducts = qAdd(vertexProducts, qMul(point[row], point[column]));
          }
          const triangleAverage = qDiv(
            qAdd(qMul(vertexSum[row], vertexSum[column]), vertexProducts),
            Q(12),
          );
          secondMoment[row][column] = qAdd(
            secondMoment[row][column],
            qDiv(qMul(fluxScale, triangleAverage), Q(5)),
          );
        }
      }
    }
  }

  return { volume, firstMoment, secondMoment, vertices };
};

const partitionedSurfaceMeasure = (regions, xCoordinate) => {
  const left = makePlane([ONE, ZERO, ZERO], xCoordinate);
  const right = makePlane([Q(-1), ZERO, ZERO], qNeg(xCoordinate));
  return sumMeasures(regions.flatMap((region) => [
    polyhedronSurfaceMeasure([...region.planes, left]),
    polyhedronSurfaceMeasure([...region.planes, right]),
  ]));
};

const assertMeasureEqual = (actual, expected, label) => {
  assert.equal(qString(actual.volume), qString(expected.volume), label + ' volume');
  for (let i = 0; i < 3; i += 1) {
    assert.equal(qString(actual.firstMoment[i]), qString(expected.firstMoment[i]), label + ' first moment ' + i);
    for (let j = 0; j < 3; j += 1) {
      assert.equal(qString(actual.secondMoment[i][j]), qString(expected.secondMoment[i][j]), label + ' second moment ' + i + ',' + j);
    }
  }
};
const massProperties = (materialGeometries) => {
  const totals = sumMeasures(materialGeometries.map(({ geometry, density }) => scaleMeasure(geometry, density)));
  const mass = totals.volume;
  const center = vScale(totals.firstMoment, qDiv(ONE, mass));
  const trace = qAdd(qAdd(totals.secondMoment[0][0], totals.secondMoment[1][1]), totals.secondMoment[2][2]);
  const inertiaOrigin = totals.secondMoment.map((row, i) =>
    row.map((value, j) => qSub(i === j ? trace : ZERO, value)));
  const centerSquared = vDot(center, center);
  const shift = center.map((x, i) => center.map((y, j) =>
    qMul(mass, qSub(i === j ? centerSquared : ZERO, qMul(x, y)))));
  const inertiaCenter = inertiaOrigin.map((row, i) => row.map((value, j) => qSub(value, shift[i][j])));
  return { mass, center, inertiaCenter };
};
const transformPlane = (plane, rotation, translation) => {
  const normal = rotation.map((row) => vDot(row, plane.a));
  return makePlane(normal, qAdd(plane.b, vDot(normal, translation)));
};
const transformPlanes = (planes, rotation, translation) =>
  planes.map((plane) => transformPlane(plane, rotation, translation));
const remainderPieces = (materialPlane) => cutterPlanes.map((cutter, index) => {
  const planes = [...sourcePlanes, ...cutterPlanes.slice(0, index), complement(cutter), materialPlane];
  return { planes, measure: polyhedronMeasure(planes) };
});
const partitionedMeasure = (regions, xCoordinate) => {
  const left = makePlane([ONE, ZERO, ZERO], xCoordinate);
  const right = makePlane([Q(-1), ZERO, ZERO], qNeg(xCoordinate));
  return sumMeasures(regions.flatMap((region) => [
    polyhedronMeasure([...region.planes, left]),
    polyhedronMeasure([...region.planes, right]),
  ]));
};

const sourceA = polyhedronMeasure([...sourcePlanes, materialAPlane]);
const sourceB = polyhedronMeasure([...sourcePlanes, materialBPlane]);
const extractedPlanesA = [...sourcePlanes, ...cutterPlanes, materialAPlane];
const extractedPlanesB = [...sourcePlanes, ...cutterPlanes, materialBPlane];
const extractedA = polyhedronMeasure(extractedPlanesA);
const extractedB = polyhedronMeasure(extractedPlanesB);
const remainderA = remainderPieces(materialAPlane);
const remainderB = remainderPieces(materialBPlane);
const remainderMeasureA = sumMeasures(remainderA.map((piece) => piece.measure));
const remainderMeasureB = sumMeasures(remainderB.map((piece) => piece.measure));
const sourceMassA = scaleMeasure(sourceA, Q(5, 2));
const sourceMassB = scaleMeasure(sourceB, Q(7, 2));
const extractedMassA = scaleMeasure(extractedA, Q(5, 2));
const extractedMassB = scaleMeasure(extractedB, Q(7, 2));

test('MCC-001 reference oracle reproduces exact source and extracted material volumes', () => {
  assert.equal(qString(sourceA.volume), '38811/256');
  assert.equal(qString(sourceB.volume), '10341/256');
  assert.equal(qString(qAdd(sourceA.volume, sourceB.volume)), '192');
  assert.equal(qString(extractedA.volume), '2338319/821100');
  assert.equal(qString(extractedB.volume), '1470029497/472953600');
  assert.equal(qString(qAdd(extractedA.volume, extractedB.volume)), '1029193/172800');
  assert.equal(qString(extractedMassA.volume), '2338319/328440');
  assert.equal(qString(extractedMassB.volume), '1470029497/135129600');
  assert.equal(qString(qAdd(extractedMassA.volume, extractedMassB.volume)), '17024565199/945907200');
});

test('MCC-001 material composition exposes the aggregate-ledger negative control', () => {
  const extractedSilicate = qAdd(qMul(extractedMassA.volume, Q(3, 4)), qMul(extractedMassB.volume, Q(1, 5)));
  const extractedIron = qAdd(qMul(extractedMassA.volume, Q(1, 4)), qMul(extractedMassB.volume, Q(4, 5)));
  const sourceSilicate = qAdd(qMul(sourceMassA.volume, Q(3, 4)), qMul(sourceMassB.volume, Q(1, 5)));
  const sourceIron = qAdd(qMul(sourceMassA.volume, Q(1, 4)), qMul(sourceMassB.volume, Q(4, 5)));
  const extractedTotal = qAdd(extractedMassA.volume, extractedMassB.volume);
  const sourceTotal = qAdd(sourceMassA.volume, sourceMassB.volume);
  const aggregateSilicate = qDiv(qMul(extractedTotal, sourceSilicate), sourceTotal);
  const aggregateIron = qDiv(qMul(extractedTotal, sourceIron), sourceTotal);
  const remainingMassA = qSub(sourceMassA.volume, extractedMassA.volume);
  const remainingMassB = qSub(sourceMassB.volume, extractedMassB.volume);
  const remainingSilicate = qAdd(qMul(remainingMassA, Q(3, 4)), qMul(remainingMassB, Q(1, 5)));
  const remainingIron = qAdd(qMul(remainingMassA, Q(1, 4)), qMul(remainingMassB, Q(4, 5)));
  assert.equal(qFixed(extractedSilicate), '7.515335897433');
  assert.equal(qFixed(extractedIron), '10.482798802250');
  assert.equal(qString(qAdd(extractedSilicate, remainingSilicate)), qString(sourceSilicate));
  assert.equal(qString(qAdd(extractedIron, remainingIron)), qString(sourceIron));
  assert.equal(qFixed(qSub(aggregateSilicate, extractedSilicate)), '3.293910456976');
  assert.equal(qFixed(qSub(aggregateIron, extractedIron)), '-3.293910456976');
});

test('MCC-001 remainder and artificial partitions preserve exact spatial moments', () => {
  assertMeasureEqual(addMeasures(remainderMeasureA, extractedA), sourceA, 'material A conservation');
  assertMeasureEqual(addMeasures(remainderMeasureB, extractedB), sourceB, 'material B conservation');
  const partitionPositions = [Q(0), Q(1, 4), Q(-1, 2), Q(1)];
  for (const position of partitionPositions) {
    assertMeasureEqual(partitionedMeasure([{ planes: [...sourcePlanes, materialAPlane] }], position), sourceA, 'source A partition ' + qString(position));
    assertMeasureEqual(partitionedMeasure([{ planes: [...sourcePlanes, materialBPlane] }], position), sourceB, 'source B partition ' + qString(position));
    assertMeasureEqual(partitionedMeasure([{ planes: extractedPlanesA }], position), extractedA, 'extract A partition ' + qString(position));
    assertMeasureEqual(partitionedMeasure([{ planes: extractedPlanesB }], position), extractedB, 'extract B partition ' + qString(position));
    assertMeasureEqual(partitionedMeasure(remainderA, position), remainderMeasureA, 'remainder A partition ' + qString(position));
    assertMeasureEqual(partitionedMeasure(remainderB, position), remainderMeasureB, 'remainder B partition ' + qString(position));
  }
});

test('MCC-001 exact fixture has connected remainder and a bonded material interface', () => {
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      assert.equal(qString(vDot(cutterAxes[i], cutterAxes[j])), i === j ? '1' : '0');
    }
  }
  assert.equal(qString(det3(...cutterAxes)), '1');
  const wholeExtract = polyhedronMeasure([...sourcePlanes, ...cutterPlanes]);
  const sourceFaceDimensions = sourcePlanes.map((boundary) =>
    affineDimension(enumerateVertices([
      ...sourcePlanes, ...cutterPlanes, boundary, complement(boundary),
    ]))
  );
  assert.deepEqual(sourceFaceDimensions, [-1, -1, 2, -1, -1, -1]);
  const minX = wholeExtract.vertices.reduce((minimum, point) => qCmp(point[0], minimum) < 0 ? point[0] : minimum, wholeExtract.vertices[0][0]);
  const maxX = wholeExtract.vertices.reduce((maximum, point) => qCmp(point[0], maximum) > 0 ? point[0] : maximum, wholeExtract.vertices[0][0]);
  assert.equal(qString(minX), '-19/20');
  assert.equal(qString(maxX), '29/20');
  assert.ok(remainderA.every((piece) => qCmp(piece.measure.volume, ZERO) > 0));
  assert.ok(remainderB.every((piece) => qCmp(piece.measure.volume, ZERO) > 0));

  const solidPieces = cutterPlanes.map((cutter, index) => [
    ...sourcePlanes, ...cutterPlanes.slice(0, index), complement(cutter),
  ]);
  const edges = [];
  for (let i = 0; i < solidPieces.length - 1; i += 1) {
    for (let j = i + 1; j < solidPieces.length; j += 1) {
      const sharedVertices = enumerateVertices([...solidPieces[i], ...solidPieces[j]]);
      if (affineDimension(sharedVertices) === 2) edges.push([i, j]);
    }
  }
  assert.deepEqual(edges, [
    [0, 2], [0, 3], [0, 4], [0, 5],
    [1, 2], [1, 3], [1, 4], [1, 5],
    [2, 4], [2, 5], [3, 4], [3, 5],
  ]);
  const materialInterface = enumerateVertices([
    ...sourcePlanes, ...cutterPlanes, materialAPlane, materialBPlane,
  ]);
  assert.equal(affineDimension(materialInterface), 2);
  assert.equal(materialInterface.length, 6);
});

test('MCC-001 surface-flux moments independently match the tetrahedral-fan oracle', () => {
  const regions = [
    { name: 'source A', planes: [...sourcePlanes, materialAPlane], tetra: sourceA },
    { name: 'source B', planes: [...sourcePlanes, materialBPlane], tetra: sourceB },
    { name: 'extract A', planes: extractedPlanesA, tetra: extractedA },
    { name: 'extract B', planes: extractedPlanesB, tetra: extractedB },
    ...remainderA.map((piece, index) => ({ name: 'remainder A ' + index, planes: piece.planes, tetra: piece.measure })),
    ...remainderB.map((piece, index) => ({ name: 'remainder B ' + index, planes: piece.planes, tetra: piece.measure })),
  ];
  for (const region of regions) {
    const surface = polyhedronSurfaceMeasure(region.planes);
    assertMeasureEqual(surface, region.tetra, 'surface-flux versus tetrahedral-fan: ' + region.name);
  }
  const combinedSurface = addMeasures(
    polyhedronSurfaceMeasure(extractedPlanesA),
    polyhedronSurfaceMeasure(extractedPlanesB),
  );
  assertMeasureEqual(combinedSurface, addMeasures(extractedA, extractedB), 'combined extracted composite');

  const cubePlanes = [
    makePlane([ONE, ZERO, ZERO], ONE), makePlane([Q(-1), ZERO, ZERO], ZERO),
    makePlane([ZERO, ONE, ZERO], ONE), makePlane([ZERO, Q(-1), ZERO], ZERO),
    makePlane([ZERO, ZERO, ONE], ONE), makePlane([ZERO, ZERO, Q(-1)], ZERO),
  ];
  const tetrahedronPlanes = [
    makePlane([Q(-1), ZERO, ZERO], ZERO),
    makePlane([ZERO, Q(-1), ZERO], ZERO),
    makePlane([ZERO, ZERO, Q(-1)], ZERO),
    makePlane([ONE, ONE, ONE], ONE),
  ];
  assertMeasureEqual(polyhedronSurfaceMeasure(cubePlanes), polyhedronMeasure(cubePlanes), 'surface flux unit cube');
  assertMeasureEqual(polyhedronSurfaceMeasure(tetrahedronPlanes), polyhedronMeasure(tetrahedronPlanes), 'surface flux standard tetrahedron');

  const partitionPositions = [Q(0), Q(1, 4), Q(-1, 2), Q(1)];
  const partitionCases = [
    { name: 'source A', regions: [{ planes: [...sourcePlanes, materialAPlane] }], expected: sourceA },
    { name: 'source B', regions: [{ planes: [...sourcePlanes, materialBPlane] }], expected: sourceB },
    { name: 'extract A', regions: [{ planes: extractedPlanesA }], expected: extractedA },
    { name: 'extract B', regions: [{ planes: extractedPlanesB }], expected: extractedB },
    { name: 'remainder A', regions: remainderA.map((piece) => ({ planes: piece.planes })), expected: remainderMeasureA },
    { name: 'remainder B', regions: remainderB.map((piece) => ({ planes: piece.planes })), expected: remainderMeasureB },
  ];
  for (const partition of partitionCases) {
    for (const position of partitionPositions) {
      assertMeasureEqual(
        partitionedSurfaceMeasure(partition.regions, position),
        partition.expected,
        'surface-flux partition ' + partition.name + ' at x=' + qString(position),
      );
    }
  }
});

test('MCC-001 oracle preserves mass properties under rigid destination placement', () => {
  const props = massProperties([
    { geometry: extractedA, density: Q(5, 2) },
    { geometry: extractedB, density: Q(7, 2) },
  ]);
  assert.equal(qFixed(props.center[0]), '0.252723653572');
  assert.equal(qFixed(props.center[1]), '1.857084850422');
  assert.equal(qFixed(props.center[2]), '-0.008194325136');
  const expectedInertia = [
    ['12.575335013562', '1.378240349182', '-0.126464842308'],
    ['1.378240349182', '8.650409115806', '-1.369843903365'],
    ['-0.126464842308', '-1.369843903365', '10.877149354756'],
  ];
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      assert.ok(Math.abs(qNumber(props.inertiaCenter[i][j]) - Number(expectedInertia[i][j])) < 1e-11);
    }
  }
  const rotation = [
    [ZERO, Q(-1), ZERO],
    [ONE, ZERO, ZERO],
    [ZERO, ZERO, ONE],
  ];
  const destination = [Q(8), ZERO, ZERO];
  const translation = vSub(destination, rotation.map((row) => vDot(row, props.center)));
  const movedSource = transformPlanes(sourcePlanes, rotation, translation);
  const movedCutter = transformPlanes(cutterPlanes, rotation, translation);
  const movedMaterialA = transformPlane(materialAPlane, rotation, translation);
  const movedMaterialB = transformPlane(materialBPlane, rotation, translation);
  const movedA = polyhedronMeasure([...movedSource, ...movedCutter, movedMaterialA]);
  const movedB = polyhedronMeasure([...movedSource, ...movedCutter, movedMaterialB]);
  assert.equal(qString(movedA.volume), qString(extractedA.volume));
  assert.equal(qString(movedB.volume), qString(extractedB.volume));
  const movedProps = massProperties([
    { geometry: movedA, density: Q(5, 2) },
    { geometry: movedB, density: Q(7, 2) },
  ]);
  assert.ok(vEqual(movedProps.center, destination));
  const expectedMovedInertia = mMultiply(mMultiply(rotation, props.inertiaCenter), mTranspose(rotation));
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      assert.equal(qString(movedProps.inertiaCenter[i][j]), qString(expectedMovedInertia[i][j]));
    }
  }
  assert.ok([...movedA.vertices, ...movedB.vertices].every((point) => qCmp(point[0], Q(4)) > 0),
    'destination fragment must not overlap source x <= 4');
});

test('MCC-001 oracle reproduces analytic cube and tetrahedron moments', () => {
  const cube = polyhedronMeasure([
    makePlane([ONE, ZERO, ZERO], ONE),
    makePlane([Q(-1), ZERO, ZERO], ZERO),
    makePlane([ZERO, ONE, ZERO], ONE),
    makePlane([ZERO, Q(-1), ZERO], ZERO),
    makePlane([ZERO, ZERO, ONE], ONE),
    makePlane([ZERO, ZERO, Q(-1)], ZERO),
  ]);
  assert.equal(qString(cube.volume), '1');
  for (let axis = 0; axis < 3; axis += 1) {
    assert.equal(qString(cube.firstMoment[axis]), '1/2');
    for (let other = 0; other < 3; other += 1) {
      assert.equal(qString(cube.secondMoment[axis][other]), axis === other ? '1/3' : '1/4');
    }
  }
  const cubeProps = massProperties([{ geometry: cube, density: ONE }]);
  assert.deepEqual(cubeProps.center.map(qString), ['1/2', '1/2', '1/2']);
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      assert.equal(qString(cubeProps.inertiaCenter[i][j]), i === j ? '1/6' : '0');
    }
  }

  const tetrahedronPlanes = [
    makePlane([Q(-1), ZERO, ZERO], ZERO),
    makePlane([ZERO, Q(-1), ZERO], ZERO),
    makePlane([ZERO, ZERO, Q(-1)], ZERO),
    makePlane([ONE, ONE, ONE], ONE),
  ];
  const tetrahedron = polyhedronMeasure(tetrahedronPlanes);
  assert.equal(qString(tetrahedron.volume), '1/6');

  // A unimodular shear plus translation creates an oblique tetrahedron while
  // preserving exact volume. Its expected moments are transformed analytically
  // from the standard tetrahedron, not recomputed by either geometry integrator.
  const shear = [
    [ONE, ONE, ZERO],
    [ZERO, ONE, ONE],
    [ZERO, ZERO, ONE],
  ];
  const inverseTranspose = [
    [ONE, ZERO, ZERO],
    [Q(-1), ONE, ZERO],
    [ONE, Q(-1), ONE],
  ];
  const shift = [Q(2), Q(-3), Q(1, 2)];
  const shearedPlanes = transformPlanes(tetrahedronPlanes, inverseTranspose, shift);
  const shearedTetrahedron = polyhedronMeasure(shearedPlanes);
  const shearedSurfaceTetrahedron = polyhedronSurfaceMeasure(shearedPlanes);

  const transformMoment = (measure) => {
    const linearFirst = shear.map((row) => vDot(row, measure.firstMoment));
    const first = vAdd(linearFirst, vScale(shift, measure.volume));
    let second = mMultiply(mMultiply(shear, measure.secondMoment), mTranspose(shear));
    second = mAdd(second, outer(linearFirst, shift));
    second = mAdd(second, outer(shift, linearFirst));
    second = mAdd(second, mScale(outer(shift, shift), measure.volume));
    return { volume: measure.volume, firstMoment: first, secondMoment: second, vertices: [] };
  };
  const expectedSheared = transformMoment(tetrahedron);
  assertMeasureEqual(shearedTetrahedron, expectedSheared, 'unimodular sheared tetrahedron');
  assertMeasureEqual(shearedSurfaceTetrahedron, expectedSheared, 'surface-flux unimodular sheared tetrahedron');
  assert.equal(qString(shearedTetrahedron.volume), '1/6');
  const expectedShearedCenter = vScale(expectedSheared.firstMoment, Q(6));
  const actualShearedCenter = massProperties([{ geometry: shearedTetrahedron, density: ONE }]).center;
  assert.ok(vEqual(actualShearedCenter, expectedShearedCenter), 'sheared tetrahedron centre of mass');

  for (let axis = 0; axis < 3; axis += 1) {
    assert.equal(qString(tetrahedron.firstMoment[axis]), '1/24');
    for (let other = 0; other < 3; other += 1) {
      assert.equal(qString(tetrahedron.secondMoment[axis][other]), axis === other ? '1/60' : '1/120');
    }
  }
});

test('MCC-001 affine reflection reverses orientation without changing positive spatial measure', () => {
  const tetrahedronPlanes = [
    makePlane([Q(-1), ZERO, ZERO], ZERO),
    makePlane([ZERO, Q(-1), ZERO], ZERO),
    makePlane([ZERO, ZERO, Q(-1)], ZERO),
    makePlane([ONE, ONE, ONE], ONE),
  ];
  const tetrahedron = polyhedronMeasure(tetrahedronPlanes);
  const linear = [
    [Q(-1), ONE, ZERO],
    [ZERO, Q(2), ONE],
    [ZERO, ZERO, ONE],
  ];
  const inverseTranspose = [
    [Q(-1), ZERO, ZERO],
    [Q(1, 2), Q(1, 2), ZERO],
    [Q(-1, 2), Q(-1, 2), ONE],
  ];
  const translation = [Q(3, 2), Q(-2, 3), Q(5, 4)];
  const determinantMagnitude = Q(2);
  const transformedPlanes = transformPlanes(tetrahedronPlanes, inverseTranspose, translation);

  const firstLinear = linear.map((row) => vDot(row, tetrahedron.firstMoment));
  const firstTranslated = vAdd(firstLinear, vScale(translation, tetrahedron.volume));
  let second = mMultiply(mMultiply(linear, tetrahedron.secondMoment), mTranspose(linear));
  second = mAdd(second, outer(firstLinear, translation));
  second = mAdd(second, outer(translation, firstLinear));
  second = mAdd(second, mScale(outer(translation, translation), tetrahedron.volume));
  const expected = {
    volume: qMul(tetrahedron.volume, determinantMagnitude),
    firstMoment: vScale(firstTranslated, determinantMagnitude),
    secondMoment: mScale(second, determinantMagnitude),
    vertices: [],
  };

  const actual = polyhedronMeasure(transformedPlanes);
  const surface = polyhedronSurfaceMeasure(transformedPlanes);
  assertMeasureEqual(actual, expected, 'orientation-reversing affine transform, tetrahedral-fan path');
  assertMeasureEqual(surface, expected, 'orientation-reversing affine transform, surface-flux path');
  assert.equal(qString(actual.volume), '1/3');
});

test('MCC-001 oracle handles a non-simple octahedron and redundant supporting constraints', () => {
  // |x| + |y| + |z| <= 1, represented by all eight signed support planes.
  // Each axial vertex is incident to four facets, so this is deliberately
  // non-simple; redundant constraints touch a vertex or edge without cutting it.
  const octahedronPlanes = [];
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      for (const sz of [-1, 1]) {
        octahedronPlanes.push(makePlane(
          [Q(sx), Q(sy), Q(sz)],
          ONE,
        ));
      }
    }
  }
  const exact = polyhedronMeasure(octahedronPlanes);
  const surface = polyhedronSurfaceMeasure(octahedronPlanes);
  assert.equal(qString(exact.volume), '4/3');
  assertMeasureEqual(surface, exact, 'non-simple octahedron surface-flux cross-check');
  assert.deepEqual(exact.firstMoment.map(qString), ['0', '0', '0']);
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      assert.equal(
        qString(exact.secondMoment[row][column]),
        row === column ? '2/15' : '0',
      );
    }
  }

  const redundant = [
    makePlane([ONE, ZERO, ZERO], ONE),
    makePlane([Q(-1), ZERO, ZERO], ONE),
    makePlane([ONE, ONE, ZERO], ONE),
    makePlane([ZERO, ONE, ONE], ONE),
    makePlane([Q(2), Q(2), Q(2)], Q(2)),
  ];
  const extended = [...octahedronPlanes, ...redundant];
  assertMeasureEqual(
    polyhedronMeasure(extended),
    exact,
    'non-simple octahedron with redundant supporting constraints, tetrahedral-fan path',
  );
  assertMeasureEqual(
    polyhedronSurfaceMeasure(extended),
    exact,
    'non-simple octahedron with redundant supporting constraints, surface-flux path',
  );
});

test('MCC-001 oracle preserves exact moments under non-uniform affine scale, shear and translation', () => {
  const tetrahedronPlanes = [
    makePlane([Q(-1), ZERO, ZERO], ZERO),
    makePlane([ZERO, Q(-1), ZERO], ZERO),
    makePlane([ZERO, ZERO, Q(-1)], ZERO),
    makePlane([ONE, ONE, ONE], ONE),
  ];
  const tetrahedron = polyhedronMeasure(tetrahedronPlanes);
  const linear = [
    [Q(2), ONE, ZERO],
    [ZERO, ONE, ONE],
    [ZERO, ZERO, Q(3)],
  ];
  const inverseTranspose = [
    [Q(1, 2), ZERO, ZERO],
    [Q(-1, 2), ONE, ZERO],
    [Q(1, 6), Q(-1, 3), Q(1, 3)],
  ];
  const translation = [Q(-5, 3), Q(7, 4), Q(2, 5)];
  const determinant = Q(6);
  const transformedPlanes = transformPlanes(tetrahedronPlanes, inverseTranspose, translation);

  const transformedFirstBeforeTranslation = linear.map((row) => vDot(row, tetrahedron.firstMoment));
  const transformedFirst = vAdd(
    transformedFirstBeforeTranslation,
    vScale(translation, tetrahedron.volume),
  );
  let transformedSecond = mMultiply(
    mMultiply(linear, tetrahedron.secondMoment),
    mTranspose(linear),
  );
  transformedSecond = mAdd(transformedSecond, outer(transformedFirstBeforeTranslation, translation));
  transformedSecond = mAdd(transformedSecond, outer(translation, transformedFirstBeforeTranslation));
  transformedSecond = mAdd(
    transformedSecond,
    mScale(outer(translation, translation), tetrahedron.volume),
  );
  const expected = {
    volume: qMul(tetrahedron.volume, determinant),
    firstMoment: vScale(transformedFirst, determinant),
    secondMoment: mScale(transformedSecond, determinant),
    vertices: [],
  };

  const actual = polyhedronMeasure(transformedPlanes);
  const surface = polyhedronSurfaceMeasure(transformedPlanes);
  assertMeasureEqual(actual, expected, 'non-uniform affine tetrahedron, tetrahedral-fan path');
  assertMeasureEqual(surface, expected, 'non-uniform affine tetrahedron, surface-flux path');
  assert.equal(qString(actual.volume), '1');
  const actualProperties = massProperties([{ geometry: actual, density: ONE }]);
  const expectedProperties = massProperties([{ geometry: expected, density: ONE }]);
  assert.deepEqual(actualProperties.center.map(qString), expectedProperties.center.map(qString));
  assert.deepEqual(
    actualProperties.inertiaCenter.map((row) => row.map(qString)),
    expectedProperties.inertiaCenter.map((row) => row.map(qString)),
  );
});

test('MCC-001 oracle preserves exact tetrahedron moments across a deterministic affine stress sweep', () => {
  const basePlanes = [
    makePlane([Q(-1), ZERO, ZERO], ZERO),
    makePlane([ZERO, Q(-1), ZERO], ZERO),
    makePlane([ZERO, ZERO, Q(-1)], ZERO),
    makePlane([ONE, ONE, ONE], ONE),
  ];
  const base = polyhedronMeasure(basePlanes);
  for (let index = 0; index < 64; index += 1) {
    const a = Q((index * 7) % 13 - 6);
    const b = Q((index * 11) % 17 - 8);
    const c = Q((index * 5) % 11 - 5);
    const sign = index % 2 === 0 ? ONE : Q(-1);
    const linear = [
      [sign, qMul(sign, a), qMul(sign, b)],
      [ZERO, ONE, c],
      [ZERO, ZERO, ONE],
    ];
    const inverseTranspose = [
      [sign, ZERO, ZERO],
      [qNeg(a), ONE, ZERO],
      [qSub(qMul(a, c), b), qNeg(c), ONE],
    ];
    const translation = [
      Q(index % 19 - 9, 7),
      Q(index % 11 - 5, 5),
      Q(index % 23 - 11, 9),
    ];
    const transformedPlanes = transformPlanes(basePlanes, inverseTranspose, translation);
    const firstLinear = linear.map((row) => vDot(row, base.firstMoment));
    const firstTranslated = vAdd(firstLinear, vScale(translation, base.volume));
    let second = mMultiply(mMultiply(linear, base.secondMoment), mTranspose(linear));
    second = mAdd(second, outer(firstLinear, translation));
    second = mAdd(second, outer(translation, firstLinear));
    second = mAdd(second, mScale(outer(translation, translation), base.volume));
    const expected = {
      volume: base.volume,
      firstMoment: firstTranslated,
      secondMoment: second,
      vertices: [],
    };
    assertMeasureEqual(
      polyhedronMeasure(transformedPlanes),
      expected,
      'affine stress tetrahedral-fan case ' + index,
    );
    assertMeasureEqual(
      polyhedronSurfaceMeasure(transformedPlanes),
      expected,
      'affine stress surface-flux case ' + index,
    );
  }
});

test('MCC-001 half-space oracle preserves orientation and rejects degenerate/unbounded regions', () => {
  const xLessEqualZero = makePlane([ONE, ZERO, ZERO], ZERO);
  const xGreaterEqualZero = makePlane([Q(-1), ZERO, ZERO], ZERO);
  const duplicateXLessEqualZero = makePlane([Q(2), ZERO, ZERO], ZERO);
  assert.notEqual(planeKey(xLessEqualZero), planeKey(xGreaterEqualZero));
  assert.equal(planeKey(xLessEqualZero), planeKey(duplicateXLessEqualZero));
  const scaledReorderedSourceA = [...sourcePlanes, materialAPlane]
    .reverse()
    .map((plane, index) => {
      const positiveScale = Q(index + 2);
      return makePlane(
        plane.a.map((coefficient) => qMul(coefficient, positiveScale)),
        qMul(plane.b, positiveScale),
      );
    });
  assertMeasureEqual(
    polyhedronMeasure(scaledReorderedSourceA),
    sourceA,
    'positive plane scaling and reversed plane order, tetrahedral-fan path',
  );
  assertMeasureEqual(
    polyhedronSurfaceMeasure(scaledReorderedSourceA),
    sourceA,
    'positive plane scaling and reversed plane order, surface-flux path',
  );
  assert.equal(isBounded(sourcePlanes), true);
  assert.equal(isBounded(cutterPlanes), true);
  assert.equal(isFeasible(cutterPlanes), true);
  assert.equal(isBounded(sourcePlanes.slice(1)), false);
  assert.throws(() => polyhedronMeasure([...sourcePlanes, makePlane([ZERO, ZERO, ZERO], ONE)]), /non-zero/);
  assert.equal(isFeasible(sourcePlanes), true);
  assert.equal(isFeasible([makePlane([ONE, ZERO, ZERO], ZERO)]), true);
  assert.equal(isFeasible([
    makePlane([ONE, ZERO, ZERO], ZERO),
    makePlane([Q(-1), ZERO, ZERO], Q(-1)),
  ]), false);
  assert.throws(
    () => polyhedronMeasure([makePlane([ONE, ZERO, ZERO], ZERO)]),
    /unbounded non-empty region/,
  );
  const positiveOctant = [
    makePlane([Q(-1), ZERO, ZERO], ZERO),
    makePlane([ZERO, Q(-1), ZERO], ZERO),
    makePlane([ZERO, ZERO, Q(-1)], ZERO),
  ];
  assert.equal(enumerateVertices(positiveOctant).length, 1);
  assert.throws(() => polyhedronMeasure(positiveOctant), /unbounded non-empty region/);
  const impossibleBounded = polyhedronMeasure([
    ...sourcePlanes,
    makePlane([ONE, ZERO, ZERO], Q(-5)),
  ]);
  assert.equal(qString(impossibleBounded.volume), '0');
  const zeroThickness = polyhedronMeasure([...sourcePlanes, xLessEqualZero, xGreaterEqualZero]);
  assert.equal(qString(zeroThickness.volume), '0');
});


// Independent boundedness cross-check from positive spanning, not pairwise
// cross-product recession-ray enumeration. For a finite non-empty polyhedron
// P={x | n_i·x <= b_i}, the recession cone is {0} exactly when the normals'
// positive hull is all of R^3. By conic Caratheodory, each target direction
// needs at most three generators, so exact 1/2/3-normal enumeration suffices.
const positiveConeContainsVector = (normals, target) => {
  const nonNegative = (value) => qCmp(value, ZERO) >= 0;
  const represents = (weights, generators) => {
    if (!weights.every(nonNegative)) return false;
    return target.every((component, axis) => qEq(
      weights.reduce((sum, weight, index) => qAdd(sum, qMul(weight, generators[index][axis])), ZERO),
      component,
    ));
  };

  for (const normal of normals) {
    const pivot = normal.findIndex((component) => component.n !== 0n);
    if (pivot < 0) continue;
    const weight = qDiv(target[pivot], normal[pivot]);
    if (nonNegative(weight) && represents([weight], [normal])) return true;
  }

  for (let first = 0; first < normals.length - 1; first += 1) {
    for (let second = first + 1; second < normals.length; second += 1) {
      const a = normals[first], b = normals[second];
      for (let row = 0; row < 2; row += 1) {
        for (let column = row + 1; column < 3; column += 1) {
          const determinant = qSub(qMul(a[row], b[column]), qMul(a[column], b[row]));
          if (determinant.n === 0n) continue;
          const weightA = qDiv(
            qSub(qMul(target[row], b[column]), qMul(target[column], b[row])),
            determinant,
          );
          const weightB = qDiv(
            qSub(qMul(a[row], target[column]), qMul(a[column], target[row])),
            determinant,
          );
          if (represents([weightA, weightB], [a, b])) return true;
        }
      }
    }
  }

  for (let first = 0; first < normals.length - 2; first += 1) {
    for (let second = first + 1; second < normals.length - 1; second += 1) {
      for (let third = second + 1; third < normals.length; third += 1) {
        const a = normals[first], b = normals[second], c = normals[third];
        const determinant = det3(a, b, c);
        if (determinant.n === 0n) continue;
        const weights = [
          qDiv(det3(target, b, c), determinant),
          qDiv(det3(a, target, c), determinant),
          qDiv(det3(a, b, target), determinant),
        ];
        if (represents(weights, [a, b, c])) return true;
      }
    }
  }
  return false;
};

const isBoundedByPositiveSpan = (inputPlanes) => {
  const normals = uniquePlanes(inputPlanes).map((plane) => plane.a);
  const coordinateDirections = [
    [ONE, ZERO, ZERO], [Q(-1), ZERO, ZERO],
    [ZERO, ONE, ZERO], [ZERO, Q(-1), ZERO],
    [ZERO, ZERO, ONE], [ZERO, ZERO, Q(-1)],
  ];
  return coordinateDirections.every((direction) => positiveConeContainsVector(normals, direction));
};

test('MCC-001 boundedness agrees with an independent exact positive-span criterion', () => {
  const tetrahedralNormals = [
    [ONE, ONE, ONE],
    [ONE, Q(-1), Q(-1)],
    [Q(-1), ONE, Q(-1)],
    [Q(-1), Q(-1), ONE],
  ];
  const narrowTransform = (normal) => [
    qAdd(qMul(Q(3), normal[0]), normal[1]),
    qAdd(qMul(Q(2), normal[1]), normal[2]),
    qAdd(normal[0], normal[2]),
  ];
  const fixtures = [
    { name: 'source box', planes: sourcePlanes, bounded: true },
    { name: 'oriented cutter', planes: cutterPlanes, bounded: true },
    { name: 'tetrahedral positive span', planes: tetrahedralNormals.map((normal) => makePlane(normal, ZERO)), bounded: true },
    { name: 'narrowly transformed positive span', planes: tetrahedralNormals.map((normal) => makePlane(narrowTransform(normal), ZERO)), bounded: true },
    { name: 'rank-two lineality', planes: [
      makePlane([ONE, ZERO, ZERO], ZERO), makePlane([Q(-1), ZERO, ZERO], ZERO),
      makePlane([ZERO, ONE, ZERO], ZERO), makePlane([ZERO, Q(-1), ZERO], ZERO),
    ], bounded: false },
    { name: 'positive octant', planes: [
      makePlane([Q(-1), ZERO, ZERO], ZERO),
      makePlane([ZERO, Q(-1), ZERO], ZERO),
      makePlane([ZERO, ZERO, Q(-1)], ZERO),
    ], bounded: false },
    { name: 'rank-three pointed recession cone', planes: [
      makePlane([ONE, ZERO, ZERO], ZERO),
      makePlane([ZERO, ONE, ZERO], ZERO),
      makePlane([ZERO, ZERO, ONE], ZERO),
      makePlane([ONE, ONE, ONE], ZERO),
    ], bounded: false },
  ];

  for (const fixture of fixtures) {
    assert.equal(isBoundedByPositiveSpan(fixture.planes), fixture.bounded, fixture.name + ' positive-span expectation');
    assert.equal(isBounded(fixture.planes), fixture.bounded, fixture.name + ' pair-cross expectation');
  }

  let state = 0x6d2b79f5;
  const next = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state;
  };
  for (let trial = 0; trial < 512; trial += 1) {
    const count = 3 + (next() % 7);
    const planes = [];
    for (let index = 0; index < count; index += 1) {
      let normal;
      do {
        normal = [Q((next() % 7) - 3), Q((next() % 7) - 3), Q((next() % 7) - 3)];
      } while (vZero(normal));
      planes.push(makePlane(normal, ZERO));
    }
    const positiveSpan = isBoundedByPositiveSpan(planes);
    assert.equal(isBounded(planes), positiveSpan, 'deterministic exact normal-set comparison ' + trial);
  }
});


// A separate volume check for the complete extraction. In cutter-local
// coordinates E is the oriented cutter box clipped only by source face y<=3.
// Measuring the removed corner uses the closed-form volume of a box-corner
// simplex, not the oracle's plane-triple vertices or face triangulation.
test('MCC-001 total extraction volume matches independent local-box simplex clipping', () => {
  // The transformed cutter bounds are inside every source face except y=3.
  assert.ok(qCmp(Q(-19, 20), Q(-4)) > 0 && qCmp(Q(29, 20), Q(4)) < 0);
  assert.ok(qCmp(Q(7, 26), Q(-3)) > 0 && qCmp(Q(433, 130), Q(3)) > 0);
  assert.ok(qCmp(Q(-177, 130), Q(-2)) > 0 && qCmp(Q(177, 130), Q(2)) < 0);

  const fullLengths = [Q(12, 5), Q(9, 5), Q(7, 5)];
  const weights = [Q(12), Q(3), Q(4)];
  const excludedCornerThreshold = Q(43, 10);
  // The threshold intercept lies below every corresponding box length, so
  // no upper face truncates this corner simplex.
  for (let axis = 0; axis < 3; axis += 1) {
    assert.ok(qCmp(qDiv(excludedCornerThreshold, weights[axis]), fullLengths[axis]) < 0);
  }

  const cutterVolume = fullLengths.reduce(qMul, ONE);
  const excludedCornerVolume = qDiv(
    qMul(qMul(excludedCornerThreshold, excludedCornerThreshold), excludedCornerThreshold),
    qMul(Q(6), weights.reduce(qMul, ONE)),
  );
  const independentlyClippedVolume = qSub(cutterVolume, excludedCornerVolume);
  const oracleExtractedVolume = qAdd(extractedA.volume, extractedB.volume);

  assert.equal(qString(independentlyClippedVolume), '1029193/172800');
  assert.equal(qString(oracleExtractedVolume), qString(independentlyClippedVolume));
});


// Independently integrate the two material volumes in cutter-local coordinates.
// The material plane cuts a rectangular box; its exact 3-D box-spline CDF is
// an inclusion/exclusion sum of corner-simplex volumes. The planetary source
// box removes a separate corner simplex, proven to lie wholly in material B.
// No oracle vertex enumeration, face hull or face triangulation is used.
test('MCC-001 material A/B extracted volumes match independent cutter-local box-spline clipping', () => {
  const half = [Q(6, 5), Q(9, 10), Q(7, 10)];
  const fullLengths = half.map((value) => qMul(Q(2), value));
  const cutterVolume = fullLengths.reduce(qMul, ONE);

  // The world cutter centre is (1/4, 9/5, 0), and its local axes yield
  // world-plane coefficients (17, -14, 23) / 13 for x + 2y - z.
  const sourceProjection = qAdd(Q(1, 4), qMul(Q(2), Q(9, 5)));
  assert.equal(qString(sourceProjection), '77/20');
  const materialWorldLimit = Q(15, 4);
  const localPlaneLimit = qMul(Q(13), qSub(materialWorldLimit, sourceProjection));
  assert.equal(qString(localPlaneLimit), '-13/10');

  const xReach = qDiv(
    qAdd(qAdd(qMul(Q(3), half[0]), qMul(Q(4), half[1])), qMul(Q(12), half[2])),
    Q(13),
  );
  const yReach = qDiv(
    qAdd(qAdd(qMul(Q(12), half[0]), qMul(Q(3), half[1])), qMul(Q(4), half[2])),
    Q(13),
  );
  const zReach = qDiv(
    qAdd(qAdd(qMul(Q(4), half[0]), qMul(Q(12), half[1])), qMul(Q(3), half[2])),
    Q(13),
  );
  assert.ok(qCmp(qSub(Q(1, 4), xReach), Q(-4)) > 0);
  assert.ok(qCmp(qAdd(Q(1, 4), xReach), Q(4)) < 0);
  assert.ok(qCmp(qSub(Q(9, 5), yReach), Q(-3)) > 0);
  assert.ok(qCmp(qAdd(Q(9, 5), yReach), Q(3)) > 0);
  assert.ok(qCmp(zReach, Q(2)) < 0);
  // Thus the cutter is clipped only by source face y<=3.

  const capThreshold = Q(43, 10);
  const capWeights = [Q(12), Q(3), Q(4)];
  for (let axis = 0; axis < 3; axis += 1) {
    assert.ok(qCmp(qDiv(capThreshold, capWeights[axis]), fullLengths[axis]) < 0);
  }
  const capVolume = qDiv(
    qMul(qMul(capThreshold, capThreshold), capThreshold),
    qMul(Q(6), capWeights.reduce(qMul, ONE)),
  );
  assert.equal(qString(capVolume), '79507/864000');

  // On that excluded cap, define deficits from the maximum-y corner:
  // 12a + 3b + 4c <= 43/10. The material-plane expression is
  // 491/10 - 17a - 14b - 23c. Its minimum over the cap is at least
  // 491/10 - (23/4)(43/10) = 195/8, which is > -13/10.
  // Therefore the source-box cap lies entirely in material B.
  const capMaterialLowerBound = qSub(Q(491, 10), qMul(Q(23, 4), capThreshold));
  assert.equal(qString(capMaterialLowerBound), '195/8');
  assert.ok(qCmp(capMaterialLowerBound, localPlaneLimit) > 0);

  // Material A is the half-space 17u - 14v + 23w <= -13/10.
  // Shift to its minimum corner. The three non-negative coordinates have
  // lengths 204/5, 126/5 and 161/5; their sum must be <= 239/5.
  const weights = [Q(17), Q(14), Q(23)];
  const minimumProjection = Q(-491, 10);
  const simplexThreshold = qSub(localPlaneLimit, minimumProjection);
  assert.equal(qString(simplexThreshold), '239/5');
  const simplexLengths = weights.map((weight, axis) => qMul(weight, fullLengths[axis]));
  for (let axis = 0; axis < 3; axis += 1) {
    assert.equal(qString(simplexLengths[axis]), ['204/5', '126/5', '161/5'][axis]);
    assert.ok(qCmp(qSub(simplexThreshold, simplexLengths[axis]), ZERO) > 0);
  }
  for (let a = 0; a < 3; a += 1) {
    for (let b = a + 1; b < 3; b += 1) {
      assert.ok(qCmp(qAdd(simplexLengths[a], simplexLengths[b]), simplexThreshold) > 0);
    }
  }

  const cube = (value) => qMul(qMul(value, value), value);
  let inclusionExclusion = cube(simplexThreshold);
  for (const length of simplexLengths) {
    inclusionExclusion = qSub(inclusionExclusion, cube(qSub(simplexThreshold, length)));
  }
  const materialAWholeCutter = qDiv(
    inclusionExclusion,
    qMul(Q(6), weights.reduce(qMul, ONE)),
  );
  const materialBExtracted = qSub(qSub(cutterVolume, materialAWholeCutter), capVolume);

  assert.equal(qString(cutterVolume), '756/125');
  assert.equal(qString(materialAWholeCutter), '2338319/821100');
  assert.equal(qString(materialBExtracted), '1470029497/472953600');
  assert.equal(qString(materialAWholeCutter), qString(extractedA.volume));
  assert.equal(qString(materialBExtracted), qString(extractedB.volume));
});


// Independent exact box-spline moments for the complete MCC-001 extraction
// and its source remainder. This path integrates clipped boxes directly in
// cutter/source-local coordinates. It does not use half-space vertex
// enumeration, face reconstruction, face triangulation, or remainderPieces().
const independentFactorial = (value) => {
  let result = 1n;
  for (let factor = 2; factor <= value; factor += 1) result *= BigInt(factor);
  return result;
};
const independentBinomial = (n, k) => Q(
  independentFactorial(n),
  independentFactorial(k) * independentFactorial(n - k),
);
const independentPower = (value, exponent) => {
  let result = ONE;
  for (let index = 0; index < exponent; index += 1) result = qMul(result, value);
  return result;
};

// Exact integral of q^p over q_i >= 0, q_i <= weightedLength_i / weight_i,
// and sum(weight_i*q_i) <= threshold. Inclusion/exclusion shifts each active
// upper bound; each resulting positive orthant simplex has a closed-form
// monomial integral. Returned moments are in the original q coordinates.
const independentBoxSplineMonomial = (weights, weightedLengths, threshold, exponents) => {
  let total = ZERO;
  for (let mask = 0; mask < 8; mask += 1) {
    let remaining = threshold;
    for (let axis = 0; axis < 3; axis += 1) {
      if (mask & (1 << axis)) remaining = qSub(remaining, weightedLengths[axis]);
    }
    if (qCmp(remaining, ZERO) <= 0) continue;

    const terms = [];
    for (let axis = 0; axis < 3; axis += 1) {
      const degree = exponents[axis];
      if (mask & (1 << axis)) {
        terms.push(Array.from({ length: degree + 1 }, (_, power) => ({
          power,
          coefficient: qMul(
            independentBinomial(degree, power),
            independentPower(weightedLengths[axis], degree - power),
          ),
        })));
      } else {
        terms.push([{ power: degree, coefficient: ONE }]);
      }
    }

    for (const first of terms[0]) {
      for (const second of terms[1]) {
        for (const third of terms[2]) {
          const powers = [first.power, second.power, third.power];
          const order = powers.reduce((sum, power) => sum + power, 0);
          const coefficient = qMul(qMul(first.coefficient, second.coefficient), third.coefficient);
          const simplexCoefficient = Q(
            independentFactorial(powers[0])
              * independentFactorial(powers[1])
              * independentFactorial(powers[2]),
            independentFactorial(order + 3),
          );
          let term = qMul(coefficient, simplexCoefficient);
          term = qMul(term, independentPower(remaining, order + 3));
          const odd = ((mask & 1) ? 1 : 0) + ((mask & 2) ? 1 : 0) + ((mask & 4) ? 1 : 0);
          total = qAdd(total, odd % 2 ? qNeg(term) : term);
        }
      }
    }
  }

  let jacobian = ONE;
  for (let axis = 0; axis < 3; axis += 1) {
    jacobian = qMul(jacobian, independentPower(weights[axis], exponents[axis] + 1));
  }
  return qDiv(total, jacobian);
};

const independentBoxSplineMeasure = (weights, weightedLengths, threshold) => {
  const integrate = (exponents) => independentBoxSplineMonomial(
    weights, weightedLengths, threshold, exponents,
  );
  const volume = integrate([0, 0, 0]);
  const firstMoment = Array.from({ length: 3 }, (_, axis) => (
    integrate(Array.from({ length: 3 }, (_, index) => index === axis ? 1 : 0))
  ));
  const secondMoment = Array.from({ length: 3 }, (_, row) => (
    Array.from({ length: 3 }, (_, column) => integrate(
      Array.from({ length: 3 }, (_, axis) => (
        (axis === row ? 1 : 0) + (axis === column ? 1 : 0)
      )),
    ))
  ));
  return { volume, firstMoment, secondMoment, vertices: [] };
};

const independentBoxMeasure = (lengths) => {
  const volume = lengths.reduce(qMul, ONE);
  const firstMoment = lengths.map((length) => qMul(volume, qDiv(length, Q(2))));
  const secondMoment = Array.from({ length: 3 }, (_, row) => (
    Array.from({ length: 3 }, (_, column) => row === column
      ? qMul(volume, qDiv(independentPower(lengths[row], 2), Q(3)))
      : qMul(volume, qMul(qDiv(lengths[row], Q(2)), qDiv(lengths[column], Q(2)))))
  ));
  return { volume, firstMoment, secondMoment, vertices: [] };
};

const independentCenteredBoxMeasure = (halfExtents) => {
  const volume = halfExtents.map((value) => qMul(value, Q(2))).reduce(qMul, ONE);
  const firstMoment = [ZERO, ZERO, ZERO];
  const secondMoment = Array.from({ length: 3 }, (_, row) => (
    Array.from({ length: 3 }, (_, column) => row === column
      ? qMul(volume, qDiv(independentPower(halfExtents[row], 2), Q(3)))
      : ZERO)
  ));
  return { volume, firstMoment, secondMoment, vertices: [] };
};

// Push raw moments through p = translation + columns*q. The Jacobian is
// supplied explicitly because source coordinates include a scale of two,
// whereas cutter-local coordinates are related by a rigid rotation.
const independentAffineMeasure = (measure, translation, columns, jacobian) => {
  const coefficient = (row, column) => columns[column][row];
  const firstMoment = Array.from({ length: 3 }, (_, row) => {
    let value = qMul(translation[row], measure.volume);
    for (let axis = 0; axis < 3; axis += 1) {
      value = qAdd(value, qMul(coefficient(row, axis), measure.firstMoment[axis]));
    }
    return qMul(value, jacobian);
  });
  const secondMoment = Array.from({ length: 3 }, (_, row) => (
    Array.from({ length: 3 }, (_, column) => {
      let value = qMul(qMul(translation[row], translation[column]), measure.volume);
      for (let first = 0; first < 3; first += 1) {
        value = qAdd(value, qMul(
          qMul(translation[row], coefficient(column, first)),
          measure.firstMoment[first],
        ));
        value = qAdd(value, qMul(
          qMul(translation[column], coefficient(row, first)),
          measure.firstMoment[first],
        ));
        for (let second = 0; second < 3; second += 1) {
          value = qAdd(value, qMul(
            qMul(coefficient(row, first), coefficient(column, second)),
            measure.secondMoment[first][second],
          ));
        }
      }
      return qMul(value, jacobian);
    })
  ));
  return {
    volume: qMul(measure.volume, jacobian),
    firstMoment,
    secondMoment,
    vertices: [],
  };
};

const independentSubtractMeasure = (left, right) => ({
  volume: qSub(left.volume, right.volume),
  firstMoment: vSub(left.firstMoment, right.firstMoment),
  secondMoment: left.secondMoment.map((row, i) => row.map(
    (value, j) => qSub(value, right.secondMoment[i][j]),
  )),
  vertices: [],
});

test('MCC-001 source remainder matches independent exact box-spline first and second moments', () => {
  const unitSimplex = independentBoxSplineMeasure(
    [ONE, ONE, ONE], [ONE, ONE, ONE], ONE,
  );
  assert.equal(qString(unitSimplex.volume), '1/6');
  assert.deepEqual(unitSimplex.firstMoment.map(qString), ['1/24', '1/24', '1/24']);
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      assert.equal(qString(unitSimplex.secondMoment[row][column]),
        row === column ? '1/60' : '1/120');
    }
  }

  // Source box: q=(x+4, y+3, 2-z), with material A given by
  // q1 + 2*q2 + q3 <= 63/4. The integration uses a box-spline formula,
  // not the oracle's plane-triple intersections or polygonal faces.
  const sourceLocalA = independentBoxSplineMeasure(
    [ONE, Q(2), ONE], [Q(8), Q(12), Q(4)], Q(63, 4),
  );
  const sourceTranslation = [Q(-4), Q(-3), Q(2)];
  const sourceColumns = [[ONE, ZERO, ZERO], [ZERO, ONE, ZERO], [ZERO, ZERO, Q(-1)]];
  const independentSourceA = independentAffineMeasure(
    sourceLocalA, sourceTranslation, sourceColumns, ONE,
  );
  const independentSourceFull = independentAffineMeasure(
    independentBoxMeasure([Q(8), Q(6), Q(4)]),
    sourceTranslation, sourceColumns, ONE,
  );
  const independentSourceB = independentSubtractMeasure(
    independentSourceFull, independentSourceA,
  );

  // The oriented cutter intersects the source only at y=3. In cutter-local
  // coordinates, material A is 17*a + 14*b + 23*c <= 239/5, with
  // u=(a-6/5, 9/10-b, c-7/10).
  const independentExtractLocalA = independentBoxSplineMeasure(
    [Q(17), Q(14), Q(23)],
    [Q(204, 5), Q(126, 5), Q(161, 5)],
    Q(239, 5),
  );
  const independentExtractTranslation = cutterCenter.map((value, row) => (
    qAdd(value, qAdd(
      qMul(cutterAxes[0][row], Q(-6, 5)),
      qAdd(qMul(cutterAxes[1][row], Q(9, 10)), qMul(cutterAxes[2][row], Q(-7, 10))),
    ))
  ));
  const independentExtractA = independentAffineMeasure(
    independentExtractLocalA,
    independentExtractTranslation,
    [cutterAxes[0], vScale(cutterAxes[1], Q(-1)), cutterAxes[2]],
    ONE,
  );

  // The only source-box exclusion is the y=3 corner cap. It lies wholly in
  // material B. Deficits from the cutter's maximum-y corner satisfy
  // 12*a + 3*b + 4*c <= 43/10.
  const independentCapLocal = independentBoxSplineMeasure(
    [Q(12), Q(3), Q(4)],
    [Q(144, 5), Q(27, 5), Q(28, 5)],
    Q(43, 10),
  );
  const independentCapTranslation = cutterCenter.map((value, row) => (
    qAdd(value, qAdd(
      qMul(cutterAxes[0][row], Q(6, 5)),
      qAdd(qMul(cutterAxes[1][row], Q(-9, 10)), qMul(cutterAxes[2][row], Q(7, 10))),
    ))
  ));
  const independentCap = independentAffineMeasure(
    independentCapLocal,
    independentCapTranslation,
    [vScale(cutterAxes[0], Q(-1)), cutterAxes[1], vScale(cutterAxes[2], Q(-1))],
    ONE,
  );

  const independentCutterFull = independentAffineMeasure(
    independentCenteredBoxMeasure(cutterHalfExtents),
    cutterCenter,
    cutterAxes,
    ONE,
  );
  const independentExtractB = independentSubtractMeasure(
    independentSubtractMeasure(independentCutterFull, independentExtractA),
    independentCap,
  );
  const independentRemainderA = independentSubtractMeasure(independentSourceA, independentExtractA);
  const independentRemainderB = independentSubtractMeasure(independentSourceB, independentExtractB);

  assert.equal(qString(independentExtractA.volume), '2338319/821100');
  assert.equal(qString(independentExtractB.volume), '1470029497/472953600');
  assert.equal(qString(independentCap.volume), '79507/864000');
  assert.equal(qString(independentRemainderA.volume), '7817275609/52550400');
  assert.equal(qString(independentRemainderB.volume), '8817354739/236476800');

  assertMeasureEqual(independentSourceA, sourceA, 'independent material A source moments');
  assertMeasureEqual(independentSourceB, sourceB, 'independent material B source moments');
  assertMeasureEqual(independentExtractA, extractedA, 'independent material A extracted moments');
  assertMeasureEqual(independentExtractB, extractedB, 'independent material B extracted moments');
  assertMeasureEqual(independentRemainderA, remainderMeasureA, 'independent material A remainder moments');
  assertMeasureEqual(independentRemainderB, remainderMeasureB, 'independent material B remainder moments');
});
