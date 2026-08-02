// @ts-check

const pointKey = (point) => point.map((value) => Number(value).toPrecision(9)).join(',');

const uniquePoints = (segments) => {
  const points = new Map();
  for (const segment of segments) for (const point of segment) points.set(pointKey(point), point);
  return [...points.values()];
};

const angularOrder = (points) => {
  const centreY = points.reduce((sum, point) => sum + point[1], 0) / points.length;
  const centreZ = points.reduce((sum, point) => sum + point[2], 0) / points.length;
  return points.map((point) => ({
    point,
    angle: (Math.atan2(point[2] - centreZ, point[1] - centreY) + 2 * Math.PI) % (2 * Math.PI),
  })).sort((a, b) => a.angle - b.angle);
};

const appendOrientedTriangle = (out, a, b, c) => {
  const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const normal = [
    ab[1] * ac[2] - ab[2] * ac[1],
    ab[2] * ac[0] - ab[0] * ac[2],
    ab[0] * ac[1] - ab[1] * ac[0],
  ];
  if (Math.hypot(...normal) <= 1e-10) return;
  const midpoint = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3];
  const outward = normal[0] * midpoint[0] + normal[1] * midpoint[1] + normal[2] * midpoint[2] >= 0;
  const triangle = outward ? [a, b, c] : [a, c, b];
  for (const point of triangle) out.push(...point);
};

/**
 * Deliberately simple negative-control bridge. It assumes each boundary is one
 * star-shaped loop and zips vertices in angular order around the yz-plane.
 * It does not construct a planar arrangement or resolve loop intersections.
 */
export const buildAngularZipperBridge = (fineSegments, coarseSegments) => {
  if (!fineSegments.length || !coarseSegments.length) throw new Error('Fine and coarse interface segments are required.');
  const fine = angularOrder(uniquePoints(fineSegments));
  const coarse = angularOrder(uniquePoints(coarseSegments));
  const out = [];
  let fineIndex = 0;
  let coarseIndex = 0;

  while (fineIndex < fine.length || coarseIndex < coarse.length) {
    const currentFine = fine[fineIndex % fine.length];
    const currentCoarse = coarse[coarseIndex % coarse.length];
    const nextFine = fineIndex < fine.length
      ? (fineIndex + 1 < fine.length ? fine[fineIndex + 1] : { point: fine[0].point, angle: fine[0].angle + 2 * Math.PI })
      : null;
    const nextCoarse = coarseIndex < coarse.length
      ? (coarseIndex + 1 < coarse.length ? coarse[coarseIndex + 1] : { point: coarse[0].point, angle: coarse[0].angle + 2 * Math.PI })
      : null;

    if (nextFine && (!nextCoarse || nextFine.angle <= nextCoarse.angle)) {
      appendOrientedTriangle(out, currentFine.point, nextFine.point, currentCoarse.point);
      fineIndex += 1;
    } else {
      appendOrientedTriangle(out, currentFine.point, nextCoarse.point, currentCoarse.point);
      coarseIndex += 1;
    }
  }

  return new Float32Array(out);
};
