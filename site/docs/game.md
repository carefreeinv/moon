---
id: game
title: The Game
description: Luna Base Alpha — a KSP-inspired incremental strategy game following the real-world deployment sequence of the Luna Base Alpha infrastructure stack.
tags: [game]
image: /img/social/game-paths.jpg
---

import Infographic from '@site/src/components/Infographic';

# Luna Base Alpha: The Game

**A KSP-inspired mission-management strategy game — from first launch to self-governing lunar settlement**

:::caution Early test
The game is, right now, only an early test. It is an unfinished prototype with known bugs and missing features, and it does not yet play the design described on this page. Treat the description below as the intended design, not what the test does today.
:::

Luna Base Alpha is designed to be playable as an in-browser strategy game using the same module catalogue, transit infrastructure, and deployment logic described in this documentation. A future iteration may ship as a React Native mobile app and eventually as a native Apple / Android title.

The game models the real decision chain: you are not a single character, you are the *institution in control at a given moment* — and that institution changes as the base grows.

---

## Core concept

The player manages the incremental construction of Luna Base Alpha from first launch to operational self-governance. Every module in the [Starboost Modules catalogue](./modules/) represents an unlockable asset. Every Starboost flight is a planning challenge with real trade-offs: payload mass, launch windows, crew-readiness, and budget.

The primary mechanical tension is **Earth dependency vs. lunar autonomy** — a gradient that runs through each phase of the game. Early missions are tightly controlled from Earth. Late-game decisions are made entirely on the Moon.

---

## The four phases

### Phase 1 — Mission Control, SpaceX Starbase
*You are the ops team at Boca Chica, Texas*

The game opens before a single module has left Earth. SpaceX Starbase is the centre of gravity: launch scheduling, flight manifest planning, and mission authorisation all flow through your console. NASA's Johnson Space Center (Houston) sits in a collaborative loop — government certification gates, safety reviews, and joint anomaly response are gated through Houston concurrence.

**Available systems:**
- Starboost flight manifest editor (select module stacks per flight)
- Launch window calculator (Earth–Moon transfer opportunities)
- Houston comms queue (items requiring inter-agency sign-off)
- Real-time telemetry for autonomous descent and surface deployment

**First milestones:**
1. Land [Starpiles](./modules/starpiles) anchor rods at the target site on the Shackleton rim
2. Deploy the first [Startower](./modules/startower) and confirm sheave elevation
3. Deliver [Starhome](./modules/starhome) and achieve first pressurised habitat
4. Land one [Stardozer](./modules/stardozer) and perform first regolith push
5. Commission [Starox](./modules/starox) — first lunar-produced oxygen

**Phase 1 ends** when a crew of four has survived one full lunar day–night cycle and a Staroffice-class mission operations node is operational on the surface.

---

### Phase 2 — Dual Control
*Earth and Moon share the decision loop; the comms delay becomes a mechanic*

A ~1.3-second one-way comms delay (~2.6 s round-trip) is now a live mechanic. At this latency routine conversation is still possible, but the real constraint is institutional: emergencies that develop on the surface cannot wait for Earth's bureaucratic response cycle — the moon-side crew must act. Starbase retains strategic control (manifests, budget, crew rotation scheduling) while the surface [Staroffice](./modules/staroffice) handles tactical operations.

Houston steps back from routine gate reviews but remains in the loop for medical emergencies ([Starhospital](./modules/starhospital) escalations), evacuation decisions ([Starevac](./modules/starevac) authorisation), and any action that commits a Starboost flight.

**New mechanics:**
- Comms delay queue — Earth-destined requests sit in the queue; the surface must act autonomously until response arrives
- Crew roster management — fatigue, psychological state, skill specialisation
- ISRU production loops — [Starlox](./modules/starlox) + [Starmethane](./modules/starmethane) begin feeding propellant back into the logistics chain, reducing Earth supply dependency
- Fault trees — module failures cascade; player must triage with on-hand spares or request the next Starboost flight carry a replacement

**Key decisions unique to Phase 2:**
- Whether to expand the gondola circuit beyond the primary rim arc
- Whether to fast-track [Starfusion](./modules/starfusion) power or continue on [Starpower](./modules/starpower) solar
- Depth-first vs. breadth-first module deployment (specialise one hab cluster vs. spreading infrastructure thin)

**Phase 2 ends** when the Moon-side crew exceeds 12 people, ISRU produces >50 % of the base's oxygen and water internally, and the surface Staroffice has exercised autonomous command authority at least once during a declared emergency.

