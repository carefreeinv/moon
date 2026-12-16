/**
 * Stardig — robotic regolith excavation machine (Starboost Stage 3)
 * OpenJSCAD V2 model — 1:10 scale
 *
 * Real-world:
 *   Chassis:         ~10 m long × 5 m wide tracked platform
 *   Boom arm:        Articulated ~14 m hydraulic boom, extends over pit
 *   Cutter head:     Rotary drum with carbide picks, ~2.5 m dia
 *   Outriggers:      2 × hydraulic stabiliser legs (deployed when digging)
 *   Spoil conveyor:  Belt conveyor on top of chassis, deposits spoil in ring
 *   Control cab:     Small pressurised pod at rear of chassis
 *   Shipping ring:   Standard Starboost ring for transit
 *
 * Modes: operating | transit
 */
'use strict'
const jscad = require('@jscad/modeling')
const { union, subtract }           = jscad.booleans
const { cylinder, cuboid, sphere }  = jscad.primitives
const { translate, rotate }         = jscad.transforms
const { colorize }                  = jscad.colors

const SCALE = 100

// Chassis
const CH_L  = 10.0 * SCALE
const CH_W  = 5.0  * SCALE
const CH_H  = 2.5  * SCALE
const CH_Z  = 0.6  * SCALE   // clearance above ground

// Tracks
const TR_W  = 0.8  * SCALE
const TR_H  = 0.5  * SCALE
const TR_R  = 0.28 * SCALE

// Boom arm (extends from +X end, angled ~30° downward to pit)
const BOOM_R   = 0.35 * SCALE
const BOOM_L1  = 8.0  * SCALE   // first segment
const BOOM_L2  = 6.0  * SCALE   // second segment
const BOOM_ANG = (25 * Math.PI) / 180  // downward angle

// Cutter head (at end of boom)
const CUTTER_R = 1.25 * SCALE
const CUTTER_L = 2.5  * SCALE

// Outriggers (2 × on ±Y sides)
const OUTRIG_R = 0.18 * SCALE
const OUTRIG_L = 4.0  * SCALE

// Spoil conveyor (belt across top of chassis)
const CONV_W   = 1.0  * SCALE
const CONV_H   = 0.35 * SCALE

// Control cab (rear −X end, top of chassis)
const CAB_W    = 2.0  * SCALE
const CAB_D    = 2.0  * SCALE
const CAB_H    = 2.0  * SCALE

// Shipping ring
const RING_R   = 4.5  * SCALE
const RING_H   = 4.5  * SCALE
const RING_T   = 0.20 * SCALE
const ENG_R    = 0.38 * SCALE
const ENG_H    = 0.9  * SCALE

const C_CHASSIS = [0.25, 0.27, 0.30]
const C_TRACK   = [0.15, 0.15, 0.15]
const C_BOOM    = [0.50, 0.48, 0.45]
const C_CUTTER  = [0.60, 0.58, 0.55]
const C_TIPS    = [0.80, 0.65, 0.10]   // carbide tips yellow
const C_OUTRIG  = [0.35, 0.37, 0.40]
const C_CONV    = [0.40, 0.42, 0.46]
const C_CAB     = [0.45, 0.55, 0.65]   // blue cab
const C_RING    = [0.72, 0.74, 0.76]
const C_ENG     = [0.22, 0.22, 0.24]
const C_ORANGE  = [1.0, 0.42, 0.02]

function c(col, g) { return colorize(col, g) }

