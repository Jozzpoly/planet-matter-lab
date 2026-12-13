// @ts-check

const PLANE_AXES = Object.freeze({
  x: Object.freeze({ normal: 0, u: 1, v: 2, uAxis: 'y', vAxis: 'z' }),
  y: Object.freeze({ normal: 1, u: 0, v: 2, uAxis: 'x', vAxis: 'z' }),
  z: Object.freeze({ normal: 2, u: 0, v: 1, uAxis: 'x', vAxis: 'y' }),
});

const pointKey = (point, inverseTolerance) =>
  `${Math.round(point.u * inverseTolerance)},${Math.round(point.v * inverseTolerance)}`;

const segmentKey = (a, b, inverseTolerance) => {
  const first = pointKey(a, inverseTolerance);
  const second = pointKey(b, inverseTolerance);
  return first < second ? `${first}|${second}` : `${second}|${first}`;
};

/**
 * Intersect a triangle soup with a world-space axis-aligned plane.
 * Returned segments are pairs in the plane's deterministic (u, v) basis.
 *
 * @param {Float32Array} positions
 * @param {{axis: 'x'|'y'|'z', coordinate: number, tolerance?: number}} plane
 */
export const extractTrianglePlaneSegments = (positions, plane) => {
  if (!(positions instanceof Float32Array) || positions.length % 9 !== 0) {
    throw new Error('Triangle positions must be a Float32Array containing complete xyz triangles.');
  }
  const axes = PLANE_AXES[plane?.axis];
  if (!axes) throw new Error('Section axis must be x, y, or z.');
  if (!Number.isFinite(plane.coordinate)) throw new Error('Section coordinate must be finite.');
  const tolerance = plane.tolerance ?? 1e-6;
  if (!(tolerance > 0) || !Number.isFinite(tolerance)) throw new Error('Section tolerance must be finite and positive.');

  const inverseTolerance = 1 / tolerance;
  const output = [];
  const emittedSegments = new Set();
  let coplanarTriangleCount = 0;

  for (let offset = 0; offset < positions.length; offset += 9) {
    const vertices = [0, 1, 2].map((vertex) => {
      const base = offset + vertex * 3;
      return {
        u: positions[base + axes.u],
        v: positions[base + axes.v],
        distance: positions[base + axes.normal] - plane.coordinate,
      };
    });

    if (vertices.every((point) => Math.abs(point.distance) <= tolerance)) {
      coplanarTriangleCount += 1;
      continue;
    }

    const intersections = new Map();
    const addPoint = (point) => {
      const key = pointKey(point, inverseTolerance);
      if (!intersections.has(key)) intersections.set(key, { u: point.u, v: point.v });
    };

    for (const [aIndex, bIndex] of [[0, 1], [1, 2], [2, 0]]) {
      const a = vertices[aIndex];
      const b = vertices[bIndex];
      const aOnPlane = Math.abs(a.distance) <= tolerance;
      const bOnPlane = Math.abs(b.distance) <= tolerance;

      if (aOnPlane && bOnPlane) {
        addPoint(a);
        addPoint(b);
      } else if (aOnPlane) {
        addPoint(a);
      } else if (bOnPlane) {
        addPoint(b);
      } else if ((a.distance < 0 && b.distance > 0) || (a.distance > 0 && b.distance < 0)) {
        const t = a.distance / (a.distance - b.distance);
        addPoint({ u: a.u + (b.u - a.u) * t, v: a.v + (b.v - a.v) * t });
      }
    }

    const points = [...intersections.values()];
    if (points.length < 2) continue;

    // A non-coplanar triangle normally contributes exactly two points.
    // If tolerance makes more points coincide with the plane, retain the
    // farthest pair rather than inventing multiple contour branches.
    let first = points[0];
    let second = points[1];
    let maximumDistanceSquared = -1;
    for (let i = 0; i < points.length; i += 1) {
      for (let j = i + 1; j < points.length; j += 1) {
        const du = points[i].u - points[j].u;
        const dv = points[i].v - points[j].v;
        const distanceSquared = du * du + dv * dv;
        if (distanceSquared > maximumDistanceSquared) {
          maximumDistanceSquared = distanceSquared;
          first = points[i];
          second = points[j];
        }
      }
    }
    if (maximumDistanceSquared <= tolerance * tolerance) continue;

    const key = segmentKey(first, second, inverseTolerance);
    if (emittedSegments.has(key)) continue;
    emittedSegments.add(key);
    output.push(first.u, first.v, second.u, second.v);
  }

  return {
    segments: new Float32Array(output),
    segmentCount: output.length / 4,
    coplanarTriangleCount,
    axis: plane.axis,
    coordinate: plane.coordinate,
    uAxis: axes.uAxis,
    vAxis: axes.vAxis,
    tolerance,
  };
};

