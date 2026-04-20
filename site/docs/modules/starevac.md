---
title: Starevac
description: "Emergency evacuation module — houses a 4-person Dragon capsule and service/propulsion module with delta-v sufficient for any evacuation scenario: lunar surface hop, orbital hold, Gateway docking, or full trans-Earth return."
tags: [health-safety]
---

# Starevac

**Class: Safety / Emergency Evacuation · Delivered by [Starboost](../starboost)**

Starevac is an emergency evacuation post — a pressurised standby module permanently housing a **SpaceX Dragon capsule** (4-person configuration) mated to a dedicated **service and propulsion module (SPM)**, kept in continuous launch-ready condition.

One Starevac covers four crew. A base housing twelve crew requires three Starevac units. They are distributed around the base — not clustered together — so that a single incident cannot take out all evacuation capacity simultaneously.

The capsule is not a comfortable transport. It is a lifeboat.

---

## Evacuation scenarios

A Starevac launch does not automatically mean Earth return. The correct destination depends on conditions that cannot be known until after launch. The SPM is sized for the worst case (full trans-Earth injection from the lunar surface), which means it carries more than enough delta-v for all lesser scenarios. Mission control and the capsule's autonomous GNC select the destination in real time based on a decision tree.

### Scenario A — Lunar surface hop to another base

If a second crewed base exists within sub-orbital range, the fastest and lowest-cost option is a point-to-point surface hop: ascend on a ballistic arc and land at the destination base. No orbital insertion, no TEI, no multi-day coast. Delta-v is 500–1,500 m/s depending on surface distance. The SPM has large propellant margin for this case. This option is only available if:
- Another base is within reachable range and is itself operational
- That base has capacity to receive additional crew
- Landing clearance can be confirmed before departure

This is the preferred option when it is available: fastest evacuation (under 1 hour surface-to-surface), lowest propellant use, crew remain on the Moon and can return to base once the emergency is resolved.

### Scenario B — Lunar orbit hold

If no surface destination is available and either (a) a TEI window is not immediately open or (b) Earth return conditions are unfavourable (splashdown weather, recovery assets not in position, crew medical state requires assessment before committing to reentry), the SPM inserts Dragon into a stable low lunar orbit to wait. The capsule can loiter in LLO for several days on Dragon's ECLSS and SPM power before committing to a final destination. During this window:
- TEI opportunity can be waited for (windows recur roughly every two hours in LLO)
- A Starboost rescue can be dispatched and rendezvous
- Earth recovery teams can reposition
- Crew condition can stabilise

This orbital hold option requires only the ascent delta-v (~1,870 m/s); TEI propellant is held in reserve.

### Scenario C — Gateway docking (when available)

Once the Lunar Gateway is operational in its near-rectilinear halo orbit (NRHO), it becomes the preferred intermediate refuge. Dragon is equipped with a standard docking adapter; the SPM performs the ascent and an NRHO rendezvous burn (~700–900 m/s from LLO). Crew board Gateway, which has independent life support, communications, and Earth-return capability. Gateway also has resupply lines and medical equipment unavailable on a capsule coast.

With Gateway present, a Starevac no longer needs to commit to a TEI burn autonomously. The capsule simply needs to reach Gateway; Earth return happens on Gateway's schedule with proper ground coordination. This substantially reduces the risk profile of the evacuation — the "just get off the Moon" problem is separated from the "get back to Earth" problem.

### Scenario D — Direct trans-Earth injection

If no lunar base hop, no orbital hold, and no Gateway are available or appropriate, the SPM executes the full mission: ascent to LLO, TEI burn, coast, Dragon separates, Earth direct reentry, parachute landing. This is the original design baseline and the scenario the SPM propellant budget is sized for.

| Manoeuvre | Scenario | Delta-v |
|-----------|----------|---------|
| Surface hop | A | ~500–1,500 m/s |
| Ascent to LLO | B, C, D | ~1,870 m/s |
| LLO → NRHO (Gateway) | C | +~800 m/s |
| Trans-Earth injection | D | +~820 m/s |
| Mid-course corrections | D | +~50 m/s |
| **SPM total capacity** | **worst case D** | **~2,740 m/s** |

---

## The Dragon capsule and service module

The Starevac vehicle stack consists of two elements: the **Dragon capsule** and the **service and propulsion module (SPM)**.

### Dragon capsule

The Dragon is a proven crewed Earth-return capsule with a heritage of crewed ISS missions. In the Starevac role it is operated in a stripped configuration — no cargo trunk, no docking adapter — mated directly to the SPM below. The four crew seats are accessed through the docking-ring hatch, which faces the pressurised tunnel connection from the base. Crew board via walkway in normal attire; no EVA suit is needed.

Dragon provides:
- 4-person crew capacity; full harness and seat restraint
- ECLSS for the coast phase: O₂/CO₂ management, thermal control, water
- Autonomous GNC for reentry targeting, parachute sequencing, and water/land landing
- 7-day crew consumable margin (well above the maximum 5-day coast)
- Draco thrusters for attitude control during coast and reentry orientation
- Heat shield rated for direct Earth entry from a trans-Earth trajectory
- Flotation collar for water landing; land landing with retro-thrust option

