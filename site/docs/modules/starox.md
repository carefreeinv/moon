---
title: Starox
description: Water electrolysis and gas separation module — splits water from the base supply network into hydrogen and oxygen for breathing air, fuel cells, propellant blending, and industrial chemistry.
tags: [life-support]
---

# Starox

**Class: Life Support / ISRU · Delivered by [Starboost](../starboost)**

Starox is the base's central water-cracking facility. It accepts liquid water from any source in the base network — polar ice melt piped from [Starlox](./starlox), condensate recovery from habitat air, grey water after treatment, or direct resupply — and electrolyses it into hydrogen and oxygen. The oxygen feeds the base breathing air system. The hydrogen feeds fuel cells, the [Starmethane](./starmethane) Sabatier reactor, and any industrial process requiring a reductant. Nothing is vented.

Starox differs from [Starlox](./starlox) in scope and role. Starlox is a dedicated high-throughput propellant production plant co-located with polar ice extraction, producing bulk LOX for rocket refuelling. Starox is a smaller, habitat-integrated utility module that handles the base's life support oxygen budget and on-demand hydrogen distribution — independent of proximity to polar ice.

---

## Why a separate module

A lunar base has multiple simultaneous oxygen demands:

| Demand | Rate | Notes |
|--------|------|-------|
| Breathing air (habitat O₂ makeup) | ~0.84 kg O₂/person/day | Replaces metabolic consumption + airlock losses |
| EVA suit PLSS recharge | ~0.5 kg O₂/EVA | Depends on sortie frequency |
| Fuel cell oxidant (power backup) | Variable | Scales with off-grid periods or [Starfusion](./starfusion) downtime |
| Emergency reserve | Stored buffer | 30-day supply minimum at all times |
| Industrial oxidant | Variable | Combustion support, chemical synthesis |

Routing all of these through Starlox — a kilometre away at the polar extraction site — over long cryo-insulated pipelines is wasteful and fragile. Starox sits in the habitat cluster and handles local demand from locally available water.

---

## Electrolysis process

```
   Water input (liquid, any source)
          │
          ▼
   ┌─────────────────────────────────┐
   │  PEM Electrolyser stack         │
   │  2H₂O → 2H₂ + O₂              │
   │  ~80 °C, 30–50 bar operating   │
   └──────────┬──────────────────────┘
              │
     ┌────────┴──────────┐
     │                   │
     ▼                   ▼
   Oxygen stream      Hydrogen stream
     │                   │
     ▼                   ▼
  ┌──────────┐       ┌──────────────────────┐
  │ O₂ dryer │       │ H₂ dryer + compressor│
  │ + buffer │       │ + storage tank       │
  │ tank     │       └──────────────────────┘
  └────┬─────┘            │
       │              ┌───┴──────────────────────────────┐
       ▼              │                                  │
  Habitat air     Starmethane                     Fuel cell H₂
  O₂ makeup       Sabatier feed                   (power backup)
  + PLSS fill     (4H₂ + CO₂ → CH₄)
```

Water purity is critical — feed water passes through a deionising column before the electrolyser stack to prevent membrane degradation. The deioniser resin is regenerated using a small potassium hydroxide flush supplied by [Starpotash](./starpotash).

---

## Oxygen distribution

Starox pipes gaseous oxygen at medium pressure (~10 bar) through the [Startube](./startube) service-run network to mixing nodes in each habitat module, where it is diluted with nitrogen (from [Starhelium](./starhelium) cryogenic separation by-product) to a standard breathable atmosphere.

The breathing air system is designed with redundancy: Starox produces oxygen continuously, a buffer tank holds a 30-day supply, and [Starlox](./starlox) liquid oxygen cryogenic storage is the ultimate emergency backup — LOX can be vaporised and fed to the habitat network directly if all electrolyser capacity is lost.

---

## Hydrogen distribution

Hydrogen is the more dangerous product — flammable, invisible flame, embrittles some metals, low ignition energy. The distribution system uses:

- Stainless steel or composite-lined pipework rated for H₂ at service pressure
- Automatic isolation valves at each module junction that default closed on loss of supply pressure
- Continuous H₂ sensor network throughout the tube and module interiors, alarmed to [Staroffice](./staroffice) at 10% of lower flammable limit
- Storage tanks located outside the habitat pressure envelope in a vented alcove

Hydrogen not immediately consumed is stored at 350–700 bar in composite-overwrapped pressure vessels. Tank capacity supports 48 hours of full Starmethane Sabatier load — enough to buffer diurnal power variation without curtailing methane production.

---

## Physical description

| Property | Value |
|----------|-------|
| Class | Life Support / ISRU |
| Terminal phase | Propulsive soft landing (own descent stage) |
| Tube ports | 2 × standard Startube ports (sealed on delivery) |
| Electrolyser type | PEM (proton exchange membrane); modular cell stack |
| Water input | Liquid, deionised; any base source |
| O₂ output rate | Up to ~2.5 kg/h at full capacity (~60 kg/day) |
| H₂ output rate | ~0.3 kg/h per 2.5 kg/h O₂ (mass ratio 8:1, O₂:H₂) |
| O₂ buffer storage | 30-day base supply (compressed gas tanks on exterior) |
| H₂ storage | 350–700 bar COPV; 48-hour Starmethane buffer |
| Power requirement | ~150 kWe at full rate (electrolysis is power-intensive) |
| Water pre-treatment | Inline deioniser; KOH regeneration via Starpotash |
| H₂ safety | Auto-isolation valves; continuous sensor network; exterior storage |

---

## Role in the base network

Starox is the oxygen floor of the base — the module that keeps the air breathable regardless of what Starlox is doing at the ice extraction site kilometres away. It is typically one of the first operational modules landed, immediately after power ([Starpower](./starpower)) and shelter ([Starhome](./starhome)), because no other base activity can proceed if the oxygen supply is uncertain.