/**
 * Produce a stable, orientation-independent key for each 2D section segment.
 * @param {Float32Array} segments
 * @param {number} tolerance
 */
export const canonicalSectionSegmentKeys = (segments, tolerance) => {
  if (!(segments instanceof Float32Array) || segments.length % 4 !== 0) {
    throw new Error('Section segments must be a Float32Array of uv endpoint pairs.');
  }
  if (!(tolerance > 0) || !Number.isFinite(tolerance)) throw new Error('Section tolerance must be finite and positive.');
  const inverseTolerance = 1 / tolerance;
  const keys = new Set();
  for (let offset = 0; offset < segments.length; offset += 4) {
    const a = { u: segments[offset], v: segments[offset + 1] };
    const b = { u: segments[offset + 2], v: segments[offset + 3] };
    keys.add(segmentKey(a, b, inverseTolerance));
  }
  return [...keys].sort();
};

/**
 * Analyze the graph induced by section segments.
 * A closed contour is a connected component in which every vertex has degree two.
 * @param {Float32Array} segments
 * @param {number} tolerance
 */
export const analyzeSectionTopology = (segments, tolerance) => {
  if (!(segments instanceof Float32Array) || segments.length % 4 !== 0) {
    throw new Error('Section segments must be a Float32Array of uv endpoint pairs.');
  }
  if (!(tolerance > 0) || !Number.isFinite(tolerance)) throw new Error('Section tolerance must be finite and positive.');
  const inverseTolerance = 1 / tolerance;
  const adjacency = new Map();
  const coordinates = new Map();
  const edges = new Set();
  const edgeLengths = new Map();

  const addNeighbour = (key, neighbour) => {
    if (!adjacency.has(key)) adjacency.set(key, new Set());
    adjacency.get(key).add(neighbour);
  };

  for (let offset = 0; offset < segments.length; offset += 4) {
    const a = { u: segments[offset], v: segments[offset + 1] };
    const b = { u: segments[offset + 2], v: segments[offset + 3] };
    const aKey = pointKey(a, inverseTolerance);
    const bKey = pointKey(b, inverseTolerance);
    if (aKey === bKey) continue;
    const edge = aKey < bKey ? `${aKey}|${bKey}` : `${bKey}|${aKey}`;
    if (edges.has(edge)) continue;
    edges.add(edge);
    coordinates.set(aKey, a);
    coordinates.set(bKey, b);
    edgeLengths.set(edge, Math.hypot(a.u - b.u, a.v - b.v));
    addNeighbour(aKey, bKey);
    addNeighbour(bKey, aKey);
  }

  let endpointCount = 0;
  let branchPointCount = 0;
  for (const neighbours of adjacency.values()) {
    if (neighbours.size === 1) endpointCount += 1;
    else if (neighbours.size > 2) branchPointCount += 1;
  }

  const visited = new Set();
  let componentCount = 0;
  let closedLoopCount = 0;
  let openComponentCount = 0;
  const components = [];
  for (const start of adjacency.keys()) {
    if (visited.has(start)) continue;
    componentCount += 1;
    const stack = [start];
    const componentKeys = [];
    let componentIsClosed = true;
    visited.add(start);
    while (stack.length) {
      const current = stack.pop();
      componentKeys.push(current);
      const neighbours = adjacency.get(current) ?? new Set();
      if (neighbours.size !== 2) componentIsClosed = false;
      for (const next of neighbours) {
        if (visited.has(next)) continue;
        visited.add(next);
        stack.push(next);
      }
    }

    const componentKeySet = new Set(componentKeys);
    let componentSegmentCount = 0;
    let perimeter = 0;
    for (const key of componentKeys) {
      for (const neighbour of adjacency.get(key) ?? []) {
        if (key >= neighbour || !componentKeySet.has(neighbour)) continue;
        const edge = `${key}|${neighbour}`;
        componentSegmentCount += 1;
        perimeter += edgeLengths.get(edge) ?? 0;
      }
    }
    const points = componentKeys.map((key) => coordinates.get(key));
    const uValues = points.map((point) => point.u);
    const vValues = points.map((point) => point.v);
    components.push({
      closed: componentIsClosed,
      vertexCount: componentKeys.length,
      segmentCount: componentSegmentCount,
      perimeter,
      bounds: {
        minU: Math.min(...uValues),
        maxU: Math.max(...uValues),
        minV: Math.min(...vValues),
        maxV: Math.max(...vValues),
      },
    });
    if (componentIsClosed) closedLoopCount += 1;
    else openComponentCount += 1;
  }

  components.sort((a, b) => a.perimeter - b.perimeter);
  return {
    segmentCount: edges.size,
    vertexCount: adjacency.size,
    componentCount,
    closedLoopCount,
    openComponentCount,
    endpointCount,
    branchPointCount,
    components,
  };
};

