---
title: Startube
description: Pressurised inter-module tunnel — a repurposed Falcon 9 second stage or purpose-built equivalent providing a walk-upright corridor with pre-routed cabling, plumbing, and removable 1 m² service panels.
tags: [habitat]
---

# Startube

**Class: Infrastructure / Tunnel · Delivered by [Starboost](../starboost)**

Startube is the pressurised corridor system connecting Starboost Modules into a single contiguous habitat network. Each unit is a full-length pressurised tube — a repurposed Falcon 9 second stage or a purpose-built equivalent of the same diameter — that lands horizontally between two modules and mates to their tunnel ports. The full mating sequence — positioning, mechanical docking, seal verification, utility connection, and hatch opening — is **entirely automatable** and requires no EVA. Crew inside an already-pressurised module never need to depressurise or exit to bring a new Startube or module onto the network.

---

## Why a Falcon 9 second stage

The Falcon 9 second stage is a 3.7 m outer diameter aluminium tank approximately 12 m long with an existing pressure vessel, flight-proven structure, and a well-characterised material stack. Hundreds are already in low Earth orbit or on re-entry trajectories. Repurposing them as tunnel sections provides:

- A free structural shell that has already survived launch loads
- Standardised outer dimensions for predictable interface tooling
- Sufficient inner clear bore (~3.5 m) for comfortable walk-upright, two-abreast passage
- Mass already in orbit — delivery to the Moon costs only the trans-lunar injection ΔV, not the launch mass fraction

Purpose-built Startube units use the same outer diameter and interface geometry so that tooling and hatches are interchangeable.

---

## Cross-section

```
         ┌─────────────────────────┐
        ╱   F9 cylinder (3.7 m OD)  ╲
       │  ┌───────────────────────┐  │
       │  │  2.4 m × 2.2 m        │  │
       │  │  rectangular liner    │  │  ← walk-upright corridor
       │  │                       │  │
       │  └───────────────────────┘  │
        ╲   ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲   ╱
         └──────────────────────────┘
              four curved triangular
              service pockets (corner gaps
              between rectangle and cylinder)
```

The rectangular inner liner — floor, two walls, ceiling — creates a 2.4 m wide × 2.2 m clear corridor. The four curved triangular voids between the liner corners and the cylindrical hull are the service runs. Every utility — power (HV and LV), data, water supply (A+B), grey water return (A+B), urine (A+B), macerated waste (A+B), air recirculation duct, thermal fluid — is routed in these pockets, never crossing the walkable floor or ceiling.

---

## Removable 1 m² service panels

All four faces of the rectangular liner are clad in flush-fit **1 m × 1 m removable panels** — composite sandwich, quarter-turn fasteners, no tools required. Any panel can be removed by one person in under a minute to expose the service runs behind it. Any metre of any utility run is accessible from the walkway without moving furniture, cutting walls, or disturbing adjacent systems.

Panel removal sequence for a service call:
1. Locate the metre-run containing the fault (fault logged to [Staroffice](./staroffice) maintenance system with tube-segment and panel-grid address)
2. Remove relevant 1 m² panel — set aside on the floor, it is sized to fit through every hatch without disassembly
3. Access, repair, or replace the service component
4. Refit panel — quarter-turn to lock

Floor panels carry a load rating of 500 kg/m² to support crew, equipment trolleys, and emergency stretcher movement.

---

## Module-side hatch system

Each Startube end carries a **pneumatic pressure cap** — a sealed flat plate that maintains tube internal pressure (or vacuum if delivered unpressurised) during transit and landing. It is retracted automatically by the collar actuator system once the seal test passes; no EVA action is required.

Each module has a **hatch on its tunnel port face** with a **motorised actuator** commandable by Staroffice over the network. The hatch is a pressure-bearing door with a viewing port, a pressure equalisation valve, a mechanical locking ring, and a position sensor. It can be operated in three ways:

