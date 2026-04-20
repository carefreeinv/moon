---
title: Starstudio
description: Video broadcast and production module — live news uplinks, documentary production, press operations, and mission media for a lunar base or transit station.
tags: [daily-life]
---

# Starstudio

**Class: Infrastructure / Media · Delivered by [Starboost](../starboost)**

Starstudio is a pressurised broadcast and video production module: the base's primary facility for live uplinks to Earth, news production, documentary recording, crew media communications, and press operations. Where [Staroffice](./staroffice) manages command and coordination traffic, Starstudio manages the public-facing media output of the base — from a nightly Moon News bulletin to a crew member's personal video message home.

---

## Why it matters

A permanent lunar base produces a continuous stream of historically significant activity. Without dedicated infrastructure, that record is lost or degraded. Simultaneously, the base depends on Earth-side public engagement for sustained political and funding support, and individual crew members have a documented psychological need for regular high-quality video contact with family. A converted corner of Staroffice with a handheld camera satisfies none of these requirements adequately.

Starstudio separates broadcast work from command operations, provides professional-grade image and sound quality for outbound feeds, and gives journalists, documentary crews, and mission communicators a working environment appropriate to the task. It is also the production home of Moon News — the base's internal and externally distributed news service — and serves as the official press facility for visiting media delegations and partner agency announcements.

---

## Interior layout

The module interior is divided into three functional zones, each separated by acoustic-isolating bulkhead panels with pass-through cable trays.

**Broadcast studio**
The primary on-camera space. Controlled lighting grid with independently addressable LED fixtures across the full ceiling and three walls; colour temperature range 2700–6500 K, CRI ≥ 98. Two configurable desk positions (news anchor format and interview format) plus an open standing position for demonstrating samples or hardware. The backdrop wall carries a modular practical set: a permanent Moon News anchor graphic, swappable mission-branded flat panels, and a full-wall flexible display for virtual backgrounds and remote-guest windows. Acoustic treatment on all surfaces; measured RT60 < 0.2 s.

**Control room**
Adjacent to the studio with a direct glass window and intercom. Six-seat production desk: vision mixing, audio mixing, graphics playback, live encode, uplink monitoring, and director's position. Dual redundant encode chains to [Stardata](./stardata) uplink queues. All broadcast output from the base — including feeds from external cameras mounted on the surface and in EVA comms — can be routed, mixed, and transmitted from this room. Archive storage is local (200 TB NVMe) with overflow to Stardata.

**Recording suites (×2)**
Two small soundproofed rooms at the aft end, each with a single desk, camera position, and reference monitor. Used for personal crew video messages, solo documentary interview segments, voiceover recording, audio-only communications, and private media sessions. Bookable individually without affecting studio availability.

---

## Physical description

| Property | Value |
|----------|-------|
| Class | Infrastructure / Media |
| Terminal phase | Propulsive soft landing (own descent stage) |
| Studio floor area | ~40 m² (broadcast studio + control room combined) |
| Recording suites | 2 × ~6 m² |
| Lighting | Full-ceiling addressable LED grid; CRI ≥ 98; 2700–6500 K |
| Acoustic treatment | RT60 < 0.2 s (studio); < 0.15 s (recording suites) |
| Display | 1 × 12 m² flexible LED backdrop; 2 × reference monitors in control room |
| Camera positions | 3 in-studio (fixed rail-mounted); 2 in recording suites; surface/EVA feed inputs |
| Power requirement | ~18 kWe peak (full lighting + encode); ~5 kWe standby |
| Uplink path | Dual fibre to [Stardata](./stardata); independent emergency RF link |
| Tube ports | 2 × Startube-compatible tunnel ports |

---

## Moon News

Moon News is the base's primary news and information service, produced daily in Starstudio and distributed simultaneously as a live uplink to Earth and an on-demand archive accessible via the base LAN. A typical bulletin runs 8–12 minutes and covers base operations updates, science results, EVA reports, and any externally supplied Earth news segments. Longer documentary features and interview programmes are produced weekly.

Moon News is crewed by base personnel on rotation rather than dedicated journalism staff; the Starstudio systems are designed for operation by non-specialists, with automated camera tracking, preset lighting scenes, and guided teleprompter software. A trained media officer (one per base complement, typically with a comms or public affairs background) serves as executive producer and anchor trainer.

---

## Press operations

Starstudio is the designated facility for official press events: partner agency announcements, mission milestone broadcasts, visiting media crew support, and live press conferences originating from the lunar surface. The control room includes a media relations workstation with access to the base asset library (images, b-roll, data visualisations, 3D renders) for rapid packaging of press releases and media kits.

Pre-positioned surface cameras on exterior mounts — managed from the control room — provide live external shots for broadcast: base overview, Earthrise angles, active EVA footage, and launch/landing coverage. These feeds are also accessible to [Startheater](./startheater) for large-screen display during mission events.

---

## Crew personal messaging

One recording suite is reserved each day for scheduled crew personal video messages. Sessions are 15 minutes, booked through [Staroffice](./staroffice) scheduling, and encoded for priority transmission in the next available uplink window. Starstudio's acoustic isolation and controlled lighting produce substantially better quality than ad-hoc recordings from habitat modules — a deliberate design choice, given the psychological importance of those communications.