---

### Phase 3 — Moon Base Mission Control
*The surface Staroffice is the primary ops centre; Earth is logistics support*

Starbase no longer directs routine operations. The player's console is now inside [Staroffice](./modules/staroffice) on the Shackleton rim. Earth submits resupply requests and crew rotation proposals; the base commander approves or modifies them.

The transit system — gondola circuit, funicular descents, and the early tram sections enabled by [Startrack](./modules/startrack) — must be managed as a network. [Stardata](./modules/stardata) is the nerve centre: sensor telemetry, process control, and base-wide comms flow through it.

**New systems unlocked:**
- Full transit network management (gondola scheduling, funicular dispatch, tram timetabling)
- In-situ manufacturing queue ([Starcrete](./modules/starcrete) pad pours, [Starworkshop](./modules/starworkshop) fabrication runs, [Starquiver](./modules/starquiver) structural stock)
- Base expansion planning (new rim clusters, Starburrow subterranean hubs, Stardig excavation campaigns)
- Public comms — [Starstudio](./modules/starstudio) uplinks; the outside world is watching

**Tension mechanic:** Earth sponsors (the game's funding board) want measurable returns — science output, He-3 production ([Starhelium](./modules/starhelium)), fuel to orbit. The base leadership wants to invest in human infrastructure for permanent settlement. These goals compete for the same Starboost manifest slots.

**Phase 3 ends** when the resident population reaches 50+, the base has produced its first batch of Starboost-grade methalox from local ISRU (a full logistics-loop closure), and the crew votes to establish a civil administration.

---

### Phase 4 — Lunar Governance
*The base is a settlement; Stargov is activated*

A Mayor is elected. [Stargov](./modules/stargov) — civil registry, arbitration chambers, resident services — opens its doors. SpaceX Starbase has become one supplier among several; Houston is a technical partnership. The player now governs a community.

Resource management gives way to policy management. Budget line items require resident council approval. New arrivals have backgrounds, skills, and opinions. The comms delay (~2.6 s round-trip) is technically negligible but politically irrelevant to daily governance — response latency is measured in days or weeks, not milliseconds. Lunar law fills the administrative gap that distance of authority, not distance of signal, creates.

**Endgame paths:**

| Path | Summary |
|------|---------|
| **Corporate continuity** | Maintain tight alignment with SpaceX Starbase and Earth sponsors. Maximise propellant exports, attract commercial tenants. Base grows as a company town. |
| **Scientific commonwealth** | Prioritise research output ([Starlab](./modules/starlab), [Starhelium](./modules/starhelium), [Starfusion](./modules/starfusion) experiments). Broker international science partnerships through Houston. |
| **Self-sufficient settlement** | Close every resource loop (food from [Stargarden](./modules/stargarden), energy from Starfusion, propellant from ISRU). Declare logistical independence and negotiate a permanent settlement charter. |
| **Commercial hub** | Build out the Starboost propellant depot into a full orbital refuelling economy. The Moon becomes the staging point for Mars. |

Multiple paths can be pursued in parallel; the final outcome is weighted by where the player invested across all four phases.

---

### Phase 5 — Mega-Infrastructure & Beyond
*The Moon becomes a node in a civilisational network*

Phase 5 projects are multi-year, multi-partner construction campaigns. Each is triggered by completing specific Phase 4 milestones and requires diplomatic, logistical, and engineering threads to converge. No single entity controls them — the player brokers coalitions.

#### Lunar Mass Driver

The mass driver is the base's first true export engine — a linear electromagnetic accelerator running along the Shackleton rim that launches payloads directly to cislunar space without a rocket. Its **primary mission** is deploying xAI satellites: satellite buses are shipped pre-built from Earth (via Starboost), staged in [Starmail](./modules/starmail), and mass-driver-launched to their target orbits. This sidesteps the launch-vehicle cost and turnaround time for each constellation replenishment. Propellant canisters, raw materials, and science packages share the launch queue as secondary payloads. Once lunar fabrication capacity matures, satellite manufacturing transitions to [Starworkshop](./modules/starworkshop) and the Earth-to-Moon bus supply chain phases out.

- **Prerequisite:** [Startrack](./modules/startrack) sections deployed at scale; Starcrete pad foundations complete; Starfusion providing stable high-power baseload
- **Construction campaign:** Multi-flight Starboost manifest of superconducting coil stacks, power conditioning units, and guidance hardware; [Stardozer](./modules/stardozer) and [Stardig](./modules/stardig) prepare the 2–5 km graded track bed
- **Operations:** Player manages launch windows, payload queuing (satellite buses take priority slots), and power-draw scheduling against base demand; failed shots are debris-tracking events; Earth-side xAI manifest requests arrive via the Stardata comms node and must be slotted against base operational needs
- **Strategic effect:** Dramatically reduces the per-satellite deployment cost for the lunar and cislunar xAI constellation; secondary LOX/methane exports unlock the **Commercial hub** endgame path at full scale; in-situ satellite fab eventually closes the Earth supply dependency entirely

#### Moon Crane

A reusable Low Lunar Orbit (LLO) vehicle that lowers payloads from orbit directly onto the surface on a long tether or cable system — eliminating the need for a dedicated descent stage on every delivery. Starboost releases cargo into LLO; Moon Crane rendez-vous, grapples the payload, and performs a controlled cable-lowering to the surface while maintaining its own orbital energy through periodic re-boost burns. Once the payload is released and the tether retrieved, Moon Crane climbs back to its parking orbit for the next job.

- **Prerequisite:** ISRU propellant loop operational (Moon Crane re-boost burns consume locally produced propellant); [Stardata](./modules/stardata) upgraded for orbital rendezvous coordination; mass driver or Starboost depot providing regular LLO traffic to justify the vehicle
- **Construction/deployment:** Moon Crane is assembled in LLO from components delivered by Starboost; player manages the multi-flight assembly manifest and first-operational checkout
- **Operations:** Player schedules rendezvous windows, assigns landing zones for each lowering operation, and manages tether tension profiles; propellant burn budget per cycle must balance against re-boost frequency; a tether failure is a major anomaly event
- **Strategic effect:** Removes the descent-stage cost and mass penalty from every future delivery — critical once cargo volumes scale up; enables landing of oversize or fragile payloads (large antenna structures, pre-integrated habitat sections) that cannot survive a rocket-braked touchdown

#### Lunar Gateway (with partners)

Gateway is an orbiting outpost in the Near-Rectilinear Halo Orbit (NRHO) — a cislunar way-station for crew transfers, deep-space staging, and international scientific collaboration. Luna Base Alpha provides the propellant that makes it viable; Gateway provides the diplomatic legitimacy that attracts new partners.

- **Prerequisite:** ISRU propellant loop fully closed; mass driver or Starboost export economy delivering LOX/CH₄ to NRHO rendez-vous; Stargov with ratified international agreements
- **Construction campaign:** Coordinated with partner agency flight manifests (NASA, ESA, JAXA, CSA); player negotiates module contributions, crew quotas, and data-sharing treaties through the Houston comms channel
- **Operations:** Gateway is a separate management layer — crew transfers between surface and NRHO, logistics coordination, and joint-science scheduling
- **Strategic effect:** Unlocks the **Scientific commonwealth** endgame path at full scale; provides a stepping-stone orbit that halves the ΔV cost of Mars departure

#### Lunar Starlink Constellation

A dedicated relay constellation in low lunar orbit providing continuous high-bandwidth coverage of the far side, poles, and crater floor — eliminating the blackout windows that currently constrain EVA and rover operations.

- **Prerequisite:** Starbase has sufficient Starship cadence to dedicate a flight to smallsat deployment; Stardata ground node upgraded for constellation management
- **Deployment:** Automated — player approves the flight manifest and monitors constellation health; individual satellite failures require replacement scheduling
- **Strategic effect:** Far-side science unlocked; crater-floor operations no longer limited by comms windows; baseline for eventual Mars relay architecture

#### Mars Preparation

Mars ops preparation is the final research tree. It converts Luna Base Alpha from a destination into a *rehearsal* — every system stress-tested at 1/6 g, 3-day transit away, before committing it to a 20-minute-delay, 9-month-transit environment.

- **Mars Starlink constellation design** — the lunar constellation serves as the reference architecture; player commissions the scaled-up interplanetary relay network (Mars NRHO + areosynchronous + polar coverage)
- **Starboost Mars variant** — propellant production figures from lunar ISRU feed the Mars transfer vehicle fuel budget; player manages the depot fill rate against departure windows
- **Crew selection and training** — long-duration psychological profiles from lunar postings populate the Mars crew candidate pool; [Stargym](./modules/stargym) centrifuge data informs the Mars g-transition protocol
- **ISRU proof of concept** — Starlox + Starmethane operating autonomously for one full Earth year without resupply is the certification gate for the Mars ISRU design
- **Strategic effect:** Completing all Mars preparation milestones triggers the **"First Mars Window"** endgame event — the player chooses whether to commit the first crew, extend rehearsal, or hand off to a Mars-specific mission team

---

## Playable paths through the game — quick reference

<Infographic
  id="game-paths"
  alt="Playable paths through the game, five phases in order. Phase 1, Starbase MC: first crew survives, Staroffice landed. Phase 2, dual control: ISRU over 50%, 12 crew, first autonomous emergency, with fast-ISRU, safety-first and science tracks. Phase 3, Moon MCC: 50 crew, methalox loop closed, governance vote, with deep base, rim expansion and export economy tracks. Phase 4, Stargov activated: choose an endgame path (corporate continuity, scientific commonwealth, self-sufficient settlement or commercial hub). Phase 5, mega-infrastructure in any order: mass driver, moon crane, Gateway, lunar Starlink and the Mars preparation track."
/>

<details>
<summary>Process flow as a diagram</summary>

```mermaid
flowchart TD
  P1["Phase 1: Starbase MC<br/>first crew survives, Staroffice landed"]
  P2["Phase 2: Dual control<br/>ISRU #gt;50%, 12 crew, first autonomous emergency<br/>• Fast-ISRU track: prioritise Starlox → Starmethane → logistics loop<br/>• Safety-first track: Starevac × crew count, Starhospital first, then expand<br/>• Science track: Starlab + Starhelium early, sell data for manifest slots"]
  P3["Phase 3: Moon MCC<br/>50 crew, methalox loop closed, governance vote<br/>• Deep base track: Stardig + Starburrow subterranean expansion<br/>• Rim expansion: more Startowers, longer gondola, Startrack tram<br/>• Export economy: Lox/methane manifest to orbit"]
  P4["Phase 4: Stargov activated<br/>endgame path selection<br/>• Corporate continuity<br/>• Scientific commonwealth<br/>• Self-sufficient settlement<br/>• Commercial hub (Mars staging point)"]
  P5["Phase 5: Mega-infrastructure (any order, coalition-dependent)<br/>• Mass driver → export economy at scale<br/>• Moon crane → crater-floor heavy industry<br/>• Gateway (partners) → international legitimacy + NRHO staging<br/>• Lunar Starlink → full-surface coverage, far-side science<br/>• Mars prep track: Starlink Mars design → ISRU cert year → crew selection → “First Mars Window” endgame event"]
  P1 --> P2 --> P3 --> P4 --> P5
```

</details>

---

## Key mechanics overview

| Mechanic | Description |
|----------|-------------|
| **Starboost manifest** | Each flight carries one module; choose wisely given the launch window and current base need |
| **Comms delay** | Grows in importance each phase; surface must act autonomously under delay |
| **Resource loops** | Power → water electrolysis → O₂/H₂ → Sabatier → methane; closing loops reduces dependency |
| **Crew state** | Fatigue, health, morale, specialisation; managed through Starcafe, Stargym, Starcare, Startheater |
| **Emergency events** | Equipment failures, medical incidents, dust events, micrometeorite strikes |
| **Earth relationship** | Budget, manifest authority, regulatory approval — all erode as lunar autonomy grows |
| **Tech unlocks** | Modules gate each other; Starbano unlocks Starpotash; Starcrete requires Starpotash and Starwater |
| **Mass driver** | Track-bed construction, power scheduling, export queue, debris tracking on failed shots |
| **Moon crane** | Rim-anchor fabrication, lift scheduling, gondola conflict resolution |
| **Gateway diplomacy** | Partner negotiation, module contribution quotas, crew quota treaties, joint-science scheduling |
| **Constellation health** | Satellite deployment manifests, failure-replacement queuing, coverage-gap monitoring |
| **Mars prep tree** | ISRU autonomous-year certification, crew psychological profiles, interplanetary Starlink design, departure-window countdown |

---

## Implementation notes

This documentation is the design source of truth for the game. The intended implementation sequence:

1. **In-browser game** — React-based, running in Docusaurus or as a standalone SPA. Uses the existing 3D model infrastructure ([Startower JscadViewer](./modules/startower)) as a basis for the visual layer.
2. **React Native mobile** — same game logic, native shell, offline-capable.
3. **Native Apple / Android** — performance-optimised native port for App Store / Google Play distribution.

The module catalogue, phase logic, and resource graphs should be expressed as pure data (JSON/YAML) from the start so the same model drives all three targets without duplication.
