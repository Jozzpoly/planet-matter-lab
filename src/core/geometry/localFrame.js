// @ts-check

import { addVec3, crossVec3, dotVec3, normalizeVec3, scaleVec3, subVec3, vec3 } from '../math/vec3.js';

const leastAlignedAxis = (up) => {
  const absolute = [Math.abs(up.x), Math.abs(up.y), Math.abs(up.z)];
  if (absolute[0] <= absolute[1] && absolute[0] <= absolute[2]) return vec3(1, 0, 0);
  if (absolute[1] <= absolute[2]) return vec3(0, 1, 0);
  return vec3(0, 0, 1);
};

export const createTangentFrame = (origin, upDirection) => {
  const up = normalizeVec3(upDirection);
  const reference = leastAlignedAxis(up);
  const east = normalizeVec3(crossVec3(reference, up));
  const north = normalizeVec3(crossVec3(up, east));
  return Object.freeze({ origin, east, north, up });
};

export const localVectorToGlobal = (frame, local) => addVec3(
  addVec3(scaleVec3(frame.east, local.x), scaleVec3(frame.north, local.y)),
  scaleVec3(frame.up, local.z),
);

export const globalVectorToLocal = (frame, global) => vec3(
  dotVec3(global, frame.east),
  dotVec3(global, frame.north),
  dotVec3(global, frame.up),
);

export const localPointToGlobal = (frame, local) => addVec3(frame.origin, localVectorToGlobal(frame, local));
export const globalPointToLocal = (frame, global) => globalVectorToLocal(frame, subVec3(global, frame.origin));

export const frameDeterminant = (frame) => dotVec3(frame.east, crossVec3(frame.north, frame.up));
