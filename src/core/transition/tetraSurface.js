// @ts-check

const subtract = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const cross = (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

const interpolate = (a, b, va, vb) => {
  const denominator = va - vb;
  const t = denominator === 0 ? 0.5 : Math.max(0, Math.min(1, va / denominator));
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t };
};

const gradient = (sampler, point, epsilon) => ({
  x: sampler({ x: point.x + epsilon, y: point.y, z: point.z }) - sampler({ x: point.x - epsilon, y: point.y, z: point.z }),
  y: sampler({ x: point.x, y: point.y + epsilon, z: point.z }) - sampler({ x: point.x, y: point.y - epsilon, z: point.z }),
  z: sampler({ x: point.x, y: point.y, z: point.z + epsilon }) - sampler({ x: point.x, y: point.y, z: point.z - epsilon }),
});

const appendTriangle = (output, a, b, c, sampler, epsilon) => {
  if (distance(a, b) <= epsilon * 1e-7 || distance(b, c) <= epsilon * 1e-7 || distance(c, a) <= epsilon * 1e-7) return;
  const normal = cross(subtract(b, a), subtract(c, a));
  if (Math.hypot(normal.x, normal.y, normal.z) <= epsilon * epsilon * 1e-10) return;
  const midpoint = { x: (a.x + b.x + c.x) / 3, y: (a.y + b.y + c.y) / 3, z: (a.z + b.z + c.z) / 3 };
  const outward = gradient(sampler, midpoint, epsilon);
  const second = dot(normal, outward) >= 0 ? b : c;
  const third = dot(normal, outward) >= 0 ? c : b;
  output.push(a.x, a.y, a.z, second.x, second.y, second.z, third.x, third.y, third.z);
};

const polygonizeTetrahedron = (points, values, output, sampler, epsilon) => {
  const inside = [], outside = [];
  for (let index = 0; index < 4; index += 1) (values[index] <= 0 ? inside : outside).push(index);
  if (inside.length === 0 || inside.length === 4) return;
  if (inside.length === 1 || inside.length === 3) {
    const oddInside = inside.length === 1;
    const odd = (oddInside ? inside : outside)[0];
    const others = oddInside ? outside : inside;
    const intersections = others.map((index) => interpolate(points[odd], points[index], values[odd], values[index]));
    appendTriangle(output, intersections[0], intersections[1], intersections[2], sampler, epsilon);
    return;
  }
  const [inside0, inside1] = inside;
  const [outside0, outside1] = outside;
  const p00 = interpolate(points[inside0], points[outside0], values[inside0], values[outside0]);
  const p01 = interpolate(points[inside0], points[outside1], values[inside0], values[outside1]);
  const p10 = interpolate(points[inside1], points[outside0], values[inside1], values[outside0]);
  const p11 = interpolate(points[inside1], points[outside1], values[inside1], values[outside1]);
  appendTriangle(output, p00, p01, p11, sampler, epsilon);
  appendTriangle(output, p00, p11, p10, sampler, epsilon);
};

export const extractTetrahedraSurface = ({ tetrahedra, sampler, cellSize }) => {
  if (!Array.isArray(tetrahedra) || typeof sampler !== 'function' || !(cellSize > 0)) throw new Error('Invalid tetrahedral surface request.');
  const output = [];
  const epsilon = cellSize * 0.25;
  const zeroBias = cellSize * 1e-12;
  for (const tetrahedron of tetrahedra) {
    if (!Array.isArray(tetrahedron) || tetrahedron.length !== 4) throw new Error('Every tetrahedron must contain four points.');
    const values = tetrahedron.map((point) => {
      const value = sampler(point);
      return Math.abs(value) <= zeroBias ? zeroBias : value;
    });
    polygonizeTetrahedron(tetrahedron, values, output, sampler, epsilon);
  }
  return new Float32Array(output);
};

export const signedTetrahedronVolume = (a, b, c, d) => {
  const ab = subtract(b, a), ac = subtract(c, a), ad = subtract(d, a);
  return dot(ab, cross(ac, ad)) / 6;
};
