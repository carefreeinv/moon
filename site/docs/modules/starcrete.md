---
title: Starcrete
description: Geopolymer concrete production module — processes bare lunar regolith and water into structural concrete for foundations, landing pads, blast berms, and pressurised liners.
tags: [isru, construction]
---

# Starcrete

**Class: Construction / ISRU · Delivered by [Starboost](../starboost)**

Starcrete is a mobile regolith processing and concrete production module. It accepts raw lunar soil as feedstock, combines it with water and an alkaline activator, and outputs geopolymer slurry that can be pumped directly into forms, sprayed onto surfaces, or pressed into bricks. The resulting material is structurally comparable to medium-strength terrestrial concrete, radiation-attenuating, vacuum-stable, and produced almost entirely from in-situ resources.

---

## Why geopolymer, not Portland cement

Portland cement requires calcium carbonate calcination — a process that produces CaCO₃ → CaO + CO₂ at 1450 °C. Calcium carbonate is scarce on the Moon. Portland cement is not a viable in-situ material.

Geopolymer concrete requires none of this. The binding reaction is an alkaline activation of aluminosilicates already abundant in lunar regolith — anorthite (CaAl₂Si₂O₈), plagioclase, and pyroxenes — using an alkali hydroxide solution as the activator. The Moon is roughly 20% Al₂O₃ and 45% SiO₂ by mass. The feedstocks are everywhere underfoot.

The activator — potassium hydroxide (KOH) solution — is produced in-situ by [Starpotash](./starpotash). Water is supplied by base life support or from polar ice via [Starlox](./starlox) process lines.

---

## Process flow

```
Regolith (excavated by Stardozer)
        │
        ▼
  Jaw crusher + ball mill  ──→  Particle size <75 µm (fine powder)
        │
        ▼
  Mixing chamber  ◄──────────── KOH solution (from Starpotash)
        │           ◄──────────── Water (from base supply)
        ▼
  Geopolymer slurry  (workable for ~45–90 min at lunar surface temperature)
        │
        ├──────► Brick press  ──────►  Pre-cast bricks (cure 6–24 h)
        │
        ├──────► Pump + hose  ──────►  Cast-in-place forms, tunnel liners
        │
        └──────► Spray nozzle  ─────►  Shotcrete application (berms, pad surfaces)
```

Curing is accelerated by the vacuum environment — lower water vapour pressure promotes geopolymerisation at ambient temperature without special equipment. Finished material reaches 20–40 MPa compressive strength within 72 hours. With basalt fibre reinforcement (melt-spun on-site from basaltic regolith), tensile capacity increases significantly.

---

## Primary construction targets

| Application | Form | Notes |
|------------|------|-------|
| Landing pad surface | Cast in-place slab + shotcrete topping | Prevents catastrophic regolith blow-out under descending engines; top priority for any base site |
| Module foundation pads | Pre-cast slab + levelling fill | Distributes load from habitat modules; prevents differential settlement |
| Radiation shielding berms | Poured-and-packed earthworks | 1–2 m thick geopolymer berm ≈ 50 cm of water equivalent shielding |
| Tunnel wall liners | Spray + form system | Seals excavated tunnel sections; provides structural hoop strength |
| Blast walls | Cast in-place or pre-cast panel | Isolates propellant storage and reactor modules from habitation zone |
| Brick stockpile | Pressed bricks | General-purpose masonry for walls, partitions, ad-hoc shielding |

---

## Physical description

| Property | Value |
|----------|-------|
| Class | Construction / ISRU |
| Terminal phase | Propulsive soft landing (own descent stage) |
| Feedstock | Lunar regolith (any mare or highland composition) |
| Activator | KOH solution from [Starpotash](./starpotash) |
| Water input | ~80–120 L per tonne of finished concrete |
| Output rate | ~30 t/day of slurry at full operation (≈ 15 m³/day) |
| Power requirement | ~40 kWe (milling dominant; mixer and pump ~10 kWe) |
| Mobility | Tracked chassis; tow cable from [Stardozer](./stardozer) for repositioning |
| Curing time | 6–24 h for bricks; 48–72 h for structural pours |
| Tube ports | N/A — unpressurised processing plant; connects to base via external service lines only |

---

## Role in base construction sequence

Starcrete lands after the first excavation passes by [Stardozer](./stardozer) and as soon as the base requires a permanent landing pad. Unimproved regolith under a landing Starboost throws plumes of electrostatically charged dust that contaminate solar panels, clog airlocks, and abrade seals across the entire base. A hardened pad stops this immediately.

Beyond the pad, Starcrete enables a construction capability that is otherwise impossible to import: mass. Radiation shielding requires thickness. Thickness requires material. The Moon provides more regolith per square metre than any conceivable resupply mission could ship — Starcrete turns that abundance into structural protection.
