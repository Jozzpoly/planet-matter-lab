// @ts-check

const MAX_MANIFEST_LENGTH = 8192;
const MAX_DEPTH = 8;
const MAX_NODES = 2048;
const MAX_OBJECT_KEYS = 64;
const MAX_ARRAY_LENGTH = 128;
const MAX_STRING_LENGTH = 512;
const FORBIDDEN_KEYS = new Set(['__proto__', 'prototype', 'constructor']);
const IMMUTABLE_MANIFEST_KEYS = ['schemaVersion', 'experimentId', 'experimentVersion', 'title', 'candidateId', 'candidateVersion'];

const isPlainObject = (value) => {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
};

const isSafeJsonValue = (value, depth = 0, budget = { nodes: 0 }) => {
  budget.nodes += 1;
  if (budget.nodes > MAX_NODES || depth > MAX_DEPTH) return false;
  if (value === null || typeof value === 'boolean') return true;
  if (typeof value === 'string') return value.length <= MAX_STRING_LENGTH;
  if (typeof value === 'number') return Number.isFinite(value);
  if (Array.isArray(value)) {
    if (value.length > MAX_ARRAY_LENGTH) return false;
    return value.every((item) => isSafeJsonValue(item, depth + 1, budget));
  }
  if (!isPlainObject(value)) return false;
  const entries = Object.entries(value);
  if (entries.length > MAX_OBJECT_KEYS) return false;
  return entries.every(([key, item]) =>
    key.length <= 128 && !FORBIDDEN_KEYS.has(key) && isSafeJsonValue(item, depth + 1, budget));
};

const matchesManifestShape = (value, template, depth = 0, budget = { nodes: 0 }) => {
  budget.nodes += 1;
  if (budget.nodes > MAX_NODES || depth > MAX_DEPTH) return false;

  if (Array.isArray(template)) {
    if (!Array.isArray(value) || value.length > MAX_ARRAY_LENGTH) return false;
    if (template.length === 0) return value.every((item) => isSafeJsonValue(item, depth + 1, budget));
    return value.every((item) => matchesManifestShape(item, template[0], depth + 1, budget));
  }

  if (isPlainObject(template)) {
    if (!isPlainObject(value)) return false;
    const templateKeys = Object.keys(template).sort();
    const valueKeys = Object.keys(value).sort();
    if (templateKeys.length !== valueKeys.length
      || templateKeys.some((key, index) => key !== valueKeys[index] || FORBIDDEN_KEYS.has(key))) return false;
    return templateKeys.every((key) => matchesManifestShape(value[key], template[key], depth + 1, budget));
  }

  if (template === null) return value === null;
  if (typeof template === 'number') return typeof value === 'number' && Number.isFinite(value);
  if (typeof template === 'string') return typeof value === 'string' && value.length <= MAX_STRING_LENGTH;
  if (typeof template === 'boolean') return typeof value === 'boolean';
  return false;
};

const keyIsKnown = (registry, key) => {
  try {
    registry.get(key);
    return true;
  } catch {
    return false;
  }
};

const invalid = (key, manifest, errors) => Object.freeze({
  status: 'invalid',
  key,
  manifest,
  layers: null,
  section: null,
  camera: null,
  errors: Object.freeze([...errors]),
});

/**
 * Parse a safe, versioned Workbench direct link.
 *
 * A supplied manifest is a complete JSON representation of a registered
 * experiment manifest. It is schema-checked against the descriptor's default
 * manifest, then passed through the experiment's own validator. No executable
 * text or unknown object keys are accepted.
 *
 * @param {string} search
 * @param {import('./registry/ExperimentRegistry.js').ExperimentRegistry} registry
 */
