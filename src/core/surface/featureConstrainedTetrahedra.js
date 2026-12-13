// @ts-check

const CUBE_CORNERS = Object.freeze([
  [0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0],
  [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1],
]);
const TETRAHEDRA = Object.freeze([
  [0, 5, 1, 6], [0, 1, 2, 6], [0, 2, 3, 6],
  [0, 3, 7, 6], [0, 7, 4, 6], [0, 4, 5, 6],
]);
const TETRA_FACES = Object.freeze([
  [0, 2, 1], [0, 1, 3], [1, 2, 3], [2, 0, 3],
]);

const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
const subtract = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const scale = (value, scalar) => ({ x: value.x * scalar, y: value.y * scalar, z: value.z * scalar });
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a, b) => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});
const magnitude = (value) => Math.hypot(value.x, value.y, value.z);
const normalize = (value) => {
  const length = magnitude(value);
  if (!(length > 0)) throw new Error('Cannot normalize a zero vector.');
  return { x: value.x / length, y: value.y / length, z: value.z / length };
};
const lerp = (a, b, t) => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  z: a.z + (b.z - a.z) * t,
});

const validateRegion = (grid, region) => {
  const resolution = grid.cellResolution;
  const min = region.min ?? [0, 0, 0];
  const max = region.max ?? [resolution, resolution, resolution];
  if (! [...min, ...max].every(Number.isInteger)
    || min.some((value) => value < 0)
    || max.some((value, index) => value > resolution || value <= min[index])) {
    throw new Error('Invalid extraction region.');
  }
  return { min, max };
};

const affinePlaneFromTetrahedron = (points, values, epsilon) => {
  const p0 = points[0];
  const edge1 = subtract(points[1], p0);
  const edge2 = subtract(points[2], p0);
  const edge3 = subtract(points[3], p0);
  const cross23 = cross(edge2, edge3);
  const determinant = dot(edge1, cross23);
  if (Math.abs(determinant) <= epsilon ** 3 * 1e-6) throw new Error('Degenerate tetrahedron.');

  const reciprocal1 = scale(cross23, 1 / determinant);
  const reciprocal2 = scale(cross(edge3, edge1), 1 / determinant);
  const reciprocal3 = scale(cross(edge1, edge2), 1 / determinant);
  const gradient = add(
    add(scale(reciprocal1, values[1] - values[0]), scale(reciprocal2, values[2] - values[0])),
    scale(reciprocal3, values[3] - values[0]),
  );
  const gradientLength = magnitude(gradient);
  if (gradientLength <= epsilon * 1e-10) {
    return Object.freeze({ constant: values[0], normal: null, offset: null, evaluate: () => values[0] });
  }

  const normal = scale(gradient, 1 / gradientLength);
  const rawOffset = dot(gradient, p0) - values[0];
  const offset = rawOffset / gradientLength;
  return Object.freeze({
    constant: null,
    normal,
    offset,
    evaluate: (point) => dot(normal, point) - offset,
  });
};

const pointDistance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

const dedupePolygon = (points, tolerance) => {
  const output = [];
  for (const point of points) {
    if (!output.length || pointDistance(point, output[output.length - 1]) > tolerance) output.push(point);
  }
  if (output.length > 1 && pointDistance(output[0], output[output.length - 1]) <= tolerance) output.pop();
  return output;
};

const uniquePoints = (points, tolerance) => {
  const output = [];
  for (const point of points) {
    if (!output.some((candidate) => pointDistance(candidate, point) <= tolerance)) output.push(point);
  }
  return output;
};

const sortCap = (points, normal) => {
  const centre = scale(points.reduce((sum, point) => add(sum, point), { x: 0, y: 0, z: 0 }), 1 / points.length);
  const reference = Math.abs(normal.x) <= Math.abs(normal.y) && Math.abs(normal.x) <= Math.abs(normal.z)
    ? { x: 1, y: 0, z: 0 }
    : Math.abs(normal.y) <= Math.abs(normal.z)
      ? { x: 0, y: 1, z: 0 }
      : { x: 0, y: 0, z: 1 };
  const basisU = normalize(cross(reference, normal));
  const basisV = cross(normal, basisU);
  return [...points].sort((a, b) => {
    const deltaA = subtract(a, centre);
    const deltaB = subtract(b, centre);
    return Math.atan2(dot(deltaA, basisV), dot(deltaA, basisU))
      - Math.atan2(dot(deltaB, basisV), dot(deltaB, basisU));
  });
};