1. **Automatic** — Staroffice commands open/close after verifying seal integrity and atmospheric equalisation; the normal mode during auto-mate
2. **Remote manual** — any authorised operator commands from Staroffice workstation
3. **Local manual** — mechanical handle operable from inside the pressurised module; crew fallback if network or actuator fails

The hatch is **never opened until the pressure-decay test on the docking seal has passed and atmospheric equalisation is confirmed** — this logic is enforced in both the Staroffice sequencer and a hardwired interlock on the hatch actuator circuit.

This means a Startube can be installed onto a live, occupied, pressurised module at any time with no EVA, no base-wide depressurisation, and no evacuation of the connected module.

---

## Service run layout (four pockets)

| Pocket | Contents |
|--------|----------|
| Bottom-left (floor/wall corner) | High-voltage power bus (DC backbone); power monitoring conduit |
| Bottom-right (floor/wall corner) | Low-voltage power + data (fibre + copper); sensor wiring |
| Top-left (wall/ceiling corner) | **Fresh water A+B** (highest position; furthest from waste); thermal fluid supply |
| Top-right (wall/ceiling corner) | Grey water A+B; urine A+B; macerated waste A+B (lowest); air recirculation duct; thermal fluid return |

This assignment is fixed across all Startube segments — any segment can be spliced onto any other without rerouting, and any trade contractor working in any segment knows exactly which pocket holds which system.

---

## Telescoping end collars

Each Startube end is fitted with a **telescoping docking collar** that can extend up to **3 m beyond the tube body**. The collar rides on a rack-and-pinion linear actuator driven by a brushless DC motor (operable under EVA or by remote command from Staroffice). Extension speed is approximately 50 mm/s — full stroke in about one minute.

The face of the collar carries the full integrated interface bundle:

- 5-connector Cam-Lock power group (L1, L2, L3, N, PE)
- 8-coupling fluid header (A+B legs for fresh water, grey water, urine, macerated waste)
- Hybrid network connector (50-contact Centronics + 2-strand fiber)

All three interface groups are mounted on a **±75 mm floating plate** backed by four spring-loaded alignment pins. When the collar face contacts the module port face, the pins seat into corresponding blind-holes on the module, absorbing lateral landing error and pulling the floating plate into register before the connectors mate. The collar then locks to the module flange via a motorised ring clamp — the same action that seals the pressure joint.

When the collar is retracted and no port is mated, the fluid coupling group on the collar face is protected by a **motorised dust cover** that closes automatically and a **trace heater** that keeps coupling bodies above 0 °C. The cover opens automatically as the collar begins to extend toward a target port.

**Auto-mate sequence (fully automated, no EVA required):**
```
  1. Startube lands on deployable legs; Stardozer (robotic)
     nudges it to within collar reach of the target module port
     (~3 m); Staroffice coordinates positioning via
     Stardozer's nav system

  2. Staroffice detects module beacon; commands collar
     extension toward the module port face (~50 mm/s)

  3. Alignment pins seat in module blind-holes; floating
     plate self-registers; motorised ring clamp engages —
     mechanical bond and pressure seal complete

  4. Automated pressure-decay test on annular seal (~90 s);
     pass/fail reported to Staroffice

  5. Power, fluid, and network connectors live
     (mated with the collar face in step 3)

  6. Staroffice commands pneumatic pressure cap retraction
     on the tube end

  7. Staroffice verifies atmospheric equalisation across
     the hatch pressure-equalisation valve, then commands
     motorised hatch open — tube joins the pressurised
     network with no crew action

  8. Far-end module or next Startube segment follows
     the same sequence
```

If a module lands outside collar reach (> 3 m), a short Startube segment is deployed conventionally to bridge the gap before auto-mate completes the last connection.

---

## Vehicle docking

The Startube docking port is not exclusive to static modules and tube segments. Any **sealed-cabin vehicle** equipped with a compatible docking collar — a pressurised rover, a Starhopper crew capsule, a cargo transfer vehicle, or a future surface shuttle — can auto-mate with any compatible port on any module in the base.

