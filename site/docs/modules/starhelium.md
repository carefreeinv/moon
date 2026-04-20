---
title: Starhelium
description: Mobile regolith-processing vehicle that heats lunar soil to extract and cryogenically purify helium-3 for fusion fuel storage and export.
tags: [isru]
---

# Starhelium

**Class: ISRU / Mining · Delivered by [Starboost](../starboost)**

Starhelium is a Stage 3 wheeled surface vehicle — conceptually similar to [Stardozer](./stardozer) — purpose-built to extract **helium-3 (³He)** from lunar regolith. The Moon's surface has been bombarded by solar-wind particles for billions of years, implanting light isotopes — including ³He — into the uppermost layer of mature regolith at concentrations of roughly **10–20 ppb by mass**. Low concentration demands high throughput; Starhelium is a continuous-feed mining and separation processor mounted on a large-wheel drive chassis.

---

## Why helium-3

³He is the premium fuel for **aneutronic fusion** reactions:

| Reaction | Products | Neutron output |
|----------|----------|---------------|
| ³He + D → ⁴He + p | Proton (14.7 MeV) + ⁴He (3.67 MeV) | Minimal (~5% side-reaction neutrons) |
| ³He + ³He → ⁴He + 2p | Two protons + ⁴He | Zero |

Near-zero neutron output means reactor structures are not activated — far lower shielding mass requirements than deuterium–tritium (D–T) fusion, making it attractive for a lunar base context where mass is at a premium. The proton output from ³He+D can be captured directly as electrical current by charged-particle direct conversion.

The Moon is estimated to hold 1–5 million tonnes of ³He in its regolith — enough to power Earth's current civilisation for thousands of years at fusion efficiency. Even a small extraction operation yields strategically valuable quantities.

---

## Regolith processing concept

The extraction process has four stages:

```
   ┌──────────────────────────────────────────────────────────────────┐
   │  1. SCOOP & INGEST                                               │
   │     Front bucket-wheel excavator scrapes top ~2–3 m of regolith │
   │     (highest solar-wind implantation depth) into feed hopper     │
   └────────────────────────┬─────────────────────────────────────────┘
                            │
                            ▼
   ┌──────────────────────────────────────────────────────────────────┐
   │  2. THERMAL VOLATILISATION                                       │
   │     Regolith conveyed through sealed rotary kiln, heated to      │
   │     ~700–800 °C; all implanted solar-wind volatiles driven off:  │
   │     ³He, ⁴He, H₂, N₂, CO, CO₂, CH₄, noble gases               │
   └────────────────────────┬─────────────────────────────────────────┘
                            │  raw volatile gas stream
                            ▼
   ┌──────────────────────────────────────────────────────────────────┐
   │  3. CRYOGENIC SEPARATION                                         │
   │     Gas stream cooled through staged cryogenic traps:            │
   │     CO₂ → 195 K trap → dry ice / sublimate                      │
   │     CH₄/CO → 111 K trap → liquid fraction                       │
   │     N₂    →  77 K trap → liquid nitrogen reservoir              │
   │     H₂    →  20 K trap → liquid hydrogen reservoir              │
   │     He-4/He-3 → 4 K    → liquid helium fraction                 │
   │     He-3 separated from He-4 by mass-spectrometric selector      │
   └────────────────────────┬─────────────────────────────────────────┘
                            │
                            ▼
   ┌──────────────────────────────────────────────────────────────────┐
   │  4. COMPRESSION & STORAGE                                        │
   │     Purified ³He compressed into high-pressure cryogenic tanks  │
   │     aboard vehicle. Tanks transferred to [Starfusion](./starfusion) │
   │     fuel store or Starship export manifest at base dock          │
   └──────────────────────────────────────────────────────────────────┘
```

After thermal processing, the spent regolith is ejected from the rear of the vehicle. Hot spent regolith is an opportunity: its residual heat is captured by a heat exchanger to pre-warm incoming cold regolith, reducing net energy cost.

---

## Vehicle configuration

Like Stardozer, Starhelium descends inside a Starboost payload bay with its chassis collapsed, then unfolds after touchdown. Key differences from Stardozer:

| Feature | Stardozer | Starhelium |
|---------|-----------|------------|
| Primary tool | Bulldozer blade | Bucket-wheel excavator |
| Processing | None — pushes material | Kiln + cryo separation onboard |
| Crew operation | Teleop / autonomous | Fully autonomous, continuous cycle |
| Thermal system | Passive | Active — kiln + cryo, high power draw |
| Output | Moved regolith | Cryogenic ³He (and by-product H₂, N₂, LCH₄) |

---

## By-product streams

The cryogenic separation stage produces several useful by-products alongside ³He:

| By-product | Approximate yield (per tonne regolith processed) | Use |
|------------|--------------------------------------------------|-----|
| ⁴He | ~5–15 mg | Pressurisation gas, cryogen |
| H₂ | ~10–30 mg | Propellant, chemical feedstock, fuel cell |
| N₂ | ~5–10 mg | Habitat atmosphere buffer gas |
| CO / CH₄ | ~5–15 mg | Syngas or methanation feedstock |
| Processed regolith | ~1 tonne (minus volatiles) | Brick / construction feedstock |

At the volume needed to yield useful ³He quantities, the cumulative H₂ and N₂ by-products become valuable in their own right for a growing base.

---

## Power and throughput

Thermal volatilisation is energy-intensive. Starhelium draws significant power from the surface grid:

| Parameter | Value |
|-----------|-------|
| Regolith throughput | ~100–500 tonnes/day (target) |
| ³He yield at 15 ppb avg | ~1.5–7.5 mg/day per vehicle |
| Energy per tonne processed | ~50–100 kWh |
| Total power draw | ~200–500 kW (supplied by [Starpower](./starpower) array) |
| ³He per year (single vehicle) | ~0.5–2.5 g |
| ³He needed for [Starfusion](./starfusion) ignition tests | ~grams to tens of grams |

A single Starhelium vehicle is sufficient to fuel small-scale experimental fusion work. Commercial-scale ³He export requires a fleet.

---

## Integration with other modules

| Module | Integration |
|--------|-------------|
| [Starfusion](./starfusion) | Primary recipient of purified ³He fuel |
| [Starpower](./starpower) | Supplies the 200–500 kW continuous draw for kiln and cryo plant |
| [Stardozer](./stardozer) | Prepares terrain, removes large boulders from mining area ahead of Starhelium passes |
| [Starbano](./starbano) | Spent regolith brick feedstock; CH₄ by-product to pyrolysis fuel supply |

---

## Design notes

| Property | Notes |
|----------|-------|
| Terminal phase | Propulsive descent; chassis deployed after landing |
| Drive system | Six large low-pressure wheels; traverses ungraded regolith terrain |
| Kiln | Electrically heated rotary drum; vacuum-jacketed to minimise heat loss |
| Cryo plant | Closed-cycle helium refrigerator for the 4 K stage; Stirling cooler for upper stages |
| ³He storage | High-pressure Type IV composite tanks; insulated to prevent boil-off |
| Autonomy | Fully autonomous path-planning over surveyed terrain; remote monitoring only |
| Tube ports | N/A — mobile surface vehicle |
| Reuse | Vehicle remains on surface indefinitely; tanks swapped at base dock |
