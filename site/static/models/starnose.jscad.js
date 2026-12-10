/**
 * Starnose — Reusable Descent & Landing Module
 *
 * A self-contained terminal-descent lander that is stacked on top of each
 * Stage 3 habitat module during transit and through most of the lunar
 * landing burn.  Once the habitat is precisely set down and the legs are
 * stable, the Starnose fires its four engines, separates from the crown
 * plate, and hops to a staging area for refuelling and reuse on the next
 * delivery flight.
 *
 * The skirt that wraps around the habitat crown during flight creates a
 * protected void between the engine bells and the habitat roof — this space
 * is used to stow each module's deployable rooftop equipment during transit
 * (dishes, masts, radiators, vent stacks).  After the Starnose departs,
 * these accessories are deployed automatically.
 *
 * Key real-world dimensions:
 *   Outer diameter:   9.3 m  (skirt; 9.0 m body interface matches habitat)
 *   Propellant tanks: 4 × cylindrical, 1.0 m radius, arranged around central spine
 *   Engine count:     4 × vacuum-optimised methalox bells
 *   Landing legs:     4 × deployable, ~14 m tip-to-tip when open (7.0 m from axis)
 *   Total height:     ~8.5 m (nose tip to bottom of engine bells)
 *   Void depth:       ~0.8 m (skirt to crown plate, where accessories hide)
 *
 * Modes:
 *   stacked  — Starnose sitting on a generic habitat crown (transit config)
 *   surface  — standalone on the lunar surface after separating from a module
 *   descent  — in powered flight with legs folded
 *
 * SCALE: 100  →  1 unit = 1 cm  →  100 units = 1 m
 */

'use strict'

const jscad = require('@jscad/modeling')
const { union, subtract }                              = jscad.booleans
const { hull }                                         = jscad.hulls
const { cylinder, cuboid, sphere }                     = jscad.primitives
const { translate, rotate, rotateX, rotateZ, scale }   = jscad.transforms
const { colorize }                                     = jscad.colors

// ── Scale ──────────────────────────────────────────────────────────────────
const SCALE = 100  // 1 unit = 1 cm

// ── Z origin: interface plane ──────────────────────────────────────────────
// Z = 0  →  bottom face of the Starnose skirt = habitat crown plate top.
// Positive Z goes UP (toward nose tip).
// Negative Z goes DOWN (toward engine bells and leg tips).

// ── Outer mold line ────────────────────────────────────────────────────────
const BODY_R     = 4.50 * SCALE   // 4.5 m — matches habitat diameter
const BODY_WALL  = 0.10 * SCALE   // structural skin

// ── Nose cone ──────────────────────────────────────────────────────────────
const NOSE_H     = 2.00 * SCALE   // 2.0 m conical section
const NOSE_TIP_R = 0.25 * SCALE   // rounded tip radius

// ── Propellant section ─────────────────────────────────────────────────────
const PROP_H     = 3.50 * SCALE   // 3.5 m main tank cylinder height
const PROP_SHELL_T = BODY_WALL

// ── Four clustered cylindrical propellant tanks ────────────────────────────
const TANK_R     = 1.00 * SCALE   // 1.0 m tank radius
const TANK_H     = PROP_H * 0.88  // slightly shorter than shell
const TANK_OFF   = 2.20 * SCALE   // offset from body axis (centre-to-centre)

// ── Central structural spine ───────────────────────────────────────────────
const SPINE_R    = 0.30 * SCALE

// ── Skirt (below Z=0, wraps around habitat crown creating the void) ────────
const SKIRT_H    = 0.80 * SCALE
const SKIRT_R    = BODY_R + 0.15 * SCALE   // slight outward flare for clearance

// ── Engine bay (below skirt) ───────────────────────────────────────────────
const ENG_BAY_H  = 0.60 * SCALE
const ENG_OFF    = 2.20 * SCALE   // radial offset for engine cluster

// ── Vacuum-optimised methalox descent engine (4×) ─────────────────────────
const ENG_NOZZLE_R  = 0.55 * SCALE   // nozzle exit (wide bell)
const ENG_THROAT_R  = 0.20 * SCALE   // throat (top)
const ENG_BELL_H    = 0.80 * SCALE
const ENG_GIMBAL_R  = 0.15 * SCALE   // gimbal ring collar

