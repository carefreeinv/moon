---
title: Starmirror
description: Deployable crater-rim mirror that redirects sunlight into permanently shadowed regions for illumination or focused ice steam extraction.
tags: [isru]
---

# Starmirror

**Class: ISRU / Lighting · Delivered by [Starboost](../starboost)**

Starmirror is a Stage 3 that lands on the rim of a polar crater and deploys a large **steerable reflective mirror**. The mirror redirects sunlight — which falls continuously on the rim but never reaches the floor — into the **permanently shadowed region (PSR)** below. An array of Starmirror units can cover the entire crater floor.

---

## The problem

Polar crater floors are among the coldest, darkest places in the inner solar system. They are also the most valuable: trapped water ice and other volatiles accumulate there over billions of years. The challenge is reaching and processing that ice without the benefit of sunlight.

```
        ☀ Sunlight
           │
           ▼
   ══════════════════  ←  crater rim (in sunlight)
   ╲                ╱
    ╲              ╱
     ╲      ?     ╱   ←  crater interior (permanently shadowed)
      ╲__________╱
       Ice / volatiles
```

Starmirror bridges this gap by bending the available sunlight around the rim.

---

## Mirror system

The mirror is a large lightweight deployable reflector — analogous to a solar sail but rigidly framed and fixed to a ground mount on the crater rim. It is steered by a two-axis gimbal mounted on the Starboost body, which remains on the surface as the permanent base station.

```
   Starmirror (rim)

        ┌──────────┐   ← deployable mirror panel
        │  ╲    ╱  │     (aluminised film on CFRP frame)
        │   ╲  ╱   │
        │    ╲╱    │
        └──────────┘
              │  two-axis gimbal
        ──────▼──────  ← base station (Starboost body)
```

Deployed mirror size is limited by the Starship payload fairing (up to ~8 m diameter for circular, or rectangular panels up to ~8 × 4 m if flat-packed). Multiple panels can be linked laterally to form larger arrays.

---

## Operating modes

### Mode 1 — Broad floor illumination

The mirror is set to a wide-focus diffuse reflection angle. Sunlight is spread over a large area of the crater floor. This provides:

- Enough light for human or robotic surface operations
- Passive warming of surface regolith (minimal — crater floors are large and the mirror contribution is fractional)
- Visual navigation reference for surface vehicles

```
   ☀ ──► [mirror] ──► (diffuse fan)
                            │
                            ▼
             ╲   illuminated zone   ╱
              ╲___________________╱
```

### Mode 2 — Focused ice extraction (solar sublimation)

The mirror is steered to a **point focus** on the crater floor. The concentrated sunlight heats the ice-bearing regolith to sublimation temperature. Water vapour (steam) is released and rises naturally through **insulated vertical pipes** pre-positioned by surface rover or earlier delivery. At the rim, the steam condenses in **water collectors** cooled to ambient shadowed-face temperature.

```
   ☀ ──► [mirror] ──► (converging beam)
                            │
                            ▼
                         [hot spot]
                        regolith ice
                            │
                            │  steam rises
                            ▼
              ┌─────────────────────────┐
              │   insulated riser pipe  │
              │   (vertical, sealed)    │
              └─────────────┬───────────┘
                            │ steam
                            ▼ (at rim level)
              ┌─────────────────────────┐
              │  condenser / collector  │
              │  (cooler surface face)  │
              │  → liquid water output  │
              └─────────────────────────┘
```

The pipe system does not require pumping — sublimated water vapour pressure drives flow upward toward the lower-pressure condenser at the rim. On the Moon (no atmosphere), this is effectively a vacuum distillation process.

---

## Pipe and collector system

| Component | Notes |
|-----------|-------|
| Riser pipe | Insulated aluminium or CFRP tube; vertical from extraction site to rim |
| Pipe segments | Deployed by surface rover (e.g. Stardozer) or humans |
| Condenser | Cold-plate heat exchanger on the shadowed side of the rim; outputs liquid water direct to storage |
| Seal | Simple bellows joint at extraction site prevents vapour loss sideways into regolith |
| Valve | Isolation valve at base; closed during transit, opened after hot-spot is established |

---

## Multi-unit array

A ring of Starmirror units around the rim provides overlapping coverage:

```
  Starmirror A ──► focus zone A ──┐
  Starmirror B ──► focus zone B ──┤ → combined heating / larger extraction area
  Starmirror C ──► focus zone C ──┘

  or

  All units ──► single point ──► maximum temperature / faster extraction rate
```

Different units can illuminate different extraction sites simultaneously, or all be directed to a single zone for maximum temperature when processing hard-frozen, high-depth deposits.

---

## Design notes

| Property | Notes |
|----------|-------|
| Mirror material | Aluminised polyimide film on lightweight CFRP spars |
| Deployment mechanism | Spring-loaded spar hinges; fully deployed from compressed stow in single actuation |
| Gimbal | Two-axis motorised, high-torque for large mirror; position held against lunar day thermal cycling |
| Pointing accuracy | Arcminute-class; enough for ~1 m spot at crater floor depths of 1–3 km |
| Flat-pack dimensions | Fits within Starboost payload bay; deploys to much larger footprint on ground |
| Reuse | Fixed infrastructure; mirror film is replaceable if degraded by micrometeorite impact |
| Tube ports | N/A — rim-mounted external infrastructure |
| Integration with Starpower | Starmirror extraction sites can receive Starpower laser power for auxiliary heating of pipe system during lunar night |
