// @ts-check

export const toSerializable = (value) => {
  if (value === null || value === undefined) return value;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new Error(`Cannot serialize non-finite number: ${value}.`);
    return value;
  }
  if (typeof value !== 'object') return value;
  if (ArrayBuffer.isView(value)) return Array.from(value, toSerializable);
  if (Array.isArray(value)) return value.map(toSerializable);
  if (value instanceof Map) return Object.fromEntries([...value.entries()].map(([key, entry]) => [String(key), toSerializable(entry)]));
  if (value instanceof Set) return [...value].map(toSerializable);
  return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, toSerializable(entry)]));
};

export const serializeReport = (report) => JSON.stringify(toSerializable(report), null, 2);
