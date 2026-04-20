---
title: Starpower
description: Deployable hub-and-spokes solar array with a centre-tower high-power laser for wireless power transfer and multi-unit meteor defence.
tags: [power]
---

# Starpower

**Class: Power / Defence · Delivered by [Starboost](../starboost)**

Starpower is a Stage 3 that deploys a large **hub-and-spokes solar array** from a compressed launch configuration. At the centre of the array sits a tall mast topped with a **high-power laser**. The laser serves two distinct roles depending on operating mode: directed wireless power transfer to receivers anywhere on the crater rim or surface, and — when multiple Starpower units operate in coordinated arrays — an active close-approach meteor defence system.

---

## Deployment concept

```
   Launch (compressed)          Post-deployment (top view)
   ┌──────────────┐
   │  laser mast  │                      ╱│╲
   │  [folded]    │                    ╱  │  ╲
   │  solar spokes│             ──────╱   │   ╲──────
   │  [stowed]    │              spoke  [hub]  spoke
   └──────────────┘             ──────╲   │   ╱──────
                                        ╲  │  ╱
                                          ╲│╱
   Spokes extend radially from the central hub mast on deployment.
   Each spoke carries photovoltaic panels along its full length.
```

The folded spoke arms are stowed inside the Starship-diameter body for transit. After touchdown the arms hinge outward — driven by stored spring energy or electric actuators — and lock into their radial positions. The laser mast extends from the centre hub vertically.

---

## Power generation

| Configuration | Output (estimate) |
|---------------|------------------|
| Single unit, full sun (rim site) | ~200–500 kW depending on array diameter |
| Array of 7 units around a station | ~1.4–3.5 MW combined |
| Spokes per unit | 6 or 8 (hexagonal or octagonal geometry) |
| Panel type | High-efficiency multi-junction cells (vacuum, no thermal cycling degradation on rim) |

The rim's near-continuous solar illumination means Starpower operates at near-100% duty cycle, unlike equatorial surface installations.

---

## Laser power transfer

The centre-mast laser beams power to **photovoltaic receiver targets** co-located with surface consumers (habitats, drilling rigs, ISRU plants, transit system drive stations). This eliminates the need for physical power cabling across the crater rim's rough terrain.

```
  Starpower (rim)
       │
       │  laser beam (directed)
       ▼
  [PV receiver]  →  local load
  on any surface asset within line of sight
```

Wavelength is chosen to match the peak response of the receiver PV cells and to minimise atmospheric scattering (not relevant on the moon — the vacuum environment makes laser power beaming highly efficient with near-zero path loss).

Multiple receiver units can be served by a single Starpower by time-multiplexing the beam, or dedicated units can maintain a continuous beam to critical loads.

---

## Multi-unit meteor defence

A single Starpower laser can track and deliver thermal impulse to small incoming bolides. Multiple units compound the effect:

```
   Incoming micro-meteoroid
           │
           ▼
   [Starpower A]──────►──────┐
   [Starpower B]──────►──────┤──► converged beam at target
   [Starpower C]──────►──────┘
```

Coordinated tracking is handled by a shared targeting computer on the base mesh network. Each unit contributes its beam to a common aiming point. The combined thermal pulse ablates material from the surface of the incoming object, generating a reactive force that deflects it from its trajectory — or, at close range, fragments smaller bodies outright.

**Limitations:** effective against small-to-medium micro-meteoroids in the final approach phase; not a strategic defence against large impactors. The primary value is protection of surface assets against the continuous flux of small impactors that are not individually threatening but cause cumulative damage to solar panels, seals, and optics.

---

## Design notes

| Property | Notes |
|----------|-------|
| Terminal phase | Standard propulsive descent |
| Spoke deployment | Spring-loaded or motor-driven hinge arms; single actuation locks into position |
| Spoke geometry | 6-spoke hexagonal or 8-spoke octagonal; octagonal provides better laser integration clearance |
| Laser type | High-power solid-state or fibre laser; exact class TBD |
| Laser mast | Extends post-landing; gimbal-mounted laser head for full hemispherical coverage |
| Tracking | Integrated optical sensor on mast; connects to base mesh network for coordinated targeting |
| Reuse | Array is permanent infrastructure; laser modular for maintenance swap-out |
| Tube ports | N/A — external surface array; connects via power conduit to habitat network |
