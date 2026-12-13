const allowedQuality = new Set(['exact', 'bounded', 'approximate']);
const axes = ['x', 'y', 'z'];

const readPoint = (value, label = 'World query point') => {
  if (!value || !axes.every((axis) => Number.isFinite(value[axis]))) {
    throw new Error(`${label} must contain three finite coordinates.`);
  }
  return Object.freeze({ x: value.x, y: value.y, z: value.z });
};

const readVector = (value, label) => {
  if (!Array.isArray(value) || value.length !== 3 || !value.every(Number.isFinite)) {
    throw new Error(`${label} must contain three finite components.`);
  }
  return Object.freeze([...value]);
};


const readUnitVector = (value, label) => {
  const vector = readVector(value, label);
  const magnitude = Math.hypot(...vector);
  if (!(magnitude > 1e-12)) throw new Error(`${label} must be non-zero.`);
  return Object.freeze(vector.map((component) => component / magnitude));
};

const readSweptCapsule = (input) => {
  if (!input || typeof input !== 'object') throw new Error('Swept capsule query requires a motion object.');
  if (!(input.radius > 0) || !Number.isFinite(input.radius)) throw new Error('Swept capsule radius must be finite and positive.');
  if (!(input.halfSegmentLength >= 0) || !Number.isFinite(input.halfSegmentLength)) {
    throw new Error('Swept capsule half-segment length must be finite and non-negative.');
  }
  return Object.freeze({
    startCenter: readPoint(input.startCenter, 'Swept capsule start center'),
    endCenter: readPoint(input.endCenter, 'Swept capsule end center'),
    upStart: readUnitVector(input.upStart, 'Swept capsule start up'),
    upEnd: readUnitVector(input.upEnd, 'Swept capsule end up'),
    radius: input.radius,
    halfSegmentLength: input.halfSegmentLength,
  });
};

const readStaticShape = (input) => {
  if (!input || typeof input !== 'object') throw new Error('Static shape query requires a shape object.');
  if (input.type === 'sphere') {
    const center = readPoint(input.center, 'Sphere center');
    if (!(input.radius > 0) || !Number.isFinite(input.radius)) throw new Error('Sphere radius must be finite and positive.');
    return Object.freeze({ type: 'sphere', center, radius: input.radius });
  }
  if (input.type === 'capsule') {
    const start = readPoint(input.start, 'Capsule start');
    const end = readPoint(input.end, 'Capsule end');
    if (!(input.radius > 0) || !Number.isFinite(input.radius)) throw new Error('Capsule radius must be finite and positive.');
    return Object.freeze({ type: 'capsule', start, end, radius: input.radius });
  }
  return null;
};

const validateFieldContract = (contract) => {
  const required = ['backendId', 'valueSemantics', 'signConvention', 'units', 'interpolation', 'derivativeContinuity'];
  for (const key of required) {
    if (typeof contract?.[key] !== 'string' || contract[key].trim().length === 0) {
      throw new Error(`Field contract requires ${key}.`);
    }
  }
  if (contract.signConvention !== 'positive-air-negative-solid') {
    throw new Error('This query adapter currently requires positive-air-negative-solid sign convention.');
  }
  if (!allowedQuality.has(contract.quality)) throw new Error('Field contract quality must be exact, bounded or approximate.');
  if (contract.authority !== 'specimen-reference') {
    throw new Error('The first adapter must identify its field as specimen-reference, not persistent world authority.');
  }
};

/**
 * Creates the smallest point-query boundary needed by the first planetary
 * scene. The field backend and gravity backend remain independent. This is a
 * specimen/reference adapter, not persistent matter authority or a full kernel.
 */
