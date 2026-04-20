---
title: Starburrow
description: Subterranean base hub module — buried in a regolith pit by Stardig; top collar sits at surface level as a multi-port dock for surface-level modules.
tags: [habitat]
---

# Starburrow

**Class: Infrastructure / Subterranean Hub · Delivered by [Starboost](../starboost)**

Starburrow is a pressurised cylindrical module designed to be buried vertically in a regolith pit excavated by [Stardig](./stardig). With its top collar sitting approximately at lunar surface level, Starburrow provides maximum passive radiation shielding from the surrounding regolith on all sides and below, while exposing only its docking ring to the surface. Other modules — habitats, labs, utility units — dock at the top collar and extend across the surface above it, where their exposed upper portions are then covered by regolith dumped by [Stardozer](./stardozer) or enclosed under a [Startent](./startent).

The result is a base architecture where the primary connective hub is underground by default, and every directly-connected surface module gains shielding from the moment its lower end is mated to Starburrow's top.

---

## Concept

```
   Lunar surface  ══════════╦══════╦══════╦══════════════════
                            │ mod  │ mod  │ mod   ← surface modules
                            │  A   │  B   │  C     (covered by regolith
                ┌───────────┴──────┴──────┴──────────┐ or Startent)
                │         DOCK COLLAR (top)           │  ← at surface level
                ├─────────────────────────────────────┤
                │                                     │
                │         STARBURROW                  │
                │         (pressurised)               │  ← below surface
                │                                     │
                │   central hub volume + airlocks     │
                │   + service connections              │
                │                                     │
   ─ ─ ─ ─ ─ ─ ┤  ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─  │  regolith walls
                │                                     │  on all sides
                └─────────────────────────────────────┘
                         (buried base / floor)
```

---

## Delivery and placement

Starburrow cannot land directly into its final position — it arrives as a standard Starboost payload, touching down on the surface near the prepared pit. The deployment sequence is:

1. **[Stardig](./stardig) excavates the pit** — diameter slightly larger than Starburrow's hull, depth equal to module height minus the exposed collar
2. **Starburrow lands adjacent to the pit** — standard propulsive touchdown on a cleared pad
3. **[Stardozer](./stardozer) lowers Starburrow into the pit** — using its cable drum and a spreader bar attachment; in lunar gravity (~1.62 m/s²) the lowering force for a 20–30 t module is equivalent to ~3–5 t on Earth, within Stardozer's cable capacity
4. **Regolith is backfilled around the sides** — Stardozer pushes the excavated spoil back against the hull, compacting it until only the top collar is exposed
5. **Tunnel sleeves are mated at top dock ports** — surface modules already positioned around the pit are connected via short pressurised tunnel segments

---

## Top dock collar

The top collar is Starburrow's primary interface. It is a reinforced ring structure flush with the surface, carrying multiple docking ports around its circumference. Each port is a standard Starboost Module docking interface, accepting a pressurised tunnel sleeve to any adjacent surface module.

| Collar port count | ~4–8 (depending on Starburrow variant) |
|---|---|
| Port orientation | Radial (horizontal), spaced evenly around the collar ring |
| Port type | Standard pressurised tunnel collar; same spec as inter-module tunnels |
| Central hatch | Vertical hatch in the collar deck giving direct surface access to the interior (for cargo lowering, emergency egress) |
| Utility feedthroughs | Power, fibre, water, and gas lines route through the collar to surface modules |

---

## Interior layout

The pressurised interior functions as the connective hub volume of the underground segment of the base. It is not optimised as a workspace on its own — it is a junction, a junction with significant floor space that accrues naturally from the module diameter.

Typical interior allocation:

| Zone | Use |
|------|-----|
| Central aisle | Access corridor between all dock tunnel entries |
| Utility chase | Wall-mounted power distribution, LAN, plumbing, gas manifolds |
| Emergency shelter | Interior volume doubles as hardened refuge during SEP storm — surrounded by regolith on all sides |
| Storage | Shelved wall sections for consumables, spare parts, tools |
| Airlock (optional) | A dedicated small pressure airlock into the pit wall for subsurface access if tunnels are extended downward |

---

## Radiation shielding advantage

The chief value of the buried configuration is passive total-body radiation shielding requiring no active systems and no added mass:

| Direction | Shielding source |
|-----------|----------------|
| Below | Undisturbed regolith bedrock |
| All sides | Backfilled regolith, ≥1 m thick |
| Above (connected modules) | Regolith covering on surface module upper portions + Startent water-wall (if deployed) |
| Galactic cosmic rays (GCR) | Attenuated by regolith column in all directions except directly overhead through connected module |

A crew member resting inside Starburrow receives substantially lower whole-body dose than a crew member in a surface module covered only by a thin hull — with no power consumption and no active system to fail.

---

## Base network topology

Starburrow enables a **hub-and-spoke** base layout where Starburrow is the underground hub and surface modules are the spokes:

```
        [Starhome]   [Starlab]
             \           /
              \         /
   [Stardata]──[STARBURROW]──[Starbano]
              /         \
             /           \
        [Starbay]   [Stargarden]
```

Each spoke module sits on the surface directly adjacent to the Starburrow collar. Its lower end is coupled via tunnel to a dock port; its exposed upper body is then covered with regolith berm or enclosed under Startent. The underground hub is always connected; surface modules can be added incrementally as the base expands.

Multiple Starburrow units can be linked by horizontal subsurface tunnels for very large bases.

---

## Physical description

| Property | Value |
|----------|-------|
| Class | Infrastructure / Subterranean Hub |
| Delivered by | [Starboost](../starboost) + positioned by [Stardig](./stardig) + [Stardozer](./stardozer) |
| Terminal phase | Standard propulsive soft landing adjacent to prepared pit; lowered into pit by Stardozer |
| Pressurisation | Full — standard base atmosphere; integral life support connections |
| Burial depth | Full hull depth below surface; top collar at surface grade |
| Dock ports | 4–8 pressurised tunnel ports around top collar |
| Radiation shielding | Passive regolith on all sides and below; no active systems |
| Primary power | Base grid connection via collar utility feedthrough |
| Construction dependency | Requires [Stardig](./stardig) pit prior to placement |
