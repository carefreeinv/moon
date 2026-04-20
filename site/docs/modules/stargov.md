---
title: Stargov
description: Base governance and civil administration module — Mayor's office, civil registry, legal records, arbitration chamber, and resident services for a permanent lunar settlement.
tags: [governance]
---

# Stargov

**Class: Infrastructure / Governance · Delivered by [Starboost](../starboost)**

Stargov is the civil administration module for a permanent lunar base. It provides the physical and institutional infrastructure for self-governance: the Mayor's office, a formal meeting and arbitration chamber, civil records, resident services, and a repository of the legal instruments — agreements, jurisdiction frameworks, and standing orders — that define how the base governs itself.

Stargov is not required for an early-phase operational base commanded by a mission authority. It becomes necessary once the base transitions from a transient crew rotation to a permanent resident population — the point at which individuals are no longer temporarily assigned personnel but residents with interests, rights, and disputes that cannot be resolved by referring to a corporate chain of command on Earth.

---

## Why it matters

Governance infrastructure is consistently underbuilt in early settlement planning. The assumption is that a base operates like a ship: a captain, a mission, a chain of command. That model works for a crew of eight on a 90-day rotation. It breaks down for a town of two hundred with permanent residents, personal property, children, marriages, contract disputes, medical ethics cases, and individuals who intend to live and die on the Moon.

The Moon is not a jurisdiction. There is no universally recognised civil law that applies inside a lunar habitat. In practice, bases operate under a patchwork of the founding organisation's internal rules, applicable Earth-nation agreements (the Artemis Accords and operator agreements), and ad-hoc decisions. Stargov provides the physical space and institutional scaffold that allows a base to formalise and operate a coherent civil order — including the ability to elect or appoint a Mayor with defined executive and mediating authority.

The Mayor of a lunar base is not a ceremonial role. They manage the civil layer that sits above the operational layer: resident welfare, grievance handling, civil registration, communication of community concerns to mission authority and Earth partners, and, in extremis, the arbitration of disputes that would otherwise fracture the community.

---

## Interior layout

**Mayor's office**
A private, soundproofed office for the Mayor and deputy. Equipped with a full workstation, secure communications link to [Staroffice](./staroffice) and [Stardata](./stardata), and a small meeting table for confidential consultations — disciplinary reviews, welfare check-ins, sensitive arbitration prep. Access is controlled through [Starguard](./starguard) with a dedicated PIN zone; entry log is visible to the Mayor but not the general monitoring system.

**Chambers**
The central room: a formal meeting space seating up to 16 at a reconfigurable table. Used for community assemblies, council or committee sessions, formal arbitration hearings, legal proceedings, multi-party negotiations, and official ceremonies (civil partnership registrations, citizenship or residency declarations, memorial services). Fixed audio recording with consent indicator lighting. Acoustic isolation rated equivalent to a closed courtroom.

**Civil records office**
A staffed or self-service counter with access terminals for the base civil registry. Holds resident registration and residency status records, birth, death, and civil union records, property and assignment records for personal quarters and equipment, contract filings, wills, and medical proxy documents. All records are mirrored to [Stardata](./stardata) and encrypted under resident personal keys. Physical hard copies of critical documents (birth certificates, death certificates, legal instruments) are printed and stored in a fireproof archive drawer set.

**Legal reference library (alcove)**
A standing-access alcove with a terminal providing the full text of applicable legal instruments: the Outer Space Treaty, Artemis Accords, operator agreement schedules, the base's own standing orders, precedent records from prior arbitrations, and uplinked updates from Earth legal databases. Available to all residents without appointment.

---

## Physical description

| Property | Value |
|----------|-------|
| Class | Infrastructure / Governance |
| Terminal phase | Propulsive soft landing (own descent stage) |
| Chambers capacity | 16 seated formal; ~30 standing assembly |
| Soundproofing | RT60 < 0.25 s (chambers); full acoustic isolation (Mayor's office) |
| Records storage | 10 TB local encrypted archive; mirrored to [Stardata](./stardata) |
| Communications | Secure private uplink for Mayor's office; standard base LAN for records terminals |
| Access control | [Starguard](./starguard)-integrated; Mayor's office has independent PIN zone |
| Power requirement | ~6 kWe nominal |
| Tube ports | 2 × Startube-compatible tunnel ports |

---

## Placement

Stargov is sited in the governance-security-IT cluster of the base layout, adjacent to [Starguard](./starguard) and [Stardata](./stardata). This adjacency is functional: the Mayor's office needs a direct secure link to [Stardata](./stardata) for civil records and a standing working relationship with [Starguard](./starguard) for access control management, incident reporting, and emergency authority handover. Physical proximity reinforces the institutional relationship without merging the civil and security functions into a single module.

Proximity to [Staroffice](./staroffice) is also preferred — the Mayor and the base commanding officer need to be able to reach each other quickly, and the boundary between civil governance and mission operations is a line that must be maintained consciously.

---

## The Mayor

The Mayor is elected by resident vote on a schedule set in the base's standing orders. Candidacy is open to any resident of six months' standing or more. The Mayor holds no operational authority over life-support, EVA, or vehicle systems — those remain with the commanding officer and relevant department heads. The Mayor's authority is civil: resident welfare, community governance, dispute resolution, and the formal representation of the resident population to mission authority and, where applicable, to Earth-side legal and political bodies.

In the event of a declared emergency, the commanding officer assumes unified authority; the Mayor's role shifts to community liaison and welfare coordination. The boundary conditions for this transition are defined in the base standing orders and reviewed annually in chambers.
