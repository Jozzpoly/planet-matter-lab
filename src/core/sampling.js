export function deterministicSamplePoints(bounds, count = 257) {
  const points = [];
  let state = 0x9e3779b9;
  const next = () => {
    state ^= state << 13; state >>>= 0;
    state ^= state >>> 17; state >>>= 0;
    state ^= state << 5; state >>>= 0;
    return state / 0x100000000;
  };
  for (let i = 0; i < count; i += 1) {
    points.push([(next() * 2 - 1) * bounds, (next() * 2 - 1) * bounds, (next() * 2 - 1) * bounds]);
  }
  return points;
}
