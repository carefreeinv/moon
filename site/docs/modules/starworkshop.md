---
title: Starworkshop
description: Clean pressurised fabrication workshop on the habitat network — metalworking, CNC machining, additive manufacturing, electronics assembly, and general fabrication with no anti-regolith PPE required.
tags: [work]
---

# Starworkshop

**Class: Infrastructure / Workshop · Delivered by [Starboost](../starboost)**

Starworkshop is the base's general fabrication facility — a clean, fully pressurised module on the main habitat network where crew can work in normal attire. No suit, no respirator, no donning protocol. If something needs to be machined, printed, welded, assembled, reversed-engineered, or repaired at the component level, it happens here.

The module sits on the habitat-network side of the base, connected via Startube like any other habitat module. It is the destination for any component removed from [Stargarage](./stargarage) that requires precision work, electronics handling, or a dust-free surface. It is also where the base manufactures replacement parts, tooling, and custom hardware from raw stock — reducing the resupply tail for physical goods over time.

---

## Why a dedicated workshop

A permanent base is not a short-duration expedition. Equipment fails, wears, and needs modification. Spacecraft-grade components designed for one operational lifetime begin to need life extension. Novel problems appear that cannot be solved with spare parts shipped from Earth — because those parts are on a nine-day minimum transit and the resupply manifest is already full.

The answer is local manufacturing capability. A lathe, a mill, a 3D printer, and a decent electronics bench can produce or repair a surprising fraction of the hardware a lunar base depends on. The alternative — waiting for Earth resupply every time a bearing wears or a PCB cracks — is not viable for a permanent presence.

Starworkshop also serves crew beyond the strict maintenance function. Custom tooling for science experiments, adapters for medical equipment, replacement hardware for habitat fixtures, jigs for construction tasks: fabrication is a continuous background activity of a functioning base, not a periodic emergency response.

---

## Interior layout

```
  ┌────────────────────────────────────────────────────────────┐
  │  METALWORKING ZONE         │  ADDITIVE MANUFACTURING ZONE  │
  │  ┌──────────────────────┐  │  ┌────────────────────────┐   │
  │  │ Lathe                │  │  │ FDM printers (×3)      │   │
  │  │ Vertical mill        │  │  │ Resin (MSLA) printer   │   │
  │  │ Bench drill press    │  │  │ Metal SLM printer      │   │
  │  │ Belt grinder         │  │  │ Filament/resin stores  │   │
  │  └──────────────────────┘  │  │ Post-process bench     │   │
  │                            │  └────────────────────────┘   │
  ├────────────────────────────┼───────────────────────────────┤
  │  WELDING & FORMING ZONE    │  ELECTRONICS ZONE             │
  │  ┌──────────────────────┐  │  ┌────────────────────────┐   │
  │  │ MIG/TIG welder       │  │  │ ESD benches ×2         │   │
  │  │ Extraction booth     │  │  │ Oscilloscope, analyser │   │
  │  │ Angle grinder        │  │  │ Soldering + reflow     │   │
  │  │ Sheet-metal folder   │  │  │ PCB mill / exposure    │   │
  │  │ Hydraulic press      │  │  │ Component storage      │   │
  │  └──────────────────────┘  │  └────────────────────────┘   │
  ├────────────────────────────┴───────────────────────────────┤
  │  MATERIALS STORE + TOOL CRIB                               │
  │  Metal stock (bar, sheet, tube); polymer rod/sheet;        │
  │  fastener cabinets; calibrated tool sets                   │
  └────────────────────────────────┬───────────────────────────┘
                                   │ Startube
                             habitat network
```

**Metalworking zone**
A manual engine lathe (300 mm swing, 600 mm between centres) and a vertical knee mill cover the majority of turned and milled parts a base is likely to need: shafts, bushings, flanges, brackets, custom fasteners, and seal seats. A bench drill press handles hole work below the mill's practical range. A belt grinder with interchangeable platens handles deburring, edge prep, and finishing. All machines are on vibration-isolating mounts — 1/6g does not eliminate vibration modes, it changes them.

The zone is separated from the rest of the module by a low partition with a swing door, containing swarf and cutting fluid mist. A dedicated ventilation extract runs in this zone only; air is filtered before returning to the main recirculation.

**Additive manufacturing zone**
Three FDM (fused deposition) printers handle polymer printing — one large-format (500 × 500 × 600 mm), two mid-size for concurrent smaller jobs. An MSLA resin printer handles high-resolution parts: dental models for [Starcare](./starcare), surgical templates for [Starhospital](./starhospital), optical mounts, detailed tooling. A metal SLM (selective laser melting) printer produces structural metal parts from stainless, titanium, or inconel powder — critical for replacement hardware that must survive thermal cycling or mechanical load. Post-processing bench handles support removal, sanding, and thread-tap work on printed parts.

