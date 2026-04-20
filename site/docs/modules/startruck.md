---
title: Startruck
description: Self-driving intra-base cart train — airport baggage-tractor model for moving crew and cargo through the Startube corridor network.
tags: [mobility]
---

# Startruck

**Class: Mobility / Intra-Base · Delivered inside [Stargarage](./stargarage) or as bundled cargo**

Startruck is a compact, fully autonomous electric drive unit that pulls a train of detachable flatbed carts through the pressurised Startube / module network. It is the primary intra-base logistics vehicle — modelled on the baggage tractor trains used on airport aprons. The drive unit carries 2 crew on a bench seat; cargo rides on one or more standardised carts hitched behind it. Individual carts uncouple and stay in place at destination modules while the Startruck returns for the next job.

Startruck is not a Stage 3 and carries no descent stage. Multiple units and flat-pack cart stacks arrive inside a [Stargarage](./stargarage) delivery or as cargo on a [Starhome](./starhome) or [Starmail](./starmail) flight.

---

## Concept

```
  STARTRUCK (self-driving)    CART 1            CART 2
  ┌────────────────┐     ┌────────────┐     ┌────────────┐
  │ bench (2 crew) │─────│  flatbed   │─────│  flatbed   │ ···
  │   drive unit   │     │  500 kg    │     │  500 kg    │
  └──┬──────────┬──┘     └──┬──────┬─┘     └──┬──────┬──┘
    ═╧═        ═╧═         ═╧═   ═╧═          ═╧═   ═╧═
```

The drive unit and every cart are open-sided — no pressure shells. The train operates entirely within the already-pressurised corridor network. Carts are sized to fit through every Startube hatch; a loaded cart unhitches and stays at its destination while the Startruck pulls the remaining train onward.

---

## Physical specification

| Property | Value |
|----------|-------|
| Drive unit width | ≤ 1.5 m (fits 2.4 m Startube corridor) |
| Drive unit + 1 cart height | ≤ 1.8 m (fits 2.2 m Startube ceiling with 400 mm clearance) |
| Cart footprint | 1.2 m × 0.8 m (fits through every hatch without disassembly) |
| Cart capacity | 500 kg per cart; stackable cargo up to 1.6 m high |
| Max train length | Drive unit + 4 carts (longer trains require Staroffice routing approval for corridor clearance) |
| Drive system | Four-wheel electric; zero-radius turn on the spot; carts are passive castors |
| Top speed | 6 km/h unloaded; 3 km/h with full train |
| Battery | Swappable LFP pack; 8 h operational range per charge |
| Autonomy | Fully self-driving with obstacle and crew detection; manual override joystick on armrest |
| Hitch | Automatic electromechanical coupler — carts attach and detach under software command without crew action |

---

## Corridor navigation

Startruck navigates the Startube network using:

- **Fiducial tags** at every hatch and every 2 m along tube walls — scanned by forward/aft cameras for position fix
- **LiDAR ring** on the drive unit for real-time obstacle detection; slows automatically if clearance drops below 200 mm
- **Base LAN** (via [Stardata](./stardata)) for route planning, multi-unit traffic arbitration, hatch pre-open requests, and cart inventory tracking

Route requests are submitted from any base terminal or voice-commanded by a seated crew member. Staroffice arbitrates conflicts and holds a train at a passing bay if two are on the same corridor segment. Cart locations are tracked in real time in the Stardata inventory system — any crew member can query where a given pallet or asset currently is.

---

## Cart types

| Cart | Description |
|------|-------------|
| **Flatbed** | Standard open deck; straps and tie-down rails; general cargo and equipment |
| **Pallet** | Standardised Starboost pallet interface; auto-locks to Starmail and Stargarage loading bays |
| **Stretcher** | Low-profile cart with locking stretcher cradle; used by [Starhospital](./starhospital) for patient moves through corridors |
| **Cryogen** | Insulated closed-top box for biological samples, medications, or small cryogenic containers |
| **Rack** | Open vertical rack for long items (pipes, conduit, structural extrusions) up to 2.4 m |

Carts are flat-packed for delivery and assembled in [Starworkshop](./starworkshop). Additional carts are manufacturable locally from aluminium extrusion stock delivered via [Starquiver](./starquiver).

---

## Charging

Startruck charges via the **open-source Tesla power port (NACS)**. Every designated Startruck bay in Stargarage, Starmail, and major corridor junctions carries a wall-mounted NACS inlet; the drive unit auto-docks its onboard NACS connector when it parks. Any crew member can also plug in using a standard NACS cable at any other base outlet.

- **Auto-dock charging** — drive unit pulls into bay, software-commanded connector seats into the wall inlet; no crew action required
- **Manual plug-in** — NACS socket on the drive unit's right flank; accessible to a standing crew member without tools
- **Charge rate** — base 48 V DC distribution provides up to 11 kW per outlet; battery swap (top-access slide-out LFP cassette) takes under 3 minutes in Stargarage if a full charge cycle cannot be waited for

