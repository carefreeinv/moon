---
title: Starquiver
description: Long-cargo delivery module — ships tubes, I-beams, and other elongated structural stock from Earth in a vertical quiver arrangement; lands tipped over for horizontal extraction.
tags: [construction]
---

# Starquiver

**Class: Logistics / Long Cargo · Delivered by [Starboost](../starboost)**

Starquiver is a purpose-built delivery module for elongated structural stock that cannot be stowed in standard Starship payload bays without cutting: metal tubes, hollow structural sections (HSS), I-beams, angle iron, threaded rod, rebar bundles, lengths of conduit, and any other item whose long axis exceeds the usable diameter of a conventional cargo stage. Items are loaded vertically from the top of the module on Earth, secured inside individual **quiver tubes** for transit, and extracted horizontally after the module deliberately tips onto its side for landing.

At end-of-life the entire Starquiver structure — quiver tubes, frame, propellant lines, descent hardware — is disassembled and recycled as raw scrap, contributing structural metal to the base at no additional delivery cost.

---

## The long-cargo problem

Starship's usable interior is roughly 8 m in diameter and up to ~22 m in usable cargo height for a Stage 3. Most structural stock is manufactured in standardised lengths of 6 m, 9 m, 12 m, or longer. In an unprepared cargo stage, lengths above ~7 m require the item to stand near-vertically and occupy the full height — crowding out other cargo and leaving mass budget stranded. Items above 20 m are unshippable in any conventional configuration.

Starquiver solves this by treating the entire module as a bundle of parallel vertical tubes. Because Starquiver is not pressurised crew space, the full 20+ m height can be used from base plate to nose. The quiver tubes are structural members themselves, so they brace the module body during ascent loads.

---

## Fairings

Starquiver carries no aerodynamic fairings. The open bundle of tubes presents more frontal drag than a smooth-nosed payload stage during Earth ascent, but the penalty is not a programme-stopper: Starship's payload margin to TLI is large enough to absorb the additional ascent propellant, and the tubes' end-caps already provide adequate protection against dynamic pressure and acoustic loads during max-Q. Eliminating fairings removes mass, cost, and the jettison mechanism entirely — the only aerodynamic concession is simple domed end-caps on each quiver tube that remain in place for the entire ascent and trans-lunar coast, and are slid off manually after landing.

---

## Configuration

```
        ╔══════╗
        ║  ▲   ║  ← nose cap (jettisoned before landing tip)
        ║  │   ║
        ║  │   ║  quiver tubes (shown in cross-section)
        ║ ┌┴┐  ║
        ║ │ │  ║  ← individual sealed tube, one cargo item inside
        ║ │ │  ║
        ║ │ │  ║
        ║ └┬┘  ║
        ║  │   ║
        ╠══╪═══╣
        ║  │   ║  ← descent ring / base plate
        ╚══╩═══╝

        Vertical stow (ascent)

   ─────────────────────────────────

   ╔═══════════════════════════════╗
   ║ ← ← ← ← ← ← ← ← ← ← ← ← ← ║  ← cargo lengths; extract from open ends
   ║ ──────────────────────────── ║
   ║ ──────────────────────────── ║
   ╚═══════════════════════════════╝

        Horizontal (post-landing tip)
```

The module launches and transits vertically like any other Starboost payload. Shortly before landing, it executes a **tip manoeuvre** — orientating to horizontal using attitude thrusters and then performing a low-velocity touchdown on a designated side. Landing legs or skid rails on the module's long face absorb the landing loads. The open ends of the quiver tubes then face horizontally outward and are accessible to equipment at ground level without cranes or vertical extraction gear.

---

## Quiver tube design

Each quiver tube is a structural aluminium or steel sleeve sized slightly larger than its assigned cargo class. Cargo items are held in the following ways:

| Securing method | Used for |
|----------------|---------|
| End-cap plugs (threaded or friction-fit) | Round tube stock, pipe, conduit |
| Foam-lined sleeve with strap clips | I-beams, C-channel, angle iron (non-round) |
| Bundling with ratchet straps around the tube cluster | Rebar bundles, mixed lengths |
| Rigid insert spacers | Fragile items, precision rod stock |

