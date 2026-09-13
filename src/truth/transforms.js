import { rotationMatrixXYZ } from '../core/math.js';

const deg = (v) => (v * Math.PI) / 180;

export const TRANSFORMS = Object.freeze({
  identity: { id: 'identity', translation: [0, 0, 0], rotation: rotationMatrixXYZ(0, 0, 0) },
  translated: { id: 'translated', translation: [2.75, -1.5, 1.25], rotation: rotationMatrixXYZ(0, 0, 0) },
  rotated: { id: 'rotated', translation: [0, 0, 0], rotation: rotationMatrixXYZ(deg(19), deg(-31), deg(37)) },
  compound: { id: 'compound', translation: [1.5, -2.25, 0.75], rotation: rotationMatrixXYZ(deg(17), deg(28), deg(-23)) },
});
