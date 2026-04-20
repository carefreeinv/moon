---
title: Stardata
description: Base IT operations module — hardened server infrastructure, communications routing, telemetry archiving, and secure inter-module networking for a lunar base.
tags: [work]
---

# Stardata

**Class: Infrastructure / IT · Delivered by [Starboost](../starboost)**

Stardata is the central computing and communications spine of a lunar base. It provides the server hardware, network switching, data storage, telemetry archiving, inter-base radio relay management, and Earth uplink coordination that all other modules depend on. Without a dedicated, hardened IT node, base operations are forced to distribute critical software across ad-hoc hardware in habitat modules — fragile, unaudited, and difficult to maintain. Stardata consolidates that function into a single, purpose-designed unit.

The module is **fully pressurised** — crew can enter in normal base attire, work at server racks without a suit, and spend extended time on maintenance tasks. Easy hands-on access to hardware is the primary reason for pressurisation: swapping drives, reseating cards, tracing cables, and diagnosing faults are all impractical in a pressure suit. Thermal management, radiation hardening, and power redundancy are its other primary engineering concerns.

---

## Why a dedicated IT module

A functioning base generates and depends on continuous data:

- Life support sensor telemetry across every pressurised module
- ISRU process control loops (Starlox, Starmethane, Starcrete, Starpotash)
- Power grid monitoring and load balancing (Starpower, Starfusion, Starheater)
- Crew health and EVA status records
- Navigation and positioning for Stardozer, Starhopper, and surface vehicles
- Earth–Moon communications scheduling and link-budget management
- Security sensor feeds from Starguard units
- Autonomous module control during crew sleep or emergency evacuation

Running all of this on laptops in a habitat is not a long-term operational posture. Stardata provides a permanent, radiation-tolerant, thermally managed compute and storage substrate that outlasts any individual crew rotation.

---

## Architecture

```
   ┌──────────────────────────────────────────────────────────┐
   │  STARDATA MODULE                                         │
   │                                                          │
   │  ┌─────────────┐   ┌─────────────┐   ┌───────────────┐  │
   │  │  Compute    │   │  Storage    │   │  Comms rack   │  │
   │  │  cluster    │   │  array      │   │               │  │
   │  │  (rad-hard  │   │  (tiered:   │   │  Earth uplink │  │
   │  │   CPUs +    │   │  NVMe fast  │   │  inter-base   │  │
   │  │   FPGAs)    │   │  + tape     │   │  laser/RF     │  │
   │  │             │   │  archive)   │   │  relay mgmt   │  │
   │  └──────┬──────┘   └──────┬──────┘   └──────┬────────┘  │
   │         │                 │                 │           │
   │         └─────────────────┴─────────────────┘           │
   │                           │                             │
   │                    [base LAN switch]                    │
   │                           │                             │
   └───────────────────────────┼─────────────────────────────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
         [Starbay]        [Starhome]        [Starlox /
          sensor           life              ISRU modules]
          feeds            support
```

The base LAN uses a shielded fibre backbone run through pressurised tunnel conduit between modules. Wireless fallback (short-range UHF mesh) covers surface vehicles and EVA suit uplinks. Stardata's switching fabric presents a single logical network to all connected modules.

---

## Compute and storage

| Subsystem | Specification |
|-----------|--------------|
| Primary compute | Radiation-tolerant COTS server nodes (SpaceVPX or equivalent); multi-core CPUs with ECC RAM |
| FPGA layer | Real-time deterministic process control and sensor aggregation, isolated from general OS |
| Fast storage | NVMe SSD array; triply-redundant RAID; holds active telemetry, OS images, and control databases |
| Archive storage | Tape or optical archive for mission records, crew medical data, and construction logs; radiation-resistant media |
| OS | Hardened Linux with read-only root partition; configuration managed via version-controlled manifest |
| Redundancy | Hot-standby secondary compute cluster; fails over in &lt;30 s on primary node failure |

---

## Communications infrastructure

