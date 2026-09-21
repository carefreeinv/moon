/**
 * Starcarousel — tower-mounted swing-ride centrifuge habitat
 * OpenJSCAD V2 model, 1:10 scale
 *
 * Per the module description:
 *   - 50 m mast on a Starship-diameter base ring, same drill-anchor profile
 *     as Startower: 6 outrigger anchor legs augered into the regolith
 *   - Powered rotating crown hub at the mast top
 *   - Two opposing 47 m truss arms (top + bottom chord with vertical struts)
 *   - Gondola habitat pods (6 × 4 m floor, 2.4 m ceiling) suspended from the
 *     arm tips on 4 m cable rigging — free-swinging like a fairground ride
 *   - At 4 RPM the centripetal acceleration (8.25 m/s²) against lunar
 *     gravity (1.62 m/s²) swings the pendulum to atan(8.25/1.62) ≈ 79°
 *     from vertical: the gondola floor becomes the outward wall (~1 G net)
 *   - Mast telescopes for transit — descent mode shows the compact stack
 *
 * Modes:
 *   operating — at 4 RPM: arms on crown, gondolas swung out ~79°
 *   landed    — mast erect, anchors deployed; arms not yet fitted (they
 *               arrive on the second Starboost flight) — compressed gondola
 *               pods staged on the surface beside the base
 *   descent   — telescoped transit stack: fairing, nose dome, engines, fins
 */

const jscad = require('@jscad/modeling')
const { union, subtract }                     = jscad.booleans
const { cylinder, cuboid, sphere }            = jscad.primitives
const { translate, rotate, rotateZ }          = jscad.transforms
const { colorize, colorNameToRgb }            = jscad.colors

const SCALE = 100

// Base + anchors (Startower drill-anchor profile)
const BASE_RING_RADIUS = 4.5 * SCALE
const BASE_RING_HEIGHT = 1.2 * SCALE
const BASE_RING_WALL   = 0.3 * SCALE
const NUM_LEGS         = 6
const LEG_TUBE_RADIUS  = 0.18 * SCALE
const LEG_SPREAD_RADIUS = 7.0 * SCALE

// Mast + crown
const MAST_RADIUS  = 1.5 * SCALE
const MAST_HEIGHT  = 50  * SCALE
const HUB_RADIUS   = 2.4 * SCALE
const HUB_HEIGHT   = 2.0 * SCALE

// Arms (truss) + gondolas
const ARM_LENGTH   = 47  * SCALE   // hub axis to gondola pivot
const CHORD_TOP_Z  = MAST_HEIGHT + 1.6 * SCALE
const CHORD_BOT_Z  = MAST_HEIGHT + 0.2 * SCALE
const CABLE_LEN    = 4.0 * SCALE
const GONDOLA_X    = 4.0 * SCALE   // radial (floor depth)
const GONDOLA_Y    = 6.0 * SCALE   // tangential (floor width)
const GONDOLA_Z    = 2.4 * SCALE   // ceiling height
// Pendulum equilibrium at 4 RPM: atan(8.25 / 1.62) ≈ 79° from vertical
const SWING_RAD    = Math.atan(8.25 / 1.62)

// ── Base ring (lander skirt) ────────────────────────────────────────────────
function baseRing () {
  const outer = cylinder({ radius: BASE_RING_RADIUS, height: BASE_RING_HEIGHT,
                            segments: 32, center: [0, 0, BASE_RING_HEIGHT / 2] })
  const inner = cylinder({ radius: BASE_RING_RADIUS - BASE_RING_WALL,
                            height: BASE_RING_HEIGHT + 1,
                            segments: 32, center: [0, 0, BASE_RING_HEIGHT / 2] })
  return colorize(colorNameToRgb('dimgray'), subtract(outer, inner))
}

