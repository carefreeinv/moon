/**
 * Starcrete — geopolymer concrete production module (Starboost Stage 3)
 * OpenJSCAD V2 model, 1:10 scale (1 unit = 1 mm, model represents 1/10th of real size)
 *
 * Real-world dimensions (full scale):
 *   Body: NOT a habitat cylinder — a low tracked processing chassis.
 *   Chassis:      8 m long × 4 m wide × 2.5 m tall (low-slung, ground-hugging)
 *   Tracks:       Two crawler units (0.9 m wide, 1.1 m high, full chassis length) outboard of the chassis,
 *                 chassis deck carried 0.6 m above the ground on frame beams
 *   Jaw crusher:  Hopper box on +X end, 1.5 m × 1.5 m × 2.0 m
 *   Ball mill:    Large horizontal cylinder on chassis centre, 1.8 m dia × 3 m long
 *   Mixing drum:  Rotating angled drum on −X end, 1.4 m dia × 2.5 m
 *   KOH pipe:     Inlet pipe from +Y side at mid-chassis
 *   Slurry hose:  Output hose reel on −X end
 *   Shipping ring: Cylindrical adapter ring around chassis for Starboost transit
 *   Descent engines: 4 × on top of shipping ring
 *
 * Modes:
 *   surface — chassis on tracks, crusher hopper down, mixing drum active, hose reel out
 *   transit — chassis stowed inside cylindrical shipping ring, engines on top
 */

'use strict'

const jscad = require('@jscad/modeling')
const { union, subtract, intersect }                   = jscad.booleans
const { cylinder, cuboid, sphere }            = jscad.primitives
const { translate, rotate }                   = jscad.transforms
const { colorize }                            = jscad.colors

// ---------------------------------------------------------------------------
// Scale — 1:10
// ---------------------------------------------------------------------------
const SCALE = 100

// Chassis
const CHASSIS_L = 8.0  * SCALE
const CHASSIS_W = 4.0  * SCALE
const CHASSIS_H = 2.5  * SCALE

// Track — sits below chassis base
// Two crawler units stand outboard of the chassis, ground to deck height.
const TRACK_W   = 0.9  * SCALE
const TRACK_H   = 1.1  * SCALE   // crawler height (ground to top run)
const TRACK_R   = TRACK_H / 2    // end roller radius
const TRACK_L   = CHASSIS_L      // crawler length overall
const TRACK_Y   = CHASSIS_W / 2 + TRACK_W / 2 + 0.1 * SCALE   // crawler centre-line offset
const CHASSIS_LIFT = 0.6 * SCALE // chassis underside clear of the ground

const CHASSIS_Z = CHASSIS_LIFT + CHASSIS_H / 2   // chassis centre above ground

// Jaw crusher hopper (+X end, top of chassis)
const HOPPER_W  = 1.6  * SCALE
const HOPPER_D  = 1.6  * SCALE
const HOPPER_H  = 2.0  * SCALE

// Ball mill (horizontal cylinder, centre of chassis top)
const MILL_R    = 0.9  * SCALE
const MILL_L    = 3.0  * SCALE

// Mixing drum (angled on −X end)
const DRUM_R    = 0.70 * SCALE
const DRUM_L    = 2.5  * SCALE

// KOH inlet pipe (+Y side, mid-chassis)
const KOH_R     = 0.12 * SCALE
const KOH_H     = 1.5  * SCALE

// Slurry hose reel (−X end)
const REEL_R    = 0.45 * SCALE
const REEL_W    = 0.30 * SCALE

// Shipping ring
const RING_R    = 4.5  * SCALE
const RING_H    = 5.0  * SCALE   // just tall enough to enclose chassis
const RING_T    = 0.2  * SCALE

// Shipping ring flange
const FLANGE_R  = RING_R * 1.04
const FLANGE_H  = 0.4   * SCALE

// Descent engines on top of ring (4 × around top)
const ENG_R     = 0.38 * SCALE
const ENG_H     = 0.90 * SCALE
const ENG_RING_R = RING_R * 0.65

// Colours
const C_BODY    = [0.52, 0.50, 0.48]   // concrete grey
const C_CHASSIS = [0.30, 0.32, 0.35]   // dark steel chassis
const C_TRACK   = [0.18, 0.18, 0.18]   // very dark track rubber/steel
const C_HOPPER  = [0.48, 0.44, 0.40]   // dusty hopper
const C_MILL    = [0.40, 0.42, 0.45]   // steel mill
const C_DRUM    = [0.55, 0.50, 0.45]   // concrete drum (slightly warmer)
const C_KOH     = [0.85, 0.75, 0.20]   // yellow KOH line
const C_RING    = [0.72, 0.74, 0.76]   // bright shipping ring steel
const C_ORANGE  = [1.00, 0.42, 0.02]   // orange flange
const C_ENG     = [0.22, 0.22, 0.24]

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function c(col, geom) { return colorize(col, geom) }

// ---------------------------------------------------------------------------
// Chassis body
// ---------------------------------------------------------------------------
function chassis() {
  return c(C_CHASSIS,
    translate([0, 0, CHASSIS_Z],
      cuboid({ size: [CHASSIS_L, CHASSIS_W, CHASSIS_H] }),
    ),
  )
}

