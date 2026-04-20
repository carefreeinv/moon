---
title: Startrack
description: Lunar mass driver track section — launches compressed, expands in space, and lands in position for welding to adjacent sections.
tags: [construction, mobility]
---

# Startrack

**Class: Infrastructure · Delivered by [Starboost](../starboost)**

Startrack is a section of Lunar Mass Driver track — but designed to be delivered before the ISRU manufacturing capacity that would normally be required to produce rail locally. The key insight is that a Startrack section launches in a **compressed configuration** atop Starboost, **expands in space** during the transit phase, and then lands in position ready for welding to adjacent sections.

The expansion mechanism relies on a rigid centre pole (or poles) and strut cables that go taut as the section unfolds — a deployable truss that becomes rigid under cable tension, similar to tensegrity structures used in spacecraft solar arrays.

---

## Concept

```
   Starboost transit
   ┌───────────────────────┐
   │ [Startrack — folded]  │  ← compact launch config
   └───────────────────────┘
              │
              │ deploy in transit (zero-g)
              ▼
   [===========[]=========]   ← rigid section under cable tension
              │
              │ Starboost releases at lunar approach
              │
              ▼ graceful terminal descent, oriented correctly
   ────────────────────────────  surface
   [== section lands in place ==]  → weld to adjacent section
```

---

## Design notes

| Property | Notes |
|----------|-------|
| Launch configuration | Folded / compressed; fits within Starship-diameter payload envelope |
| Expansion mechanism | Rigid centre pole(s) + strut cables that go taut on deployment |
| Terminal phase | Propulsive descent oriented to land track-side down |
| Surface joining | Sections welded or bolted end-to-end after landing |
| Gauge | TBD — compatible with [Transit System](../transit) tram specification |
| Tube ports | N/A — surface track infrastructure |
| Section length | TBD — optimised for launch compression ratio vs deployed rigidity |

---

## Context

The [Transit System](../transit) documents a future **tram line** (Line R) along the 66 km Shackleton rim circuit, requiring ~7,260 t of rail — only viable once ISRU can produce steel locally. Startrack offers a bridging approach: deliver pre-formed sections from Earth to bootstrap the line before ISRU maturity, using the same Starboost delivery chain as all other modules.

Early Startrack deployments would cover the highest-priority segments (terminal stations, steep-grade sections) while ISRU production scales up to fill the remainder.
