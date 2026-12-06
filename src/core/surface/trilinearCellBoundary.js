// @ts-check

import { classifyBilinearFace } from './bilinearFaceTopology.js';

// Track C / MC33 corner convention:
// [F000,F010,F110,F100,F001,F011,F111,F101].
// Opposing faces use the same cyclic in-face coordinate order.
export const TRILINEAR_CELL_FACES = Object.freeze([
  Object.freeze({ id: 'x-min', corners: Object.freeze([0, 1, 5, 4]), edgeIds: Object.freeze(['0', '9', '4', '8']) }),
  Object.freeze({ id: 'x-max', corners: Object.freeze([3, 2, 6, 7]), edgeIds: Object.freeze(['2', 'A', '6', 'B']) }),
  Object.freeze({ id: 'y-min', corners: Object.freeze([0, 3, 7, 4]), edgeIds: Object.freeze(['3', 'B', '7', '8']) }),
  Object.freeze({ id: 'y-max', corners: Object.freeze([1, 2, 6, 5]), edgeIds: Object.freeze(['1', 'A', '5', '9']) }),
  Object.freeze({ id: 'z-min', corners: Object.freeze([0, 1, 2, 3]), edgeIds: Object.freeze(['0', '1', '2', '3']) }),
  Object.freeze({ id: 'z-max', corners: Object.freeze([4, 5, 6, 7]), edgeIds: Object.freeze(['4', '5', '6', '7']) }),
]);

export const TRILINEAR_CELL_EDGES = Object.freeze({
  '0': Object.freeze([0, 1]),
  '1': Object.freeze([1, 2]),
  '2': Object.freeze([2, 3]),
  '3': Object.freeze([3, 0]),
  '4': Object.freeze([4, 5]),
  '5': Object.freeze([5, 6]),
  '6': Object.freeze([6, 7]),
  '7': Object.freeze([7, 4]),
  '8': Object.freeze([0, 4]),
  '9': Object.freeze([1, 5]),
  A: Object.freeze([2, 6]),
  B: Object.freeze([3, 7]),
});

const edgeKey = (a, b) => a < b ? a + '|' + b : b + '|' + a;

const canonicalCycle = (cycle) => {
  const variants = [];
  for (const sequence of [cycle, [...cycle].reverse()]) {
    for (let offset = 0; offset < sequence.length; offset += 1) {
      variants.push([...sequence.slice(offset), ...sequence.slice(0, offset)].join(''));
    }
  }
  return variants.sort()[0] ?? '';
};

const buildComponents = (adjacency) => {
  const unseen = new Set(adjacency.keys());
  const components = [];

  while (unseen.size > 0) {
    const seed = unseen.values().next().value;
    const stack = [seed];
    const nodes = [];
    const componentSet = new Set();
    while (stack.length > 0) {
      const node = stack.pop();
      if (componentSet.has(node)) continue;
      componentSet.add(node);
      unseen.delete(node);
      nodes.push(node);
      for (const neighbor of adjacency.get(node) ?? []) {
        if (!componentSet.has(neighbor)) stack.push(neighbor);
      }
    }

    const branchNodes = nodes.filter((node) => (adjacency.get(node)?.length ?? 0) !== 2);
    const closed = branchNodes.length === 0;
    let cycle = null;
    if (closed) {
      const start = [...nodes].sort()[0];
      const ordered = [start];
      let previous = null;
      let current = start;
      for (let guard = 0; guard <= nodes.length; guard += 1) {
        const options = (adjacency.get(current) ?? []).filter((next) => next !== previous);
        const next = options.sort()[0];
        if (next === undefined || next === start) break;
        ordered.push(next);
        previous = current;
        current = next;
      }
      if (ordered.length === nodes.length) cycle = canonicalCycle(ordered);
    }

    components.push({
      nodes: nodes.sort(),
      nodeCount: nodes.length,
      segmentCount: nodes.reduce((sum, node) => sum + (adjacency.get(node)?.length ?? 0), 0) / 2,
      branchNodes: branchNodes.sort(),
      branchPointCount: branchNodes.length,
      closed,
      ...(cycle ? { cycle } : {}),
    });
  }

  return components.sort((a, b) => a.nodes.join(',').localeCompare(b.nodes.join(',')));
};

/**
 * Resolve the six bilinear face contours of one cube-trilinear cell.
 *
 * Boundary-only contract. This function does not infer how boundary components
 * connect through the cell interior and does not triangulate the trilinear zero
 * set. Exact-zero corner/edge/face strata remain explicit non-regular outcomes.
 *
 * @param {number[]} values Eight finite corner values in Track C / MC33 order:
 *   [F000,F010,F110,F100,F001,F011,F111,F101].
 */
