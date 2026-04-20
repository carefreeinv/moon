---
title: Stargarden
description: Deployable pressurised greenhouse with a water-shell radiation shield for continuous crop production on the lunar surface.
tags: [life-support]
---

# Stargarden

**Class: Life Support / Food Production · Delivered by [Starboost](../starboost)**

Stargarden is a Stage 3 pressurised greenhouse module designed for long-duration lunar surface operations. Its primary distinguishing feature is a **water-shell radiation shield** that encases the growing volume — water is simultaneously the radiation barrier, the thermal buffer, and a supplemental water reservoir for the hydroponic system inside.

---

## Radiation shielding concept

The Moon has no magnetic field and no atmosphere. The surface is continuously exposed to solar energetic particles (SEPs) and galactic cosmic rays (GCRs) — both of which are harmful to plant chromosomes and would require unacceptably thick solid shielding if handled with regolith or aluminium alone. Water is a high-hydrogen-density material that is exceptionally effective at slowing protons and fragmenting heavy ion primaries.

```
   Cross-section (horizontal slice)

   ┌─────────────────────────────┐
   │  outer hull (structural)    │
   │  ┌───────────────────────┐  │
   │  │  water jacket (~30 cm)│  │
   │  │  ┌─────────────────┐  │  │
   │  │  │                 │  │  │
   │  │  │   grow volume   │  │  │
   │  │  │  (pressurised)  │  │  │
   │  │  │                 │  │  │
   │  │  └─────────────────┘  │  │
   │  └───────────────────────┘  │
   └─────────────────────────────┘
```

A 30 cm water jacket reduces SEP dose inside the grow volume to levels comparable to Earth surface background. The water is sourced from [Starmirror](./starmirror) ice extraction or delivered directly as a liquid payload; it is continuously cycled into the hydroponic nutrient system, so the shield doubles as the primary water reservoir — no separate storage tank required.

---

## Structure and deployment

Stargarden lands upright in its launch configuration, which is a compact cylinder matching the Starship payload diameter. After landing the habitat shell unfolds outward:

```
   Launch (stowed)                Post-deployment (side view)

   ┌──────────────┐               ┌──────────────────────────┐
   │ grow sections│               │  upper grow tier (unlit) │
   │ [folded]     │      ──►      │  ──────────────────────  │
   │ water jacket │               │  mid grow tier (lit)     │
   │ [in hull]    │               │  ──────────────────────  │
   └──────────────┘               │  water jacket walls      │
                                  │  ──────────────────────  │
                                  │  lower utility deck      │
                                  └──────────────────────────┘
```

Growing tiers are stacked vertically to maximise floor area per landed footprint. Each tier has its own LED grow-light array and independent environmental control zone.

---

## Growing system

| Parameter | Detail |
|-----------|--------|
| Growing method | Hydroponic (nutrient film technique or deep water culture) |
| Light source | Full-spectrum LED arrays tuned to photosynthetic action spectrum; supplemented by redirected natural light via fibre-optic bundles from the surface |
| Atmosphere | Pressurised CO₂-enriched air; closed-loop atmosphere management |
| Temperature | 18–26 °C growing zone; water jacket provides passive thermal buffer against 300 K surface swings |
| Crops | Leafy greens, legumes, root vegetables, herbs — fast-cycling varieties prioritised |
| Water cycle | Nutrient-enriched water circulates through roots, evapotranspires, is condensed and recirculated; net consumption very low |

---

## Water jacket as integrated system

The water shell is not passive infrastructure — it is actively managed:

- **Radiation shield**: 30 cm depth absorbs the bulk of SEP flux and fragments GCR heavy ions
- **Thermal buffer**: high heat capacity of water damps the 14-day lunar day/night thermal cycle; grow volume temperature stays near constant without active heating
- **Water reservoir**: jacket holds several tonnes of water that feeds directly into the hydroponic nutrient loop
- **Leak signature**: any outer-hull micrometeorite puncture is immediately visible as a pressure drop in the jacket — the breach is contained and localised before the grow volume is affected

---

## Integration with other modules

| Module | Integration |
|--------|-------------|
| [Starmirror](./starmirror) | Primary water source — ice steam extracted from PSR, piped to rim, delivered as liquid to Stargarden jacket fill |
| [Starheater](./starheater) | Backup thermal input to jacket water during extended thermal anomalies |
| [Starhome](./starhome) | CO₂ exhaust from Starhome habitat is piped to Stargarden grow volume; O₂ output from plants returns to habitat — closed atmospheric loop |
| [Startent](./startent) | Can be co-located under a Startent radiation tent for additional shielding and a common pressurised airlock |

---

## Design notes

| Property | Notes |
|----------|-------|
| Terminal phase | Standard propulsive descent |
| Hull material | Aluminium-lithium primary structure; ETFE transparent panels on upper grow tiers for optional natural light |
| Water jacket fill | Filled after landing via flex hose from local water supply; jacket is empty for transit (mass saving) |
| Emergency drain | Jacket can be partially drained into internal storage bladders if water is urgently needed elsewhere |
| Scalability | Multiple Stargarden units can be docked side-by-side via lateral adapters for larger total grow area |
| Tube ports | 2 × Startube-compatible tunnel ports (sealed on delivery; hatch operable from inside) |
