---
title: Starscrew
description: Giant helical anchor stage that rotates itself into the regolith under rocket torque.
tags: [construction]
---

# Starscrew

**Class: Anchor · Delivered by [Starboost](../starboost)**

Starscrew is a Stage 3 in the shape of a giant helical screw. It launches pointy-end up and lands pointy-end down. At touchdown, descent rockets at the "head" (upper end) fire in a tangential pattern that causes the entire vehicle to rotate while the thrust vector drives it downward — augering the screw into the regolith under combined rotational and axial force.

The result is a deeply-embedded, rotationally-locked anchor pile that resists both axial (pull-out) and lateral (overturning) loads.

---

## Concept

```
      [head — rockets fire tangentially]
       ██████████
      ╱          ╲   ← helical thread
     ╱  rotating   ╲
    ╱    downward    ╲
   ▼                  ▼
─────────────────────────   surface
  (screw buried in regolith)
```

Because the thread is already formed on the vehicle before launch — no drilling, no cutting — installation is purely a matter of applying torque and axial force simultaneously.

---

## Use cases

- **High-load anchor points** for structures requiring pull-out resistance (e.g., pressurised habitats under internal pressure, taut cable structures)
- **Foundation columns** for tall mast structures where overturning moment is the primary load
- **Staggered arrays** — multiple Starscrews installed in a grid to form a pile-cap foundation for large buildings
- **Combined use with [Starpiles](./starpiles)** — Starpiles for lateral spread loads, Starscrew for central pull-out resistance

---

## Design notes

| Property | Notes |
|----------|-------|
| Terminal phase | Propulsive — rockets fire tangentially at head to impart rotation while vehicle descends |
| Screw geometry | Single or multi-start helix; pitch and thread count TBD based on regolith compaction data |
| Penetration depth | Target 3–8 m depending on regolith density and vehicle mass |
| Post-anchoring | Head remains above-surface as a structural connection point |
| Tube ports | N/A — anchor pile; head is a structural attachment point only |
| Payload adapter | Standard Starship-diameter interface at head (launch top / post-embedding attachment point) |