// ── Landing legs (4×) ─────────────────────────────────────────────────────
// Hinge point on the lower body; strut extends diagonally outward and down.
const LEG_TUBE_R    = 0.07 * SCALE   // strut tube radius
const LEG_BRACE_R   = 0.05 * SCALE   // diagonal brace
const LEG_PAD_R     = 0.35 * SCALE   // foot pad disc radius
const LEG_PAD_H     = 0.08 * SCALE   // foot pad thickness
const LEG_HINGE_Z   = -(SKIRT_H + ENG_BAY_H * 0.4)  // hinge Z on body
const LEG_TIP_Z     = -(SKIRT_H + ENG_BAY_H + 1.50 * SCALE)  // tip Z (below engine bells)
const LEG_TIP_R     = BODY_R + 2.50 * SCALE  // deployed tip radial distance from axis

// ── Separation ring (pyrotechnic interface at Z = 0) ──────────────────────
const SEP_RING_R_OUT = BODY_R
const SEP_RING_R_IN  = BODY_R - 0.30 * SCALE
const SEP_RING_H     = 0.15 * SCALE

// ── Sensor dome on nose tip ────────────────────────────────────────────────
const SENSOR_DOME_R  = 0.40 * SCALE

// ── Helper: single propellant tank ────────────────────────────────────────
function propTank (angle) {
  const x = TANK_OFF * Math.cos(angle)
  const y = TANK_OFF * Math.sin(angle)
  const zc = PROP_H / 2        // tank centres at mid-height of prop section
  const tankBody = cylinder({ radius: TANK_R, height: TANK_H, segments: 24,
                               center: [x, y, zc] })
  // Domed end caps via hull of two spheres at top and bottom
  const capBot = translate([x, y, zc - TANK_H / 2 + TANK_R * 0.5],
                   sphere({ radius: TANK_R * 0.95, segments: 16 }))
  const capTop = translate([x, y, zc + TANK_H / 2 - TANK_R * 0.5],
                   sphere({ radius: TANK_R * 0.95, segments: 16 }))
  return colorize([0.78, 0.82, 0.88, 1.0], union(tankBody, capBot, capTop))
}

// ── Helper: single descent engine bell ────────────────────────────────────
function engBell (angle) {
  const x = ENG_OFF * Math.cos(angle)
  const y = ENG_OFF * Math.sin(angle)
  // Bell bottom (nozzle exit) at Z = -(SKIRT_H + ENG_BAY_H + ENG_BELL_H)
  const zBot = -(SKIRT_H + ENG_BAY_H + ENG_BELL_H)
  // Hull from a small throat disc to a larger exit disc
  const throat = translate([x, y, zBot + ENG_BELL_H],
                   cylinder({ radius: ENG_THROAT_R, height: 0.1, segments: 16, center: [0,0,0] }))
  const exit_  = translate([x, y, zBot + 0.05],
                   cylinder({ radius: ENG_NOZZLE_R, height: 0.1, segments: 16, center: [0,0,0] }))
  const bell   = colorize([0.55, 0.60, 0.65, 1.0], hull(throat, exit_))
  // Gimbal collar ring at throat
  const gimbal = colorize([0.40, 0.45, 0.50, 1.0],
                   translate([x, y, zBot + ENG_BELL_H],
                     cylinder({ radius: ENG_NOZZLE_R * 0.55, height: ENG_GIMBAL_R * 2,
                                 segments: 16, center: [0,0,0] })))
  return union(bell, gimbal)
}

