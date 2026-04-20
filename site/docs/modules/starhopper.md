---
title: Starhopper
description: Sub-orbital hopper for long-distance lunar surface traversal without entering orbit.
tags: [mobility]
---

# Starhopper

**Class: Mobility · Delivered by [Starboost](../starboost)**

Starhopper is a Stage 3 designed for **sub-orbital hopping** — ballistic point-to-point transit across the lunar surface at distances that are too far for rovers but too short (or too fuel-inefficient) to justify full orbit insertion. Inspired by SpaceX's original Starship Hopper test vehicle, this variant is purpose-built for the Moon's low gravity and airless environment.

A single Starhopper hop can cover hundreds of kilometres in minutes. The vehicle carries its own propellant reserve for multiple hops before requiring refuelling at a base.

---

## Concept

```
   Base A                              Base B
     │                                   │
     │  sub-orbital arc                  │
     │  ╭─────────────────────────╮      │
     │ ╱                           ╲     │
     │╱     Starhopper in flight    ╲    │
     ▼                               ▼   │
   liftoff                         touchdown
```

No orbital mechanics, no orbit insertion — just a Keplerian arc from one surface point to another. In the Moon's low gravity (1.62 m/s²) this is highly propellant-efficient for distances up to a few thousand kilometres.

---

## Use cases

- **Emergency crew transport** between bases faster than any rover
- **Express cargo delivery** to sites not served by the gondola or tram
- **Survey and scouting hops** to candidate sites ahead of infrastructure deployment
- **Relay for remote modules** — delivers a [Starheater](./starheater) or [Starpiles](./starpiles) to a site beyond the gondola network

---

## Design notes

| Property | Notes |
|----------|-------|
| Terminal phase | Standard propulsive landing; same descent profile as Startower |
| Hop range | Hundreds to ~2,000 km per hop depending on propellant load |
| Propellant type | Methalox; refuels at any base with methalox supply |
| Crew capacity | TBD — initial variant likely unmanned cargo; crewed variant follows |
| Payload | Cargo bay in place of habitat volume; can carry smaller Starboost Modules |
| Reuse | Designed for many hops between overhauls; not expended on landing |