Stardata is the base's sole Earth uplink management node. It schedules transmission windows against the DSN or commercial relay constellation, queues outbound data by priority class, and buffers inbound Earth traffic for distribution to crew terminals.

| Link | Medium | Role |
|------|--------|------|
| Earth uplink / downlink | High-gain parabolic dish (mounted on module exterior) | Primary mission data, crew communications, software update delivery |
| Inter-base relay | Laser or directional RF via Starpower mast co-ordination | Links distant bases or relay sites beyond the horizon |
| Intra-base backbone | Shielded fibre in tunnel conduit | Low-latency, high-bandwidth module interconnect |
| Surface/EVA mesh | UHF short-range mesh nodes | Suit telemetry, Stardozer comms, vehicle navigation |

All Earth-facing communications are authenticated and encrypted. Ground control access to base systems requires multi-factor verification stored in Stardata's hardware security module (HSM).

---

## Radiation and thermal hardening

The lunar surface is a hostile environment for electronics: no magnetic field, no atmosphere, high-energy particle flux, and wide thermal swings. Stardata addresses this directly:

- **Radiation**: primary compute nodes use radiation-tolerant parts rated to ≥100 krad(Si); SRAM is scrubbed on a 1-second cycle; FPGA bitstreams are triple-modular-redundant (TMR)
- **Thermal**: the module body is buried under ≥0.5 m of regolith berm (applied by [Stardozer](./stardozer)) to leverage the Moon's stable sub-surface temperature (~250 K); waste heat is rejected through a small radiator panel on the unburied face
- **Electrostatic**: all external connectors and cable penetrations include transient voltage suppression; the module frame is ground-bonded to a buried rod anchor

---

## Maintenance access

Stardata's pressurised interior is connected to the base tunnel network via a standard docking collar, allowing crew to enter and exit without suiting up. The interior layout places all server racks along the walls with a central aisle wide enough for two people to work simultaneously. All rack units use hot-plug drive bays, slide-out compute nodes, and front-accessible cable management. A full hardware replacement — swapping a failed node, reseating memory, or re-running a fibre run — can be completed comfortably in shirt-sleeves in minutes rather than the hours a suited EVA would require.

The pressurised environment also benefits the hardware itself: convective air cooling is practical, reducing dependence on conduction-only or radiative thermal paths that constrain rack density in unpressurised designs.

---

## Physical description

| Property | Value |
|----------|-------|
| Class | Infrastructure / IT |
| Terminal phase | Propulsive soft landing (own descent stage) |
| Pressurisation | Full — standard base atmosphere; connected to tunnel network via docking collar |
| Primary power | ~15–30 kWe continuous (from base grid via [Starpower](./starpower) / [Starfusion](./starfusion)) |
| UPS | Internal battery bank; 4-hour full-load runtime on grid loss |
| Regolith burial | Yes — sides and top covered ≥0.5 m after landing; radiator panel on unburied face |
| Crew interface | Walk-in access via pressurised tunnel; full rack-level maintenance in normal attire |
| Uplink antenna | Deployable 1.2–2.4 m parabolic dish on articulated mount, erected after landing |

---

## Role in base operations

Stardata lands with the first permanent infrastructure wave, immediately after power (Starpower) and life support (Starbay, Starhome) are established. No base can sustain autonomous operations — let alone support a crew through the 14-day lunar night — without a reliable compute substrate that is not tied to a single laptop or a module that might be temporarily depressurised. Stardata is that substrate.

Stardata also serves as the **docking permissions authority** for the base. Every Startube port on every module is registered in Stardata's docking registry. Before any collar extension or hatch-open command is issued by Staroffice, the sequencer queries Stardata for a time-limited permit — verified against port status, vehicle identity (cryptographically signed beacon), vehicle class, atmospheric compatibility, and, for sensitive modules, individual crew credentials. Denials are returned with a reason code; all permit grants and denials are logged immutably. This applies equally to static module-to-module mating, Startube segment additions, and sealed-cabin vehicle dockings.