// ── Anchor drill legs — deployed: pivot at ring, tip augered into regolith ──
function drillLeg (angleRad) {
  const HINGE_X = BASE_RING_RADIUS
  const HINGE_Z = BASE_RING_HEIGHT * 0.5
  const TIP_X   = LEG_SPREAD_RADIUS
  const TIP_Z   = -1.5 * SCALE   // auger depth below grade

  const dx = TIP_X - HINGE_X
  const dz = TIP_Z - HINGE_Z
  const armLen = Math.sqrt(dx * dx + dz * dz)
  const tiltAngle = Math.atan2(dz, dx)

  const armGeom = translate(
    [(HINGE_X + TIP_X) / 2, 0, (HINGE_Z + TIP_Z) / 2],
    rotate([0, -(Math.PI / 2 + tiltAngle), 0],
      cylinder({ radius: LEG_TUBE_RADIUS, height: armLen, segments: 12, center: [0, 0, 0] })
    )
  )
  return rotateZ(angleRad, armGeom)
}

function anchorLegs () {
  return colorize(colorNameToRgb('silver'),
    union(...[...Array(NUM_LEGS)].map((_, i) => drillLeg((i / NUM_LEGS) * Math.PI * 2)))
  )
}

// ── Mast + crown hub ────────────────────────────────────────────────────────
function mast () {
  return colorize(colorNameToRgb('silver'),
    cylinder({ radius: MAST_RADIUS, height: MAST_HEIGHT, segments: 32,
               center: [0, 0, MAST_HEIGHT / 2] })
  )
}

function crownHub () {
  const drum = cylinder({ radius: HUB_RADIUS, height: HUB_HEIGHT, segments: 32,
                           center: [0, 0, MAST_HEIGHT + HUB_HEIGHT / 2] })
  // Rotating coupling ring under the drum (the crown bearing line)
  const bearing = cylinder({ radius: HUB_RADIUS * 0.8, height: 0.3 * SCALE, segments: 32,
                              center: [0, 0, MAST_HEIGHT - 0.15 * SCALE] })
  return union(
    colorize(colorNameToRgb('dimgray'),  drum),
    colorize(colorNameToRgb('orange'),   bearing)
  )
}

// ── Truss arm — top and bottom chords with vertical struts ──────────────────
function trussArm () {
  const x0 = HUB_RADIUS
  const x1 = ARM_LENGTH
  const len = x1 - x0
  const cx = (x0 + x1) / 2

  const topChord = translate([cx, 0, CHORD_TOP_Z],
    cuboid({ size: [len, 0.5 * SCALE, 0.5 * SCALE] }))
  const botChord = translate([cx, 0, CHORD_BOT_Z],
    cuboid({ size: [len, 0.35 * SCALE, 0.35 * SCALE] }))

  const struts = []
  const NUM_STRUTS = 5
  for (let i = 1; i <= NUM_STRUTS; i++) {
    const sx = x0 + (len * i) / (NUM_STRUTS + 1)
    struts.push(translate([sx, 0, (CHORD_TOP_Z + CHORD_BOT_Z) / 2],
      cylinder({ radius: 0.08 * SCALE, height: CHORD_TOP_Z - CHORD_BOT_Z,
                 segments: 8, center: [0, 0, 0] })))
  }
  return colorize(colorNameToRgb('lightslategray'), union(topChord, botChord, ...struts))
}

// ── Gondola pendulum — cables + pod, hanging from the arm-tip pivot ─────────
// Built hanging straight down from the origin, then rotated about the pivot
// to the swing angle and translated to the arm tip.
function gondolaPendulum (swingRad) {
  const cable = (y) => translate([0, y, -CABLE_LEN / 2],
    cylinder({ radius: 0.04 * SCALE, height: CABLE_LEN, segments: 8, center: [0, 0, 0] }))
  const cables = colorize(colorNameToRgb('gainsboro'), union(cable(-1.2 * SCALE), cable(1.2 * SCALE)))

  const podZ = -CABLE_LEN - GONDOLA_Z / 2
  const pod = colorize(colorNameToRgb('lightsteelblue'),
    translate([0, 0, podZ], cuboid({ size: [GONDOLA_X, GONDOLA_Y, GONDOLA_Z] })))

  // Window band on the outward wall (local −Z floor face): at speed this is
  // the wall the lunar horizon scrolls past once per rotation.
  const windows = colorize([0.5, 0.75, 1.0, 1.0],
    translate([0, 0, podZ - GONDOLA_Z / 2],
      cuboid({ size: [GONDOLA_X * 0.7, GONDOLA_Y * 0.85, 0.1 * SCALE] })))

  // Negative Y-rotation tips the hanging pendulum outward toward +X
  return rotate([0, -swingRad, 0], union(cables, pod, windows))
}

