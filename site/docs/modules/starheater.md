---
title: Starheater
description: Nuclear heating stage that distributes thermal energy to nearby deployed modules via hot-water pipes.
tags: [power]
---

# Starheater

**Class: Utility / Power · Delivered by [Starboost](../starboost)**

Starheater is a Stage 3 containing a small nuclear reactor whose primary output is **heat**, distributed to nearby deployed modules through insulated hot-water pipes. On the lunar surface — where solar power is near-continuous on the rim but drops to zero during eclipses, and is zero in permanent shadow — a nuclear heat source running from locally-produced or delivered water provides a reliable, long-duration thermal baseline.

---

## Concept

```
   Starheater (nuclear core)
          │
          ├── pipe ──► [Starhome A]  heating + hot water
          ├── pipe ──► [Starhome B]
          ├── pipe ──► [greenhouse / ISRU]  process heat
          └── pipe ──► [Startent water fill]  anti-rad shielding supply
```

Hot water circulates in a closed primary loop from the reactor. Secondary loops branch to each connected module. Where modules require electricity rather than direct heat, a thermoelectric or Stirling converter can be integrated into the distribution manifold.

---

## Use cases

- **Habitat heating** for [Starhome](./starhome) modules, particularly at shadowed sites or during eclipse
- **ISRU process heat** for water ice extraction, electrolysis, and regolith sintering
- **[Startent](./startent) water circulation** — Starheater can heat and circulate the water in a Startent's double-wall shielding, preventing freezing
- **Greenhouse thermal baseline** — plant growth modules require stable temperatures that solar heating alone cannot guarantee
- **Redundant power supply** — heat-to-electricity converters provide a nuclear backup to solar arrays

---

## Design notes

| Property | Notes |
|----------|-------|
| Terminal phase | Standard propulsive descent |
| Reactor type | Small fission reactor (e.g., kilopower-class or larger); exact design TBD |
| Primary coolant | Water or liquid metal loop (shielded) |
| Distribution | Insulated pipe network; modules connect via standardised thermal coupling port |
| Siting | Positioned at a safe distance from habitats; pipe run length accounts for radiation exclusion zone |
| Tube ports | N/A — nuclear heat source; connects via insulated thermal pipe network only |
| Lifetime | Target > 10 years continuous operation |