### Service and propulsion module (SPM)

The SPM is a purpose-built stage sitting below the Dragon that carries everything Dragon cannot: the main propulsion for lunar ascent and trans-Earth injection, additional propellant, power generation for the standby period, and communications hardware for the multi-day coast.

```
   ┌─────────────────┐
   │  DRAGON         │  ← 4-person capsule; boarding hatch faces base tunnel
   │  CAPSULE        │
   │                 │
   │  [heat shield]  │  ← base of capsule
   └────────┬────────┘
            │  mating ring
   ┌────────▼────────────────────────────────┐
   │  SERVICE & PROPULSION MODULE (SPM)      │
   │                                         │
   │  ┌───────────────┐  ┌────────────────┐  │
   │  │ Methalox main │  │ Solar panels   │  │
   │  │ engine        │  │ + batteries    │  │
   │  │ (ascent +TEI) │  │ (standby power)│  │
   │  └───────────────┘  └────────────────┘  │
   │  ┌─────────────────────────────────────┐ │
   │  │ Propellant tanks (methalox)         │ │
   │  │ LOX + LCH4 from base ISRU supply    │ │
   │  └─────────────────────────────────────┘ │
   └─────────────────────────────────────────┘
            │
       launch mount
   ══════════════════  lunar surface
```

### Delta-v budget

See the scenario table above. The SPM is sized for Scenario D (worst case: full surface-to-TEI). All lesser scenarios (hop, orbital hold, Gateway rendezvous) are covered by the same propellant load with margin.

Propellant mass for the full Scenario D mission: approximately 14,000–16,000 kg methalox in the SPM tanks, continuously topped from base [Starlox](./starlox) / [Starmethane](./starmethane) supply. The SPM separates from Dragon before Earth reentry; Dragon performs reentry alone.

---

## Standby module layout

The Starevac module is the pressurised enclosure that houses, maintains, and provides rapid access to the capsule. The capsule sits vertically on its launch mount within the module body, surrounded by its maintenance envelope.

```
        ┌──────────┐  ← capsule nose (top of module)
        │  CAPSULE │
        │          │  ← 4 crew seats; boarding hatch faces tunnel connection
        │  heat    │
        │  shield  │
        ├──────────┤  ← TEI propulsion module
        │  TEI     │
        │  stage   │
        ├──────────┤  ← launch mount / base plate
   ═════╪══════════╪═  lunar surface
```

The **boarding hatch** faces a pressurised tunnel connection to the base network. In an evacuation, crew walk through the tunnel and board without suiting up. The hatch and all boarding systems are designed for rapid ingress: a fully suited or unsuited crew member can board and strap in within 2 minutes.

Module systems:

| System | Function |
|--------|---------|
| Continuous monitoring | All capsule systems reported to [Starguard](./starguard) / [Stardata](./stardata) in real time |
| Propellant conditioning | Cryogenic methalox kept topped off from base propellant supply via umbilical |
| Power umbilical | Capsule powered from base grid continuously; internal batteries charged and ready |
| Pressurised maintenance bay | Small pressurised volume adjacent to capsule for routine inspections without EVA |
| Launch commit panel | Hardwired panel outside the tunnel hatch; single-action launch commit independent of Stardata |
| Emergency tunnel seal | Blast-rated tunnel disconnect; fires automatically on launch commit to prevent tunnel pressure loss at liftoff |

---

## Activation and launch sequence

```
  EVACUATION DECLARED (by crew or automatic Starguard trigger)
            │
            ▼
  1. Alert sounds in all pressurised modules
  2. Crew proceed to nearest assigned Starevac via tunnel
  3. Board capsule; hatch closes automatically after last boarding
  4. Stardata transmits evacuation event and status to Earth / Gateway
  5. Launch commit: crew activate panel, or Starguard auto-triggers
     if crew is incapacitated and life-sign threshold is breached
  6. Tunnel umbilical and propellant umbilical disconnect
  7. SPM fires — lunar surface departure
  8. GNC evaluates destination in priority order:
       (A) Surface hop to reachable base? → Execute if confirmed available
       (B) Gateway in reachable orbit?    → Rendezvous if confirmed operational
       (C) TEI window open + Earth recovery ready? → Execute TEI
       (default) Insert into LLO and hold; await ground coordination
  9. Hold, rendezvous, or coast phase depending on selected scenario
 10. Earth reentry (if Scenario D): Dragon separates from SPM,
     direct entry, parachute deploy, landing
```

The entire sequence from evacuation declaration to lunar surface departure takes under 5 minutes. No procedure requires contacting Earth for permission — communication delay makes that impossible in any case. Destination selection can be updated in flight as ground conditions become clearer.

---

## Policy alternative: resident Starships

As the base matures, a simpler policy may supersede Starevac entirely: **always keep at least two crewed-capable Starships on the surface, fuelled, and immediately boardable without EVA suits**.

