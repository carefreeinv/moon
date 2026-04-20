---
title: Starmail
description: Shipping operations module — inbound cargo receiving, manifest management, outbound packaging, and logistics coordination for a lunar base.
tags: [work]
---

# Starmail

**Class: Logistics / Shipping Operations · Delivered by [Starboost](../starboost)**

Starmail is the logistics hub of a lunar base — the pressurised operations centre responsible for receiving inbound shipments, verifying manifests, inventorying contents, routing cargo to the correct module, and staging outbound return payloads. As base activity scales up, the volume and complexity of cargo flowing in and out grows rapidly. Without a dedicated logistics node, manifests live on crew laptops, cargo sits unsorted after landing, and critical items get lost in the shuffle between deliveries. Starmail provides the physical workspace, software systems, and standardised procedures to keep the supply chain coherent.

---

## Inbound operations

Every Starboost delivery generates a cargo manifest transmitted to Stardata ahead of arrival. Starmail's operations team — or its automated systems during unmanned phases — receives that manifest, crosschecks it against base requirements lists, and prepares receiving procedures before the module lands.

After a delivery lands and its cargo is accessible:

1. **Physical receipt** — crew or robotic handlers move items from the landed module to Starmail's receiving bay
2. **Manifest verification** — each item is scanned against the electronic manifest; discrepancies are logged and reported to Earth
3. **Condition check** — visual and functional inspection; damaged items are documented with photo record stored on Stardata
4. **Inventory entry** — items are added to the base inventory database with module location, quantity, and expiry (where applicable)
5. **Routing** — items are labelled and move to their destination module (medical supplies to Starlab, food to Stargarden, structural stock to the yard, etc.)

High-value or sensitive items (medical, cryptographic hardware, precision instruments) route through a dedicated secure receipt area with logged access.

---

## Outbound operations

Outbound cargo — samples, failed hardware, medical waste, data archives on physical media, crew personal effects — must be packaged, manifested, and staged for the next available return vehicle. Starmail manages this process:

- **Packaging station** — worktables, foam-cut packing stock, vacuum-sealable bags, heat sealer, and label printer; crew package return items here in a systematic, documented way
- **Outbound manifest generation** — each outbound shipment gets a full manifest uploaded to Stardata and transmitted to Earth logistics well before departure
- **Return vehicle staging** — packaged outbound cargo is held in Starmail's staging area until a return Starboost or dedicated sample-return vehicle is ready to receive it
- **Chain of custody** — all sample containers are logged with origin crew member, collection date, and collection site; unbroken chain of custody from surface collection to Earth laboratory is mandatory for scientific validity

---

## Inventory management system

Starmail operates the base's canonical inventory database, hosted on [Stardata](./stardata). Every item on the base — from a spare O-ring to a replacement compute node — has an entry:

| Field | Content |
|-------|---------|
| Item ID | Unique barcode / QR code assigned at Starmail receipt |
| Description | Part name, part number, manufacturer |
| Location | Module, rack, bin identifier |
| Quantity | Unit count or mass; updated on issue |
| Delivery date | Arrived with which Starboost flight |
| Expiry / shelf life | Flagged for consumables and medical items |
| Status | In stock / issued / consumed / returned / lost |

Crew can query the inventory from any terminal connected to the base LAN. Starmail operators run a weekly audit cycle, physically spot-checking a random sample of inventory items to catch errors in the database before they create operational surprises.

---

## Cargo coordination with specialised modules

| Cargo type | Coordination |
|-----------|-------------|
| Long structural stock | Coordinates with [Starquiver](./starquiver) manifests; routes items to construction yard |
| Propellants | Defers to [Starlox](./starlox) / [Starmethane](./starmethane) ops for quantities; Starmail handles manifest only |
| Food and biology consumables | Routes to [Stargarden](./stargarden); tracks expiry |
| Medical and pharmaceutical | Segregated secure storage; access logged; coordinates with base medical officer |
| IT hardware | Routes to [Stardata](./stardata) for intake and verification before deployment |
| Science samples (outbound) | Logged with unbroken custody chain; packaged to mission-specific protocols |

---

## Starship direct-connect arm

