# SDF Locality and Edit Invalidation v0

Status: scalar-storage locality gate

## 1. Why this phase exists

The publication phases assumed that an edit has a knowable local set of affected chunks. A counterexample appeared while prototyping revision races: an internal cavity changed all six face signatures of its containing chunk even though the new zero set did not reach those faces.

This is expected for an exact signed-distance field. CSG subtraction changes the distance to the nearest material boundary, so scalar values may change far beyond the newly created surface.

A local geometric edit and a local exact-SDF update are not equivalent concepts.

## 2. Experiment

The reference domain is a 32³ Cartesian lattice split conceptually into 64 chunks of 8³ cells. A sphere of radius 10 receives a spherical internal cavity centered inside chunk `[8,8,8]`.

The suite compares:

- the exact pre-edit and post-edit signed-distance fields;
- fields truncated symmetrically to finite bands around zero;
- the resulting deterministic marching-tetrahedra meshes;
- twelve verification scenes covering smooth, CSG, sharp, rotated, and grid-phase variants.

## 3. Exact-field footprint

The cavity changes 1003 scalar vertices, eleven independently stored chunks, and 313 vertices lying on chunk boundary planes.

Therefore an invalidation rule based only on the cavity's geometric bounding box would be wrong for an exact SDF store.

## 4. Narrow-band result

A truncation band of `sqrt(3) * h`, where `h` is the cell size, is the first tested width that preserves the current reference mesh bit-for-bit. The same threshold succeeds in all twelve verification scenes.

The reason is structural: the longest edge in the current six-tetrahedra decomposition has length `sqrt(3) * h`. For a 1-Lipschitz SDF, endpoint magnitudes on an edge crossing the zero set cannot exceed the edge length. Clamping beyond that range does not change the endpoint values used for interpolation.

This argument directly covers interpolated triangle positions. Bit-identical triangle ordering and winding are additionally confirmed empirically for the current extractor and its finite-difference orientation rule.

## 5. Locality recovered

At the exact-preserving threshold, the cavity changes 171 scalar vertices in one chunk and no vertices on shared chunk boundary planes.

A conservative `2h` band is retained for the next phase. It also preserves the reference mesh exactly while leaving margin above the measured threshold.

## 6. Rejected interpretations

This phase does not prove that:

- truncated SDF is the final authoritative matter representation;
- all physics or material solvers need only a two-cell band;
- arbitrary CSG histories remain cheap;
- a truncated field can be coarsened without a transition operator;
- sharp or topology-critical features no longer need persistent certificates;
- gradients, curvature, Hermite data, or material composition may be discarded outside the band.

## 7. Architectural consequence

The edit revision model must be derived from the stored representation, not only from visible geometry.

For the current surface-reconstruction store, the next reference contract is:

1. keep bounded narrow-band scalar data around relevant zero sets;
2. derive the affected chunk set from the band-expanded operation support;
3. invalidate work only for chunks whose stored band can change;
4. reject late results against per-chunk semantic requirements;
5. preserve procedural or semantic matter outside the active scalar band.

## 8. Next gate

Implement per-chunk revision requirements and late-result rejection using the conservative `2h` support expansion. Then proceed directly to a naive coarse-fine boundary to expose the first adaptive-transition failure.