// ---------------------------------------------------------------------------
// Crawler tracks: two tread units either side of the chassis, each with end
// rollers, road wheels, tread lugs and a frame beam bolted to the chassis side
// ---------------------------------------------------------------------------
const C_WHEEL = [0.46, 0.47, 0.50]

function tracks() {
  const runL = TRACK_L - 2 * TRACK_R
  return [-1, 1].map(side => {
    const y = side * TRACK_Y
    const parts = []
    // Belt run between the end rollers
    parts.push(c(C_TRACK,
      translate([0, y, TRACK_H / 2], cuboid({ size: [runL, TRACK_W, TRACK_H] }))))
    // End rollers (rounded ends of the crawler)
    for (const end of [-1, 1]) {
      parts.push(c(C_TRACK,
        translate([end * runL / 2, y, TRACK_R],
          rotate([Math.PI / 2, 0, 0],
            cylinder({ radius: TRACK_R, height: TRACK_W, segments: 24 })))))
    }
    // Road wheels, slightly proud of the belt faces
    for (let i = 0; i < 5; i++) {
      parts.push(c(C_WHEEL,
        translate([(i - 2) * runL / 4, y, TRACK_R],
          rotate([Math.PI / 2, 0, 0],
            cylinder({ radius: 0.34 * SCALE, height: TRACK_W * 1.1, segments: 20 })))))
    }
    // Tread lugs along the ground run
    for (let i = 0; i < 14; i++) {
      parts.push(c(C_CHASSIS,
        translate([-TRACK_L / 2 + 0.5 * SCALE + i * (TRACK_L - SCALE) / 13, y, 0.04 * SCALE],
          cuboid({ size: [0.18 * SCALE, TRACK_W * 1.04, 0.08 * SCALE]}))))
    }
    // Frame beam tying the crawler to the chassis side
    const beamY = side * (CHASSIS_W / 2 + 0.05 * SCALE)
    parts.push(c(C_CHASSIS,
      translate([0, beamY, CHASSIS_LIFT + 0.4 * SCALE],
        cuboid({ size: [CHASSIS_L * 0.7, 0.2 * SCALE, 0.8 * SCALE] }))))
    return parts
  }).flat()
}

// ---------------------------------------------------------------------------
// Jaw crusher hopper (+X end, top of chassis)
// ---------------------------------------------------------------------------
function crusher() {
  const Z = CHASSIS_Z + CHASSIS_H / 2 + HOPPER_H / 2
  const X = CHASSIS_L / 2 - HOPPER_D / 2
  return [
    c(C_HOPPER,
      translate([X, 0, Z],
        cuboid({ size: [HOPPER_D, HOPPER_W, HOPPER_H] }),
      ),
    ),
    // V-shaped intake slot (remove a wedge from top)
    c(C_TRACK,
      translate([X, 0, Z + HOPPER_H * 0.35],
        cuboid({ size: [HOPPER_D * 0.6, HOPPER_W * 0.5, HOPPER_H * 0.3] }),
      ),
    ),
  ]
}

// ---------------------------------------------------------------------------
// Ball mill (horizontal cylinder on chassis top)
// ---------------------------------------------------------------------------
function ballMill() {
  const Z = CHASSIS_Z + CHASSIS_H / 2 + MILL_R + 0.1 * SCALE
  return [
    c(C_MILL,
      translate([0, 0, Z],
        rotate([0, Math.PI / 2, 0],
          cylinder({ radius: MILL_R, height: MILL_L, segments: 32 }),
        ),
      ),
    ),
    // End caps
    c(C_TRACK,
      translate([-MILL_L / 2, 0, Z],
        rotate([0, Math.PI / 2, 0],
          cylinder({ radius: MILL_R * 1.05, height: 0.15 * SCALE, segments: 24 }),
        ),
      ),
    ),
    c(C_TRACK,
      translate([MILL_L / 2, 0, Z],
        rotate([0, Math.PI / 2, 0],
          cylinder({ radius: MILL_R * 1.05, height: 0.15 * SCALE, segments: 24 }),
        ),
      ),
    ),
  ]
}

// ---------------------------------------------------------------------------
// Mixing drum (angled on −X end, tilted 15°)
// ---------------------------------------------------------------------------
function mixingDrum() {
  const TILT = (15 * Math.PI) / 180
  const X = -CHASSIS_L / 2 + DRUM_L * 0.6
  const Z = CHASSIS_Z + CHASSIS_H / 2 + DRUM_R + 0.1 * SCALE
  return [
    c(C_DRUM,
      translate([X, 0, Z],
        rotate([0, TILT, 0],
          cylinder({ radius: DRUM_R, height: DRUM_L, segments: 28 }),
        ),
      ),
    ),
    // Discharge chute at −X end
    c(C_CHASSIS,
      translate([X - DRUM_L / 2, 0, Z - DRUM_R],
        cuboid({ size: [0.3 * SCALE, 0.6 * SCALE, 0.8 * SCALE] }),
      ),
    ),
  ]
}

