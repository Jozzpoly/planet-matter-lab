// @ts-check

/**
 * Adapts the data-backed CAVE-001 world and its disposable surface projection
 * to the existing PlanetVolumeViewport contract. The viewer receives the
 * same stored grid used by PlanetWorldQuery; the mesh is only a projection.
 */
export const createCavePlanetViewerSpecimen = (specimen, projection) => {
  if (!specimen?.grid || specimen?.metadata?.specimenId !== 'CAVE-001'
    || !projection?.mesh?.positions || projection.authority !== 'disposable-projection-not-matter-authority') {
    throw new Error('A data-backed CAVE-001 specimen and its disposable projection are required.');
  }
  const metadata = Object.freeze({
    ...specimen.metadata,
    radius: specimen.metadata.planetRadius,
    tunnelRadius: specimen.metadata.passageRadius,
    viewerProfile: 'cave-inspect-v0',
    initialTarget: specimen.metadata.radialDirection.map((component) => component * (specimen.metadata.planetRadius - 0.25)),
    initialDistance: 3.05,
    initialYaw: Math.atan2(specimen.metadata.radialDirection[0], specimen.metadata.radialDirection[2]),
    initialPitch: Math.asin(Math.max(-1, Math.min(1, specimen.metadata.radialDirection[1]))),
    projectionMethod: projection.mesh.metadata.method,
    projectionAuthority: projection.authority,
  });
  return Object.freeze({
    metadata,
    grid: specimen.grid,
    mesh: projection.mesh,
    truth: specimen.analyticTruth,
    projectionDiagnostics: projection.diagnostics,
    topology: projection.topology,
  });
};
