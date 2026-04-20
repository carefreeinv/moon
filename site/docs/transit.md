---
id: transit
title: Transit System
description: Circulating gondola, funicular, and tram network around the Shackleton Crater rim.
tags: [deployment, mobility]
---

# Lunar Gondola & Transit System

**Shackleton Crater · 66 km rim circuit · Lunar South Pole**

The transit system moves people and cargo between the sunlit rim habitats, distributed science sites around the crater perimeter, and the permanently shadowed crater floor — with the smallest possible launch mass.

---

## Three complementary technologies

| Technology | Role | Phase |
|------------|------|-------|
| **Circulating gondola** | Rim-to-rim continuous circuit (~66 km) | Primary — first deployment |
| **Funicular** | Rim station ↔ crater floor (4.2 km, ~30° wall) | Secondary — one per rim station |
| **Tram** | High-throughput rim rail circuit | Future — ISRU-dependent |

### Gondola

A **monocable circulating gondola** runs detachable cabins along a continuous looped cable driven by a bull wheel at the terminal station. Cabins grip the moving cable and release at stations to slow independently.

Key advantages in the lunar environment:
- **Vacuum-compatible** — no wind loading, no icing, no precipitation eliminates the primary constraints that limit gondola spans on Earth.
- **Low mass** — ~100 t for the full 66 km rim circuit vs ~7,260 t for an equivalent rail line.
- **Passive tower infrastructure** — towers hold the cable with no moving parts except the sheave at the crown. See the [Startower](./modules/startower) page.
- **Scalable** — cabins are added to the loop without modifying fixed infrastructure.

### Funicular

A **funicular** permanently connects two vehicles on the same cable over a pulley, so the descending car counterbalances the ascending car. One funicular per rim station provides wall access:

- Fixed two-point route — no routing complexity.
- Near energy-neutral in counterbalance operation.
- Handles 30° crater wall slopes where wheeled vehicles require rack-and-pinion.

### Tram (Future Phase)

A fixed-rail tram along the rim offers higher throughput and heavier cargo. Its deployment requires ~7,260 t of rail for the full circuit — viable only once ISRU manufacturing can produce steel rail locally.

---

## Shackleton Crater

| Property | Value |
|----------|-------|
| Diameter | 21 km |
| Depth | 4.2 km |
| Interior wall slope | ~30° |
| Floor diameter | 6.6 km |
| Floor temperature | ~90 K (permanent shadow) |
| Rim sunlight exposure | 80–90% of each lunar orbit |
| Rim circuit (gondola route) | ~66 km |

The Moon's rotational axis passes through Shackleton. Because the lunar orbit is tilted only 1.5° from the ecliptic, the crater interior lies in **permanent shadow** — a cold trap preserving water ice at ~90 K for billions of years. Meanwhile the rim receives near-continuous solar illumination: the most valuable real estate on the Moon.

---

## System architecture

```
   [Terminal A] ─── gondola cable loop ─── [Station 1] ─┐
        │                                                 │
   funicular                                         funicular
        │                                                 │
  [Floor Lab A]                                    [Floor Lab 1]

   ... stations at ~2–3 km intervals around 66 km rim ...
```

The terminal station hosts the bull wheel drive machinery and the main power feed. Intermediate stations are passive sheave stations — the [Startower](./modules/startower) is the primary hardware for these sites.

---

## Software scope

The eventual codebase covers:

- Gondola and funicular vehicle telemetry and control
- Tower health monitoring and cable tension management
- Power management and draw scheduling
- Station occupancy and cargo manifests
- Fault detection and emergency protocols
- Ground-control communication interfaces (via Malapert Mountain relay, ~120 km)

Each of these modules will be documented in sub-pages as implementation progresses.
