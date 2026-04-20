---
title: Starwater
description: Base-wide water monitoring, multi-stage filtration, and quality assurance module — potable water certification, grey water processing, and fluid network management.
tags: [life-support]
---

# Starwater

**Class: Life Support / Water · Delivered by [Starboost](../starboost)**

Starwater is the base's centralised water quality and distribution management module. It continuously monitors the condition of water throughout the fluid network, runs multi-stage filtration and treatment, certifies water as potable before it enters the fresh line, and manages the network-level flow state (pump scheduling, valve coordination, pressure balancing) in coordination with Staroffice.

Water is the base's most critical consumable. A contamination event on the fresh water network — a cross-connection, a filtration failure, a pipe flaw — is a life-threatening emergency. Starwater exists to prevent that event and to detect it within seconds if it occurs.

---

## Why a dedicated water module

Several other modules interact with water: [Starox](./starox) electrolyses it, [Starbano](./starbano) recovers it from waste, [Stargarden](./stargarden) uses it in hydroponics, [Starlox](./starlox) feeds on polar ice melt. None of them are responsible for the quality of water that enters the potable supply. Starwater is the single module that is.

Centralising this function provides:

- A single point of accountability for potable water certification
- Dedicated instrumentation that is not shared with or deprioritised by production loads
- Independent authority to isolate a contaminated branch without waiting for operator intervention
- A physical location where water samples can be taken, archived, and tested in a laboratory context

---

## Water treatment process

```
  Ice / extracted water
  (from Starlox, Starbano recovery,
   Stargarden condensate)
         │
         ▼
  ┌──────────────────┐
  │  Coarse sediment │  ← spun ceramic filter; catches
  │  filter          │    regolith fines, particulate
  └────────┬─────────┘
           │
           ▼
  ┌──────────────────┐
  │  Activated carbon│  ← removes organics, odour,
  │  block filter    │    chlorinated by-products,
  └────────┬─────────┘    trace contaminants
           │
           ▼
  ┌──────────────────┐
  │  Reverse osmosis │  ← removes dissolved salts,
  │  membrane        │    heavy metals, urea traces,
  └────────┬─────────┘    microbial material
           │
           ▼
  ┌──────────────────┐
  │  UV sterilisation│  ← 254 nm germicidal UV;
  │  chamber         │    inactivates any residual
  └────────┬─────────┘    pathogens
           │
           ▼
  ┌──────────────────┐
  │  Quality assay   │  ← automated multi-parameter
  │  (see below)     │    sensor panel; pass/fail
  └────────┬─────────┘    certification
           │
    ┌──────┴──────┐
    │ PASS        │ FAIL
    ▼             ▼
  Fresh        Recycle loop
  water        (back to coarse
  network      filter; alert
               to Staroffice)
```

Water that fails certification is never released to the fresh line. It is recycled through the treatment train until it passes or flagged for manual investigation if repeated cycles fail.

---

## Quality assay — continuous sensor panel

Each litre of certified water passes through an inline sensor panel immediately before the fresh water network injection point:

| Parameter | Sensor | Acceptable range |
|-----------|--------|-----------------|
| Turbidity | Optical nephelometer | < 1 NTU |
| pH | Glass electrode | 6.5 – 8.5 |
| Conductivity / TDS | 4-electrode conductivity cell | < 500 µS/cm |
| Free chlorine (if dosed) | Amperometric sensor | 0.2 – 2.0 mg/L |
| TOC (total organic carbon) | UV/persulfate oxidation | < 0.5 mg/L |
| Nitrate | Ion-selective electrode | < 50 mg/L |
| Heavy metals (batch) | ICP-OES on periodic grab sample | WHO potable limits |
| Microbial (batch) | Culture plate / ATP bioluminescence | Zero coliforms; ATP < threshold |

Continuous parameters are logged to [Stardata](./stardata) every 30 seconds. Batch parameters are run on a 6-hour cycle or on-demand after any network anomaly.

---

## Network flow management

Starwater shares fluid network state with Staroffice and holds authority over:

| Function | Mechanism |
|----------|-----------|
| **Pump scheduling** | Drives fresh water circulation pumps to maintain target pressure (3–4 bar) at all active module connections |
| **Branch isolation** | Commands motorised ball valves at any module bulkhead to isolate a contaminated or faulted branch |
| **Dead-leg flushing** | Triggers timed flush cycles through infrequently used A/B legs to prevent stagnation and biofilm |
| **Grey water return** | Receives grey water from the network; screens for solids; routes recoverable water back to the treatment train |
| **Pressure alarms** | Alerts on unexpected pressure drops (possible leak) or spikes (blockage or valve failure) at any monitored segment |

---

## Grey water recovery

Grey water collected from the base (wash water, condensate, hydroponic drain) enters Starwater's secondary treatment train — a coarser loop that removes suspended solids and biological load before the water re-enters the main treatment train as feedstock. Recovery target is **> 90% of grey water volume** returned to the potable supply or redirected to process uses ([Stargarden](./stargarden) irrigation, [Starcrete](./starcrete) geopolymer mix).

---

## Emergency response

If a contamination event is detected during the quality assay or by a network sensor:

1. **Automatic isolation** — Starwater closes the injection valve within one second; the contaminated water does not enter the fresh network
2. **Branch trace** — Staroffice cross-references the sensor timestamps and network topology to identify the probable contamination source segment
3. **Crew alert** — Staroffice raises a critical alarm at all workstations and via the Q-SYS audio system
4. **Reserve activation** — Starwater switches the base fresh supply to the emergency potable reserve tank (minimum 72-hour supply for maximum crew capacity) while the contamination is resolved
5. **Forensic sample archive** — a timed sample of the flagged water is automatically drawn into a sealed vial and labelled with timestamp and network position for later [Starlab](./starlab) analysis

---

## Physical description

| Property | Value |
|----------|-------|
| Class | Life Support / Water |
| Terminal phase | Standard propulsive descent |
| Tube ports | 2 × Startube-compatible tunnel ports; connects directly to the base fresh water, grey water, and waste fluid network |
| Treatment capacity | Scalable; baseline unit certifies ~2 000 L/day potable output (sufficient for ~40 crew at ISS-equivalent 50 L/person/day) |
| Emergency reserve | Integral sealed tank; minimum 72-hour potable supply at maximum crew capacity |
| Power draw | ~5–15 kW (RO membranes and UV lamps are the dominant loads) |
| Maintenance | Filter cartridge exchange every 30–90 days depending on feedstock quality; RO membrane replacement annually; fully accessible from inside pressurised module in normal attire |
| Staffing | Unmanned normal operation; Staroffice-supervised; periodic crew inspection and sample verification |

---

## Integration with other modules

| Module | Relationship |
|--------|-------------|
| [Starox](./starox) | Starwater-certified water fed to Starox for electrolysis; Starox hydrogen output does not re-enter the water network |
| [Starbano](./starbano) | Recovered water from pyrolysis condensate returned to Starwater treatment train as feedstock |
| [Stargarden](./stargarden) | Certified water supplied for hydroponics; drain water returned to grey water recovery |
| [Starlox](./starlox) | Polar ice melt supplied to Starwater for certification before entering the potable network |
| [Starlab](./starlab) | Hosts periodic independent water quality verification; receives forensic samples from contamination events |
| [Stardata](./stardata) | Receives continuous water quality telemetry; archives all assay results; raises contamination alerts |
