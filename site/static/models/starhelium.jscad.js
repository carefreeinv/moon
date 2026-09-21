/**
 * Starhelium — ³He regolith mining and cryogenic separation vehicle (Starboost Stage 3)
 * OpenJSCAD V2 model — 1:10 scale
 *
 * Real-world:
 *   Chassis:          Large 6-wheel drive platform, ~14 m long × 6 m wide
 *   Bucket-wheel:     Front excavator drum, ~3 m dia
 *   Rotary kiln:      Sealed heated drum on chassis centre, ~2.5 m dia × 8 m long
 *   Exhaust chimney:  Vent stack above kiln, ~1 m dia × 6 m tall
 *   Cryo separator:   4-stage cold-box tower on rear, ~2 m × 2 m × 5 m tall
 *   ³He storage tank: Compact cryogenic COPV on rear, ~1.5 m dia
 *   Control pod:      Cab at rear
 *   Shipping ring:    Standard ring for transit
 *
 * Modes: operating | transit
 */
'use strict'
const jscad = require('@jscad/modeling')
const { subtract }                  = jscad.booleans
const { cylinder, cuboid, sphere }  = jscad.primitives
const { translate, rotate }         = jscad.transforms
const { colorize }                  = jscad.colors

const SCALE = 100

const CH_L  = 14.0 * SCALE
const CH_W  = 6.0  * SCALE
const CH_H  = 2.5  * SCALE
const CH_Z  = 1.0  * SCALE   // tall wheels give more clearance

// Wheels (6-wheel drive: 3 pairs)
const WHL_R  = 0.90 * SCALE
const WHL_W  = 0.65 * SCALE

// Bucket-wheel excavator (+X end)
const BW_R   = 1.5  * SCALE
const BW_W   = 2.5  * SCALE

// Rotary kiln (horizontal, central)
const KILN_R = 1.25 * SCALE
const KILN_L = 8.0  * SCALE

// Chimney stack
const CHIM_R = 0.45 * SCALE
const CHIM_H = 6.0  * SCALE

// Cryo separator tower (rear −X end)
const CRYO_W = 2.0  * SCALE
const CRYO_D = 2.0  * SCALE
const CRYO_H = 5.0  * SCALE

// ³He storage sphere
const HE3_R  = 0.75 * SCALE

// Control pod
const CAB_W  = 2.0  * SCALE
const CAB_D  = 2.0  * SCALE
const CAB_H  = 2.0  * SCALE

// Shipping ring
const RING_R = 4.5  * SCALE
const RING_H = 5.0  * SCALE
const RING_T = 0.20 * SCALE
const ENG_R  = 0.38 * SCALE
const ENG_H  = 0.9  * SCALE

const C_CHASSIS = [0.30, 0.32, 0.35]
const C_WHEEL   = [0.15, 0.15, 0.15]
const C_KILN    = [0.55, 0.50, 0.45]
const C_CHIM    = [0.60, 0.62, 0.65]
const C_BW      = [0.40, 0.42, 0.45]
const C_CRYO    = [0.85, 0.88, 0.92]   // bright cryo tower
const C_HE3     = [0.20, 0.60, 0.90]   // blue ³He sphere
const C_CAB     = [0.45, 0.55, 0.65]
const C_RING    = [0.72, 0.74, 0.76]
const C_ORANGE  = [1.00, 0.42, 0.02]
const C_ENG     = [0.22, 0.22, 0.24]

function c(col, g) { return colorize(col, g) }

