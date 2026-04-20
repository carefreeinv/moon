---
title: Stargarage
description: Pressurised vehicle and drone maintenance bay adjacent to Starbay — rover servicing, EVA suit deep maintenance, and drone ops in a regolith-present environment using hermetic suits and PAPR respirators.
tags: [mobility, work]
---

# Stargarage

**Class: Infrastructure / Garage · Delivered by [Starboost](../starboost)**

Stargarage is the pressurised vehicle bay adjacent to [Starbay](./starbay). It is where rovers are serviced between traversals, drones are recharged and repaired, and EVA suits receive deep maintenance beyond the consumable swaps done in Starbay.

Stargarage is at full atmospheric pressure but it is not a clean environment. Vehicles that roll in bring regolith with them; the air carries suspended lunar dust. Crew working inside wear **hermetic coverall suits and powered air-purifying respirators (PAPR)** with P100/HEPA filtration. This is far less burden than a full EVA suit — five-minute donning, full hand dexterity, no pre-breathe — while managing the one hazard actually present: airborne regolith. Work that requires a clean bench, precision machining, electronics assembly, or bare hands goes to [Starworkshop](./starworkshop) via the habitat network, not here.

---

## Why a pressurised vehicle bay

Working on rovers and drones in a vacuum suit is a severe constraint:
- Complex fasteners, drivetrain work, and vehicle diagnostics demand ungloved dexterity
- Lubricants, greases, and solvents require temperature stability that vacuum cannot provide
- Diagnostic equipment and laptop interfaces are not vacuum-rated
- Battery packs, fuel cells, and pressurised gas systems require controlled-environment handling
- EVA time is a constrained resource; routine vehicle maintenance should not consume it

Pressurising the bay removes all of these constraints. Herm suits and PAPR address the actual hazard — airborne regolith — at a fraction of the EVA suit burden.

---

## Pressurisation concept and dust management

Stargarage operates at full base atmospheric pressure (nominally 101 kPa / sea-level equivalent, or matching whatever reduced-nitrogen mixture the base runs). The module is re-pressurised after each vehicle entry event. Dust from incoming vehicles becomes airborne during entry and for some time after, then settles out.

**Air handling strategy:**
- High-volume HEPA filtration units run continuously during and after vehicle entry, drawing settling dust into filter banks
- Airflow is directed from the crew workspace area toward the vehicle bay floor (not across the workspace), minimising transport of coarse particles
- After a major vehicle ingress, a **one-hour settling protocol** is observed before crew enter without PAPR (though PAPR use in the vehicle bay zone is recommended at all times regardless)
- Filtered air returns to base recirculation via [Starbano](./starbano) after a HEPA pre-filter stage to protect the main life support filters

**Hermetic suit and PAPR station:**
At the internal corridor entrance from Starbay, a suit rack holds six hermetic coverall sets and six PAPR units with spare filter cartridges. The hermetic coverall is a fully-sealed positive-pressure garment — no gap at wrists, neck, or ankles — that prevents regolith from reaching skin. The PAPR provides a continuous overpressure of filtered air inside the hood, ensuring no unfiltered inhalation even if the hood seal is imperfect. Donning takes approximately five minutes. Doffing is done at the same station before re-entering the Starbay tunnel, and suits are shaken out into a floor duct that routes to the regolith sump.

---

## Interior layout

```
  Lunar surface
       │
  ┌────▼────────────────────────────────────────────────────┐
  │  VEHICLE AIRLOCK  (5.5 m wide × 4 m tall, 3 m deep)    │
  └────────────────────────┬────────────────────────────────┘
                           │ (inner vehicle door)
  ┌────────────────────────────────────────────────────────────┐
  │  VEHICLE BAY            │           DRONE BAY             │
  │  ┌────────────────┐     │     ┌────────────────────────┐  │
  │  │ Rover/vehicle  │     │     │ Drone racks (12+)      │  │
  │  │ parking        │     │     │ Charging stations      │  │
  │  │ 3 × tie-down   │     │     │ Inspection bench       │  │
  │  │ pads           │     │     │ Small drone hatch      │  │
  │  └───────┬────────┘     │     └────────────────────────┘  │
  │  Overhead crane rail ───┘                                 │
  ├───────────────────────────────────────────────────────────┤
  │  INNER END                                                │
  │  ┌─────────────────────────────┐  ┌─────────────────────┐ │
  │  │ EVA suit workshop           │  │ Field-repair shelf  │ │
  │  │ (seals, visor, glove rebuilds│  │ (vice + basic tools │ │
  │  │  pressure test rig)         │  │  for vehicle fixes  │ │
  │  └─────────────────────────────┘  │  in situ; precision │ │
  │                                   │  work → Starworkshop│ │
  │                                   └─────────────────────┘ │
  └────────────────────────────────┬──────────────────────────┘
                                   │ Startube
                             ┌─────▼──────┐
                             │  STARBAY   │
                             └─────┬──────┘
                                   │ Startube
                             habitat network
```

