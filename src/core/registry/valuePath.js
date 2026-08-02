// @ts-check

export const getPath = (object, path) => path.split('.').reduce((value, key) => value?.[key], object);

export const setPath = (object, path, nextValue) => {
  const keys = path.split('.');
  if (!keys.length) throw new Error('Value path cannot be empty.');
  const root = cloneValue(object);
  let cursor = root;
  for (let index = 0; index < keys.length - 1; index += 1) {
    const key = keys[index];
    const next = cursor[key];
    cursor[key] = Array.isArray(next) ? [...next] : { ...next };
    cursor = cursor[key];
  }
  cursor[keys.at(-1)] = nextValue;
  return root;
};

export const cloneValue = (value) => {
  if (value === null || typeof value !== 'object') return value;
  if (ArrayBuffer.isView(value)) return value.slice();
  if (Array.isArray(value)) return value.map(cloneValue);
  return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, cloneValue(entry)]));
};