Arguments for this approach:
- Starship carries 20+ crew vs. Dragon's 4 — a single vehicle covers the whole base
- Starship can perform any of the Starevac scenarios (surface hop, LLO hold, Gateway rendezvous, direct TEI) with much greater propellant reserves and without a purpose-built dedicated module
- No Starevac hardware to maintain, certify, or replace after each use
- Starship doubles as resupply and rotation vehicle — its presence is already justified by normal operations
- Boarding is compatible with interior-access tunnels once tunnel connections to the Starship landing pad are established; no EVA required

Arguments against (or limitations):
- The "two Starships on base" policy requires those vehicles to be held in reserve against operational pressure to fly them; this is a planning and governance problem, not a technical one
- During the early base period, Starships may not be permanently resident — they may drop cargo and immediately depart
- A propellant emergency (loss of Starlox/Starmethane production) could leave both Starships unfuelled simultaneously; Starevac propellant is separately locked
- Starship is a large vehicle requiring launch pad infrastructure; Dragon/SPM can be distributed around the base perimeter in smaller footprints, independently of the main pad

**Assessment:** The resident-Starships policy is clearly superior once the base has reached the operational tempo that makes permanent Starship presence economically rational. Starevac is the early-base / pre-Starship-station solution — a credible lifeboat for the period when a Starship may not be on the pad. Base safety plans should define the transition criterion (e.g. "two fuelled Starships resident at all times" replaces all Starevac obligations) and retire Starevac units as that threshold is met.

---

## Gateway integration

Lunar Gateway, once operational in its NRHO, changes the Starevac calculus significantly:

- The "get off the Moon" problem and the "get back to Earth" problem are decoupled. Starevac only needs to solve the first.
- Dragon reaches Gateway with ~2,670 m/s (ascent + NRHO insertion). Gateway provides shelter, medical facilities, communications, and scheduled Earth-return on its own timeline.
- TEI burn from NRHO is handled by Gateway's own propulsion or a crewed Orion/Dragon docked there — not the Starevac SPM.
- The SPM propellant fraction reserved for TEI (~820 m/s) becomes available as additional margin for the ascent and rendezvous, improving abort coverage for off-nominal ascents.

Bases operating with Gateway in orbit should update Starevac mission profiles to treat Gateway docking as the primary destination and direct TEI as the contingency-only fallback.

---

## Coverage and distribution

Each Starevac covers exactly 4 crew. Base planners size the Starevac fleet to the peak crew count:

| Base crew | Starevac units required |
|-----------|------------------------|
| 1–4 | 1 |
| 5–8 | 2 |
| 9–12 | 3 |
| 13–16 | 4 |

Units are sited in separated locations around the base so that a single explosion, pressure loss, or structural failure cannot simultaneously destroy more than one unit. Crew assignments to specific Starevac units rotate with EVA assignments so that the nearest unit to any crew member's working location is always their assigned lifeboat.

---

## Propellant supply

The TEI stage propellant tanks are kept full by a continuous trickle from the base methalox supply (Starlox + Starmethane). This imposes a small but continuous draw on ISRU production. The propellant is treated as mission-critical reserve — it is locked from use by any other system without a formal base command override.

---

## Physical description

| Property | Value |
|----------|-------|
| Class | Safety / Emergency Evacuation |
| Terminal phase | Propulsive soft landing (own descent stage) |
| Pressurisation | Full — maintenance bay and boarding tunnel connection pressurised |
| Capsule | SpaceX Dragon (4-person); standard docking adapter; heat shield rated for direct Earth entry |
| Service module | Dedicated SPM; methalox main engine; solar panels + batteries for standby; SPM separates before reentry |
| Capsule capacity | 4 persons |
| Total delta-v (SPM) | ~2,740 m/s (sized for worst-case full TEI; all lesser scenarios covered with margin) |
| Scenario priority | (A) Surface hop to nearby base → (B) Gateway docking → (C) TEI when window + recovery ready → (D) LLO hold |
| Propellant | Methalox; continuously topped from base Starlox / Starmethane supply; locked reserve |
| Hold / coast duration | Up to 7 days crew consumables; LLO hold possible within that window |
| Landing (direct return) | Dragon parachute to land or water; flotation collar; retro-thrust land-landing option |
| Launch readiness | Continuous; 5-minute activation-to-departure |
| Crew boarding | Pressurised tunnel, no EVA suit required |
| Autonomous operation | Fully autonomous from launch through destination selection and Earth return if crew is incapacitated |
| Distribution | One unit per 4 crew; sited at separated locations around base perimeter |
| Gateway compatibility | Dragon docking adapter; SPM delta-v covers NRHO rendezvous; TEI shifts to Gateway once available |
| Superseded by | Resident-Starships policy (≥2 fuelled crewed Starships on pad at all times); retired when that threshold is permanently met |
| Reuse | Dragon and SPM expended; Starevac standby module remains on Moon and is refitted with a replacement stack delivered by the next Starboost flight |