export const classifyTrilinearCellBoundary = (values) => {
  if (!Array.isArray(values) || values.length !== 8 || !values.every(Number.isFinite)) {
    throw new Error('Trilinear cell boundary requires eight finite corner values.');
  }

  const faces = TRILINEAR_CELL_FACES.map((face) => {
    const faceValues = face.corners.map((corner) => values[corner]);
    return { id: face.id, edgeIds: face.edgeIds, ...classifyBilinearFace(faceValues) };
  });

  const unresolvedFaces = faces.filter((face) => face.kind === 'unresolved');
  if (unresolvedFaces.length > 0) {
    return {
      kind: 'unresolved',
      reason: 'one-or-more-face-classifications-are-numerically-unresolved',
      faces,
      unresolvedFaceIds: unresolvedFaces.map((face) => face.id),
      components: [],
      closedLoopCount: 0,
    };
  }

  const degenerateFaces = faces.filter((face) => face.kind === 'degenerate-boundary' || face.kind === 'coincident-face');
  if (degenerateFaces.length > 0) {
    return {
      kind: 'degenerate-boundary',
      reason: 'exact-zero-corner-or-coincident-face-requires-stratified-cell-resolution',
      faces,
      degenerateFaceIds: degenerateFaces.map((face) => face.id),
      components: [],
      closedLoopCount: 0,
    };
  }

  const adjacency = new Map();
  const segmentSet = new Set();
  const addSegment = (a, b) => {
    if (a === b) throw new Error('Degenerate boundary segment at ' + a + '.');
    const key = edgeKey(a, b);
    if (segmentSet.has(key)) return;
    segmentSet.add(key);
    if (!adjacency.has(a)) adjacency.set(a, []);
    if (!adjacency.has(b)) adjacency.set(b, []);
    adjacency.get(a).push(b);
    adjacency.get(b).push(a);
  };

  for (const face of faces) {
    if (face.kind === 'empty') continue;
    const nodeForLocalEdge = new Map(face.edgeIntersections.map((intersection) => [
      intersection.edge,
      'E:' + face.edgeIds[intersection.edge],
    ]));

    if (face.kind === 'singular-cross') {
      const saddleNode = 'S:' + face.id;
      for (const intersection of face.edgeIntersections) {
        addSegment(nodeForLocalEdge.get(intersection.edge), saddleNode);
      }
      continue;
    }

    if (face.kind !== 'regular') {
      return {
        kind: 'unresolved',
        reason: 'unsupported-face-result:' + face.kind,
        faces,
        components: [],
        closedLoopCount: 0,
      };
    }

    for (const pair of face.segmentPairs) {
      const firstNode = nodeForLocalEdge.get(pair[0]);
      const secondNode = nodeForLocalEdge.get(pair[1]);
      if (!firstNode || !secondNode) {
        return {
          kind: 'unresolved',
          reason: 'face-edge-reference-missing:' + face.id,
          faces,
          components: [],
          closedLoopCount: 0,
        };
      }
      addSegment(firstNode, secondNode);
    }
  }

  const components = buildComponents(adjacency);
  const invalidDegreeNodes = components.flatMap((component) => component.branchNodes)
    .filter((node) => !node.startsWith('S:'));
  if (invalidDegreeNodes.length > 0) {
    return {
      kind: 'unresolved',
      reason: 'boundary-edge-root-does-not-have-degree-two',
      faces,
      components,
      invalidDegreeNodes,
      closedLoopCount: components.filter((component) => component.closed).length,
    };
  }

  const branchPointCount = components.reduce((sum, component) => sum + component.branchPointCount, 0);
  const singularFaceIds = faces.filter((face) => face.kind === 'singular-cross').map((face) => face.id);
  const allComponentsClosed = components.every((component) => component.closed);
  const allEmpty = components.length === 0;

  return {
    kind: singularFaceIds.length > 0 ? 'singular-boundary' : allEmpty ? 'boundary-empty' : allComponentsClosed ? 'regular-boundary' : 'unresolved',
    faces,
    components,
    boundaryComponentCount: components.length,
    closedLoopCount: components.filter((component) => component.closed).length,
    branchPointCount,
    singularFaceIds,
    boundarySegmentCount: segmentSet.size,
    // This is a statement about the six-face boundary only, not cell-interior topology.
    interiorGrouping: 'not-classified',
  };
};
