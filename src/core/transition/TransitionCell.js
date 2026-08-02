// @ts-check

import { signedTetrahedronVolume } from './tetraSurface.js';

const point = (x, y, z) => ({ x, y, z });
const triangle = (a, b, c) => [a, b, c];
const edgeKey = (a, b) => {
  const key = (p) => `${p.x},${p.y},${p.z}`;
  const ka = key(a), kb = key(b);
  return ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
};
const triangleArea = ([a, b, c]) => {
  const ab = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z };
  const ac = { x: c.x - a.x, y: c.y - a.y, z: c.z - a.z };
  return 0.5 * Math.hypot(ab.y * ac.z - ab.z * ac.y, ab.z * ac.x - ab.x * ac.z, ab.x * ac.y - ab.y * ac.x);
};

/**
 * Builds one convex 2:1 transition cell. The fine exit is a 2x2 grid of
 * squares; the coarse exit is one square. Every side is a canonical pentagon
 * triangulated into three faces. Coning the closed boundary to the centre
 * yields 22 positive tetrahedra that exactly partition the coarse cell.
 */
export const buildTransitionCell = ({ x0, y0, z0, fineCellSize }) => {
  if (![x0, y0, z0, fineCellSize].every(Number.isFinite) || !(fineCellSize > 0)) throw new Error('Invalid transition cell coordinates.');
  const h = fineCellSize;
  const x1 = x0 + 2 * h;
  const fine = Array.from({ length: 3 }, (_, y) => Array.from({ length: 3 }, (_, z) => point(x0, y0 + y * h, z0 + z * h)));
  const coarse = [
    [point(x1, y0, z0), point(x1, y0, z0 + 2 * h)],
    [point(x1, y0 + 2 * h, z0), point(x1, y0 + 2 * h, z0 + 2 * h)],
  ];
  const boundary = [];

  for (let y = 0; y < 2; y += 1) {
    for (let z = 0; z < 2; z += 1) {
      boundary.push(triangle(fine[y][z], fine[y + 1][z + 1], fine[y + 1][z]));
      boundary.push(triangle(fine[y][z], fine[y][z + 1], fine[y + 1][z + 1]));
    }
  }

  boundary.push(triangle(coarse[0][0], coarse[1][0], coarse[1][1]));
  boundary.push(triangle(coarse[0][0], coarse[1][1], coarse[0][1]));

  const connectSide = (f0, fm, f1, c0, c1) => {
    boundary.push(triangle(f0, fm, c0));
    boundary.push(triangle(fm, c1, c0));
    boundary.push(triangle(fm, f1, c1));
  };

  connectSide(fine[0][0], fine[0][1], fine[0][2], coarse[0][0], coarse[0][1]);
  connectSide(fine[2][0], fine[2][1], fine[2][2], coarse[1][0], coarse[1][1]);
  connectSide(fine[0][0], fine[1][0], fine[2][0], coarse[0][0], coarse[1][0]);
  connectSide(fine[0][2], fine[1][2], fine[2][2], coarse[0][1], coarse[1][1]);

  const centre = point(x0 + h, y0 + h, z0 + h);
  const tetrahedra = boundary.map(([a, b, c]) => {
    const tetrahedron = [centre, a, b, c];
    return signedTetrahedronVolume(...tetrahedron) < 0 ? [centre, a, c, b] : tetrahedron;
  });

  return { fineCellSize: h, coarseCellSize: 2 * h, x0, x1, y0, z0, centre, fine, coarse, boundaryTriangles: boundary, tetrahedra };
};

export const analyzeTransitionCell = (cell) => {
  const edgeCounts = new Map();
  for (const [a, b, c] of cell.boundaryTriangles) {
    for (const [p, q] of [[a, b], [b, c], [c, a]]) edgeCounts.set(edgeKey(p, q), (edgeCounts.get(edgeKey(p, q)) ?? 0) + 1);
  }
  const boundaryEdgeCount = [...edgeCounts.values()].filter((count) => count === 1).length;
  const nonManifoldEdgeCount = [...edgeCounts.values()].filter((count) => count !== 2).length;
  const signedVolumes = cell.tetrahedra.map((tetrahedron) => signedTetrahedronVolume(...tetrahedron));
  const volume = signedVolumes.reduce((sum, value) => sum + value, 0);
  const expectedVolume = (2 * cell.fineCellSize) ** 3;
  const surfaceArea = cell.boundaryTriangles.reduce((sum, face) => sum + triangleArea(face), 0);
  const expectedSurfaceArea = 6 * (2 * cell.fineCellSize) ** 2;
  return {
    boundaryTriangleCount: cell.boundaryTriangles.length,
    tetrahedronCount: cell.tetrahedra.length,
    boundaryEdgeCount,
    nonManifoldEdgeCount,
    minimumTetrahedronVolume: Math.min(...signedVolumes),
    maximumTetrahedronVolume: Math.max(...signedVolumes),
    volume,
    expectedVolume,
    absoluteVolumeError: Math.abs(volume - expectedVolume),
    surfaceArea,
    expectedSurfaceArea,
    absoluteSurfaceAreaError: Math.abs(surfaceArea - expectedSurfaceArea),
  };
};

export const transitionCellSegments = (cell) => {
  const edges = new Map();
  const add = (a, b) => edges.set(edgeKey(a, b), [a, b]);
  for (const tetrahedron of cell.tetrahedra) {
    for (const [a, b] of [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]) add(tetrahedron[a], tetrahedron[b]);
  }
  const output = new Float32Array(edges.size * 6);
  let offset = 0;
  for (const [a, b] of edges.values()) {
    output.set([a.x, a.y, a.z, b.x, b.y, b.z], offset);
    offset += 6;
  }
  return output;
};
