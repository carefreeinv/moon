---
title: Starfusion
description: Experimental helium-3 fusion reactor module for high-density baseline power generation and fusion technology demonstration on the lunar surface.
tags: [power]
---

# Starfusion

**Class: Power (Experimental) · Delivered by [Starboost](../starboost)**

Starfusion is a Stage 3 experimental fusion reactor module. It receives **helium-3 (³He)** fuel produced by [Starhelium](./starhelium) and uses it in a **³He + deuterium (D)** or **³He + ³He** fusion reaction to generate electrical power. The module serves as both a **technology demonstrator** and a **baseline power augmentation** source for the lunar base, operating alongside the solar [Starpower](./starpower) array to provide power continuity during the 14-day lunar night.

Fusion at this scale remains experimental — the module is designed with the expectation of iterative hardware upgrade and does not carry the base's primary power responsibility.

---

## Fusion reactions

Starfusion targets the **³He + D** reaction for first-generation operation, with a long-term goal of pure **³He + ³He**:

| Mode | Reaction | Energy output | Neutron output | Status |
|------|----------|--------------|----------------|--------|
| Gen 1 | ³He + D → ⁴He (3.67 MeV) + p (14.7 MeV) | 18.37 MeV | ~5% (D–D side) | Target for first ignition |
| Gen 2 | ³He + ³He → ⁴He + 2p | 12.86 MeV total | Zero | Requires higher plasma temp |

The ³He + D reaction produces a high-energy proton as the primary product. Unlike D–T fusion, **most of the energy is carried by a charged particle (proton)** rather than a neutron — enabling **direct energy conversion** via electrostatic decelerator or inductive pickup, bypassing the thermal cycle entirely and raising theoretical wall-plug efficiency substantially above steam-turbine limits.

The ~5% neutron output (from the D–D side reaction) necessitates modest shielding — far less than a D–T or fission reactor.

---

## Reactor concept

Starfusion uses a **compact magnetic confinement** approach — a field-reversed configuration (FRC) or compact tokamak variant chosen for its cylindrical geometry, which suits a Starship-diameter module well. The exact confinement architecture is treated as a variable parameter pending technology selection at deployment time.

```
   ┌──────────────────────────────────────────────────────────┐
   │  Fuel store (cryogenic ³He + D tanks)                   │
   │  ┌─────────────────────────────────────────────────┐    │
   │  │  Plasma chamber (vacuum vessel)                 │    │
   │  │                                                 │    │
   │  │   ³He + D ──► [plasma at 10⁸ – 10⁹ K] ──► p + ⁴He │    │
   │  │                     │                           │    │
   │  │                Magnetic coils                   │    │
   │  └────────────────┬────────────────────────────────┘    │
   │                   │  energy output                      │
   │         ┌─────────┴──────────┐                         │
   │         │                    │                         │
   │    Direct conversion    Thermal recovery               │
   │    (proton kinetics)    (for ⁴He + neutron fraction)  │
   │         │                    │                         │
   │         └─────────┬──────────┘                         │
   │                   ▼                                     │
   │            Power conditioning                           │
   │            → base DC bus                                │
   └──────────────────────────────────────────────────────────┘
```

### Direct energy conversion

The high-energy proton beam from ³He+D fusion is directed into an **electrostatic decelerator** — a series of charged grids that slow the proton and recover its kinetic energy as electrical current directly. This is the key efficiency advantage of aneutronic fusion: the energy does not have to pass through a boiler → turbine → generator chain. Theoretical conversion efficiencies of 70–90% are proposed in the literature versus ~35% for thermal cycles.

---

## Shielding

The residual neutron flux from the D–D side reaction requires a shielding layer around the plasma vessel. On the Moon, a **regolith-packed bermed enclosure** is the most practical approach:

```
   Surface plan view

   ┌──────────────────────────────────────────┐
   │  Regolith berm (1–2 m thick)             │
   │  ┌──────────────────────────────────┐    │
   │  │                                  │    │
   │  │   Starfusion reactor vessel      │    │
   │  │                                  │    │
   │  └──────────────────────────────────┘    │
   │                                          │
   │  Power and coolant tunnels exit          │
   │  horizontally through berm              │
   └──────────────────────────────────────────┘
```

The berm is constructed by [Stardozer](./stardozer) before Starfusion is brought online. Regolith is an effective neutron moderator at the flux levels expected from this scale of reactor.

---

## Fuel consumption and power output

Values below are indicative design targets, not guaranteed performance. Fusion engineering margins are large at this stage.

| Parameter | Gen 1 target |
|-----------|-------------|
| Thermal power | 1–10 MW |
| Wall-plug electrical output (direct conversion) | 0.7–7 MW (est. 70% efficiency) |
| Continuous night operation | Yes — fuel store sufficient for 14-day lunar night |
| ³He consumption at 1 MW thermal | ~0.1–0.2 g/day |
| D consumption | ~0.05 g/day (deuterium from water electrolysis) |
| ³He store per module | ~50–100 g (supplied by [Starhelium](./starhelium) stockpile) |
| Operational autonomy on stored fuel | Several months at low power |

---

## Deuterium source

Deuterium is abundant in lunar water ice at natural isotopic ratio (~155 ppm D/H). [Starmirror](./starmirror)-sourced water is electrolysed; the hydrogen stream is passed through a **palladium membrane or cryogenic distillation column** to separate deuterium. The base produces its own D fuel from ISRU water — no Earth delivery required at operating scale.

---

## Experimental status and upgrade path

| Generation | Configuration | Milestone |
|------------|--------------|-----------|
| Gen 0 | Non-burning plasma — magnetic confinement only | Demonstrate plasma stability, measure confinement time |
| Gen 1 | ³He + D ignition — net energy target Q > 1 | First lunar fusion burn; direct conversion demonstration |
| Gen 2 | ³He + ³He — zero neutron | Full aneutronic operation; eliminate shielding berm |
| Gen 3 | Multi-module array | Scale to 10s of MW; begin ³He export economics study |

Each generation represents a hardware upgrade to the same base station footprint. The pressure vessel and power conditioning unit are designed for in-place swap of the plasma chamber insert.

---

## Integration with other modules

| Module | Integration |
|--------|-------------|
| [Starhelium](./starhelium) | Primary ³He fuel supply |
| [Starpower](./starpower) | Complementary power source; Starfusion covers lunar night, Starpower covers lunar day; combined grid provides continuous baseline |
| [Starmirror](./starmirror) | Water source for deuterium extraction via electrolysis |
| [Stardozer](./stardozer) | Constructs regolith berm shielding before reactor startup |
| [Starhome](./starhome) | Reactor located minimum 500 m from pressurised habitats during Gen 0–1 testing |

---

## Design notes

| Property | Notes |
|----------|-------|
| Terminal phase | Standard propulsive descent to prepared pad |
| Confinement type | FRC or compact tokamak — architecture TBD at deployment |
| Plasma vessel | Double-walled stainless/Inconel vacuum vessel; demountable coil sets |
| Coolant | Closed-loop helium gas coolant for thermal recovery fraction |
| Control | Fully automated plasma control system; crew do not operate reactor directly |
| Failure mode | Plasma quench is the natural failure mode — fusion stops immediately if confinement is lost; no runaway possible |
| Radiation monitoring | Neutron dosimeters at 50 m, 200 m, 500 m radii; base alert if flux exceeds threshold |
| Tube ports | N/A — sited minimum 500 m from habitat cluster; connects via power and coolant conduit only |