Consumable feedstocks (filament spools, resin cartridges, metal powder) are stored in sealed humidity- and contamination-controlled cabinets. Resupply mass is modest compared to carrying finished spare parts; a kilogram of titanium powder replaces several kilograms of pre-made parts across multiple failure modes.

**Welding and forming zone**
MIG and TIG welders cover structural weld repair and fabrication from aluminium, stainless, and mild steel. The welder station is inside a dedicated extraction booth — a three-sided enclosure with a powered draw fan pulling fume-laden air through a multi-stage filter (coarse particulate → activated carbon → HEPA) before return to the module atmosphere. The hydraulic press (10-tonne) handles press-fit assembly, bearing insertion, and sheet forming. A bench-top brake folder and shear process thin sheet-metal work: brackets, enclosures, and duct patches. An angle grinder on a bench-mount arm handles cut-off and heavy surface grinding.

**Electronics zone**
Two ESD-matted benches with wrist-strap monitoring handle all board-level electronics work. A dual-channel oscilloscope, logic analyser, protocol decoder, and bench power supply (0–30 V, 0–10 A) cover diagnostic and bring-up tasks. Two soldering stations and a reflow oven handle component-level repair and assembly. A small CNC PCB mill produces one- and two-layer boards from copper-clad stock for one-off interfaces, sensor breakouts, and replacement controller boards — eliminating the lead time for simple PCBs. Component storage occupies a wall of pull-out drawers: passives, ICs, connectors, and board assemblies organised by system (power, comms, motor control, sensors).

**Materials store and tool crib**
Raw material stock is held in labelled vertical slots along one wall: metal bar, tube, and sheet stock in aluminium, stainless 316, and titanium; polymer rod and sheet in PTFE, HDPE, and nylon; structural fibre roll stock. A fastener cabinet with metric hardware from M2 through M20 covers the majority of make-or-buy fastener needs. The tool crib holds two complete sets of calibrated hand tools (torque wrenches, spanners, hex keys, strap wrenches) on shadow boards for instant missing-tool identification, plus specialised tooling (thread gauges, bore gauges, surface plates, angle blocks) for inspection and setup tasks.

---

## Relationship with Stargarage

The boundary between Starworkshop and [Stargarage](./stargarage) is defined by environment, not function:

| Work type | Location | Reason |
|-----------|----------|--------|
| Vehicle/drivetrain structural repair | Stargarage | Vehicle is on the pad; work is rough, fast, dusty |
| Bearing replacement in lathe | Starworkshop | Requires clean surface, press fit, precision |
| EVA suit seal swap (consumable) | Starbay | Quick, clean, consumable protocol |
| EVA suit seal machining / replacement gasket | Starworkshop | Precision turned part, clean bench required |
| Drone frame weld repair | Stargarage | Frame is large; weld is structural; drone is dirty |
| Drone flight controller board rework | Starworkshop | ESD bench, soldering, clean |
| Rover battery replacement | Stargarage | Swap at pad under herm suit |
| Battery management board fault diagnosis | Starworkshop | Bench power, oscilloscope, clean hands |

The normal workflow: remove the component in Stargarage (in herm suit), bag it, bring it through the Startube to the habitat network, enter Starworkshop in normal attire, do the work, return the component through the same path.

---

## Physical description

| Property | Value |
|----------|-------|
| Class | Infrastructure / Workshop |
| Terminal phase | Propulsive soft landing (own descent stage) |
| Pressurisation | Full atmospheric; clean environment; no PPE required beyond standard work attire |
| Metalworking | Manual lathe, vertical knee mill, bench drill press, belt grinder |
| Additive manufacturing | 3 × FDM (large + mid-size), 1 × MSLA resin, 1 × metal SLM |
| Welding | MIG + TIG in extraction booth; hydraulic press; sheet-metal folder and shear |
| Electronics | 2 × ESD benches, oscilloscope, logic analyser, soldering + reflow, PCB CNC mill |
| Materials store | Metal bar/sheet/tube (Al, SS316, Ti); polymer rod/sheet; fastener cabinet M2–M20 |
| Ventilation | Machining zone extract (filtered return); welding fume extraction booth (multi-stage filter) |
| Power requirement | ~25 kWe (machine tools, SLM printer, HVAC, lighting, electronics benches) |
| Tube ports | 2 × Startube-compatible tunnel ports (sealed on delivery; hatch operable from inside) |