**Vehicle airlock**
The outer face of Stargarage is a full-width vehicle airlock — 5.5 m interior width and approximately 4 m clear height — large enough to admit a pressurised rover, unpressurised utility cart, or a Stardozer implement attachment. The airlock floor is smooth-polished regolith-hardened concrete (from Starcrete) to allow wheeled vehicles to roll through cleanly. Cycle time at this scale is approximately 4 minutes, limited by the volume of the lock chamber. The outer doors are motorised and operable manually from either side.

During entry, the lock cycles with the vehicle inside; suspension dust that was electrostatically adhered to the vehicle is partly shaken loose during the pressure change. A vacuum phase is included at mid-cycle specifically to loosen dust before repressurisation — exploiting the pressure differential to strip dust from surfaces before it re-settles in the workshop.

**Vehicle bay**
Three floor tie-down pads with standardised anchor interfaces accommodate multiple vehicles simultaneously. An overhead rail crane (rated 2 t, full-span bridge) allows heavy lifting — removing a drivetrain, swapping a battery pack, extracting a reactor canister from Starhopper — without lifting jigs or additional crew. Charging pedestals at each pad provide three-phase power, data, and coolant loop connections for pressurised rovers; DC fast-charge posts serve unpressurised vehicles. A basic fluids station provides water, pneumatic air, and cryogenic nitrogen for tyre inflation or component testing.

**Drone bay**
A dedicated zone along the interior wall holds up to 12 drone frame sizes from small survey quadcopters up to medium cargo drones. Each position has a fixed charging cradle, data uplink for firmware updates and telemetry download, and an articulated inspection arm overhead. A smaller drone launch hatch in the outer wall (distinct from the main vehicle airlock) allows small drones to be deployed and recovered without cycling the full vehicle airlock — reducing dust ingress and cycle time for frequent survey sorties.

**Suit workshop**
The primary location for deep EVA suit maintenance that cannot be done safely in the Starbay environment: seal replacements, visor recoating, glove rebuilds, PLSS teardown, and helmet inspection under magnification. Overflow EVA suit storage holds up to 4 suits beyond Starbay's primary rack. A dedicated vacuum bell test rig can pull suit seals to ½ atm for leak verification after any repair.

**Field-repair shelf**
A steel-topped shelf with a heavy vice and a basic socket/fastener set for mechanical fixes that must happen while the vehicle is on the pad — a snapped bracket, a stripped bolt, a wheel-hub swap. For anything requiring precision, clean surfaces, or ungloved electronics work, the component is removed and taken to [Starworkshop](./starworkshop) through the habitat network. The boundary is intentional: Stargarage handles dirty, structural, vehicle-scale work; Starworkshop handles everything finer.

**Herm suit and PAPR station**
At the Startube connection from Starbay, a rack of six hermetic coverall sets in crew sizes and six PAPR units greets anyone entering Stargarage. The station is in the pressurised corridor before the inner workshop entrance, so donning happens before entering the dusty zone. Digital inventory tracks PAPR filter cartridge hours; replacement schedule is managed through [Staroffice](./staroffice).

---

## Variants

Stargarage delivers as a standard Starship-diameter module. Because the internal layout is a single large open bay (unlike habitat modules with multiple partitioned rooms), the main operational difference between deployments is unit count:

| Configuration | Description |
|---------------|-------------|
| **Single unit** | Standard 3-pad rover bay + drone bay + suit workshop + field-repair shelf; handles a base fleet of up to 3 surface vehicles |
| **Tandem pair** | Two Stargarage units connected side-by-side via a shared internal pass-through; vehicle airlock on each outer face; doubles capacity and allows heavy-lift crane span across both bays |
| **Drone-only fit-out** | Full module re-racked for drone operations: 40+ drone positions, dedicated flight-test table, RF antenna farm in roof; used at a drone-heavy forward base |

---

## Physical description

| Property | Value |
|----------|-------|
| Class | Infrastructure / Garage |
| Terminal phase | Propulsive soft landing (own descent stage) |
| Pressurisation | Full atmospheric (same as habitat network); regolith-present environment |
| Required PPE | Hermetic coverall + PAPR (P100/HEPA) at all times in vehicle/drone bay; optional after 1-hour settled + confirmed HEPA cycle in suit workshop zone |
| Vehicle airlock | 5.5 m wide × 4 m tall; ~4-minute cycle; vacuum mid-cycle dust strip |
| Overhead crane | 2 t bridge crane, full bay span |
| Rover capacity | 3 vehicles simultaneously (standard unit) |
| Drone capacity | 12 positions standard; 40+ drone-fit variant |
| Charging | DC fast-charge + 3-phase AC at each pad |
| Herm suit station | 6 hermetic coveralls + 6 PAPR units; filter hours tracked via Staroffice |
| Dust management | Continuous HEPA filtration; 1-hour settling protocol; floor sump to Starbano/Starcrete drain |
| Suit workshop | Deep EVA suit maintenance + pressure test rig (½ atm vacuum bell) |
| Precision/fab work | Not performed here — remove component and bring to Starworkshop |
| Power requirement | ~30 kWe (HVAC, crane, charging, lighting, HEPA) |
| Tunnel connection | Startube inward to Starbay; vehicle airlock faces lunar surface |
| Tube ports | 2 × Startube-compatible tunnel ports (sealed on delivery; hatch operable from inside) |
