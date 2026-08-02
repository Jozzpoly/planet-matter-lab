# Topology and Extraction Boundaries v0

Status: third volumetric candidate phase

## 1. Purpose

The smooth reconstruction phase showed that Euclidean-looking geometry can be rebuilt from a hidden Cartesian scalar field. It did not establish that the representation preserves the **meaning** of narrow matter, holes, cavities, or technical subdivisions.

This phase introduces explicit topological truth:

- connected surface component count;
- welded vertex, edge, and face counts;
- Euler characteristic;
- genus for closed orientable components;
- boundary and non-manifold edge counts;
- canonical triangle-set hashes independent of triangle order.

A mesh may be visually smooth, closed, and manifold while still representing the wrong topology. Component count and Euler characteristic therefore become mandatory evidence rather than optional diagnostics.

## 2. TOP-001 — thin spherical shell

A volumetric spherical shell should produce two disconnected closed boundary components. Across four deterministic grid phases at 32 cells per axis, 3.0, 2.5, 2.0, and 1.75 cells of thickness preserve the expected two components and total Euler characteristic 4. At 1.5 cells every phase fails while remaining closed and manifold: the inner and outer interfaces merge into incorrect high-genus surfaces with Euler characteristics from −78 to −46.

**Decision:** closed/manifold checks are insufficient. Thin matter needs an explicit feature-size budget and semantic topology invariant. The current pair cannot be assumed safe below roughly two cells.

## 3. TOP-002 — narrow tunnel

A sphere with a cylindrical bore should be one closed genus-one surface. Tunnel radii from 2.0 down to 0.5 cells preserve genus 1 in all four phases. At 0.3 cells only two phases preserve the handle; the others close it into genus 0.

**Decision:** sub-cell topology can survive, but not phase-independently. One aligned success is not evidence of reliable minimum feature size.

## 4. TOP-003 — disconnected cavities

An outer sphere with two disjoint internal cavities should produce three disconnected closed surface components with total Euler characteristic 6. The tested cavities remain distinct in all phases down to 0.6 cells in radius. This is scene-specific evidence, not a universal sub-cell guarantee.

## 5. TOP-004 — extraction partition independence

The same tunneled sphere is extracted as one full grid, 125 aligned cell regions, and 216 regions with shifted internal boundaries. All produce 13,664 triangles and canonical hash `c8c26193`, with zero boundary and non-manifold edges.

This proves partition independence only when every region reads one shared global scalar grid, each cell is extracted once, and the same deterministic tetrahedral decomposition is used. It does not prove independent chunk storage, worker synchronization, streaming, adaptive resolution, asynchronous edits, or halo agreement.

## 6. Central finding

> A mesh can have zero boundary edges and zero non-manifold edges while being topologically wrong.

At 1.5-cell shell thickness the system creates closed, valid-looking, high-genus geometry instead of a shell. Topology must therefore be compared with semantic truth; generic mesh validity cannot protect the matter model.

## 7. Decisions

Retain component count, Euler characteristic, genus, canonical hashes, and feature size in cell units as standard evidence. Reject closed-mesh validity as a sufficient guarantee, aligned phase as proof of thin-feature support, arbitrary thinness, and seam-freedom claims based only on partitioning one shared uniform grid.

## 8. Next falsification gate

1. independently sampled chunks with explicit halo contracts;
2. edits exactly on and across chunk boundaries;
3. adaptive coarse/fine transitions;
4. planar cut and sharp wedge constraints;
5. near-touching cavities and thin bridges;
6. topology-aware persistent features;
7. worker execution with deterministic merge and cancellation.