Quiver tubes are sized in two standard classes: **QT-150** (up to 150 mm outer dimension) and **QT-400** (up to 400 mm outer dimension, for structural beams). Both are the same length as the module's interior height.

All end-caps and securing hardware are reusable and remain on the Moon as fastener stock.

---

## Landing sequence

1. **TLI and release** — standard Starboost trans-lunar injection; module released at lunar approach and begins autonomous terminal phase  
2. **Deorbit burn** — module's own descent propulsion reduces periapsis to surface intercept  
3. **Nose cap jettison** — protective nose cap is released to clear the landing side  
4. **Tip manoeuvre** — attitude control rotates the module ~90° to horizontal  
5. **Skid-face-down descent** — module descends horizontally; descent engines (on end-plate) apply braking thrust  
6. **Touchdown on skid rails** — low-velocity horizontal touchdown; landing legs or crushable skid absorbs shock  
7. **Quiver tubes accessible** — both ends of the module are open at ground level; [Stardozer](./stardozer) or crew can begin extraction immediately

---

## Extraction

Because the module lies horizontal, cargo can be slid out lengthwise with simple mechanical assistance — a hand chain hoist, a cable drum on [Stardozer](./stardozer), or even manual labour in lunar gravity for lighter stock. No cranes, no vertical handling, no specialised lift equipment needed.

Cargo is sorted by tube during loading on Earth so that items needed soonest are in the most accessible tubes. Tube manifests are encoded in the module's telemetry log and accessible to base crew before touchdown.

---

## Disassembly and scrap use

After all cargo is extracted, Starquiver becomes a source of structural metal — a resource of high value in the early base where terrestrial supply is expensive and in-situ metal production does not yet exist.

| Component | Scrap use |
|-----------|-----------|
| Quiver tubes (Al or steel) | Structural tube for habitat framing, conduit runs, antenna masts |
| Main frame ring sections | Weld stock, truss chord material |
| Base plate (heavy gauge) | Flooring plate, foundation plate, weld table |
| Descent propellant lines | Plumbing for ISRU fluid circuits (after pressure testing) |
| Descent engine mount | Repurposed as equipment bracket, fixed-point anchor |
| Nose cap | Dome cover, dust shield, or wheel-barrow-scale container |
| Fasteners and clips | General fastener stock; sorted and stored in [Starbay](./starbay) |
| Thermal insulation blankets | Pipe wrap, regolith-berm thermal break layer |

Disassembly is performed with standard hand tools in a pressurised suit. The module is not designed for complex deconstruction — every joint uses standard bolt patterns and the structure is deliberately un-welded where possible to allow field disassembly without cutting equipment.

---

## Physical description

| Property | Value |
|----------|-------|
| Class | Logistics / Long Cargo |
| Terminal phase | Horizontal propulsive skid landing (tips ~90° before descent) |
| Usable cargo length | Up to ~18 m (standard) |
| Quiver tube classes | QT-150 (≤150 mm OD), QT-400 (≤400 mm OD) |
| Tube count (typical) | 20–60 QT-150 tubes; 6–18 QT-400 tubes; or mixed manifest |
| Mass capacity | ~20–40 t gross cargo depending on manifest density |
| Landing orientation | Horizontal; skid rails on long face |
| Pressurisation | None — unpressurised cargo module |
| Post-use fate | Full disassembly for scrap; no components expended |
| Power requirement | None (passive cargo; telemetry on battery) |

---

## Role in base build-out

Starquiver fills the gap between what can be manufactured in-situ and what must arrive from Earth as finished stock. In the early base phases, [Starcrete](./starcrete) provides bulk structure but cannot replace high-strength metal members. Long sections of steel tube and I-beam cannot be fabricated on the Moon without a rolling mill that does not yet exist. Starquiver lands a full complement of structural steel alongside every major construction campaign, ensuring that crews have the length of stock needed to frame modules, span openings, and build the medium-span structures that geopolymer alone cannot bridge.