/**
 * Count the symmetric difference between two section segment sets.
 * Zero means the two candidate contours contain the same quantized segments.
 * @param {Float32Array} first
 * @param {Float32Array} second
 * @param {number} tolerance
 */
export const compareSectionSegments = (first, second, tolerance) => {
  const a = new Set(canonicalSectionSegmentKeys(first, tolerance));
  const b = new Set(canonicalSectionSegmentKeys(second, tolerance));
  let mismatches = 0;
  for (const key of a) if (!b.has(key)) mismatches += 1;
  for (const key of b) if (!a.has(key)) mismatches += 1;
  return mismatches;
};

/**
 * Deterministic polygonal sampling of an analytic circle in section coordinates.
 * The underlying truth remains the exact circle described by centre and radius.
 */
export const createCircleContour = (id, centreU, centreV, radius, pointCount = 192) => {
  if (typeof id !== 'string' || !id) throw new Error('Contour id is required.');
  if (![centreU, centreV, radius].every(Number.isFinite) || radius <= 0) throw new Error('Circle geometry must be finite with a positive radius.');
  if (!Number.isInteger(pointCount) || pointCount < 24 || pointCount > 2048) throw new Error('Circle contour point count must be an integer from 24 to 2048.');
  const points = new Float32Array((pointCount + 1) * 2);
  for (let index = 0; index <= pointCount; index += 1) {
    const angle = index / pointCount * Math.PI * 2;
    points[index * 2] = centreU + Math.cos(angle) * radius;
    points[index * 2 + 1] = centreV + Math.sin(angle) * radius;
  }
  return { id, centre: [centreU, centreV], radius, points, closed: true };
};

/**
 * Build exact circle contours from analytic sphere/cylinder primitives.
 * The input plane's normal axis is also the only supported slider direction.
 *
 * Primitive schema:
 * - sphere: { id, type: 'sphere', centre: [x,y,z], radius }
 * - cylinder: { id, type: 'cylinder', axis, centre: [x,y,z], radius }
 *
 * @param {Array<object>} primitives
 * @param {'x'|'y'|'z'} axis
 * @param {number} coordinate
 * @param {number} pointCount
 */
export const createTruthContoursForPlane = (primitives, axis, coordinate, pointCount = 192) => {
  const axes = PLANE_AXES[axis];
  if (!axes) throw new Error('Section axis must be x, y, or z.');
  if (!Number.isFinite(coordinate)) throw new Error('Section coordinate must be finite.');
  if (!Array.isArray(primitives)) throw new Error('Truth primitives must be an array.');

  const contours = [];
  for (const primitive of primitives) {
    if (!primitive || typeof primitive.id !== 'string' || !primitive.id
      || !Array.isArray(primitive.centre) || primitive.centre.length !== 3
      || !primitive.centre.every(Number.isFinite)
      || !(primitive.radius > 0) || !Number.isFinite(primitive.radius)) {
      throw new Error('Truth primitive identity, centre, and radius must be valid.');
    }

    if (primitive.type === 'sphere') {
      const offset = coordinate - primitive.centre[axes.normal];
      const radiusSquared = primitive.radius ** 2 - offset ** 2;
      if (radiusSquared <= 0) continue;
      const sectionRadius = Math.sqrt(radiusSquared);
      let fullyRemovedByCylinder = false;
      for (const exclusion of primitive.excludeCylinders ?? []) {
        if (exclusion.axis !== axis || !(exclusion.radius > 0) || !Number.isFinite(exclusion.radius)
          || !Array.isArray(exclusion.centre) || exclusion.centre.length !== 3 || !exclusion.centre.every(Number.isFinite)) {
          throw new Error('Sphere cylinder exclusions must use the section axis and finite cylinder geometry.');
        }
        const du = primitive.centre[axes.u] - exclusion.centre[axes.u];
        const dv = primitive.centre[axes.v] - exclusion.centre[axes.v];
        const centreDistance = Math.hypot(du, dv);
        const concentricTolerance = Math.max(primitive.radius, exclusion.radius, 1) * 1e-10;
        if (centreDistance > concentricTolerance) {
          throw new Error('Non-concentric sphere/cylinder section boundaries require an explicit intersection contour.');
        }
        if (sectionRadius <= exclusion.radius) fullyRemovedByCylinder = true;
      }
      if (fullyRemovedByCylinder) continue;
      contours.push(createCircleContour(
        primitive.id,
        primitive.centre[axes.u],
        primitive.centre[axes.v],
        sectionRadius,
        pointCount,
      ));
    } else if (primitive.type === 'cylinder') {
      if (primitive.axis !== axis) {
        throw new Error('A section plane can slide only perpendicular to the cylinder axis in this section view.');
      }
      if (primitive.clipRadius !== undefined) {
        if (!(primitive.clipRadius > 0) || !Number.isFinite(primitive.clipRadius)) {
          throw new Error('Cylinder clip radius must be finite and positive.');
        }
        const clipCentre = primitive.clipCentre ?? [0, 0, 0];
        if (!Array.isArray(clipCentre) || clipCentre.length !== 3 || !clipCentre.every(Number.isFinite)) {
          throw new Error('Cylinder clip centre must contain three finite coordinates.');
        }
        const clipOffset = coordinate - clipCentre[axes.normal];
        const hostSectionRadiusSquared = primitive.clipRadius ** 2 - clipOffset ** 2;
        const centreOffsetU = primitive.centre[axes.u] - clipCentre[axes.u];
        const centreOffsetV = primitive.centre[axes.v] - clipCentre[axes.v];
        const hostToCylinderOffset = Math.hypot(centreOffsetU, centreOffsetV);
        if (hostSectionRadiusSquared <= (primitive.radius + hostToCylinderOffset) ** 2) continue;
      }
      contours.push(createCircleContour(
        primitive.id,
        primitive.centre[axes.u],
        primitive.centre[axes.v],
        primitive.radius,
        pointCount,
      ));
    } else {
      throw new Error(`Unsupported truth primitive type: ${String(primitive.type)}.`);
    }
  }
  return contours;
};