The early-base method for inbound cargo — moving items EVA-style across the surface from a landed Starship to Starmail — is slow, labour-intensive, and exposes crew and cargo to the lunar environment. The eventual solution is a **direct-connect pressurised arm**: a telescoping, articulating tube arm mounted on Starmail's exterior that can extend to reach a full-size landed Starship on the adjacent pad, mate with its cargo bay hatch, and form a sealed pressurised passage between the two vehicles.

Once mated, crew walk directly from Starmail into the Starship cargo hold in shirtsleeves. Cargo moves on a tracked internal conveyor running the length of the arm. No EVA, no suit, no regolith contamination on cargo, no exposure of sensitive items to vacuum or thermal cycling on the surface.

```
                        ┌──────────────┐
                        │   STARSHIP   │
                        │  cargo hold  │
                        │              │
                        │  hatch ──────┼──┐
                        └──────────────┘  │
                                          │  arm mates to
   ┌────────────────────────────┐         │  Starship hatch
   │  STARMAIL                  │         │
   │                            ◄─────────┘
   │  [receiving bay]  ◄══════════ pressurised arm (telescoping)
   │                            │  cargo conveyor inside
   └────────────────────────────┘
```

The arm is designed to accommodate the dimensional and positional variability of a landed Starship:

- **Telescoping reach** — extends 20–50 m to bridge the distance from Starmail to the landing pad; sections collapse into Starmail's exterior when not in use
- **Articulated joints** — two or three pivot joints allow the arm to compensate for imprecise Starship landing position (several metres of lateral tolerance) and any tilt on uneven ground
- **Pressurised collar + docking seal** — the arm tip carries a flexible docking collar that mates against Starship's cargo hatch surround; an inflatable seal forms the pressure boundary; standard atmosphere on both sides before the hatch is opened
- **Internal conveyor** — a roller-belt conveyor runs the full length of the arm interior; cargo loaded at the Starship end rides the belt to the Starmail receiving bay with minimal manual handling
- **Retract and stow** — when not docked, the arm retracts fully and the tip cap seals; the arm presents no operational obstruction to the landing pad

The arm is an **eventual upgrade** — it requires a Starmail unit already on the surface, a prepared and repeatable Starship landing pad aligned with the arm's sweep arc, and sufficient base power and infrastructure to support its operation. Early-base deliveries continue using the cargo airlock pass-through and EVA-assisted surface transfer until the arm is commissioned.

---

## Physical layout

Starmail is a pressurised module connected to the tunnel network, sized to accommodate two to four crew working simultaneously. Key zones:

```
   ┌──────────────────────────────────────────────────────────┐
   │  STARMAIL                                                │
   │                                                          │
   │  [Receiving bay]  [Inventory racks]  [Outbound staging]  │
   │                                                          │
   │  [Packaging station]  [Secure store]  [Ops terminal]     │
   │                                                          │
   │  ← tunnel to base →  ← cargo airlock →  [arm root port]→ │
   └──────────────────────────────────────────────────────────┘
```

The **cargo airlock port** is a large-diameter low-pressure pass-through — not a crew airlock — allowing bulky items to be moved between the pressurised interior and the surface without fully depressurising the module. Items pass through on a tracked sled. The **arm root port** on the opposite face is the structural and pressure bulkhead interface for the Starship direct-connect arm when installed.

---

## Physical description

| Property | Value |
|----------|-------|
| Class | Logistics / Shipping Operations |
| Terminal phase | Propulsive soft landing (own descent stage) |
| Pressurisation | Full — standard base atmosphere; tunnel network connection |
| Crew capacity | 2–4 working simultaneously |
| Cargo airlock | Large-diameter pass-through sled port for bulk item transfer |
| Starship arm (eventual) | Telescoping articulated pressurised arm; 20–50 m reach; mates to Starship cargo hatch for shirtsleeve direct-transfer |
| Software | Inventory and manifest management system; hosted on [Stardata](./stardata) |
| Power requirement | ~5–10 kWe (lighting, terminals, label printer, heat sealer, environmental) |
| Deployment sequence | Lands with second or third infrastructure wave, once first Starboost cargo deliveries begin arriving |
