---
id: intro
title: Welcome to Luna Base Alpha
description: An introduction to the modular, Starship-compatible lunar base concept.
tags: [overview]
hide_donate: true
---

import DonateCta from '@site/src/components/Donate';
import { COPY } from '@site/src/donate';

# Welcome to Luna Base Alpha

**A modular base for the lunar south pole, built entirely on the Starship supply chain**

Luna Base Alpha is a first-generation surface infrastructure package designed around a single constraint: every component must fit inside, or attach to the outside of, a standard Starship. No custom heavy-lift vehicles, no bespoke logistics chain — just the vehicle that already exists, used systematically.

:::warning[Most figures here have not been checked yet]

A first pass over the site found real errors: wrong arithmetic, physics that does not hold, and pages that disagree. Every page is getting its own audit. Until a page has footnotes to its sources, treat its numbers as unverified. [Starox](./modules/starox) is the first page done.

You can help with your own time or your AI tool's: [pick a page to check](./contributing#help-check-the-pages).

:::

---

## The Starship-native approach

Starship is not just a rocket — it is a standard. Its 9-metre diameter cargo volume, its docking interfaces, and its refuelling architecture define a supply chain that is already in development. Luna Base Alpha treats that chain as fixed and designs everything else around it.

Each element of the base is a **Starboost Module**: a self-contained unit that fits the Starship form factor, lands autonomously, and connects to every other module through a common set of mechanical, power, and data interfaces. Modules can be sent ahead of a crew, checked out remotely, and held in a safe standby state indefinitely.

The result is a base that grows incrementally — one Starship flight at a time — without requiring a permanent crew presence to receive and commission new hardware.

---

## What "modular" means here

Modularity in Luna Base Alpha is not just a design philosophy — it is an operational strategy:

- **Any module can land anywhere** on the site footprint without waiting for others. Sequencing is flexible.
- **Failure of one module does not halt the base.** Redundant life-support, power, and comms paths are built into the catalogue from the start.
- **Capacity scales with demand.** A second Starhome can be added next to the first. A second Starpower unit doubles generation. There is no redesign, only addition.

---

## The catalogue

The [Module Catalogue](./modules/) lists every unit currently in the design set, from habitats and workshops to ISRU plants and heavy construction equipment. Modules are grouped by function — browse by category in the sidebar, or start with whichever system is most relevant to you.

---

## Economic model

A permanent base on the Moon is an extraordinary engineering undertaking. It also has to be economically justifiable over the decades it takes to build — no government or private programme sustains a multi-decade cost with no return.

Luna Base Alpha has two primary revenue drivers:

### Helium-3 for fusion

The Moon's regolith contains an estimated 1 million tonnes of helium-3, implanted over billions of years by the solar wind. ³He is the preferred fuel for deuterium–helium-3 fusion reactors because the reaction produces minimal neutron radiation, extending reactor lifetime and reducing shielding mass significantly compared to deuterium–tritium fusion. As terrestrial fusion moves from experimental to commercial (a process already underway in the mid-2020s with multiple funded private ventures approaching net energy production), demand for ³He as fuel will grow.

[Starhelium](./modules/starhelium) extracts ³He from regolith at scale; [Starfusion](./modules/starfusion) is the base's own experimental test reactor. ³He extracted on the Moon is returned to Earth via the [Starboost](./starboost) free-return trajectory at effectively no additional propellant cost — Starboost makes the transit anyway. The mass return cost is low; the market price of ³He is high. As the fusion market matures, this trade becomes the base's primary revenue stream.

### Lunar propellant depot — solar system gas station

Earth's gravity well is expensive to escape. Every kilogram of propellant carried from Earth to deep space costs enormously in launch mass. The Moon's escape velocity is 2.4 km/s against Earth's 11.2 km/s — launching propellant from lunar orbit to a Mars-bound trajectory costs a fraction of the ΔV that the same propellant would cost to launch from Earth.

Once [Starlox](./modules/starlox) and [Starmethane](./modules/starmethane) are producing methalox in quantity, the base can sell propellant to any mission that passes through the lunar system. Mars missions, asteroid mining operations, and deep-space commercial ventures all benefit from refuelling at the Moon rather than carrying all propellant from Earth. The [Pinwheel LLO station](./pinwheel) serves as the orbital propellant transfer point — missions rendezvous in LLO, take on propellant produced on the surface and lifted by Starhopper, and continue to their destination.

This propellant market operates in parallel with the [Starboost](./starboost) reusable vehicle network. The same Starboost fleet that delivers modules to the base is available for commercial deep-space payload delivery once the base's own build-out cadence allows spare capacity. Luna Base Alpha's logistics infrastructure becomes a commercial launch service.