const clipPolyhedron = (faces, plane, tolerance) => {
  const clippedFaces = [];
  const intersections = [];
  let hasInside = false;
  let hasOutside = false;

  for (const face of faces) {
    const values = face.points.map(plane.evaluate);
    if (values.some((value) => value <= tolerance)) hasInside = true;
    if (values.some((value) => value > tolerance)) hasOutside = true;
    const output = [];

    for (let index = 0; index < face.points.length; index += 1) {
      const a = face.points[index];
      const b = face.points[(index + 1) % face.points.length];
      const valueA = values[index];
      const valueB = values[(index + 1) % face.points.length];
      const insideA = valueA <= tolerance;
      const insideB = valueB <= tolerance;

      if (insideA) output.push(a);
      if (insideA !== insideB) {
        const denominator = valueA - valueB;
        if (Math.abs(denominator) > 1e-30) {
          const t = Math.max(0, Math.min(1, valueA / denominator));
          const point = lerp(a, b, t);
          output.push(point);
          intersections.push(point);
        }
      }
    }

    const clean = dedupePolygon(output, tolerance);
    if (clean.length >= 3) clippedFaces.push({ ...face, points: clean });
  }

  if (!hasInside) return [];
  if (hasInside && hasOutside) {
    const cap = uniquePoints(intersections, tolerance);
    if (cap.length >= 3) {
      clippedFaces.push({
        points: sortCap(cap, plane.normal),
        surfaceId: plane.surfaceId,
        normal: plane.normal,
      });
    }
  }
  return clippedFaces;
};

const doubledTriangleArea = (a, b, c) => magnitude(cross(subtract(b, a), subtract(c, a)));

const appendFace = (face, positions, surfaceIds, tolerance) => {
  if (!face.surfaceId || face.points.length < 3) return;
  for (let index = 1; index < face.points.length - 1; index += 1) {
    const a = face.points[0];
    let b = face.points[index];
    let c = face.points[index + 1];
    if (doubledTriangleArea(a, b, c) <= tolerance * tolerance * 1e-4) continue;
    if (dot(cross(subtract(b, a), subtract(c, a)), face.normal) < 0) [b, c] = [c, b];
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    surfaceIds.push(face.surfaceId);
  }
};

const cellOrder = (min, max, reverse) => {
  const cells = [];
  for (let z = min[2]; z < max[2]; z += 1) {
    for (let y = min[1]; y < max[1]; y += 1) {
      for (let x = min[0]; x < max[0]; x += 1) cells.push([x, y, z]);
    }
  }
  if (reverse) cells.reverse();
  return cells;
};

/**
 * Experimental full-fine projection.
 *
 * The host field is linearly interpolated inside each tetrahedron. Exact
 * feature-certificate half-spaces then clip that tetrahedral material. Only
 * host and feature constraint faces are emitted; tetrahedron partition faces
 * remain internal and are not rendered.
 *
 * This is not yet an adaptive transition extractor or certificate lifecycle.
 */
export const extractFeatureConstrainedTetrahedraRegion = (grid, certificate, region = {}, options = {}) => {
  if (!certificate || !Array.isArray(certificate.surfaces) || !certificate.hostSurfaceId) {
    throw new Error('A valid feature certificate is required.');
  }

  const { min, max } = validateRegion(grid, region);
  const positions = [];
  const surfaceIds = [];
  const tolerance = Math.max(grid.cellSize * 1e-10, 1e-12);
  const tetrahedra = options.reverseTetrahedra ? [...TETRAHEDRA].reverse() : TETRAHEDRA;

  for (const [x, y, z] of cellOrder(min, max, Boolean(options.reverseCells))) {
    const cubePoints = CUBE_CORNERS.map(([dx, dy, dz]) => grid.vertexPosition(x + dx, y + dy, z + dz));
    const cubeValues = CUBE_CORNERS.map(([dx, dy, dz]) => grid.value(x + dx, y + dy, z + dz));

    for (const tetrahedron of tetrahedra) {
      const points = tetrahedron.map((index) => cubePoints[index]);
      const values = tetrahedron.map((index) => cubeValues[index]);
      const host = affinePlaneFromTetrahedron(points, values, tolerance);
      if (host.normal === null && host.constant > tolerance) continue;

      let faces = TETRA_FACES.map((indices) => ({
        points: indices.map((index) => points[index]),
        surfaceId: null,
        normal: null,
      }));

      if (host.normal !== null) {
        faces = clipPolyhedron(faces, {
          surfaceId: certificate.hostSurfaceId,
          normal: host.normal,
          evaluate: host.evaluate,
        }, tolerance);
        if (!faces.length) continue;
      }

      for (const surface of certificate.surfaces) {
        faces = clipPolyhedron(faces, {
          surfaceId: surface.id,
          normal: surface.normal,
          evaluate: (point) => dot(surface.normal, point) - surface.offset,
        }, tolerance);
        if (!faces.length) break;
      }

      for (const face of faces) appendFace(face, positions, surfaceIds, tolerance);
    }
  }

  return Object.freeze({
    positions: new Float32Array(positions),
    triangleSurfaceIds: Object.freeze(surfaceIds),
    triangleCount: surfaceIds.length,
    certificateId: certificate.id,
    certificateSignature: certificate.signature,
  });
};
