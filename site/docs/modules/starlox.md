---
title: Starlox
description: Lunar liquid oxygen production module; electrolyses polar water ice to produce LOX for Starboost and Starship refuelling.
tags: [isru]
---

# Starlox

**Class: ISRU / Propellant Production · Delivered by [Starboost](../starboost)**

Starlox is a surface electrolysis and liquefaction plant that produces liquid oxygen (LOX) from polar water ice. It supplies the oxygen half of the methalox propellant needed to refuel Starboost and Starship vehicles on or near the Moon, and operates as the larger-throughput partner to [Starmethane](./starmethane) — the mass ratio of methalox combustion (roughly 3.5:1 LOX:LCH₄) means oxygen production must run at more than three times the methane output rate.

---

## Why LOX is the higher-volume requirement

A Raptor engine burns methalox at a mixture ratio of approximately **3.55:1 (LOX:CH₄ by mass)**. To refuel a Starboost unit carrying 1 000 t of propellant:

| Propellant | Mass needed | Fraction |
|-----------|------------|---------|
| Liquid oxygen (LOX) | ~780 t | 78% |
| Liquid methane (LCH₄) | ~220 t | 22% |

Every tonne of methane synthesised by [Starmethane](./starmethane) requires 3.55 tonnes of LOX to go with it. Starlox must run in proportion.

---

## Feedstock: polar water ice

The Moon's permanently shadowed craters at both poles contain water ice deposited over billions of years by cometary and meteoritic impacts. Confirmed concentrations range from a fraction of a percent to possibly several percent by mass in the uppermost regolith. Starlox is co-deployed with an ice-mining front-end — a thermal or mechanical excavator — that feeds a continuous melt-and-electrolysis loop.

---

## Process

```
   [Ice mining front-end]
          │ H₂O (liquid or slurry)
          ▼
   ┌───────────────────────────────────┐
   │  Proton Exchange Membrane (PEM)   │
   │  Electrolyser                     │
   │  H₂O  →  H₂  +  ½O₂             │
   │  ~80 °C, 30–50 bar               │
   └────────────┬──────────────────────┘
                │
         ┌──────┴──────┐
         │             │
        H₂            O₂
         │             │
         ▼             ▼
   [→ Starmethane]  ┌──────────────────┐
   (Sabatier feed)  │  O₂ Liquefier    │
                    │  Joule-Thomson   │
                    │  or Stirling     │
                    │  cycle, ~90 K    │
                    └────────┬─────────┘
                             │
                        [LOX storage]
                             │
                        ┌────┴──────────────┐
                        │ Transfer to        │
                        │ Starboost / Starship│
                        └────────────────────┘
```

Additional oxygen is recovered from the [Starmethane](./starmethane) electrolysis by-product (the water produced in the Sabatier reaction is split again, yielding more hydrogen for methane synthesis and more oxygen for Starlox). The two plants share oxygen streams bidirectionally.

---

## Physical description

| Property | Value |
|----------|-------|
| Class | ISRU / Propellant Production |
| Terminal phase | Propulsive soft landing (own descent stage) |
| Power requirement | ~500 kWe continuous (electrolysis is power-hungry; supplied by [Starpower](./starpower) or [Starfusion](./starfusion)) |
| Tube ports | N/A — remote polar site; connects to base via insulated cryogenic and utility lines |
| Primary output | Liquid oxygen (LOX, ~90 K) |
| By-product | Hydrogen gas → piped to co-located [Starmethane](./starmethane) |
| Target production rate | ~35 t LOX / month at design throughput |
| Feedstock | Polar water ice; supplemental O₂ from Starmethane water recycle |

Power is the dominant constraint: PEM electrolysis consumes roughly 50 kWh per kilogram of LOX produced. At 500 kWe continuous, one Starlox unit produces ~240 kg LOX per day — about 7 t per month. Scaling to refuel one Starboost per month requires ~5 Starlox units or a correspondingly larger power supply.

---

## Thermal management

LOX storage at 90 K in a lunar environment requires careful insulation. The lunar day/night cycle creates a 300 K surface temperature swing; Starlox uses vacuum-jacketed multi-layer insulation (MLI) tanks with active cryo-cooling during the lunar day. Permanently shadowed crater sites are preferred deployment locations, trading solar power availability for near-constant 40 K ambient that dramatically reduces boil-off.

A hybrid deployment is possible: Starlox tanks are sited near the cold-trap site in permanent shadow; power is transmitted from a sunlit [Starpower](./starpower) installation via cable or laser.

---

## Role in the refuelling chain

Starlox and [Starmethane](./starmethane) are co-deployed and operate as a single propellant production system. Starlox is the throughput-dominant plant: it produces the majority of propellant mass and drives the ice-mining rate. Starmethane's Sabatier reactor runs at the pace Starlox's hydrogen output permits.

See [Starmethane](./starmethane) for the full integrated production chain diagram.
