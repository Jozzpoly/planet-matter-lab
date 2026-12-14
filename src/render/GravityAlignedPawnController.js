// @ts-check

import {
  createGravityAlignedCapsuleWalker,
  stepGravityAlignedCapsuleWalker,
} from '../core/world/GravityAlignedCapsuleMotor.js';
import {
  toGravityAlignedMotorInput,
  toGravityAlignedViewportPawn,
} from './GravityAlignedPawnAdapter.js';

/**
 * @typedef {{
 *   camera: () => {forward:number[],right:number[]},
 *   setPawnState: (pawn: object|null) => void,
 * }} GravityAlignedViewportPort
 */

/**
 * Connect the revision-bound gravity motor to the one-way renderer pawn port.
 * Camera-relative input is resolved from the viewport's live camera on every
 * fixed step. This module deliberately does not own requestAnimationFrame,
 * keyboard state, camera mode, or surface-bond policy.
 *
 * @param {{
 *   query: object,
 *   viewport: GravityAlignedViewportPort,
 *   spawnOptions: {position:number[],forwardHint:number[],radius?:number,halfSegmentLength?:number},
 *   motorOptions?: object,
 * }} options
 */
export const createGravityAlignedPawnController = ({
  query,
  viewport,
  spawnOptions,
  motorOptions = {},
}) => {
  if (typeof viewport?.camera !== 'function' || typeof viewport?.setPawnState !== 'function') {
    throw new Error('Gravity-aligned pawn controller requires camera() and setPawnState() viewport methods.');
  }
  if (!spawnOptions || !Array.isArray(spawnOptions.position) || !Array.isArray(spawnOptions.forwardHint)) {
    throw new Error('Gravity-aligned pawn controller requires explicit spawn position and forward hint.');
  }

  let walker = createGravityAlignedCapsuleWalker(query, spawnOptions);
  const publish = () => {
    const pawn = toGravityAlignedViewportPawn(walker);
    viewport.setPawnState(pawn);
    return pawn;
  };
  publish();

  return Object.freeze({
    getState: () => walker,
    getPawn: () => toGravityAlignedViewportPawn(walker),
    reset: () => {
      walker = createGravityAlignedCapsuleWalker(query, spawnOptions);
      publish();
      return walker;
    },
    step: (controls = {}, deltaSeconds = 1 / 60) => {
      const camera = viewport.camera();
      const input = toGravityAlignedMotorInput(walker, camera, controls);
      walker = stepGravityAlignedCapsuleWalker(
        walker,
        query,
        input,
        deltaSeconds,
        motorOptions,
      );
      publish();
      return walker;
    },
    clear: () => viewport.setPawnState(null),
  });
};