### Lunar data center — off-planet colocation

The Moon is an exceptional host for data infrastructure, for reasons that invert terrestrial data center economics entirely. At a permanently illuminated south polar ridge, solar power is near-constant — no day/night cycling, no grid dependency. In vacuum, heat rejection is purely radiative: a 1,000 m² panel facing deep space dissipates ~850 kW of server heat with no coolant pumps, no chillers, no water. The 40–50% of energy that Earth data centers spend on cooling is simply not required.

[Starvault](./modules/starvault) deploys at Malapert Alpha — a ridge at 89°S with ~92% solar illumination and a persistent line-of-sight to Earth — as an independent commercial campus of buried, robotically maintained server vaults. It serves clients requiring off-planet archive (disaster recovery, sovereign data storage, scientific data, genomic sequences) and batch compute (AI training, climate modelling). The 1.3-second one-way Earth–Moon delay is not a limitation for these workloads; for clients requiring genuine physical separation from their primary data, it is the point.

Enterprise archive contracts run 5–10 years and generate predictable recurring revenue — making Starvault the most reliably cashflow-positive of the four base revenue streams, alongside He-3 exports, propellant depot sales, and water exports.

### Water exports — solar system consumable

Lunar polar permanently shadowed regions (PSRs) contain an estimated hundreds of millions to billions of tonnes of water ice, confirmed by LCROSS impact analysis and LRO neutron spectrometry. Shackleton crater's interior alone is estimated at ~600 million tonnes. That ice is an extraordinarily valuable resource not just for the base's own consumption but as an export commodity for every outpost, space station, and deep-space mission operating beyond Earth's atmosphere.

The ΔV argument is the same as for propellant: lifting water from the Moon to Gateway's near-rectilinear halo orbit costs roughly 1 km/s. Delivering the same kilogram of water from Earth's surface costs 9+ km/s. Water launched from lunar orbit is cheaper by an order of magnitude. At the prices that ISS and commercial station operators currently pay for resupply consumables, lunar water is highly competitive — and unlike He-3, it requires no future technology development. The market exists today.

Water is multi-use in orbit: drinking water for crew, electrolysis feedstock for oxygen (breathing) and hydrogen (propellant), radiation shielding (water is among the most effective shielding materials per kilogram and station modules can be double-walled with water-filled panels), and coolant for thermal management systems. A single delivery of lunar water serves several missions simultaneously.

[Starlox](./modules/starlox) extracts ice from PSRs; [Starwater](./modules/starwater) certifies and packages it; [Starhopper](./modules/starhopper) lifts certified water to [Pinwheel LLO](./pinwheel) for transfer to orbital clients. The infrastructure is the same as the propellant depot — water is simply another product flowing through the same logistics chain.

At export scale, [Starcannon](./modules/starcannon) — a 2 km electromagnetic mass driver — replaces Starhopper for bulk water delivery. It fires bare 1-tonne ice blocks on a ballistic arc to Pinwheel LLO, where a polyethylene catch net and water cushion tank absorb the arrival. No propellant per shot. The only operating cost is the solar electricity that charges its capacitor banks between shots. At 10,000 tonnes/year throughput, the per-tonne delivery cost is far below any rocket-based alternative.

### Structural metal exports — the Moon as factory

Every kilogram of structural metal launched from Earth costs thousands of dollars in launch mass. Lunar regolith is rich in the raw materials for two of the most useful structural metals: anorthosite (the dominant highland rock) is ~35% aluminum oxide, and ilmenite (a major mare mineral) yields iron and titanium when reduced for oxygen. [Starlox](./modules/starlox) runs this reduction process continuously for life support oxygen — the aluminum and iron are currently the waste stream.

[Starforge](./modules/starforge) converts that waste into structural product: I-beams, hollow tube sections, flat plate, angle iron, truss nodes, and wire. Within the base, local sections replace [Starquiver](./modules/starquiver) Earth deliveries for routine structural work. For external customers, the ΔV advantage is decisive: lifting a truss kit from the Moon to Pinwheel LLO costs 2.4 km/s; from Earth, 9+ km/s. Lunar-made trusses are cheaper to deliver to any cislunar or Mars destination than Earth-made equivalents — and they arrive without occupying Starboost payload capacity that is otherwise needed for crew and consumables.

The long-term implication is that the Moon becomes the construction yard for the solar system's early infrastructure: Pinwheel ring expansions, space-based solar power satellite frames, Mars surface base structural kits, and orbital propellant depot tankage — all manufactured from regolith that would otherwise remain inert at the bottom of a slag heap.

## Contribute

This catalogue is public. See [Contributing](./contributing) for how to add or revise modules, models, and docs.

<DonateCta line={COPY.more} />