function armAssembly (azimuthRad, swingRad) {
  const pivot = translate([ARM_LENGTH, 0, CHORD_BOT_Z], gondolaPendulum(swingRad))
  return rotateZ(azimuthRad, union(trussArm(), pivot))
}

// ── Compressed gondola pods staged on the surface (landed mode) ─────────────
// Pods arrive on flight 1 compressed to ~3 m height; arms come on flight 2.
function stagedPods () {
  const pod = (x, y) => translate([x, y, 1.5 * SCALE],
    cuboid({ size: [GONDOLA_X, GONDOLA_Y, 3.0 * SCALE] }))
  return colorize(colorNameToRgb('lightsteelblue'),
    union(pod(9 * SCALE, 5 * SCALE), pod(9 * SCALE, -5 * SCALE)))
}

// ── Descent — telescoped transit stack ──────────────────────────────────────
function descentStack () {
  const FAIRING_H = 12 * SCALE
  const z0 = BASE_RING_HEIGHT

  const fairing = colorize(colorNameToRgb('silver'),
    subtract(
      cylinder({ radius: BASE_RING_RADIUS, height: FAIRING_H, segments: 32,
                 center: [0, 0, z0 + FAIRING_H / 2] }),
      cylinder({ radius: BASE_RING_RADIUS - 0.12 * SCALE, height: FAIRING_H + 1, segments: 32,
                 center: [0, 0, z0 + FAIRING_H / 2] })
    )
  )

  const domeTop = z0 + FAIRING_H
  const dome = colorize(colorNameToRgb('gainsboro'),
    subtract(
      sphere({ radius: BASE_RING_RADIUS, segments: 24, center: [0, 0, domeTop] }),
      cylinder({ radius: BASE_RING_RADIUS + 1, height: BASE_RING_RADIUS * 2 + 2, segments: 24,
                 center: [0, 0, domeTop - (BASE_RING_RADIUS + 1)] })
    )
  )

  const collar = colorize(colorNameToRgb('orange'),
    subtract(
      cylinder({ radius: BASE_RING_RADIUS + 0.3 * SCALE, height: 0.6 * SCALE, segments: 32,
                 center: [0, 0, domeTop + 0.3 * SCALE] }),
      cylinder({ radius: BASE_RING_RADIUS - 0.1 * SCALE, height: 0.7 * SCALE, segments: 32,
                 center: [0, 0, domeTop + 0.3 * SCALE] })
    )
  )

  const engines = colorize(colorNameToRgb('steelblue'),
    union(...[0, 1, 2].map(i =>
      rotateZ((i / 3) * Math.PI * 2,
        translate([BASE_RING_RADIUS * 0.55, 0, -0.45 * SCALE],
          cylinder({ radius: 0.38 * SCALE, height: 0.9 * SCALE, segments: 12, center: [0, 0, 0] })
        )
      )
    ))
  )

  const fins = colorize(colorNameToRgb('slategray'),
    union(...[0, 1, 2, 3].map(i =>
      rotateZ((i / 4) * Math.PI * 2,
        translate([BASE_RING_RADIUS + 0.9 * SCALE, 0, z0 + FAIRING_H * 0.75],
          cuboid({ size: [1.8 * SCALE, 0.1 * SCALE, 3.5 * SCALE] })
        )
      )
    ))
  )

  return union(baseRing(), fairing, dome, collar, engines, fins)
}

function main (params) {
  const mode = (params && params.mode) || 'operating'

  if (mode === 'descent') {
    return descentStack()
  }

  if (mode === 'landed') {
    // Mast erect, anchors driven; arms await the second Starboost flight
    return union(baseRing(), anchorLegs(), mast(), crownHub(), stagedPods())
  }

  // operating — 4 RPM, gondolas at the ~79° pendulum equilibrium
  return union(
    baseRing(), anchorLegs(), mast(), crownHub(),
    armAssembly(0, SWING_RAD),
    armAssembly(Math.PI, SWING_RAD)
  )
}

module.exports = { main }
