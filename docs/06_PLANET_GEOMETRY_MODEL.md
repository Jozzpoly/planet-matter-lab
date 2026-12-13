# Planet Geometry and Coordinate Model

Status: foundation v0.1

This document defines the geometric model that all representation candidates must respect. It deliberately separates the physical planet from surface parameterizations, rendering frames, and data partitions.

## 1. Geometric premise

The initial planet is a material body embedded in ordinary three-dimensional space.

For a control sphere centered at `c` with radius `R`, define:

```text
phi(p) = |p - c| - R
```

The ideal surface is the zero level set `phi(p) = 0`. Solid interior is `phi(p) < 0`; exterior is `phi(p) > 0`.

This analytic function is a truth reference for early tests. It is not assumed to be the final storage representation.

## 2. Why this avoids the original surface-grid trap

A spherical surface cannot be covered by one globally regular tangent grid without singularities or defects. The project does not require such a grid as world ontology.

Instead:

- global positions exist in 3D space;
- volumetric matter occupies regions of that space;
- the visible terrain surface is a boundary between material regions;
- local tangent bases are computed when needed;
- surface sampling patterns are optional tools.

There is therefore no mandatory latitude–longitude pole, cube-face corner, or Fibonacci-cell defect in the authoritative world state.

## 3. Global identifiers versus numeric working coordinates

The project must distinguish:

### Stable global identity

A reproducible way to address regions, persistent features, structures, and matter deltas independent of camera motion or local solver recentering.

### Working coordinates

Numerically convenient coordinates used by a renderer, physics solver, worker, mesher, or experiment.

A frame change may alter working coordinates but must not alter stable global identity or world meaning.

## 4. Local frame definition

At a point `p` near the spherical control planet:

```text
up = normalize(p - c)
```

A tangent basis requires two perpendicular vectors `east` and `north` satisfying:

```text
east · up = 0
north · up = 0
east · north = 0
```

No single tangent direction can be chosen continuously everywhere on a sphere without a singularity. Therefore the project must not store one universal global east/north field as required world structure.

Local frames should instead be constructed from context, for example:

- an object's previous orientation projected onto the new tangent plane;
- a camera or tool heading;
- parallel transport along a path;
- a local reference axis selected with a stable fallback.

Any fallback singularity belongs to the temporary coordinate helper, not to the planet's matter or gameplay rules.

## 5. Parallel transport and global orientation

A direction carried around a curved surface may return rotated after a closed loop. This is a real geometric consequence of curvature, not an implementation seam.

The project must distinguish:

- **physical/geometric orientation change** caused by following the curved world;
- **technical orientation jump** caused by switching patches, chunks, or local frames.

Small-planet tests must intentionally transport vectors and exact assemblies around closed paths to verify that only the expected geometric effect remains.

## 6. Geodesic controls

For the control sphere, great-circle paths provide analytic reference geodesics.

Early global tests should include:

- shortest surface path between two points;
- continuation of a locally straight heading;
- a closed great-circle loop;
- a geodesic triangle;
- comparison of chord distance, arc distance, and path length.

These controls validate world geometry and visualization independently of matter discretization.

## 7. Gravity as a queryable field

Initial baseline:

```text
g(p) = -g0 * normalize(p - c)
```

or a radius-dependent magnitude when required.

The architecture must consume gravity through a field interface rather than infer it from chunk orientation or surface UVs. This permits later experiments with:

- ellipsoids;
- rotating frames;
- irregular mass distributions;
- multiple bodies;
- locally modified gravity.

Exact structures, active matter, and local tools must query the same authoritative gravity model.

## 8. Planet shape hierarchy

The geometry program will progress through increasingly difficult control bodies.

### G0 — Sphere

Purpose: analytic distance, normal, curvature, geodesic, and volume references.

### G1 — Ellipsoid

Purpose: detect hidden dependence on exact radial symmetry and constant curvature.

### G2 — Smooth perturbed implicit body

Purpose: test spatially varying curvature and non-radial surface detail while preserving a single volumetric body.

### G3 — Multi-scale procedural planet

Purpose: combine large-scale shape, mountains, valleys, caves, and material layers.

### G4 — Authored and edited planet

Purpose: persistent deviations, exact cuts, structures, and active matter.

A candidate must not be promoted to global architecture if it works only for G0 due to hard-coded spherical coordinates.

## 9. Sectoring without surface patch worlds

The world may be partitioned spatially for data and computation. Candidate partitioning schemes include:

- sparse 3D trees in global space;
- hierarchical cubic regions;
- nested origin-relative sectors;
- radial shells combined with volumetric acceleration structures;
- object- or process-centered active regions.

A sector is allowed to choose its own working origin and resolution. It may not define a separate topology, gravity direction, or surface coordinate reality.

## 10. Hierarchical position model

A likely browser-compatible position model separates coarse and fine components.

Example concept:

```text
GlobalPosition {
  sector: integer triplet or stable region key
  local: high-precision floating vector within bounded sector extent
}
```

Alternative implementations may use:

- integer world units plus local fractions;
- 64-bit CPU coordinates and 32-bit camera-relative GPU coordinates;
- parent-relative transforms in a spatial hierarchy.

The experiment must compare precision, serialization, arithmetic cost, and cross-worker consistency.

## 11. Renderer frame

The renderer should receive camera-relative or local-frame positions to preserve precision.

Important constraints:

- visual recentering must not mutate authoritative world coordinates;
- mesh vertices may be regenerated in a new frame without changing geometry;
- adjacent chunks generated in different workers must agree on shared global samples;
- normals and material boundaries must be derived from consistent world data.

## 12. Physics frames

A browser physics engine may prefer moderate coordinate magnitudes. The laboratory must therefore test bounded local physics frames.

A valid frame transition preserves:

- position in global space;
- orientation;
- linear and angular velocity;
- constraints;
- contact relationships where still physically valid;
- matter ownership;
- accumulated state not tied to obsolete collision meshes.

The first lab will not solve production-scale multi-frame rigid-body physics, but its geometry contracts must not preclude it.

## 13. Scale classes

Every experiment declares one of the following.

### S-T — Topology-amplifying scale

Small radius relative to tested features. Used to expose global closure, transport, seams, and special locations.

### S-L — Local-use scale

Large radius relative to buildings, vehicles, tunnels, and terrain tools. Used to judge ordinary local behavior.

### S-X — Cross-scale stress test

The same authoritative scenario is evaluated over multiple `feature size / planet radius` ratios.

No result is interpreted without its scale class.

## 14. Geometry invariants

### G-I-001 — Position continuity

An object's global path is continuous across technical frame and sector changes.

### G-I-002 — Metric consistency

Distances and angles used by authoritative operations derive from the same global geometry, not from unrelated patch coordinates.

### G-I-003 — Gravity consistency

All subsystems query the same gravity field for the same world position and time.

### G-I-004 — Surface derivation consistency

Different projections of the same authoritative matter agree on the intended material boundary within declared tolerances.

### G-I-005 — Partition independence

Translating a scenario relative to technical partitions does not materially change the result.

### G-I-006 — Frame independence

Changing working frames does not alter authoritative geometry or physical state.

## 15. Mandatory geometry experiments

### GEO-001 — Analytic sphere sampling

Compare sampled field value, normal, surface point, and enclosed volume against analytic truth.

### GEO-002 — Great-circle replay

Move a marker with a maintained local heading around a great circle and measure closure error.

### GEO-003 — Parallel-transport loop

Transport a tangent direction around controlled loops and compare observed rotation with geometric expectation.

### GEO-004 — Sector translation invariance

Place identical analytic and edited features at multiple locations relative to technical sector boundaries.

### GEO-005 — Local precision ladder

Place the same fine geometric assembly at increasing global distance and compare reconstructed local geometry.

### GEO-006 — Sphere-to-ellipsoid audit

Run all coordinate, gravity, local-frame, and meshing assumptions on an ellipsoid to reveal hidden spherical hard-coding.

### GEO-007 — Full-orbit wall/path

Construct a path or wall continuously around the planet and inspect closure, orientation, thickness, and partition behavior.

## 16. Current provisional decisions

1. Use an analytic sphere as the first authoritative truth model.
2. Treat local tangent frames as transient computational views only.
3. Keep surface parameterizations out of persistent matter identity.
4. Design global-to-local transforms before introducing fine engineered geometry.
5. Require every spatial partition scheme to pass translation and frame-independence tests.
6. Generalize gravity behind a query interface from the beginning.

## 17. Open research questions

- Which hierarchical global position representation is simplest and sufficiently precise in TypeScript?
- How should region keys remain stable if adaptive hierarchy changes?
- How are shared samples canonicalized across workers and chunks?
- How much global geometric precision is required for centimetre, millimetre, and smaller construction features?
- Can one local frame safely include both terrain meshing and exact rigid-body physics, or should they use distinct but related frames?
- How should long exact structures be partitioned while preserving one continuous body and stress model?
