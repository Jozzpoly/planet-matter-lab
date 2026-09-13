export function scalarOnlyInformationContract({ interpolation = 'trilinear-corners-v1' } = {}) {
  return Object.freeze({
    schema: 'pml-information-contract-v1',
    lane: 'C0-S',
    scalarSamples: true,
    scalarInterpolation: interpolation,
    edgeIntersections: 'none',
    normals: 'none',
    stableFeatureIds: false,
    exactFeaturePrimitives: false,
    topologyHints: false,
    analyticTruthAccessDuringExtraction: [],
    postProjectionOptimization: 'none',
  });
}

export function validateInformationContract(contract) {
  if (!contract || contract.schema !== 'pml-information-contract-v1') throw new Error('invalid information contract schema');
  if (!['C0-S', 'C0-H', 'C0-E'].includes(contract.lane)) throw new Error('invalid Track C lane');
  if (!Array.isArray(contract.analyticTruthAccessDuringExtraction)) throw new Error('truth-access provenance must be explicit array');
  return true;
}