Using NACS ensures Startruck shares charging infrastructure with any other NACS-compatible vehicles or equipment deployed to the base, and spares are sourced from the same supply chain.

---

## Fleet sizing

| Base size | Recommended fleet |
|-----------|------------------|
| Phase 1–2 (< 12 crew) | 1 Startruck · 4 carts |
| Phase 3 (50 crew, multi-cluster) | 4–6 Startrucks · 20+ carts |
| Phase 4+ (permanent settlement) | 1 Startruck per cluster + 2 spares; cart pool scaled to manifest throughput |


**Class: Mobility / Intra-Base · Delivered inside [Stargarage](./stargarage) or as bundled cargo**

Startruck is a compact, fully autonomous electric tug that pulls a train of detachable flatbed carts through the pressurised Startube / module network. It is the primary intra-base logistics vehicle — modelled on the baggage tractor trains used on airport aprons. The tug itself carries 2 crew on a bench seat; cargo rides on one or more standardised carts hitched behind it. Individual carts uncouple and stay in place at destination modules while the tug returns for the next job.

Startruck is not a Stage 3 and carries no descent stage. Multiple tug units and flat-pack cart stacks arrive inside a [Stargarage](./stargarage) delivery or as cargo on a [Starhome](./starhome) or [Starmail](./starmail) flight.

---

## Concept

```
  TUG (self-driving)          CART 1            CART 2
  ┌────────────────┐     ┌────────────┐     ┌────────────┐
  │ bench (2 crew) │─────│  flatbed   │─────│  flatbed   │ ···
  │   drive unit   │     │  500 kg    │     │  500 kg    │
  └──┬──────────┬──┘     └──┬──────┬─┘     └──┬──────┬──┘
    ═╧═        ═╧═         ═╧═   ═╧═          ═╧═   ═╧═
```

The tug and every cart are open-sided — no pressure shells. The train operates entirely within the already-pressurised corridor network. Carts are sized to fit through every Startube hatch; a loaded cart unhitches and stays at its destination while the tug pulls the remaining train onward.

---

## Physical specification

| Property | Value |
|----------|-------|
| Tug width | ≤ 1.5 m (fits 2.4 m Startube corridor) |
| Tug + 1 cart height | ≤ 1.8 m (fits 2.2 m Startube ceiling with 400 mm clearance) |
| Cart footprint | 1.2 m × 0.8 m (fits through every hatch without disassembly) |
| Cart capacity | 500 kg per cart; stackable cargo up to 1.6 m high |
| Max train length | Tug + 4 carts (longer trains require Staroffice routing approval for corridor clearance) |
| Drive system | Four-wheel electric tug; zero-radius turn on the spot; carts are passive castors |
| Top speed | 6 km/h unloaded; 3 km/h with full train |
| Battery | Swappable LFP pack; 8 h operational range per charge |
| Autonomy | Fully self-driving with obstacle and crew detection; manual override joystick on armrest |
| Hitch | Automatic electromechanical coupler — carts attach and detach under software command without crew action |

---

## Corridor navigation

Startruck navigates the Startube network using:

- **Fiducial tags** at every hatch and every 2 m along tube walls — scanned by forward/aft cameras for position fix
- **LiDAR ring** on the tug for real-time obstacle detection; slows automatically if clearance drops below 200 mm
- **Base LAN** (via [Stardata](./stardata)) for route planning, multi-unit traffic arbitration, hatch pre-open requests, and cart inventory tracking

Route requests are submitted from any base terminal or voice-commanded by a seated crew member. Staroffice arbitrates conflicts and holds a train at a passing bay if two are on the same corridor segment. Cart locations are tracked in real time in the Stardata inventory system — any crew member can query where a given pallet or asset currently is.

---

## Cart types

| Cart | Description |
|------|-------------|
| **Flatbed** | Standard open deck; straps and tie-down rails; general cargo and equipment |
| **Pallet** | Standardised Starboost pallet interface; auto-locks to Starmail and Stargarage loading bays |
| **Stretcher** | Low-profile cart with locking stretcher cradle; used by [Starhospital](./starhospital) for patient moves through corridors |
| **Cryogen** | Insulated closed-top box for biological samples, medications, or small cryogenic containers |
| **Rack** | Open vertical rack for long items (pipes, conduit, structural extrusions) up to 2.4 m |

Carts are flat-packed for delivery and assembled in [Starworkshop](./starworkshop). Additional carts are manufacturable locally from aluminium extrusion stock delivered via [Starquiver](./starquiver).

---

## Charging

The tug charges from:

1. **Floor inductive pads** — in designated bays in Stargarage, Starmail, and major corridor junctions; parks over pad and charges hands-free
2. **Wall socket** — standard 48 V DC socket; any crew member can plug in opportunistically

Battery swap takes under 3 minutes in Stargarage — top-access slide-out cassette.

---

## Fleet sizing

| Base size | Recommended fleet |
|-----------|------------------|
| Phase 1–2 (< 12 crew) | 1 tug · 4 carts |
| Phase 3 (50 crew, multi-cluster) | 4–6 tugs · 20+ carts |
| Phase 4+ (permanent settlement) | 1 tug per cluster + 2 spares; cart pool scaled to manifest throughput |


