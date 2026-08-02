// @ts-check

import { addVec3, distanceVec3, normalizeVec3, scaleVec3, subVec3, vec3 } from '../math/vec3.js';

export class SphereTruth {
  /** @param {{ center: import('../math/vec3.js').Vec3, radius: number }} config */
  constructor(config) {
    if (!Number.isFinite(config.radius) || config.radius <= 0) {
      throw new Error('Sphere radius must be finite and greater than zero.');
    }
    this.center = config.center;
    this.radius = config.radius;
  }

  signedDistance(point) {
    return distanceVec3(point, this.center) - this.radius;
  }

  normal(point) {
    return normalizeVec3(subVec3(point, this.center));
  }

  projectToSurface(point) {
    return addVec3(this.center, scaleVec3(this.normal(point), this.radius));
  }

  volume() {
    return (4 / 3) * Math.PI * this.radius ** 3;
  }

  surfaceArea() {
    return 4 * Math.PI * this.radius ** 2;
  }
}

export const createOriginSphere = (radius) => new SphereTruth({ center: vec3(0, 0, 0), radius });
