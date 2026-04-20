---
title: Starguard
description: Base security operations module — perimeter sensing, access control, EVA tracking, radiation alarm, and emergency response coordination for a lunar base.
tags: [health-safety]
---

# Starguard

**Class: Security / Safety · Delivered by [Starboost](../starboost)**

Starguard is the security and safety operations module for a lunar base. It provides the sensor network backbone, access control infrastructure, crew tracking, anomaly detection, and emergency response coordination that keeps a base safe from the full range of threats: unauthorised access, EVA personnel loss, dust or gas intrusion, structural breach, medical emergency, and the ever-present risk of untracked ejecta or adjacent-module accidents.

Security on the Moon is not primarily about adversarial human threats — though that must be planned for — it is about managing the extraordinary consequences of any failure in a high-consequence, resource-limited environment where rescue is months away and every system is life-critical.

Starguard is not a weapon system. It is an awareness and response infrastructure.

---

## Threat model

| Threat category | Examples |
|----------------|---------|
| Environmental | Micrometeorite strike, solar energetic particle (SEP) event, unexpected regolith slide |
| Operational | Crew lost during EVA, suit telemetry dropout, module breach or pressure loss |
| System | Fire or smoke in a pressurised module, power fault, toxic gas release from ISRU |
| Personnel | Medical emergency, incapacitation, crew conflict requiring intervention |
| External | Unauthorised vehicle approach, unscheduled Starboost approach vector anomaly |

---

## Sensor network

Starguard operates a distributed sensor network integrated with [Stardata](./stardata)'s base LAN. Sensors are deployed to module exteriors, tunnel junctions, airlock frames, and the perimeter during initial base setup.

| Sensor type | Coverage | Purpose |
|------------|---------|---------|
| Seismic / vibration nodes | Module hulls and ground stakes | Ejecta impact detection, structural anomalies, footfall detection |
| Lidar perimeter nodes | Crater rim or berm top, 360° | Surface vehicle and personnel tracking at range; intrusion detection |
| Thermal IR cameras | Airlock entries, ISRU module proximity | Suit and vehicle thermal signature identification |
| Pressure differential sensors | Every pressurised module, every tunnel junction | Real-time breach and slow-leak detection |
| Gas sensors | All pressurised volumes | Smoke, CO, CO₂ excess, O₂ excess (fire risk), propellant vapour |
| Radiation dosimetry nodes | Module interiors, exterior EVA staging | Continuous crew dose tracking; SEP storm alarm |
| EVA suit telemetry relay | Short-range UHF mesh via Stardata | Biometrics, suit pressure, GPS-equivalent positioning, voice |

All sensor data is streamed to Stardata for archiving and to Starguard's local alert processor for real-time alarm evaluation.

---

## Access control

Starguard manages physical access to all pressurised modules via electronic lock mechanisms at airlock inner and outer doors. Access is granted by:

- Crew suit RFID tag (primary) — each suit has a unique identifier logged against crew assignment
- PIN pad at inner door (secondary) — for unsuited internal movement
- Biometric override at Starbay (tertiary) — retinal or fingerprint for emergency access

Access logs are timestamped and stored on Stardata. No module door opens without the event being recorded.

Module zones can be locked individually by Starguard operators during emergencies — for example, sealing off an ISRU module with a suspected gas leak without entering it.

---

## EVA tracking and lost-crew protocol

Every EVA crew member carries an active transponder. Starguard tracks all active EVA personnel continuously on the surface map maintained by Stardata. If a transponder goes silent or a crew member deviates from their filed EVA route without acknowledgment:

```
  Transponder loss / route deviation
            │
            ▼
  [Starguard alert: EVA anomaly]
            │
      ┌─────┴──────┐
      │            │
   < 2 min      ≥ 2 min
   ▼                ▼
  Auto-ping      Wake crew on-call +
  retry           sound alarm in Starbay;
                  initiate search protocol
```

A dedicated rescue tether storage at [Starbay](./starbay) holds equipment for the lost-crew response. Starguard's surface map provides the last-known position and projected walk distance for search radius estimation.

---

## Emergency response coordination

Starguard's operations station — a dedicated console inside [Starbay](./starbay) or a base command post module — provides the crew with a unified operations picture:

- Live sensor feeds and alarm queue
- Module status schematic (pressure, temperature, power draw, occupancy)
- EVA personnel map
- Radiation dose accumulation per crew member
- Communications to Earth (via Stardata uplink)
- Emergency procedure checklists (locally cached; not dependent on Earth uplink)

On a SEP storm alarm (elevated particle flux detected by radiation nodes or relayed from Earth space weather services), Starguard automatically notifies all EVA-suited crew, locks exterior doors to discourage further EVA, and logs the event for dose records. The shelter-in-place command is issued to all modules.

---

## Multiple Starguard units

A base may deploy more than one Starguard module as it expands. Additional units extend the sensor network to new construction zones, remote ISRU sites, or secondary landing pads beyond the perimeter of the primary sensor net. Each unit operates as a peer node on the Stardata LAN; a single unified operations picture is maintained regardless of how many physical Starguard units are present.

---

## Physical description

| Property | Value |
|----------|-------|
| Class | Security / Safety |
| Terminal phase | Propulsive soft landing (own descent stage) |
| Pressurisation | Small pressurised operations bay (1–2 crew); remainder is equipment racks |
| Primary power | ~5–10 kWe continuous (base grid); UPS battery for 8-hour autonomous operation |
| Sensor network | Distributed nodes deployed by crew / Stardozer during base setup; wired and wireless |
| EVA tracking range | Up to ~5 km radius via lidar + UHF mesh; extended by relay nodes |
| Integration | Operates as client of [Stardata](./stardata) LAN; all data archived centrally |
| Deployment sequence | Lands with second or third infrastructure wave; sensor deployment concurrent with first EVA operations |

---

## Role in base safety culture

Starguard institutionalises the principle that situational awareness is not optional in a high-consequence remote environment. On an early lunar base, a single undetected suit failure, a single unacknowledged gas leak, or a single lost crew member during a long EVA can end a mission. Starguard ensures that nothing happens without being seen, logged, and — if necessary — alarmed on.
