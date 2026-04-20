---
title: Stardig
description: Robotic regolith excavation machine — digs the vertical pits required for Starburrow placement and supports general below-grade excavation across the base.
tags: [construction]
---

# Stardig

**Class: Utility / Excavation · Delivered by [Starboost](../starboost)**

Stardig is a purpose-built robotic excavation machine delivered to the lunar surface to prepare sites for [Starburrow](./starburrow) placement and any other below-grade earthworks the base requires. Its primary task is cutting and removing a vertical cylindrical pit into the regolith to accept a Starburrow hull, but it is a general excavation asset — trench cutting, foundation levelling, subsurface tunnel roughing, and regolith mining operations all fall within its capability.

Stardig is not a pressurised module and carries no crew volume. It is a heavy robotic machine that deploys from its descent stage and operates under remote or autonomous control via [Stardata](./stardata).

---

## Primary task: Starburrow pit preparation

A Starburrow module requires a precisely dimensioned vertical pit:

- **Diameter**: slightly larger than Starburrow hull OD — typically hull OD + 300–500 mm clearance for lowering
- **Depth**: module height minus the exposed top collar — typically 10–18 m depending on Starburrow variant
- **Base condition**: levelled and compacted to bear the module's landed mass

Stardig excavates this pit before Starburrow arrives on-site. The excavated spoil is deposited in a ring around the pit perimeter, ready for [Stardozer](./stardozer) to push back in as backfill once Starburrow is lowered into position.

---

## Excavation method

Lunar regolith varies from loose fine-grained top layer (0–2 m) to cohesive compacted regolith and possible fractured basalt at depth. Stardig uses a **rotary drum cutter** primary head — a horizontal-axis drum with carbide picks operating at the base of the shaft — combined with a **vertical auger spoil lifter** to bring cuttings to the surface.

```
         surface
   ══════╪════════  regolith
         │  ↑ auger lifts spoil to surface
         │
         │  ← spoil lifter / auger column (telescoping)
         │
   ┌─────▼──────┐
   │ rotary drum │  ← carbide picks; cuts cylindrical face
   │   cutter   │     at the base of the shaft
   └────────────┘
```

For hard basalt or impact melt rock at depth, a **percussive assist mode** can be engaged — the drum head operates with superimposed axial hammering to fragment the hardened face before rotation carries material away.

Water or gas jet assist is not used — no consumable fluid required, consistent with the arid lunar environment.

---

## Machine layout

Stardig arrives as a compact folded unit within its Starboost descent stage. After touchdown it self-deploys: outrigger stabiliser arms extend, the main boom unfolds, and the cutter head assembly lowers to the ground. The machine does not reposition itself after deployment — it cuts the pit directly beneath its frame.

| Feature | Description |
|---------|------------|
| Stabiliser footprint | Wide outrigger base spanning ~14–16 m; spans the completed pit without falling in |
| Main boom | Telescoping vertical column carrying the auger/spoil lifter; extends as the pit deepens |
| Cutter head | Rotary drum cutter on pivoting arm at base of boom; carbide picks, replaceable on-surface |
| Spoil management | Auger lifts cuttings to surface; conveyor belt deposits spoil in ring around pit |
| Drive | Electric; powered from base grid via trailing cable, or from onboard battery pack during initial ops |
| Control | Autonomous operation with operator supervision via Stardata; teleoperation from Earth or base |
| Lighting | LED ring around the boom at multiple depths for camera coverage into the pit |

---

## Operational sequence for a Starburrow pit

```
  1. Stardig lands and self-deploys outriggers over target site
  2. Survey pass: downward LIDAR maps surface grade; Stardata sets cut depth
  3. Loose top layer (0–2 m): rapid auger removal
  4. Compacted mid-layer (2–10 m): rotary drum at reduced rate; spoil lifted continuously
  5. Rock layer (if present, >10 m): percussive assist engaged
  6. Target depth reached: base is levelled by horizontal drum sweep passes
  7. Spoil ring verified by Stardata survey; Stardig holds position as standby crane assist
  8. Stardozer lowers Starburrow into pit using cable drum
  9. Backfill: Stardozer pushes spoil ring back into the annular gap around Starburrow hull
 10. Stardig boom retracts; machine repositions (crawls on outriggers) to next task site
```

---

## Secondary uses

Once the primary Starburrow pit is complete, Stardig remains on the surface as a general excavation asset:

| Task | Notes |
|------|-------|
| Additional Starburrow pits | Systematic pit preparation as the base expands |
| Subsurface tunnel roughing | Opens a rough trench for prefabricated tunnel sections to be laid below grade |
| Foundation levelling | Grades and levels pad areas for module landing; removes boulders |
| Regolith mining for ISRU | Feeds [Starcrete](./starcrete) or [Stardozer](./stardozer) with raw regolith at depth (below surface contamination) |
| Cable / pipe trench cutting | Narrow-head attachment cuts shallow trenches for buried utility runs |
| Emergency damage assessment | Camera-equipped boom inspects subsurface damage or anomalies after seismic events |

---

## Physical description

| Property | Value |
|----------|-------|
| Class | Utility / Excavation |
| Terminal phase | Propulsive soft landing on own descent stage |
| Pressurisation | None — robotic machine |
| Deployed footprint | ~14–16 m outrigger span |
| Maximum pit depth | ~20 m (standard boom extension) |
| Pit diameter | Up to ~12 m (cutter head sweep) |
| Primary cutter | Rotary drum with carbide picks; percussive assist for rock |
| Spoil handling | Integral auger + surface conveyor; ring deposit around pit |
| Power | Base grid (trailing cable) or onboard battery (~8-hour autonomous operation) |
| Control | Autonomous + teleoperation via [Stardata](./stardata) |
| Crew requirement | None for routine operation; EVA inspection access to surface-exposed components |