// ── Helper: single landing leg (deployed, folding straight out and down) ───
function landingLeg (angle) {
  const hx = BODY_R * Math.cos(angle)
  const hy = BODY_R * Math.sin(angle)
  const tx = LEG_TIP_R * Math.cos(angle)
  const ty = LEG_TIP_R * Math.sin(angle)
  const hz = LEG_HINGE_Z
  const tz = LEG_TIP_Z

  // Main strut: hull of two small spheres at hinge and tip
  const hingeNode = translate([hx, hy, hz], sphere({ radius: LEG_TUBE_R * 1.5, segments: 8 }))
  const tipNode   = translate([tx, ty, tz], sphere({ radius: LEG_TUBE_R * 1.5, segments: 8 }))
  const strut     = colorize([0.60, 0.64, 0.70, 1.0], hull(hingeNode, tipNode))

  // Diagonal brace from mid-body to mid-strut
  const braceTop = translate([hx * 0.95, hy * 0.95, LEG_HINGE_Z * 0.3],
                     sphere({ radius: LEG_BRACE_R * 1.5, segments: 8 }))
  const braceMid = translate([(hx + tx) * 0.5, (hy + ty) * 0.5, (hz + tz) * 0.5 + 0.2 * SCALE],
                     sphere({ radius: LEG_BRACE_R * 1.5, segments: 8 }))
  const brace    = colorize([0.55, 0.59, 0.65, 1.0], hull(braceTop, braceMid))

  // Foot pad disc
  const pad = colorize([0.45, 0.48, 0.52, 1.0],
                translate([tx, ty, tz],
                  cylinder({ radius: LEG_PAD_R, height: LEG_PAD_H, segments: 16,
                              center: [0, 0, LEG_PAD_H / 2] })))
  return union(strut, brace, pad)
}

// ── Helper: landing leg folded against body ────────────────────────────────
function landingLegFolded (angle) {
  const hx = BODY_R * Math.cos(angle)
  const hy = BODY_R * Math.sin(angle)
  // Folded: leg runs parallel to body, against hull
  const foldTipX = BODY_R * Math.cos(angle)
  const foldTipY = BODY_R * Math.sin(angle)
  const topNode  = translate([hx, hy, LEG_HINGE_Z],
                    sphere({ radius: LEG_TUBE_R * 1.5, segments: 8 }))
  const botNode  = translate([foldTipX, foldTipY, LEG_HINGE_Z - 1.50 * SCALE],
                    sphere({ radius: LEG_TUBE_R * 1.5, segments: 8 }))
  return colorize([0.60, 0.64, 0.70, 1.0], hull(topNode, botNode))
}

// ── Outer pressure shell (hollow cylinder) ────────────────────────────────
function outerShell () {
  const outer = cylinder({ radius: BODY_R, height: PROP_H, segments: 48,
                            center: [0, 0, PROP_H / 2] })
  const inner = cylinder({ radius: BODY_R - PROP_SHELL_T, height: PROP_H + 1, segments: 48,
                            center: [0, 0, PROP_H / 2] })
  return colorize([0.82, 0.86, 0.90, 1.0], subtract(outer, inner))
}

// ── Nose cone (tapered from BODY_R at base to tip) ────────────────────────
function noseCone () {
  // Hull between a full-radius disc at the base and a tiny sphere at the tip
  const base = translate([0, 0, PROP_H],
                 cylinder({ radius: BODY_R, height: 0.05, segments: 48, center: [0,0,0] }))
  const tip  = translate([0, 0, PROP_H + NOSE_H - NOSE_TIP_R],
                 sphere({ radius: NOSE_TIP_R, segments: 16 }))
  const cone = colorize([0.80, 0.84, 0.88, 1.0], hull(base, tip))
  // Sensor dome at very tip
  const dome = colorize([0.85, 0.90, 0.92, 1.0],
                 translate([0, 0, PROP_H + NOSE_H],
                   sphere({ radius: SENSOR_DOME_R, segments: 16 })))
  return union(cone, dome)
}

// ── Central structural spine ───────────────────────────────────────────────
function centralSpine () {
  const fullH = PROP_H + SKIRT_H + ENG_BAY_H
  return colorize([0.50, 0.55, 0.60, 1.0],
    cylinder({ radius: SPINE_R, height: fullH, segments: 12,
               center: [0, 0, PROP_H / 2 - (SKIRT_H + ENG_BAY_H) / 2] }))
}

// ── Skirt ring (creates the protected void below) ─────────────────────────
function skirtRing () {
  const outer = cylinder({ radius: SKIRT_R, height: SKIRT_H, segments: 48,
                            center: [0, 0, -SKIRT_H / 2] })
  const inner = cylinder({ radius: BODY_R - BODY_WALL * 2, height: SKIRT_H + 1, segments: 48,
                            center: [0, 0, -SKIRT_H / 2] })
  return colorize([0.76, 0.80, 0.85, 1.0], subtract(outer, inner))
}

