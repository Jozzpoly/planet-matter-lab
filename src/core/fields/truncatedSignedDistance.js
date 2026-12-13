// @ts-check

/** Clamp a signed-distance value to a finite narrow band around the zero set. */
export const truncateSignedDistance = (value, bandWidth) => {
  if (!(bandWidth > 0) || !Number.isFinite(bandWidth)) {
    throw new Error('Band width must be finite and positive.');
  }
  return Math.max(-bandWidth, Math.min(bandWidth, value));
};

export const createTruncatedSignedDistanceSampler = (sampler, bandWidth) => {
  if (typeof sampler !== 'function') throw new Error('Sampler must be a function.');
  return (point) => truncateSignedDistance(sampler(point), bandWidth);
};

/**
 * Longest edge used by the current six-tetrahedra decomposition of one cubic
 * cell. A 1-Lipschitz SDF crossing such an edge has endpoint magnitudes no
 * larger than this distance.
 */
export const marchingTetrahedraInterpolationBandWidth = (cellSize) => {
  if (!(cellSize > 0) || !Number.isFinite(cellSize)) throw new Error('Cell size must be finite and positive.');
  return Math.sqrt(3) * cellSize;
};

/** Conservative reference width retained by the laboratory. */
export const referenceTruncatedBandWidth = (cellSize) => 2 * cellSize;