function chassis() {
  return c(C_CHASSIS,
    translate([0, 0, CH_Z + CH_H / 2], cuboid({ size: [CH_L, CH_W, CH_H] })),
  )
}
function wheels() {
  const WHEEL_X_POSITIONS = [-CH_L / 2 + 2.0 * SCALE, 0, CH_L / 2 - 2.0 * SCALE]
  return [-1, 1].flatMap(side => {
    const yOff = side * (CH_W / 2 + WHL_W / 2)
    return WHEEL_X_POSITIONS.map(xOff =>
      c(C_WHEEL,
        translate([xOff, yOff, WHL_R],
          rotate([Math.PI / 2, 0, 0],
            cylinder({ radius: WHL_R, height: WHL_W, segments: 20 }),
          ),
        ),
      ),
    )
  })
}
function bucketWheel() {
  const X = CH_L / 2 + BW_W / 2
  const Z = CH_Z + CH_H / 2
  return [
    c(C_BW,
      translate([X, 0, Z],
        rotate([Math.PI / 2, 0, 0],
          cylinder({ radius: BW_R, height: BW_W, segments: 24 }),
        ),
      ),
    ),
    // Bucket teeth (8 around rim)
    ...[0,1,2,3,4,5,6,7].map(i => {
      const a = (i / 8) * Math.PI * 2
      return c(C_CHASSIS,
        translate([X, BW_R * 0.9 * Math.sin(a), Z + BW_R * 0.9 * Math.cos(a)],
          cuboid({ size: [BW_W * 0.9, 0.25 * SCALE, 0.50 * SCALE] }),
        ),
      )
    }),
  ]
}
function kiln() {
  const Z = CH_Z + CH_H + KILN_R + 0.1 * SCALE
  return [
    c(C_KILN,
      translate([0, 0, Z],
        rotate([0, Math.PI / 2, 0],
          cylinder({ radius: KILN_R, height: KILN_L, segments: 28 }),
        ),
      ),
    ),
    // End caps
    c(C_CHASSIS, translate([-KILN_L / 2, 0, Z],
      rotate([0, Math.PI / 2, 0], cylinder({ radius: KILN_R * 1.06, height: 0.15 * SCALE, segments: 24 })),
    )),
    c(C_CHASSIS, translate([KILN_L / 2, 0, Z],
      rotate([0, Math.PI / 2, 0], cylinder({ radius: KILN_R * 1.06, height: 0.15 * SCALE, segments: 24 })),
    )),
    // Chimney on top of kiln centre
    c(C_CHIM,
      translate([0, 0, Z + KILN_R + CHIM_H / 2],
        cylinder({ radius: CHIM_R, height: CHIM_H, segments: 16 }),
      ),
    ),
  ]
}
function cryoTower() {
  const X = -CH_L / 2 + CRYO_W / 2 + 0.5 * SCALE
  const Z = CH_Z + CH_H
  return [
    c(C_CRYO,
      translate([X, 0, Z + CRYO_H / 2],
        cuboid({ size: [CRYO_W, CRYO_D, CRYO_H] }),
      ),
    ),
    // ³He storage sphere at top of tower
    c(C_HE3,
      translate([X, CRYO_D / 2 + HE3_R * 0.8, Z + CRYO_H + HE3_R],
        sphere({ radius: HE3_R, segments: 20 }),
      ),
    ),
  ]
}
function controlCab() {
  const X = -CH_L / 2 + CAB_W * 1.8
  return c(C_CAB,
    translate([X, 0, CH_Z + CH_H + CAB_H / 2],
      cuboid({ size: [CAB_W, CAB_D, CAB_H] }),
    ),
  )
}
function shippingRing(Z) {
  const shell = subtract(
    cylinder({ radius: RING_R, height: RING_H, segments: 64 }),
    cylinder({ radius: RING_R - RING_T, height: RING_H, segments: 64 }),
  )
  return [
    c(C_RING, translate([0, 0, Z + RING_H / 2], shell)),
    c(C_ORANGE, translate([0, 0, Z], cylinder({ radius: RING_R * 1.04, height: 0.4 * SCALE, segments: 64 }))),
    c(C_ORANGE, translate([0, 0, Z + RING_H], cylinder({ radius: RING_R * 1.04, height: 0.4 * SCALE, segments: 64 }))),
  ]
}
function descentEngines(Z) {
  return [0,1,2,3].map(i => {
    const a = (i/4)*Math.PI*2 + Math.PI/4
    return c(C_ENG,
      translate([RING_R * 0.65 * Math.cos(a), RING_R * 0.65 * Math.sin(a), Z + ENG_H / 2],
        cylinder({ radius: ENG_R, height: ENG_H, segments: 20 }),
      ))
  })
}
function groundDisc() {
  return c([0.14, 0.13, 0.12],
    translate([0, 0, -0.02 * SCALE],
      cylinder({ radius: RING_R * 2.5, height: 0.04 * SCALE, segments: 64 }),
    ),
  )
}

function getParameterDefinitions() {
  return [{ name: 'mode', type: 'choice', initial: 'operating',
    values: ['operating','transit'], captions: ['Operating','Transit'] }]
}

function main(params = {}) {
  const mode = (params.mode ?? 'operating').toLowerCase()
  const parts = []

  if (mode === 'operating') {
    parts.push(chassis())
    wheels().forEach(g => parts.push(g))
    bucketWheel().forEach(g => parts.push(g))
    kiln().forEach(g => parts.push(g))
    cryoTower().forEach(g => parts.push(g))
    parts.push(controlCab())
    parts.push(groundDisc())
  }

  if (mode === 'transit') {
    const RISE = RING_H / 2 - CH_H / 2
    const lift = g => translate([0, 0, RISE], g)
    parts.push(lift(chassis()))
    wheels().forEach(g => parts.push(lift(g)))
    kiln().forEach(g => parts.push(lift(g)))
    parts.push(lift(controlCab()))
    shippingRing(0).forEach(g => parts.push(g))
    descentEngines(RING_H + 0.4 * SCALE).forEach(g => parts.push(g))
    parts.push(groundDisc())
  }

  return parts
}

module.exports = { main, getParameterDefinitions }
