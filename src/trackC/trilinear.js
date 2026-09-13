export const MC33_VERTEX_KEYS = Object.freeze(['000','010','110','100','001','011','111','101']);
export const LEX_VERTEX_KEYS = Object.freeze(['000','100','010','110','001','101','011','111']);

export function trilinearFromObject(values, q, s, t) {
  const c = (key) => values[key];
  const q0 = 1-q, s0 = 1-s, t0 = 1-t;
  return q0*s0*t0*c('000') + q*s0*t0*c('100') + q0*s*t0*c('010') + q*s*t0*c('110')
    + q0*s0*t*c('001') + q*s0*t*c('101') + q0*s*t*c('011') + q*s*t*c('111');
}

export function mc33ArrayToObject(v) {
  if (!Array.isArray(v) || v.length !== 8) throw new Error('MC33 cell requires 8 values');
  return Object.fromEntries(MC33_VERTEX_KEYS.map((key, i) => [key, v[i]]));
}

export function objectToMc33Array(values) { return MC33_VERTEX_KEYS.map((key) => values[key]); }

export function lexArrayToObject(v) {
  if (!Array.isArray(v) || v.length !== 8) throw new Error('lexicographic cell requires 8 values');
  return Object.fromEntries(LEX_VERTEX_KEYS.map((key, i) => [key, v[i]]));
}

export function sampleSceneCell(scene, origin, h) {
  const values = {};
  for (const key of LEX_VERTEX_KEYS) {
    const [i,j,k] = [...key].map(Number);
    values[key] = scene.scalar([origin[0]+i*h, origin[1]+j*h, origin[2]+k*h]);
  }
  return values;
}

export function interpolateCellWorld(values, origin, h, p) {
  return trilinearFromObject(values, (p[0]-origin[0])/h, (p[1]-origin[1])/h, (p[2]-origin[2])/h);
}
