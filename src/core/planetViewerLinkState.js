// @ts-check

const MODES = new Set(['truth', 'field', 'mesh']);
const VIEWS = new Set(['outside', 'tunnel', 'custom']);
const SIDES = new Set(['negative', 'positive']);
const WALL_PRESETS = new Set(['1.5', '0.5', '0.1']);
const SWITCHES = new Set(['on', 'off']);

const defaults = () => ({
  mode: 'field',
  view: 'outside',
  camera: null,
  clipEnabled: false,
  clipX: null,
  side: 'negative',
  wallPreset: null,
  end: 'positive',
  showSamples: false,
  probeYZ: null,
});

const number = (value) => {
  if (typeof value !== 'string' || value.trim() === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const validGridCoordinate = (value, axis, metadata) => {
  const origin = metadata.gridOrigin?.[axis];
  const max = metadata.gridMax?.[axis];
  return Number.isFinite(origin) && Number.isFinite(max)
    && value >= origin - metadata.cellSize * 1e-9
    && value <= max + metadata.cellSize * 1e-9;
};

/**
 * Resolve a versioned, read-only viewer state from a URL query string.
 *
 * No code, arbitrary object, or write operation is accepted from a link.
 * Unknown non-PML parameters are ignored so cache-busting and audit labels
 * can coexist with the control contract.
 *
 * @param {string} search URL query, with or without the leading question mark.
 * @param {object} metadata Planet specimen metadata.
 */
export const parsePlanetViewerLink = (search, metadata) => {
  const params = new URLSearchParams(String(search ?? '').replace(/^\?/, ''));
  const state = defaults();

  if (!params.has('pml')) {
    return Object.freeze({ status: 'default', state: Object.freeze(state), errors: Object.freeze([]) });
  }

  const errors = [];
  const controlKeys = ['pml', 'mode', 'view', 'camera', 'clip', 'wall', 'end', 'x', 'side', 'samples', 'probe'];
  for (const key of controlKeys) {
    if (params.getAll(key).length > 1) errors.push('Duplicate URL parameter: ' + key + '.');
  }
  if (params.get('pml') !== '1') {
    errors.push('Unsupported PML link contract version: ' + params.get('pml') + '.');
  }

  const mode = params.get('mode');
  if (mode !== null) {
    if (MODES.has(mode)) state.mode = mode;
    else errors.push('Invalid mode "' + mode + '". Use truth, field, or mesh.');
  }

  const view = params.get('view');
  if (view !== null) {
    if (VIEWS.has(view)) state.view = view;
    else errors.push('Invalid view "' + view + '". Use outside, tunnel, or custom.');
  }

  const camera = params.get('camera');
  if (camera !== null) {
    const values = camera.split(',').map(number);
    if (values.length !== 6 || values.some((value) => value === null)) {
      errors.push('Camera must contain six finite values: yaw,pitch,distance,targetX,targetY,targetZ.');
    } else if (params.has('view') && state.view !== 'custom') {
      errors.push('A camera pose requires view=custom.');
    } else {
      const [yaw, pitch, distance, tx, ty, tz] = values;
      const targetLimit = metadata.radius * 10;
      if (Math.abs(yaw) > 1e6 || pitch < -1.53 || pitch > 1.53
        || distance < 0.35 || distance > metadata.radius * 10
        || [tx, ty, tz].some((value) => Math.abs(value) > targetLimit)) {
        errors.push('Camera pose is outside the supported orbit, distance, or target bounds.');
      } else {
        state.view = 'custom';
        state.camera = Object.freeze({ yaw, pitch, distance, target: Object.freeze([tx, ty, tz]) });
      }
    }
  } else if (state.view === 'custom') {
    errors.push('view=custom requires a camera pose.');
  }

  const side = params.get('side');
  if (side !== null) {
    if (SIDES.has(side)) state.side = side;
    else errors.push('Invalid clipping side "' + side + '".');
  }

  const samples = params.get('samples');
  if (samples !== null) {
    if (SWITCHES.has(samples)) state.showSamples = samples === 'on';
    else errors.push('Invalid samples value "' + samples + '". Use on or off.');
  }

  const clip = params.get('clip');
  if (clip !== null) {
    if (SWITCHES.has(clip)) state.clipEnabled = clip === 'on';
    else errors.push('Invalid clip value "' + clip + '". Use on or off.');
  }

  const hasWall = params.has('wall');
  const hasX = params.has('x');
  if (params.has('end') && !hasWall) errors.push('The end parameter requires a wall preset.');
  if (hasWall && hasX) errors.push('Use either wall or x, not both.');

  if (hasWall) {
    const wall = params.get('wall');
    if (!WALL_PRESETS.has(wall)) {
      errors.push('Unsupported wall preset "' + wall + '". Use 1.5, 0.5, or 0.1 cells.');
    } else {
      const end = params.get('end') ?? 'positive';
      if (!SIDES.has(end)) {
        errors.push('Invalid tunnel end "' + end + '". Use positive or negative.');
      } else {
        const outerRadius = metadata.tunnelRadius + Number(wall) * metadata.cellSize;
        const radicand = metadata.radius ** 2 - outerRadius ** 2;
        if (!(radicand >= 0) || !Number.isFinite(radicand)) {
          errors.push('Wall preset does not intersect the analytic host sphere.');
        } else {
          state.wallPreset = wall;
          state.end = end;
          state.clipX = (end === 'negative' ? -1 : 1) * Math.sqrt(radicand);
        }
      }
    }
  } else if (hasX) {
    const x = number(params.get('x'));
    if (x === null) {
      errors.push('The x coordinate must be a finite number.');
    } else if (Math.abs(x) > metadata.radius * 0.999) {
      errors.push('The x coordinate is outside the supported clipping range.');
    } else {
      state.clipX = x;
    }
  }

  const probe = params.get('probe');
  if (probe !== null) {
    const coordinates = probe.split(',');
    const y = coordinates.length === 2 ? number(coordinates[0]) : null;
    const z = coordinates.length === 2 ? number(coordinates[1]) : null;
    if (y === null || z === null) {
      errors.push('Probe must contain exactly two finite Y,Z coordinates.');
    } else if (!state.clipEnabled) {
      errors.push('A URL probe requires clip=on.');
    } else if (!validGridCoordinate(y, 'y', metadata) || !validGridCoordinate(z, 'z', metadata)) {
      errors.push('Probe Y,Z coordinates must lie inside the stored sample grid.');
    } else {
      state.probeYZ = Object.freeze([y, z]);
    }
  }

  if (errors.length) {
    return Object.freeze({
      status: 'invalid',
      state: Object.freeze(defaults()),
      errors: Object.freeze(errors),
    });
  }

  return Object.freeze({
    status: 'applied',
    state: Object.freeze(state),
    errors: Object.freeze([]),
  });
};

const compactNumber = (value) => {
  if (!Number.isFinite(value)) throw new Error('Viewer link values must be finite.');
  return String(Number(value.toFixed(7)));
};

/**
 * Serialize a viewer state to a deterministic, shareable query string.
 * The resulting link only controls presentation and read-only inspection.
 *
 * @param {object} state
 */
export const serializePlanetViewerLink = (state) => {
  if (!MODES.has(state.mode)) throw new Error('Invalid viewer mode.');
  if (!VIEWS.has(state.view)) throw new Error('Invalid camera view.');
  if (state.view === 'custom' && !state.camera) throw new Error('A custom view needs a camera pose.');
  if (state.view !== 'custom' && state.camera) throw new Error('A camera pose requires a custom view.');
  if (!SIDES.has(state.side)) throw new Error('Invalid clipping side.');

  const params = new URLSearchParams();
  params.set('pml', '1');
  params.set('mode', state.mode);
  params.set('view', state.view);
  if (state.camera) {
    const { yaw, pitch, distance, target } = state.camera;
    if (!Array.isArray(target) || target.length !== 3) throw new Error('Camera target must contain three coordinates.');
    const values = [yaw, pitch, distance, ...target];
    if (values.some((value) => !Number.isFinite(value))) throw new Error('Camera pose values must be finite.');
    if (Math.abs(yaw) > 1e6 || pitch < -1.53 || pitch > 1.53
      || distance < 0.35 || distance > 10 * (state.radius ?? 10)
      || target.some((value) => Math.abs(value) > 10 * (state.radius ?? 10))) {
      throw new Error('Camera pose is outside the supported range.');
    }
    params.set('camera', values.map(compactNumber).join(','));
  }
  params.set('clip', state.clipEnabled ? 'on' : 'off');
  params.set('side', state.side);
  params.set('samples', state.showSamples ? 'on' : 'off');

  if (state.wallPreset !== null && state.wallPreset !== undefined) {
      const wall = String(state.wallPreset);
      if (!WALL_PRESETS.has(wall)) throw new Error('Invalid wall preset.');
      params.set('wall', wall);
      params.set('end', state.end === 'negative' ? 'negative' : 'positive');
  } else if (state.clipX !== null && state.clipX !== undefined) {
    params.set('x', compactNumber(state.clipX));
  } else {
    throw new Error('A viewer link needs a section coordinate or wall preset.');
  }

  if (state.probeYZ !== null && state.probeYZ !== undefined) {
    if (!state.clipEnabled || !Array.isArray(state.probeYZ) || state.probeYZ.length !== 2) {
      throw new Error('A probe link requires an enabled clipping plane and two coordinates.');
    }
    params.set('probe', compactNumber(state.probeYZ[0]) + ',' + compactNumber(state.probeYZ[1]));
  }

  return '?' + params.toString();
};