/**
 * Attach a reproducible view-plane observation to the exact mesh from this run.
 * The truth contours are references; candidateSegments are intersected from
 * the actual extracted triangle soup.
 */
export const createTopologySection = ({ positions, axis, coordinate, extent, truthContours, truthPrimitives, tolerance }) => {
  if (!(extent > 0) || !Number.isFinite(extent)) throw new Error('Section extent must be finite and positive.');
  const analyticContours = truthContours ?? createTruthContoursForPlane(truthPrimitives, axis, coordinate);
  if (!Array.isArray(analyticContours)) throw new Error('Analytic truth contours must be an array.');
  const intersection = extractTrianglePlaneSegments(positions, { axis, coordinate, tolerance });
  const candidateTopology = analyzeSectionTopology(intersection.segments, intersection.tolerance);
  const primitiveSnapshot = truthPrimitives?.map((primitive) => ({ ...primitive, centre: [...primitive.centre] }));
  return {
    axis,
    coordinate,
    reportCoordinate: coordinate,
    uAxis: intersection.uAxis,
    vAxis: intersection.vAxis,
    extent,
    tolerance: intersection.tolerance,
    truthContours: analyticContours,
    ...(primitiveSnapshot ? { truthPrimitives: primitiveSnapshot } : {}),
    candidateSegments: intersection.segments,
    candidateSegmentCount: intersection.segmentCount,
    candidateTopology,
    coplanarTriangleCount: intersection.coplanarTriangleCount,
    source: 'same-run-extracted-triangle-soup',
    authority: 'diagnostic-projection-only',
  };
};

/**
 * Rebuild a section as view state, using the same immutable report mesh and
 * analytic truth primitives. The saved run's manifest and report remain unchanged.
 * @param {ReturnType<typeof createTopologySection>} source
 * @param {Float32Array} positions
 * @param {number} coordinate
 */
export const createTopologySectionAtCoordinate = (source, positions, coordinate) => {
  if (!Array.isArray(source?.truthPrimitives)) {
    throw new Error('This section does not carry reusable analytic truth primitives.');
  }
  const next = createTopologySection({
    positions,
    axis: source.axis,
    coordinate,
    extent: source.extent,
    truthPrimitives: source.truthPrimitives,
    tolerance: source.tolerance,
  });
  const partitionComparisonIsCurrent = source.partitionComparison
    && source.partitionComparisonCoordinate !== undefined
    && Math.abs(coordinate - source.partitionComparisonCoordinate) <= source.tolerance;
  return {
    ...next,
    reportCoordinate: source.reportCoordinate ?? source.coordinate,
    ...(source.partitionComparisonCoordinate === undefined
      ? {}
      : { partitionComparisonCoordinate: source.partitionComparisonCoordinate }),
    ...(partitionComparisonIsCurrent ? { partitionComparison: source.partitionComparison } : {}),
  };
};