The mechanics are identical to module-to-module mating: the vehicle presents a compatible collar face, alignment pins seat, the ring clamp engages, the seal test runs, and the hatch opens — all under Staroffice coordination. The vehicle crew transfers directly into the base pressurised network without suiting up.

Because the collar face carries the full integrated interface bundle, a mated vehicle automatically gains access to all three service layers — subject to Stardata permissions:

| Service | Vehicle benefit |
|---------|----------------|
| **Power (Cam-Lock)** | Vehicle battery or fuel-cell bank charges from the base 400 V AC three-phase supply while mated; charge rate is managed by the vehicle's onboard BMS negotiating with the module's breaker panel; a dedicated MCB on the module side protects the base circuit |
| **Fluid** | Potable water tanks topped up from the fresh water line; grey water and urine discharged to the corresponding base lines; macerated waste pumped out if the vehicle carries a holding tank; thermal fluid exchange possible for vehicles with active thermal loops |
| **Network** | Vehicle computer joins the base LAN via the hybrid Centronics/fiber connector; Staroffice can push mission data, nav updates, and software patches; vehicle telemetry is archived to Stardata |

A vehicle can therefore arrive with depleted batteries and empty water tanks, mate, and depart fully recharged and resupplied — entirely without crew leaving their seats if the docking is vehicle-initiated and all permits are pre-authorised.

**Mate permissions** are managed centrally by [Stardata](./stardata). Every port on every module has an access-control entry in Stardata's docking registry. Before any collar extension or hatch-open command is issued, Staroffice queries Stardata for:

| Check | Purpose |
|-------|---------|
| Port enabled | Confirms the port is not locked out for maintenance or emergency isolation |
| Vehicle identity | Beacon-verified; vehicles carry a cryptographically signed ID token |
| Vehicle class permission | Not all vehicles are permitted to dock with all module types (e.g. cargo vehicles may be restricted from hospital or Stargov ports) |
| Atmospheric compatibility | Verifies the vehicle atmosphere is within safe mixing range before hatch open |
| Crew authorisation (optional) | Specific ports (command, medical, security) can require individual crew credentials |

Stardata returns a permit or a denial with a reason code. A denial blocks the Staroffice sequencer at the permit-check step — the collar will not extend. Permits are time-limited and logged immutably. Emergency override is available to the base commander from the Staroffice workstation and is also logged.

---

## Lengths and configurations

| Variant | Length | Use |
|---------|--------|-----|
| Short | 3 m | Direct module-to-module at contact distance |
| Standard | 12 m | Default (one F9 stage body) |
| Long | 24 m | Two units bolted in series; spans a road or vehicle path |
| Elbow | 12 m + 90° junction body | Corner connections; junction body is a separate cast/printed node piece |
| T-junction | Junction body only | Three-way split; installed between standard segments |

---

## Physical description

| Property | Value |
|----------|-------|
| Class | Infrastructure / Tunnel |
| Terminal phase | Horizontal landing on deployable legs; Stardozer (robotic) positions to alignment under Staroffice coordination |
| Outer diameter | 3.7 m (F9-compatible) |
| Inner corridor | 2.4 m wide × 2.2 m clear height (rectangular liner) |
| Length (standard unit) | ~12 m |
| Service panel size | 1 m × 1 m, quarter-turn fasteners, no tools |
| Floor load rating | 500 kg/m² |
| Hatch type | Module-side pressure door; motorised actuator (Staroffice-commanded); manual override from inside |
| Hatch clear opening | 2.0 m × 1.8 m (suits, stretchers, equipment pallets) |
| Pressure cap | Factory-installed both ends; pneumatically retracted after collar auto-mate |
| Collar extension | Rack-and-pinion, brushless DC motor; 0–3 m stroke; ~50 mm/s |
| Collar float | ±75 mm on 4 spring-loaded alignment pins; self-registering to module port |
| Tube ports per module | 2 standard (modules arrive with 2 tunnel ports sealed shut) |
