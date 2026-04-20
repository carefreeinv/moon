---
title: Starbay
description: Primary airlock and EVA operations module — the pressurised front door of the tunnel-connected habitat network, suit storage, pre-breathe station, and vehicle reception area.
tags: [mobility]
---

# Starbay

**Class: Infrastructure / Airlock · Delivered by [Starboost](../starboost)**

Starbay is the primary airlock and EVA operations hub of a lunar base — the point where the outside world meets the pressurised interior. Every crew member who goes out onto the lunar surface passes through Starbay to don their suit and exit. Every crew member returning from a moonwalk passes back through Starbay before proceeding immediately to [Starwash](./starwash) for decontamination. It is the controlled transition between two radically different environments, and it is designed to take that transition seriously.

In network layout, Starbay is the terminal node at the edge of the tunnel-connected habitat cluster, positioned adjacent to Starwash. The two modules work as a pair: Starbay manages the pressurised-to-vacuum transition; Starwash manages the contamination consequences of that transition.

---

## Role in the habitat network

A lunar base built from multiple Starboost Modules connects them via pressurised tunnels — sleeve-and-ring corridor sections deployed between module airlocks after landing, allowing crew to move through the entire base without suiting up. Starbay is intentionally not in the middle of this network. It sits at the edge, between the habitat interior and the lunar surface, with a single tunnel connection inward to Starwash.

This placement is deliberate. Regolith contamination, pressure cycling, and operational noise (suit checks, equipment staging, crew prep) should not propagate through the rest of the base. Everything messy about EVA operations stays in the Starbay–Starwash pair.

[Stargarage](./stargarage) is the recommended module on the outward side of Starbay — a pressurised vehicle and equipment maintenance bay that connects via Startube to Starbay's outer-facing tunnel port. This places the full ingress chain in sequence: habitat network → Starwash → Starbay → Stargarage → lunar surface. Vehicles enter through Stargarage's own large vehicle airlock and never need to pass through Starbay's personnel airlock.

```
  Lunar surface
       │
  ┌────▼──────────────────────────────────────────┐
  │  STARGARAGE  (vehicle airlock, workshop bays)  │
  └────────────────────────────────┬──────────────┘
                                   │ pressurised tunnel
                             ┌─────▼──────┐
                             │  STARBAY   │
                             │  Outer airlock → Suit-up bay → Inner airlock  │
                             └────────────────────────────────┬──────────────┘
                                   │ pressurised tunnel
                             ┌─────▼──────┐
                             │  STARWASH  │
                             └─────┬──────┘
                                   │
                             habitat network
```

---

## Interior layout

**Outer airlock**
A double-door pressure vessel capable of cycling two suited crew members simultaneously. Interior volume accommodates full EVA suit bulk; floor is textured for grip in both 1/6g and pressurised suit operation. The outer door is mechanically interlocked against opening when the inner door is unsealed. Pressure equalisation takes approximately 90 seconds per cycle. Emergency manual operation from both sides.

**Suit-up bay**
The central zone of the module, between the two airlocks. This is the working heart of Starbay: suit storage racks for up to 8 EVA suits (hanging vertical, accessible from all sides), a suit donning bench with overhead assist harness for back-entry suits, a suit integrity check station with standardised leak-down and telemetry verification equipment, and a tool and equipment staging shelf for surface hardware taken on sorties.

All suit maintenance and repair at the component level happens here — seal replacements, glove swaps, helmet visor cleaning, PLSS recharge (oxygen and CO₂ scrubber cartridge replacement). The suit maintenance bench has good lighting, a magnification arm, and a parts cabinet with common consumables.

**Pre-breathe station**
Before donning a suit operating at sub-atmospheric pressure (as most EVA suits do, to maintain mobility), crew members must pre-breathe pure or enriched oxygen to purge dissolved nitrogen from the bloodstream and prevent decompression sickness. The pre-breathe station is a reclining chair with an integrated O₂ mask and a 2-hour protocol timer. A display shows base systems status during the wait, and the station is sized for two people simultaneously.

**Inner airlock / tunnel connection**
The inward-facing door connects to a pressurised tunnel lead directly to [Starwash](./starwash). This is not a bypass. All crew returning from EVA exit through this connection; there is no shortcut from the suit-up bay into the wider habitat without passing through Starwash decontamination first. The tunnel itself has a smooth floor and handholds, wide enough for a suited crew member to pass if needed.

**Vehicle reception hardpoint**
Starbay includes an external hardpoint sized for docking a pressurised rover or hopper at the outer face — allowing crew transfers to and from surface vehicles without exposure. The docking collar uses the same standard interface as the inter-module tunnel connectors, so any vehicle equipped with a compatible port can berth directly.

---

## Physical description

| Property | Value |
|----------|-------|
| Class | Infrastructure / Airlock |
| Terminal phase | Propulsive soft landing (own descent stage) |
| Airlock capacity | 2 suited crew per cycle |
| Pressure cycle time | ~90 seconds |
| Suit storage | 8 EVA suits (vertical rack) |
| Pre-breathe station | 2 positions, 2-hour O₂ protocol |
| PLSS recharge | O₂ refill + CO₂ scrubber swap on-site |
| Vehicle docking | 1 external hardpoint, standard tunnel collar interface |
| Tunnel connection | Single pressurised corridor to Starwash (mandatory decon path) |
| Power requirement | ~10 kWe (airlock cycling, lighting, suit telemetry, PLSS charging) |
| Tube ports | 2 × Startube-compatible tunnel ports (sealed on delivery; hatch operable from inside) — one faces habitat network, one faces Starwash |