export const createPlanetWorldQuery = (options) => {
  const worldId = options?.worldId;
  const worldRevision = options?.worldRevision;
  const fieldContract = options?.fieldContract;
  const sampleField = options?.sampleField;
  const sampleGravitySource = options?.sampleGravity;
  const queryStaticShapeSource = options?.queryStaticShape;
  const querySweptCapsuleSource = options?.querySweptCapsule;
  const zeroTolerance = options?.zeroTolerance ?? 1e-10;

  if (typeof worldId !== 'string' || worldId.trim().length === 0) throw new Error('World query requires a non-empty worldId.');
  if (!(typeof worldRevision === 'string' && worldRevision.trim().length > 0)
    && !(Number.isInteger(worldRevision) && worldRevision >= 0)) {
    throw new Error('World revision must be a non-empty string or non-negative integer.');
  }
  if (typeof sampleField !== 'function') throw new Error('World query requires a field sampler.');
  if (sampleGravitySource !== undefined && typeof sampleGravitySource !== 'function') {
    throw new Error('Gravity sampler must be a function when supplied.');
  }
  if (queryStaticShapeSource !== undefined && typeof queryStaticShapeSource !== 'function') {
    throw new Error('Static shape query must be a function when supplied.');
  }
  if (querySweptCapsuleSource !== undefined && typeof querySweptCapsuleSource !== 'function') {
    throw new Error('Swept capsule query must be a function when supplied.');
  }
  if (!(zeroTolerance >= 0) || !Number.isFinite(zeroTolerance)) throw new Error('Zero tolerance must be finite and non-negative.');
  validateFieldContract(fieldContract);

  const identity = Object.freeze({ id: worldId, revision: worldRevision });
  const field = Object.freeze({ ...fieldContract });

  const samplePoint = (inputPoint) => {
    const position = readPoint(inputPoint);
    const raw = sampleField(position);
    if (raw?.status === 'outside-domain') {
      return Object.freeze({ status: 'outside-domain', world: identity, position });
    }
    if (raw?.status === 'unresolved') {
      return Object.freeze({ status: 'unresolved', world: identity, position, reason: raw.reason ?? 'Field backend returned unresolved.' });
    }
    if (raw?.status !== 'resolved' || !Number.isFinite(raw.value)) {
      throw new Error('Field sampler must return resolved, outside-domain or unresolved with a finite value.');
    }

    const classification = Math.abs(raw.value) <= zeroTolerance
      ? 'boundary'
      : raw.value > 0 ? 'air' : 'solid';
    const gradientStatus = raw.gradientStatus ?? (raw.gradient ? 'resolved' : 'unavailable');
    const gradient = gradientStatus === 'resolved' ? readVector(raw.gradient, 'Field gradient') : null;
    if (gradientStatus === 'resolved' && !gradient) throw new Error('A resolved field gradient must be supplied.');

    return Object.freeze({
      status: 'resolved',
      world: identity,
      position,
      classification,
      field: Object.freeze({
        value: raw.value,
        valueSemantics: field.valueSemantics,
        signConvention: field.signConvention,
        units: field.units,
        interpolation: field.interpolation,
        derivativeContinuity: field.derivativeContinuity,
        backendId: field.backendId,
        quality: field.quality,
        gradient,
        gradientStatus,
      }),
      materialIdentity: Object.freeze({ status: 'unavailable' }),
      featureIdentity: Object.freeze({ status: 'unavailable' }),
    });
  };

  const sampleGravity = (inputPoint) => {
    const position = readPoint(inputPoint, 'Gravity query point');
    if (!sampleGravitySource) {
      return Object.freeze({ status: 'unavailable', world: identity, position, sourceId: null });
    }
    const raw = sampleGravitySource(position);
    if (raw?.status === 'unavailable' || raw?.status === 'unresolved' || raw?.status === 'outside-domain') {
      return Object.freeze({
        status: raw.status,
        world: identity,
        position,
        sourceId: raw.sourceId ?? null,
        reason: raw.reason ?? null,
      });
    }
    if (raw?.status !== 'resolved' || typeof raw.sourceId !== 'string' || !raw.sourceId.trim()
      || !allowedQuality.has(raw.quality)) {
      throw new Error('Gravity sampler must declare resolved status, sourceId and quality.');
    }
    return Object.freeze({
      status: 'resolved',
      world: identity,
      position,
      acceleration: readVector(raw.acceleration, 'Gravity acceleration'),
      sourceId: raw.sourceId,
      quality: raw.quality,
      limitation: raw.limitation ?? null,
    });
  };


  const queryStaticShape = (inputShape) => {
    const shape = readStaticShape(inputShape);
    if (!shape) {
      return Object.freeze({
        status: 'unsupported',
        world: identity,
        fieldContract: field,
        shapeType: inputShape?.type ?? null,
        reason: 'This World Query API does not recognize the requested static shape type.',
      });
    }
    if (!queryStaticShapeSource) {
      return Object.freeze({
        status: 'unavailable',
        world: identity,
        fieldContract: field,
        shape,
        reason: 'Static shape queries are not provided by this backend.',
      });
    }

    const raw = queryStaticShapeSource(shape);
    const allowedStatuses = new Set(['clear', 'penetrating', 'unresolved', 'outside-domain']);
    if (!raw || !allowedStatuses.has(raw.status)) {
      throw new Error('Static shape backend must return clear, penetrating, unresolved or outside-domain.');
    }
    if (raw.status === 'clear' && raw.certificate?.strictPositiveLowerBound !== true) {
      throw new Error('A clear static-shape result requires a strict-positive field-range certificate.');
    }
    let witness;
    if (raw.status === 'penetrating') {
      if (!(Number.isFinite(raw.witness?.fieldValue) && raw.witness.fieldValue < 0)) {
        throw new Error('A penetrating static-shape result requires a finite negative field witness.');
      }
      witness = Object.freeze({
        ...raw.witness,
        position: readPoint(raw.witness.position, 'Penetration witness'),
        ...(Array.isArray(raw.witness.cellAddress)
          ? { cellAddress: Object.freeze([...raw.witness.cellAddress]) }
          : {}),
      });
    }
    const diagnostics = raw.diagnostics ? Object.freeze({ ...raw.diagnostics }) : undefined;
    const certificate = raw.certificate ? Object.freeze({ ...raw.certificate }) : undefined;
    return Object.freeze({
      ...raw,
      ...(witness ? { witness } : {}),
      ...(diagnostics ? { diagnostics } : {}),
      ...(certificate ? { certificate } : {}),
      world: identity,
      fieldContract: field,
      shape,
    });
  };

  const querySweptCapsule = (inputMotion) => {
    const motion = readSweptCapsule(inputMotion);
    if (!querySweptCapsuleSource) {
      return Object.freeze({
        status: 'unavailable',
        world: identity,
        fieldContract: field,
        motion,
        reason: 'Swept capsule queries are not provided by this backend.',
      });
    }
    const raw = querySweptCapsuleSource(motion);
    const allowedStatuses = new Set(['clear', 'blocked', 'unresolved']);
    if (!raw || !allowedStatuses.has(raw.status)) {
      throw new Error('Swept capsule backend must return clear, blocked or unresolved.');
    }
    if (raw.status === 'clear' && raw.certificate?.strictPositiveLowerBound !== true) {
      throw new Error('A clear swept capsule requires a strict-positive cover certificate.');
    }
    let witness;
    if (raw.status === 'blocked') {
      if (!(Number.isFinite(raw.witness?.fieldValue) && raw.witness.fieldValue < 0)
        || !(raw.witness?.time >= 0 && raw.witness.time <= 1)) {
        throw new Error('A blocked swept capsule requires an actual negative witness and a time in [0, 1].');
      }
      witness = Object.freeze({
        ...raw.witness,
        position: readPoint(raw.witness.position, 'Swept collision witness'),
      });
    }
    return Object.freeze({
      ...raw,
      ...(witness ? { witness } : {}),
      diagnostics: raw.diagnostics ? Object.freeze({ ...raw.diagnostics }) : undefined,
      certificate: raw.certificate ? Object.freeze({ ...raw.certificate }) : undefined,
      world: identity,
      fieldContract: field,
      motion,
    });
  };

  return Object.freeze({ world: identity, fieldContract: field, samplePoint, sampleGravity, queryStaticShape, querySweptCapsule });
};
