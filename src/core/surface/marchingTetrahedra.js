// @ts-check

const CUBE_CORNERS = Object.freeze([
  [0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0],
  [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1],
]);

// Six tetrahedra around the global 0→6 cube diagonal. Shared cube faces use
// the same diagonal in neighboring cells, which is required for closure.
const TETRAHEDRA = Object.freeze([
  [0, 5, 1, 6],
  [0, 1, 2, 6],
  [0, 2, 3, 6],
  [0, 3, 7, 6],
  [0, 7, 4, 6],
  [0, 4, 5, 6],
]);

const interpolate = (a, b, va, vb) => {
  const denominator = va - vb;
  const t = denominator === 0 ? 0.5 : Math.max(0, Math.min(1, va / denominator));
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
  };
};

const subtract = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const cross = (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;

const centroid = (points) => points.reduce(
  (sum, point) => ({
    x: sum.x + point.x / points.length,
    y: sum.y + point.y / points.length,
    z: sum.z + point.z / points.length,
  }),
  { x: 0, y: 0, z: 0 },
);

// The affine scalar interpolant inside one tetrahedron has a constant
// gradient. The vector from the inside-vertex centroid to the
// outside-vertex centroid has a strictly positive projection onto that
// gradient, so it is a stored-sample-only outward orientation witness.
const orientAndAppend = (output, a, b, c, insidePositions, outsidePositions, epsilon) => {
  const minimumEdge = epsilon * 1e-7;
  if (Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) <= minimumEdge
    || Math.hypot(b.x - c.x, b.y - c.y, b.z - c.z) <= minimumEdge
    || Math.hypot(c.x - a.x, c.y - a.y, c.z - a.z) <= minimumEdge) return;

  const rawNormal = cross(subtract(b, a), subtract(c, a));
  if (Math.hypot(rawNormal.x, rawNormal.y, rawNormal.z) <= epsilon * epsilon * 1e-10) return;

  const insideCentre = centroid(insidePositions);
  const outsideCentre = centroid(outsidePositions);
  const insideToOutside = subtract(outsideCentre, insideCentre);
  const second = dot(rawNormal, insideToOutside) >= 0 ? b : c;
  const third = dot(rawNormal, insideToOutside) >= 0 ? c : b;
  output.push(a.x, a.y, a.z, second.x, second.y, second.z, third.x, third.y, third.z);
};

const polygoniseTetrahedron = (positions, values, output, epsilon) => {
  const inside = [], outside = [];
  for (let index = 0; index < 4; index += 1) (values[index] <= 0 ? inside : outside).push(index);
  if (inside.length === 0 || inside.length === 4) return;

  const insidePositions = inside.map((index) => positions[index]);
  const outsidePositions = outside.map((index) => positions[index]);

  if (inside.length === 1 || inside.length === 3) {
    const oddIsInside = inside.length === 1;
    const odd = (oddIsInside ? inside : outside)[0];
    const others = oddIsInside ? outside : inside;
    const points = others.map((other) => interpolate(positions[odd], positions[other], values[odd], values[other]));
    orientAndAppend(output, points[0], points[1], points[2], insidePositions, outsidePositions, epsilon);
    return;
  }

  const [i0, i1] = inside;
  const [o0, o1] = outside;
  const p00 = interpolate(positions[i0], positions[o0], values[i0], values[o0]);
  const p01 = interpolate(positions[i0], positions[o1], values[i0], values[o1]);
  const p10 = interpolate(positions[i1], positions[o0], values[i1], values[o0]);
  const p11 = interpolate(positions[i1], positions[o1], values[i1], values[o1]);
  orientAndAppend(output, p00, p01, p11, insidePositions, outsidePositions, epsilon);
  orientAndAppend(output, p00, p11, p10, insidePositions, outsidePositions, epsilon);
};

export const extractMarchingTetrahedra = (grid) => {
  const output = [];
  const n = grid.cellResolution;
  const epsilon = grid.cellSize * 0.25;
  for (let z = 0; z < n; z += 1) {
    for (let y = 0; y < n; y += 1) {
      for (let x = 0; x < n; x += 1) {
        const positions = CUBE_CORNERS.map(([dx, dy, dz]) => grid.vertexPosition(x + dx, y + dy, z + dz));
        const zeroBias = grid.cellSize * 1e-12;
        const values = CUBE_CORNERS.map(([dx, dy, dz]) => {
          const value = grid.value(x + dx, y + dy, z + dz);
          return Math.abs(value) <= zeroBias ? zeroBias : value;
        });
        for (const tetrahedron of TETRAHEDRA) {
          polygoniseTetrahedron(
            tetrahedron.map((index) => positions[index]),
            tetrahedron.map((index) => values[index]),
            output,
            epsilon,
          );
        }
      }
    }
  }
  return {
    positions: new Float32Array(output),
    triangleCount: output.length / 9,
    metadata: {
      method: 'marching-tetrahedra',
      cellResolution: n,
      cellSize: grid.cellSize,
      orientation: 'stored-tetrahedral-inside-outside-centroids',
    },
  };
};
