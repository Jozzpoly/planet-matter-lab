import { stableHash } from '../core/stable.js';

export class AnalyticOperationAuthority {
  static id = 'A0-analytic-operation-authority';
  static track = 'A';
  static version = 1;

  constructor(scene) {
    this.scene = scene;
    this.state = {
      sceneId: scene.id,
      sceneVersion: scene.version,
      transformId: scene.transform.id,
      operations: scene.operations ?? [],
      featureIds: (scene.featurePrimitives ?? []).map((feature) => feature.id),
      relationIds: (scene.featureRelations ?? []).map((relation) => relation.id),
    };
  }

  contains(pointWorld) {
    return this.scene.contains(pointWorld);
  }

  canonicalState() {
    return { ...this.state, hash: stableHash(this.state) };
  }

  evidence(samplePoints) {
    const insideCount = samplePoints.reduce((count, point) => count + (this.contains(point) ? 1 : 0), 0);
    const state = this.canonicalState();
    return {
      track: 'A',
      candidateId: AnalyticOperationAuthority.id,
      candidateVersion: AnalyticOperationAuthority.version,
      claims: {
        semanticQuery: 'exact-wrapper-over-truth-definition',
        ownsSurfaceMesh: false,
        ownsSparseBlocks: false,
      },
      stateHash: state.hash,
      operationCount: state.operations.length,
      featureCount: state.featureIds.length,
      relationCount: state.relationIds.length,
      sampleQuery: { count: samplePoints.length, insideCount },
    };
  }
}
