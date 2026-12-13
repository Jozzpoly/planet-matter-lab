// @ts-check

export const parseNumberList = (text) => {
  const values = text.split(',').map((value) => Number(value.trim())).filter((value) => !Number.isNaN(value));
  if (!values.length || values.some((value) => !Number.isFinite(value))) throw new Error('Expected a comma-separated list of finite numbers.');
  return values;
};

export const parseVector3 = (values) => {
  const vector = values.map(Number);
  if (vector.length !== 3 || vector.some((value) => !Number.isFinite(value))) throw new Error('Expected three finite vector components.');
  return vector;
};

export const coerceControlValue = (control, rawValue) => {
  if (control.type === 'boolean') return Boolean(rawValue);
  if (control.type === 'number') {
    const value = Number(rawValue);
    if (!Number.isFinite(value)) throw new Error(`${control.label} must be finite.`);
    return control.integer ? Math.trunc(value) : value;
  }
  if (control.type === 'vector3') return parseVector3(rawValue);
  if (control.type === 'numberList') return parseNumberList(String(rawValue));
  return String(rawValue);
};