**Class: Mobility / Intra-Base · Delivered inside [Stargarage](./stargarage) or as bundled cargo**

Starfork is a compact, fully autonomous electric forklift designed for movement of crew and cargo inside the pressurised Startube / module network. It is the primary intra-base logistics vehicle — not a surface vehicle. It does not carry a descent stage and is not a Starboost Stage 3 in its own right; multiple units arrive folded inside a [Stargarage](./stargarage) delivery or as a dedicated cargo pallet inside a [Starhome](./starhome) or [Starmail](./starmail) flight.

---

## Concept

```
       ┌──────────────────────────────┐
       │         STARFORK             │
       │  ┌────────────────────────┐  │
       │  │  crew bench (2 seated) │  │
       │  └────────────────────────┘  │
       │         chassis         ║    │  ← mast + forks folded
       └──────┬───────────┬──────║────┘    vertically behind seats
             ═╧═         ═╧═    ║
                                ╚══ forks stowed upright
                                     (deploy forward on demand)
```

The cabin is open-sided — no pressure shell of its own. Starfork operates entirely within the already-pressurised corridor and module network. If an emergency depressurisation is called, crew abandon the vehicle and use the nearest module hatch; Starfork is expendable.

---

## Physical specification

| Property | Value |
|----------|-------|
| Overall width | ≤ 1.8 m (fits 2.4 m Startube corridor with 300 mm clearance each side) |
| Overall height | ≤ 2.0 m (mast stowed; fits 2.2 m Startube ceiling with 200 mm clearance) |
| Mast default position | Folded vertically behind crew bench; auto-deploys forward when a lift job is requested |
| Mast extended | up to 3.5 m lift height inside tall module bays (Stargarage, Starworkshop) |
| Payload capacity | 500 kg on forks; 2 seated crew on bench |
| Fork rotation | ±90° about vertical axis — allows side-loading in narrow corridors without turning the vehicle |
| Drive system | Four-wheel electric; zero-radius turn on the spot |
| Top speed | 6 km/h in corridors; 2 km/h under load with forks raised |
| Battery | Swappable LFP pack; charges from base 400 V AC supply via floor dock or wall socket; 8 h operational range per charge |
| Autonomy | Fully self-driving with obstacle and crew detection; manual override joystick on armrest |

---

## Corridor navigation

Starfork navigates the Startube network using a combination of:

- **Fiducial tags** stamped at every hatch and at every 2 m interval on tube walls — scanned by forward/aft cameras for position fix
- **LiDAR ring** for real-time obstacle detection and clearance monitoring (alerts crew and slows automatically if < 200 mm wall clearance)
- **Base LAN** (via [Stardata](./stardata)) for route planning, traffic coordination between multiple Starfork units, and hatch pre-open requests so hatches are auto-commanded open by Staroffice ahead of the vehicle

Route requests are submitted from any terminal on the base network or voice-commanded by a crew member seated on the vehicle. Staroffice arbitrates conflicting routes and holds one vehicle at a passing bay if two are on the same corridor segment.

---

## Fork operations

The telescoping mast and fork carriage support four modes:

| Mode | Description |
|------|-------------|
| **Transport** | Mast folded vertically behind the crew bench; forks point upward and tucked behind the seat backs — minimum forward profile for corridor transit and passing through hatches; auto-assumed whenever no lift job is active |
| **Rack load/unload** | Mast extended to required shelf height; ±90° fork rotation selects pallet orientation |
| **Personnel lift** | Fork carriage replaced with a personnel cage (rated 2 persons, 250 kg); crew access to overhead conduit runs or module ceiling fixtures without a separate scissor lift |
| **Stretcher assist** | Forks configured as a stretcher carrier — used by [Starhospital](./starhospital) team for patient moves through corridors too narrow for a standard gurney trolley |

---

## Charging and docking

Starfork charges from two sources:

1. **Floor inductive pads** — embedded in designated Starfork bays in Stargarage, Starmail, and major corridor junctions; vehicle parks over pad and charges hands-free
2. **Wall socket** — standard base-network 48 V DC socket; any crew member can plug in opportunistically

Battery swap (if available) takes under 3 minutes in Stargarage — the pack is a top-access slide-out cassette.

Starfork does not carry a Startube docking collar and is not a pressurised vehicle; it does not mate to module ports as a sealed unit. It passes through open hatches like any crew member.

---

## Fleet sizing

| Base size | Recommended fleet |
|-----------|------------------|
| Phase 1–2 (< 12 crew) | 1 unit |
| Phase 3 (50 crew, multi-cluster) | 4–6 units |
| Phase 4+ (permanent settlement) | 1 unit per cluster + 2 spares in Stargarage |

Additional units can be manufactured locally in [Starworkshop](./starworkshop) once the base has sufficient fabrication capacity — chassis is aluminium extrusion; motors, electronics, and battery packs arrive as spares via [Starquiver](./starquiver) and [Starmail](./starmail).
