// @ts-check

const subtract = (ax, ay, az, bx, by, bz) => ({ x: ax - bx, y: ay - by, z: az - bz });
const cross = (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
const length = (value) => Math.hypot(value.x, value.y, value.z);
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;

export const measureTriangleSoup = (positions) => {
  if (!(positions instanceof Float32Array) || positions.length % 9 !== 0) throw new Error('Triangle positions must be a Float32Array containing xyz triples.');
  let area = 0;
  let signedVolume = 0;
  for (let index = 0; index < positions.length; index += 9) {
    const ax = positions[index], ay = positions[index + 1], az = positions[index + 2];
    const bx = positions[index + 3], by = positions[index + 4], bz = positions[index + 5];
    const cx = positions[index + 6], cy = positions[index + 7], cz = positions[index + 8];
    const ab = subtract(bx, by, bz, ax, ay, az);
    const ac = subtract(cx, cy, cz, ax, ay, az);
    area += 0.5 * length(cross(ab, ac));
    signedVolume += (ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx)) / 6;
  }
  return { triangleCount: positions.length / 9, surfaceArea: area, signedVolume, volume: Math.abs(signedVolume) };
};

const quantizedPoint = (positions, offset, inverseTolerance) => `${Math.round(positions[offset] * inverseTolerance)},${Math.round(positions[offset + 1] * inverseTolerance)},${Math.round(positions[offset + 2] * inverseTolerance)}`;

export const measureMeshClosure = (positions, tolerance) => {
  if (!(tolerance > 0)) throw new Error('Closure tolerance must be positive.');
  const inverse = 1 / tolerance;
  const edges = new Map();
  for (let index = 0; index < positions.length; index += 9) {
    const points = [quantizedPoint(positions, index, inverse), quantizedPoint(positions, index + 3, inverse), quantizedPoint(positions, index + 6, inverse)];
    for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
      const key = points[a] < points[b] ? `${points[a]}|${points[b]}` : `${points[b]}|${points[a]}`;
      edges.set(key, (edges.get(key) ?? 0) + 1);
    }
  }
  let boundaryEdgeCount = 0, nonManifoldEdgeCount = 0;
  for (const count of edges.values()) {
    if (count === 1) boundaryEdgeCount += 1;
    else if (count !== 2) nonManifoldEdgeCount += 1;
  }
  return { uniqueEdgeCount: edges.size, boundaryEdgeCount, nonManifoldEdgeCount };
};

export const measureTruthDistance = (positions, signedDistance) => {
  let maxAbsolute = 0, sumSquared = 0, sampleCount = 0;
  for (let index = 0; index < positions.length; index += 3) {
    const value = signedDistance({ x: positions[index], y: positions[index + 1], z: positions[index + 2] });
    maxAbsolute = Math.max(maxAbsolute, Math.abs(value));
    sumSquared += value * value;
    sampleCount += 1;
  }
  return { maxAbsolute, rms: sampleCount ? Math.sqrt(sumSquared / sampleCount) : 0, sampleCount };
};

export const measureSphereNormalError = (positions) => {
  let maxAngle = 0, areaWeightedAngle = 0, totalArea = 0;
  for (let index = 0; index < positions.length; index += 9) {
    const a = { x: positions[index], y: positions[index + 1], z: positions[index + 2] };
    const b = { x: positions[index + 3], y: positions[index + 4], z: positions[index + 5] };
    const c = { x: positions[index + 6], y: positions[index + 7], z: positions[index + 8] };
    const normalRaw = cross({ x: b.x - a.x, y: b.y - a.y, z: b.z - a.z }, { x: c.x - a.x, y: c.y - a.y, z: c.z - a.z });
    const normalLength = length(normalRaw); if (normalLength === 0) continue;
    const normal = { x: normalRaw.x / normalLength, y: normalRaw.y / normalLength, z: normalRaw.z / normalLength };
    const centreRaw = { x: (a.x + b.x + c.x) / 3, y: (a.y + b.y + c.y) / 3, z: (a.z + b.z + c.z) / 3 };
    const centreLength = length(centreRaw); if (centreLength === 0) continue;
    const truth = { x: centreRaw.x / centreLength, y: centreRaw.y / centreLength, z: centreRaw.z / centreLength };
    const angle = Math.acos(Math.max(-1, Math.min(1, dot(normal, truth))));
    const triangleArea = normalLength * 0.5;
    maxAngle = Math.max(maxAngle, angle);
    areaWeightedAngle += angle * triangleArea;
    totalArea += triangleArea;
  }
  return { maxAngleRadians: maxAngle, meanAreaWeightedAngleRadians: totalArea ? areaWeightedAngle / totalArea : 0 };
};

export const measureNormalAlignment = (positions, expectedAxes, thresholdRadians = 10 * Math.PI / 180) => {
  const axes = expectedAxes.map((axis) => {
    const axisLength = Math.hypot(axis.x, axis.y, axis.z);
    if (axisLength === 0) throw new Error('Expected normal axis cannot be zero.');
    return { x: axis.x / axisLength, y: axis.y / axisLength, z: axis.z / axisLength };
  });
  let totalArea = 0, weightedAngle = 0, deviatingArea = 0, maxAngle = 0;
  for (let index = 0; index < positions.length; index += 9) {
    const a = { x: positions[index], y: positions[index + 1], z: positions[index + 2] };
    const b = { x: positions[index + 3], y: positions[index + 4], z: positions[index + 5] };
    const c = { x: positions[index + 6], y: positions[index + 7], z: positions[index + 8] };
    const normalRaw = cross({ x: b.x - a.x, y: b.y - a.y, z: b.z - a.z }, { x: c.x - a.x, y: c.y - a.y, z: c.z - a.z });
    const normalLength = length(normalRaw); if (normalLength === 0) continue;
    const normal = { x: normalRaw.x / normalLength, y: normalRaw.y / normalLength, z: normalRaw.z / normalLength };
    const alignment = Math.max(...axes.map((axis) => Math.abs(dot(normal, axis))));
    const angle = Math.acos(Math.max(-1, Math.min(1, alignment)));
    const area = normalLength * 0.5;
    totalArea += area;
    weightedAngle += angle * area;
    if (angle > thresholdRadians) deviatingArea += area;
    maxAngle = Math.max(maxAngle, angle);
  }
  return {
    maxAngleRadians: maxAngle,
    meanAreaWeightedAngleRadians: totalArea ? weightedAngle / totalArea : 0,
    deviatingAreaFraction: totalArea ? deviatingArea / totalArea : 0,
    thresholdRadians,
  };
};