function chassis() {
  const ZC = CH_Z + CH_H / 2
  return c(C_CHASSIS,
    translate([0, 0, ZC], cuboid({ size: [CH_L, CH_W, CH_H] })),
  )
}
function tracks() {
  return [-1, 1].map(side => {
    const yOff = side * (CH_W / 2 - TR_W / 2 + 0.05 * SCALE)
    const band = c(C_TRACK,
      translate([0, yOff, TR_H / 2], cuboid({ size: [CH_L + TR_R * 2, TR_W, TR_H] })),
    )
    const wheels = [-1, 1].map(end =>
      c(C_TRACK,
        translate([end * (CH_L / 2), yOff, TR_H / 2],
          rotate([Math.PI / 2, 0, 0],
            cylinder({ radius: TR_R, height: TR_W, segments: 16 }),
          ),
        ),
      ),
    )
    return [band, ...wheels]
  }).flat()
}
// Boom arm (two segments, angled down toward pit at +X)
function boomArm() {
  const Z_PIVOT = CH_Z + CH_H + 0.5 * SCALE
  const X_PIVOT = CH_L / 2 - 1.0 * SCALE

  // First segment
  const dx1 = Math.cos(BOOM_ANG) * BOOM_L1
  const dz1 = -Math.sin(BOOM_ANG) * BOOM_L1
  const s1 = c(C_BOOM,
    translate([X_PIVOT + dx1 / 2, 0, Z_PIVOT + dz1 / 2],
      // a cylinder starts along Z: a quarter turn lays it along X, then it dips
      rotate([0, Math.PI / 2 + BOOM_ANG, 0],
        cylinder({ radius: BOOM_R, height: BOOM_L1, segments: 16 }),
      ),
    ),
  )
  // Second segment (slightly steeper angle)
  const ang2 = BOOM_ANG + (15 * Math.PI) / 180
  const x2Start = X_PIVOT + dx1
  const z2Start = Z_PIVOT + dz1
  const dx2 = Math.cos(ang2) * BOOM_L2
  const dz2 = -Math.sin(ang2) * BOOM_L2
  const s2 = c(C_BOOM,
    translate([x2Start + dx2 / 2, 0, z2Start + dz2 / 2],
      rotate([0, Math.PI / 2 + ang2, 0],
        cylinder({ radius: BOOM_R * 0.85, height: BOOM_L2, segments: 16 }),
      ),
    ),
  )
  // Cutter head at end of boom
  const xC = x2Start + dx2
  const zC = z2Start + dz2
  const cutter = c(C_CUTTER,
    translate([xC, 0, zC],
      rotate([Math.PI / 2, 0, 0],
        cylinder({ radius: CUTTER_R, height: CUTTER_L, segments: 24 }),
      ),
    ),
  )
  // Carbide tip rings
  const tips = [-0.5, 0, 0.5].map(dy =>
    c(C_TIPS,
      translate([xC, dy * CUTTER_L, zC],
        rotate([Math.PI / 2, 0, 0],
          cylinder({ radius: CUTTER_R + 0.15 * SCALE, height: 0.12 * SCALE, segments: 24 }),
        ),
      ),
    ),
  )
  return [s1, s2, cutter, ...tips]
}
// Outriggers (±Y, deployed)
function outriggers() {
  return [-1, 1].map(side => {
    const yEnd = side * (CH_W / 2 + OUTRIG_L * 0.85)
    return c(C_OUTRIG,
      translate([0.5 * SCALE, yEnd / 2, 0.5 * SCALE],
        rotate([Math.PI / 2, 0, 0],
          cylinder({ radius: OUTRIG_R, height: OUTRIG_L, segments: 12 }),
        ),
      ),
    )
  })
}
function conveyor() {
  return c(C_CONV,
    translate([0, 0, CH_Z + CH_H + CONV_H / 2],
      cuboid({ size: [CH_L * 0.75, CONV_W, CONV_H] }),
    ),
  )
}
function controlCab() {
  return c(C_CAB,
    translate([-CH_L / 2 + CAB_W / 2, 0, CH_Z + CH_H + CAB_H / 2],
      cuboid({ size: [CAB_W, CAB_D, CAB_H] }),
    ),
  )
}
function shippingRing(Z) {
  const ringShell = subtract(
    cylinder({ radius: RING_R, height: RING_H, segments: 64 }),
    cylinder({ radius: RING_R - RING_T, height: RING_H, segments: 64 }),
  )
  const flanges = [Z, Z + RING_H].map(z =>
    c(C_ORANGE,
      translate([0, 0, z],
        cylinder({ radius: RING_R * 1.04, height: 0.4 * SCALE, segments: 64 }),
      ),
    ),
  )
  return [c(C_RING, translate([0, 0, Z + RING_H / 2], ringShell)), ...flanges]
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
      cylinder({ radius: RING_R * 2.2, height: 0.04 * SCALE, segments: 64 }),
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
    tracks().forEach(g => parts.push(g))
    boomArm().forEach(g => parts.push(g))
    outriggers().forEach(g => parts.push(g))
    parts.push(conveyor())
    parts.push(controlCab())
    parts.push(groundDisc())
  }

  if (mode === 'transit') {
    const RISE = RING_H / 2
    // Chassis raised and stowed inside ring
    const stowedChassis = translate([0, 0, RISE], chassis())
    const stowedTracks = tracks().map(g => translate([0, 0, RISE], g))
    const stowedCab = translate([0, 0, RISE], controlCab())
    parts.push(stowedChassis)
    stowedTracks.forEach(g => parts.push(g))
    parts.push(stowedCab)
    shippingRing(0).forEach(g => parts.push(g))
    descentEngines(RING_H + 0.4 * SCALE).forEach(g => parts.push(g))
    parts.push(groundDisc())
  }

  return parts
}

module.exports = { main, getParameterDefinitions }
