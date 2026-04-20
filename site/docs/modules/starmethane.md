---
title: Starmethane
description: Lunar methane production module; synthesises CH₄ from water-ice hydrogen and atmospheric or regolith carbon sources for Starboost refuelling.
tags: [isru]
---

# Starmethane

**Class: ISRU / Propellant Production · Delivered by [Starboost](../starboost)**

Starmethane is a surface chemical plant that produces liquid methane (CH₄) from lunar resources. Its output is the carbon half of the methalox propellant required to refuel Starboost and Starship on or near the Moon, closing the logistic loop that otherwise requires every gram of return propellant to be launched from Earth.

---

## Why methane is the harder half

Liquid oxygen is relatively straightforward to produce on the Moon — electrolysis of water ice yields O₂ directly, and oxygen is also recoverable from silicate regolith via carbothermal or molten-regolith electrolysis. Methane is harder: carbon is scarce at most lunar latitudes, and the synthesis route requires both a reliable hydrogen source and a carbon feedstock.

Starmethane co-locates both feedstocks and the reactor in one delivered unit.

---

## Feedstocks

**Hydrogen** is sourced from water ice extracted from permanently shadowed craters at the lunar poles. [Starlox](./starlox) and Starmethane share the same ice-feed infrastructure; a co-deployed ice mining operation feeds both plants simultaneously.

**Carbon** has two candidate sources ranked by local availability:

| Source | Where available | Notes |
|--------|----------------|-------|
| CO₂ sublimated from polar cold traps | South Pole sites | Detected in trace quantities; requires concentration |
| CO / CO₂ from [Starhelium](./starhelium) volatilisation by-product | Any regolith-processing site | CH₄ and CO₂ driven off during ³He extraction — recoverable |
| Imported char from [Starbano](./starbano) | Base proximity | Pyrolysed organic waste yields carbon-rich char; small but compounding supply |

In practice the dominant carbon route at early base stages is recovery of CO and CO₂ from Starhelium operations — turning a waste stream into propellant feedstock.

---

## Process

Starmethane uses the **Sabatier reaction** to synthesise methane:

```
CO₂ + 4H₂  →  CH₄ + 2H₂O   (300–400 °C, Ni/Al₂O₃ catalyst, ~5 bar)
```

The water produced is electrolysed, and the recovered hydrogen is recycled back into the reactor; the oxygen joins the [Starlox](./starlox) liquefaction stream.

```
   CO₂ (from volatilisation or cold trap)
        │
        ▼
   ┌────────────────────────────────┐
   │  Sabatier Reactor              │
   │  CO₂ + 4H₂ → CH₄ + 2H₂O      │
   │  Ni/Al₂O₃ catalyst            │
   │  ~350 °C, ~5 bar              │
   └─────────┬──────────┬──────────┘
             │          │
           CH₄        H₂O
             │          │
             ▼          ▼
   ┌──────────────┐  ┌───────────────────┐
   │  Methane     │  │  Electrolyser     │
   │  Liquefier   │  │  H₂O → H₂ + ½O₂  │
   │  (~112 K)    │  └──────┬───────┬────┘
   └──────┬───────┘         │       │
          │                 │       │
          ▼                H₂    O₂ → Starlox
   [LCH₄ storage]          │
                       (recycled to Sabatier)
```

---

## Physical description

| Property | Value |
|----------|-------|
| Class | ISRU / Propellant Production |
| Terminal phase | Propulsive soft landing (own descent stage) |
| Power requirement | ~200 kWe continuous (supplied by [Starpower](./starpower) or [Starfusion](./starfusion)) |
| Primary output | Liquid methane (LCH₄, ~112 K) |
| By-product output | Liquid oxygen (fed to co-located [Starlox](./starlox)) |
| Target production rate | ~10 t LCH₄ / month at design throughput |
| Carbon feedstock | CO₂ from volatilisation / cold trap; CO from Starhelium by-product |
| Hydrogen feedstock | Shared with Starlox from polar ice mining |
| Tube ports | N/A — remote processing plant; connects to base via utility lines |

---

## Role in the refuelling chain

Starmethane and [Starlox](./starlox) are co-deployed and co-dependent — they share ice feed infrastructure, power supply, and the oxygen by-product loop. Together they constitute the **lunar propellant production system**:

1. Polar water ice is mined and electrolysed → H₂ + O₂.
2. H₂ feeds the Sabatier reactor → CH₄ + H₂O (water recycled back).
3. O₂ from both electrolysis legs feeds the [Starlox](./starlox) liquefier.
4. LCH₄ and LOX are stored in insulated cryo tanks and transferred to docked Starboost / Starship vehicles for refuelling.

A single Starmethane + Starlox pair operating at design capacity can refuel approximately one Starboost per month — faster as the power supply and ice-mining rate scales up with base expansion.