// ── Separation ring ───────────────────────────────────────────────────────
function separationRing () {
  const outer = cylinder({ radius: SEP_RING_R_OUT, height: SEP_RING_H, segments: 48,
                            center: [0, 0, -SEP_RING_H / 2] })
  const inner = cylinder({ radius: SEP_RING_R_IN,  height: SEP_RING_H + 1, segments: 48,
                            center: [0, 0, -SEP_RING_H / 2] })
  return colorize([0.40, 0.45, 0.50, 1.0], subtract(outer, inner))
}

// ── Engine bay ring structure ─────────────────────────────────────────────
function engBayRing () {
  const zTop = -SKIRT_H
  const zBot = -(SKIRT_H + ENG_BAY_H)
  const ring = subtract(
    cylinder({ radius: BODY_R, height: ENG_BAY_H, segments: 48, center: [0, 0, zTop - ENG_BAY_H / 2] }),
    cylinder({ radius: BODY_R - BODY_WALL * 1.5, height: ENG_BAY_H + 1, segments: 48, center: [0, 0, zTop - ENG_BAY_H / 2] })
  )
  return colorize([0.72, 0.76, 0.82, 1.0], ring)
}

// ── Simple representation of habitat crown (for 'stacked' mode) ───────────
// Shows just the top portion of a generic habitat so the interface is clear.
function habitatCrownStub () {
  // Cylindrical section (top 4 m of habitat body)
  const body   = colorize([0.30, 0.32, 0.36, 1.0],
                   cylinder({ radius: BODY_R, height: 4.0 * SCALE, segments: 48,
                               center: [0, 0, -(SKIRT_H + 4.0 * SCALE / 2)] }))
  // Roof cone
  const roofBase = translate([0, 0, -(SKIRT_H + 4.0 * SCALE)],
                    cylinder({ radius: BODY_R, height: 0.05, segments: 48, center: [0,0,0] }))
  // Hull creates the cone shape — roof sits below skirt
  // Actually roof is above the body and BELOW the skirt bottom (it's the top of the hab)
  // The habitat roof apex is at roughly Z = -(SKIRT_H) — right at the skirt base
  // So we just show a flat indicator
  const crownDisk = colorize([0.22, 0.28, 0.35, 1.0],
                     cylinder({ radius: 1.2 * SCALE, height: 0.3 * SCALE, segments: 32,
                                 center: [0, 0, -SKIRT_H / 2] }))
  return union(body, crownDisk)
}

// ── Assemble the Starnose proper ───────────────────────────────────────────
function starNoseBody (legsDeployed) {
  const angles  = [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2]
  const tanks   = angles.map(a => propTank(a))
  const engines = angles.map(a => engBell(a))
  const legs    = legsDeployed
    ? angles.map(a => landingLeg(a))
    : angles.map(a => landingLegFolded(a))

  return union(
    outerShell(),
    noseCone(),
    centralSpine(),
    skirtRing(),
    separationRing(),
    engBayRing(),
    ...tanks,
    ...engines,
    ...legs,
  )
}

// ── Main ───────────────────────────────────────────────────────────────────
function main (params) {
  const mode = (params && params.mode) || 'stacked'

  if (mode === 'stacked') {
    // Starnose sitting on top of a habitat (transit / pre-landing config).
    // Z=0 is the interface plane; we show the habitat crown stub below.
    return [starNoseBody(false), habitatCrownStub()]
  }

  if (mode === 'surface') {
    // Starnose alone on the lunar surface after separating from the module.
    // Translate so leg tips (LEG_TIP_Z) are at Z=0.
    const liftZ = -LEG_TIP_Z   // positive — lifts the model up so tips are at 0
    return [translate([0, 0, liftZ], starNoseBody(true))]
  }

  if (mode === 'descent') {
    // In powered flight, legs folded.
    return [starNoseBody(false)]
  }

  return [starNoseBody(false)]
}

// Stacked, the largest hull in the scene is the habitat stub, not the Starnose,
// so the viewer is told where this craft's own shell is.
function labelHull (params) {
  if (((params && params.mode) || 'stacked') !== 'stacked') return undefined
  return { radius: BODY_R, z0: 0, z1: PROP_H, thetaStart: 0, thetaLength: Math.PI * 2 }
}

module.exports = { main, labelHull }
