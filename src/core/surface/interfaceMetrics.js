// @ts-check

const pointKey = (positions, offset, inverse) => `${Math.round(positions[offset] * inverse)},${Math.round(positions[offset + 1] * inverse)},${Math.round(positions[offset + 2] * inverse)}`;
const edgeKey = (a, b) => a < b ? `${a}|${b}` : `${b}|${a}`;

export const concatenateTriangleSoups = (...arrays) => {
  const out = new Float32Array(arrays.reduce((sum, array) => sum + array.length, 0));
  let offset = 0;
  for (const array of arrays) {
    out.set(array, offset);
    offset += array.length;
  }
  return out;
};

export const collectBoundarySegmentsAtPlane = (positions, { axis = 0, coordinate, tolerance }) => {
  if (!(tolerance > 0)) throw new Error('Positive tolerance required.');
  const inverse = 1 / tolerance;
  const edges = new Map();
  const points = new Map();
  for (let index = 0; index < positions.length; index += 9) {
    const offsets = [index, index + 3, index + 6];
    const keys = offsets.map((offset) => pointKey(positions, offset, inverse));
    offsets.forEach((offset, pointIndex) => points.set(keys[pointIndex], [positions[offset], positions[offset + 1], positions[offset + 2]]));
    for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
      const key = edgeKey(keys[a], keys[b]);
      const entry = edges.get(key) ?? { count: 0, a: keys[a], b: keys[b] };
      entry.count += 1;
      edges.set(key, entry);
    }
  }
  const segments = [];
  for (const edge of edges.values()) {
    if (edge.count !== 1) continue;
    const a = points.get(edge.a);
    const b = points.get(edge.b);
    if (Math.abs(a[axis] - coordinate) <= tolerance * 10 && Math.abs(b[axis] - coordinate) <= tolerance * 10) segments.push([a, b]);
  }
  return segments;
};

export const canonicalSegmentSet = (segments, tolerance) => {
  if (!(tolerance > 0)) throw new Error('Positive tolerance required.');
  const inverse = 1 / tolerance;
  const key = (point) => `${Math.round(point[0] * inverse)},${Math.round(point[1] * inverse)},${Math.round(point[2] * inverse)}`;
  return segments.map(([a, b]) => {
    const aKey = key(a), bKey = key(b);
    return aKey < bKey ? `${aKey}|${bKey}` : `${bKey}|${aKey}`;
  }).sort();
};

export const segmentSetsEqual = (a, b, tolerance) => {
  const aCanonical = canonicalSegmentSet(a, tolerance);
  const bCanonical = canonicalSegmentSet(b, tolerance);
  return aCanonical.length === bCanonical.length && aCanonical.every((value, index) => value === bCanonical[index]);
};

const pointSegmentDistance = (point, [a, b]) => {
  const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const ap = [point[0] - a[0], point[1] - a[1], point[2] - a[2]];
  const denominator = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2;
  const t = denominator ? Math.max(0, Math.min(1, (ap[0] * ab[0] + ap[1] * ab[1] + ap[2] * ab[2]) / denominator)) : 0;
  return Math.hypot(point[0] - a[0] - t * ab[0], point[1] - a[1] - t * ab[1], point[2] - a[2] - t * ab[2]);
};

const sampledPoints = (segments) => segments.flatMap(([a, b]) => [
  a,
  [a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25, a[2] * 0.75 + b[2] * 0.25],
  [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5],
  [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75, a[2] * 0.25 + b[2] * 0.75],
  b,
]);

export const measureSampledPolylineGap = (a, b) => {
  if (!a.length || !b.length) throw new Error('Both interface segment sets are required.');
  const directed = (from, to) => Math.max(...sampledPoints(from).map((point) => Math.min(...to.map((segment) => pointSegmentDistance(point, segment)))));
  return { aToB: directed(a, b), bToA: directed(b, a) };
};