export const parseWorkbenchLink = (search, registry) => {
  const params = new URLSearchParams(String(search ?? '').replace(/^\?/, ''));
  const descriptors = registry.list();
  if (!descriptors.length) throw new Error('Workbench registry is empty.');

  const firstKey = descriptors[0].key;
  const errors = [];
  const keys = ['pmlw', 'experiment', 'manifest', 'layers', 'section', 'camera'];
  for (const key of keys) {
    if (params.getAll(key).length > 1) errors.push('Duplicate Workbench URL parameter: ' + key + '.');
  }

  const requestedKey = params.get('experiment');
  const key = requestedKey ?? firstKey;
  if (!keyIsKnown(registry, key)) errors.push('Unknown experiment key: ' + key + '.');

  const activeKey = keyIsKnown(registry, key) ? key : firstKey;
  const defaultManifest = registry.createManifest(activeKey);
  let manifest = defaultManifest;

  const version = params.get('pmlw');
  const hasManifest = params.has('manifest');
  const hasLayers = params.has('layers');
  const hasSection = params.has('section');
  const hasCamera = params.has('camera');

  if ((hasManifest || hasLayers || hasSection || hasCamera) && version === null) {
    errors.push('Workbench manifest, layers, section and camera parameters require pmlw=1.');
  } else if (version !== null && version !== '1') {
    errors.push('Unsupported Workbench link contract version: ' + version + '.');
  }

  if (hasManifest) {
    const raw = params.get('manifest');
    if (!raw || raw.length > MAX_MANIFEST_LENGTH) {
      errors.push('Manifest link is empty or exceeds the 8192-character limit.');
    } else {
      try {
        const parsed = JSON.parse(raw);
        if (!matchesManifestShape(parsed, defaultManifest)) {
          errors.push('Manifest shape or value types do not match the registered experiment schema.');
        } else if (IMMUTABLE_MANIFEST_KEYS.some((key) => parsed[key] !== defaultManifest[key])) {
          errors.push('Manifest cannot change registered experiment or candidate identity fields.');
        } else {
          const validation = registry.validate(activeKey, parsed);
          if (validation.length) errors.push(...validation.map((message) => 'Manifest: ' + message));
          else manifest = parsed;
        }
      } catch (error) {
        errors.push('Manifest JSON could not be parsed: ' + (error instanceof Error ? error.message : String(error)));
      }
    }
  }

  let layers = null;
  if (hasLayers) {
    const descriptor = registry.get(activeKey);
    const allowed = new Set(descriptor.layers.map((layer) => layer.id));
    const requested = params.get('layers') === '' ? [] : params.get('layers').split(',');
    if (requested.some((id) => !id || !allowed.has(id)) || new Set(requested).size !== requested.length) {
      errors.push('Layer list contains an unknown or duplicate layer ID.');
    } else {
      layers = Object.freeze([...requested]);
    }
  }

  let section = null;
  if (hasSection) {
    const raw = params.get('section');
    const value = raw === '' ? NaN : Number(raw);
    if (!Number.isFinite(value) || Math.abs(value) > 1e6) {
      errors.push('Section coordinate must be finite and within ±1,000,000 world units.');
    } else {
      section = value;
    }
  }

  let camera = null;
  if (hasCamera) {
    const values = params.get('camera').split(',').map((value) => value.trim() === '' ? NaN : Number(value));
    if (values.length !== 3 || values.some((value) => !Number.isFinite(value))) {
      errors.push('Camera must contain exactly three finite values: yaw,pitch,zoom.');
    } else {
      const [yaw, pitch, zoom] = values;
      if (Math.abs(yaw) > 1e6 || pitch < -1.35 || pitch > 1.35 || zoom < 0.42 || zoom > 1.45) {
        errors.push('Workbench camera pose is outside the supported yaw, pitch, or zoom bounds.');
      } else camera = Object.freeze({ yaw, pitch, zoom });
    }
  }

  if (errors.length) return invalid(activeKey, defaultManifest, errors);
  return Object.freeze({
    status: version === null ? 'legacy-or-default' : 'applied',
    key: activeKey,
    manifest,
    layers,
    section,
    camera,
    errors: Object.freeze([]),
  });
};

/**
 * Serialize a complete, validated registered Workbench manifest to a URL
 * query. Layer IDs and section coordinates are presentation state only.
 *
 * @param {{key:string,manifest:object,layers?:string[]|null,section?:number|null,camera?:{yaw:number,pitch:number,zoom:number}|null}} state
 * @param {import('./registry/ExperimentRegistry.js').ExperimentRegistry} registry
 */
export const serializeWorkbenchLink = (state, registry) => {
  if (!keyIsKnown(registry, state.key)) throw new Error('Unknown experiment key.');
  const template = registry.createManifest(state.key);
  if (!matchesManifestShape(state.manifest, template)) throw new Error('Manifest does not match the registered experiment schema.');
  if (IMMUTABLE_MANIFEST_KEYS.some((key) => state.manifest[key] !== template[key])) {
    throw new Error('Manifest cannot change registered experiment or candidate identity fields.');
  }
  const validation = registry.validate(state.key, state.manifest);
  if (validation.length) throw new Error(validation.join(' '));

  const params = new URLSearchParams();
  params.set('pmlw', '1');
  params.set('experiment', state.key);
  params.set('manifest', JSON.stringify(state.manifest));

  if (state.layers !== null && state.layers !== undefined) {
    const allowed = new Set(registry.get(state.key).layers.map((layer) => layer.id));
    const values = [...state.layers];
    if (values.some((id) => !allowed.has(id)) || new Set(values).size !== values.length) {
      throw new Error('Layer list contains an unknown or duplicate layer ID.');
    }
    params.set('layers', values.sort().join(','));
  }

  if (state.section !== null && state.section !== undefined) {
    if (!Number.isFinite(state.section) || Math.abs(state.section) > 1e6) {
      throw new Error('Section coordinate is outside the supported range.');
    }
    params.set('section', String(Number(state.section.toFixed(7))));
  }

  if (state.camera !== null && state.camera !== undefined) {
    const values = [state.camera.yaw, state.camera.pitch, state.camera.zoom];
    if (values.some((value) => !Number.isFinite(value)) || Math.abs(state.camera.yaw) > 1e6
      || state.camera.pitch < -1.35 || state.camera.pitch > 1.35
      || state.camera.zoom < 0.42 || state.camera.zoom > 1.45) {
      throw new Error('Workbench camera pose is outside the supported range.');
    }
    params.set('camera', values.map((value) => String(Number(value.toFixed(7)))).join(','));
  }

  const result = '?' + params.toString();
  if (result.length > MAX_MANIFEST_LENGTH * 2) throw new Error('Serialized Workbench URL exceeds the supported length.');
  return result;
};