// ---------------------------------------------------------------------------
// KOH inlet pipe (+Y side, mid-chassis)
// ---------------------------------------------------------------------------
function kohPipe() {
  const Y = CHASSIS_W / 2 + KOH_H / 2
  const Z = CHASSIS_Z
  return [
    c(C_KOH,
      translate([0.5 * SCALE, Y, Z],
        rotate([Math.PI / 2, 0, 0],
          cylinder({ radius: KOH_R, height: KOH_H, segments: 12 }),
        ),
      ),
    ),
    // Connector knob
    c(C_KOH,
      translate([0.5 * SCALE, CHASSIS_W / 2 + 0.05 * SCALE, Z],
        rotate([Math.PI / 2, 0, 0],
          cylinder({ radius: KOH_R * 2.0, height: 0.2 * SCALE, segments: 12 }),
        ),
      ),
    ),
  ]
}

// ---------------------------------------------------------------------------
// Slurry hose reel (−X end, side-mounted)
// ---------------------------------------------------------------------------
function hoseReel() {
  const X = -CHASSIS_L / 2 - REEL_W / 2 - 0.05 * SCALE
  const Z = CHASSIS_Z + CHASSIS_H * 0.3
  return c(C_CHASSIS,
    translate([X, 0, Z],
      rotate([0, Math.PI / 2, 0],
        cylinder({ radius: REEL_R, height: REEL_W, segments: 24 }),
      ),
    ),
  )
}

// ---------------------------------------------------------------------------
// Shipping ring (transit mode)
// ---------------------------------------------------------------------------
function shippingRing() {
  const ringShell = subtract(
    cylinder({ radius: RING_R, height: RING_H, segments: 64 }),
    cylinder({ radius: RING_R - RING_T, height: RING_H, segments: 64 }),
  )
  return [
    c(C_RING,
      translate([0, 0, RING_H / 2], ringShell),
    ),
    // Top flange
    c(C_ORANGE,
      translate([0, 0, RING_H],
        cylinder({ radius: FLANGE_R, height: FLANGE_H, segments: 64 }),
      ),
    ),
    // Bottom flange
    c(C_ORANGE,
      translate([0, 0, 0],
        cylinder({ radius: FLANGE_R, height: FLANGE_H, segments: 64 }),
      ),
    ),
  ]
}

// ---------------------------------------------------------------------------
// Descent engines on top of shipping ring (4 ×)
// ---------------------------------------------------------------------------
function descentEngines() {
  return [0, 1, 2, 3].map(i => {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4
    const x = ENG_RING_R * Math.cos(angle)
    const y = ENG_RING_R * Math.sin(angle)
    return c(C_ENG,
      translate([x, y, RING_H + FLANGE_H + ENG_H / 2],
        cylinder({ radius: ENG_R, height: ENG_H, segments: 20 }),
      ),
    )
  })
}

// ---------------------------------------------------------------------------
// Ground disc
// ---------------------------------------------------------------------------
function groundDisc() {
  return c([0.14, 0.13, 0.12],
    translate([0, 0, -0.02 * SCALE],
      cylinder({ radius: RING_R * 2.2, height: 0.04 * SCALE, segments: 64 }),
    ),
  )
}

// ---------------------------------------------------------------------------
// getParameterDefinitions
// ---------------------------------------------------------------------------
function getParameterDefinitions() {
  return [
    {
      name: 'mode', type: 'choice', initial: 'surface',
      values:  ['surface', 'transit'],
      captions: ['Surface', 'Transit'],
    },
  ]
}

// ---------------------------------------------------------------------------
// main
// ---------------------------------------------------------------------------
function main(params = {}) {
  const mode = (params.mode ?? 'surface').toLowerCase()
  const showGround = !params.noGround

  const parts = []

  if (mode === 'surface') {
    parts.push(chassis())
    tracks().forEach(g => parts.push(g))
    crusher().forEach(g => parts.push(g))
    ballMill().forEach(g => parts.push(g))
    mixingDrum().forEach(g => parts.push(g))
    kohPipe().forEach(g => parts.push(g))
    parts.push(hoseReel())
    if (showGround) parts.push(groundDisc())
  }

  if (mode === 'transit') {
    // Chassis raised to sit inside ring centre
    const CHASSIS_RISE = RING_H / 2 - CHASSIS_H / 2 + TRACK_R
    // The crawlers' outer corners would reach past the ring wall, so the stowed
    // package is trimmed to the ring's inner bore.
    const bore = cylinder({ radius: RING_R - RING_T, height: RING_H * 2, segments: 64 })
    const chassisGroup = intersect(
      translate([0, 0, CHASSIS_RISE], union(chassis(), ...tracks())),
      translate([0, 0, RING_H / 2], bore),
    )
    parts.push(chassisGroup)
    // Ball mill and crusher visible through ring
    ballMill().forEach(g => parts.push(translate([0, 0, CHASSIS_RISE], g)))
    shippingRing().forEach(g => parts.push(g))
    descentEngines().forEach(g => parts.push(g))
    if (showGround) parts.push(groundDisc())
  }

  return parts
}

module.exports = { main, getParameterDefinitions }
