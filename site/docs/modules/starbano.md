---
title: Starbano
description: Pressurised restroom and waste processing module that converts human solid waste into char — a feedstock for bricks, carbon black, graphene, and other base materials.
tags: [daily-life, life-support, isru]
---

# Starbano

**Class: Life Support / ISRU · Delivered by [Starboost](../starboost)**

Starbano is a Stage 3 combined sanitation and waste-processing module. It provides pressurised toilet facilities for surface crews while simultaneously running a **pyrolysis reactor** that converts human solid waste (faecal matter and organic processing residues) into **char** — a carbon-rich solid that serves as an upstream feedstock for in-situ manufacturing. Nothing is vented or discarded; every input has a processed output.

---

## Why char on the Moon

Transporting building materials from Earth is prohibitively expensive. Char produced from organic waste is a useful base material for several downstream processes available largely or entirely from local feedstocks:

| End product | Route from char |
|-------------|----------------|
| Compressed-earth bricks | Char mixed with regolith as a binder/pore-filler; press-formed and cured |
| Carbon black pigment | High-surface-area char fraction; used in coatings and radiation-absorbing surfaces |
| Activated carbon | Steam activation of char; adsorption media for air and water filtration |
| Synthetic graphite | High-temperature graphitisation of purified char |
| Graphene precursor | Chemical vapour deposition feedstock derived from volatile carbon fractions driven off during pyrolysis |
| Soil amendment | Biochar incorporated into [Stargarden](./stargarden) growing substrate to improve water and nutrient retention |

---

## Waste processing — pyrolysis

Each toilet unit has **two separate waste collectors** — a urine collector at the front and a faecal collector at the rear — so the streams are never mixed at source. This eliminates the energy cost of downstream separation and keeps the pyrolysis feedstock dry and odour-contained. Solid waste is transferred from the faecal collector directly to the **sealed pyrolysis reactor**. Pyrolysis is thermochemical decomposition in the absence of oxygen:

```
   Input:  organic solid waste (feces, organic residue)
           │
           ▼
   ┌───────────────────┐
   │  Pyrolysis reactor│   ~400–700 °C
   │  oxygen-free      │   sealed batch or continuous feed
   └────────┬──────────┘
            │
     ┌──────┴───────┐
     │              │
     ▼              ▼
   Char           Syngas / volatile fraction
   (solid)        (H₂, CO, CH₄, tars)
                       │
                       ▼
              Combusted to heat
              the reactor (self-sustaining)
              or fed to fuel cell
```

The volatile fraction (syngas) is used to sustain reactor temperature — making the process largely self-heating once started. Excess syngas can be fed to an onboard fuel cell to generate electrical power.

---

## Liquid waste

Urine and process water are handled separately:

```
   Liquid waste
       │
       ▼
   [Distillation / membrane filter]
       │
       ├──► Recovered water  →  [Stargarden](./stargarden) nutrient loop
       │                         or general potable reserve
       └──► Mineral concentrate (urea, salts)
                │
                ▼
            Mixed with regolith as nitrogen-rich fertiliser
            for [Stargarden](./stargarden) substrate
```

Water recovery from urine targets >90% by mass — consistent with ISS USOS Water Recovery System performance.

---

## Module layout

```
   ┌──────────────────────────────┐
   │  Toilet compartments (×2–4) │  ← pressurised, private
   │  dual collectors per unit:   │
   │    front → urine collector   │  ← routes to urine processing
   │    rear  → faecal collector  │  ← routes to pyrolysis reactor
   ├──────────────────────────────┤
   │  Urine processing unit       │
   ├──────────────────────────────┤
   │  Pyrolysis reactor           │  ← main processing core
   │  (sealed, insulated)         │
   ├──────────────────────────────┤
   │  Char storage bins           │  ← outputs staged for collection
   │  Syngas / fuel cell bay      │
   └──────────────────────────────┘
```

The toilet compartments occupy the upper pressurised section. Each unit's dual collectors route streams independently: urine drains forward to the processing unit on the same deck; the sealed faecal canister drops through a transfer lock into the processing deck below once full. Crew never interact directly with the processing equipment during normal operation.

---

## Char output specification

| Property | Value |
|----------|-------|
| Carbon content | 70–85 % by mass (depending on feedstock moisture and reactor temperature) |
| Form | Granular / brittle solid, crushable to powder |
| Density | ~0.3–0.5 g/cm³ bulk (loose); compressible |
| Pathogens | Destroyed by pyrolysis temperatures (>250 °C minimum; reactor runs at 400–700 °C) |
| Collection | Removable sealed bins emptied by crew or rover for delivery to fabrication site |
| Batch cycle | Continuous feed reactor; char bin exchange interval ~weekly for a 6-person crew |

---

## Integration with other modules

| Module | Integration |
|--------|-------------|
| [Stargarden](./stargarden) | Recovered water and mineral concentrate fed to hydroponic nutrient loop; biochar added to growing substrate |
| [Starhome](./starhome) | Each Starhome contains an integrated **Starbano satellite unit** (see below); full Starbano modules serve as the base-wide char processing and char-output logistics hub; CO₂ from reactor exhaust routed to Stargarden or scrubbed |
| [Starheater](./starheater) | Backup thermal input to reactor during startup or cold-soak after lunar night |

---

## Distributed deployment — Starbano satellite units

A full Starbano module optimises for processing throughput and char-output logistics, but its size means it may not be adjacent to every sleeping quarter. For a large base, a midnight walk to the nearest Starbano is a quality-of-life problem.

Each [Starhome](./starhome) therefore integrates a compact **Starbano satellite unit** — a scaled-down sanitation station factory-fitted into the Starhome floor plan before delivery. The satellite unit provides:

| Component | Description |
|-----------|-------------|
| Toilet compartments (×1–2) | Same dual-collector design (separate urine / faecal streams); negative-pressure odour containment |
| Urine holding tank | Timed drain to the base urine line; no processing onboard |
| Faecal accumulator | Sealed, insulated canister that accumulates solid waste and pre-dries it passively using reactor waste heat from an adjacent full Starbano; no pyrolysis onboard |
| Transfer pump | Periodically pumps macerated / pre-dried faecal slurry out to the macerated waste line for processing at the nearest full Starbano |

The satellite unit does **not** run pyrolysis — it pre-conditions waste and hands it off to the base fluid network. This keeps the satellite unit small, low-power, and free of high-temperature reactor risk inside a sleeping module.

Full Starbano modules are still required as the base-wide processing hubs: they receive macerated waste from the fluid network, run pyrolysis, and produce char output for downstream fabrication.

---

## Design notes

| Property | Notes |
|----------|-------|
| Terminal phase | Standard propulsive descent |
| Crew capacity | Supports 6–12 person crew comfortably; additional units required for larger populations |
| Odour / atmosphere | Negative-pressure toilet compartments; all waste-side air passes through activated-carbon filter before recirculation |
| Reactor safety | Double-walled insulated reactor vessel; all syngas lines rated for vacuum and overpressure; autodump valve exhausts to surface if overpressure detected |
| Tube ports | 2 × Startube-compatible tunnel ports (sealed on delivery; hatch operable from inside) |
| Pyrolysis temp range | 400 °C (biochar mode) to 700 °C (maximise volatile fraction / syngas yield mode) |
| Power draw | ~2–5 kW steady-state once self-heating; startup ~10 kW for 20 min (supplied by [Starpower](./starpower)) |
