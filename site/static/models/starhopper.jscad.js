/**
 * Starhopper — sub-orbital hopper vehicle (Starboost Stage 3)
 * OpenJSCAD V2 model — 1:10 scale
 *
 * Real-world:
 *   Body:         9 m dia × 20 m tall (taller Starship-style cylinder + nose)
 *   Nose cone:    3 m dia pointed nose
 *   Landing legs: 4 × deployable legs, ~8 m span when open
 *   Engine ring:  6 × Raptor-class engines at base
 *   Cargo hatch:  Large rectangular door on +X face at mid-body
 *   Propellant:   LCH4 + LOX tanks visible in interior
 *
 * Modes: landed | flight
 *   landed — legs deployed, sitting on surface
 *   flight  — legs folded, engines lit
 */
'use strict'
const jscad = require('@jscad/modeling')
const { subtract }                  = jscad.booleans
const { cylinder, cuboid }          = jscad.primitives
const { translate, rotate }         = jscad.transforms
const { colorize }                  = jscad.colors
const { accessLadder } = require('starlib')

const SCALE  = 100
const BODY_R = 4.5  * SCALE
const BODY_H = 20.0 * SCALE
const BODY_W = 0.15 * SCALE
const NOSE_R = BODY_R
const NOSE_H = 6.0  * SCALE   // taller pointed nose

// Cargo hatch
const HATCH_W = 3.0  * SCALE
const HATCH_H = 4.5  * SCALE

// Landing legs (4 ×, deployed)
const LEG_R      = 0.20 * SCALE
const LEG_H      = 8.0  * SCALE
const LEG_SPAN_R = BODY_R * 1.85   // how far out foot lands
const LEG_Z_PIVOT = 2.0  * SCALE   // height of leg pivot above ground

// Foot pad
const FOOT_R = 0.55 * SCALE
const FOOT_H = 0.18 * SCALE

// Engines (6 ×)
const ENG_R     = 0.55 * SCALE
const ENG_H     = 1.2  * SCALE
const ENG_RING_R = BODY_R * 0.65

// Engine bell
const BELL_R    = ENG_R * 1.4
const BELL_H    = 0.6  * SCALE

// Flame (flight mode)
const FLAME_R   = ENG_R * 0.9
const FLAME_H   = 4.5  * SCALE

const C_BODY  = [0.82, 0.84, 0.87]
const C_DARK  = [0.20, 0.22, 0.25]
const C_LEG   = [0.40, 0.42, 0.46]
const C_FOOT  = [0.35, 0.37, 0.42]
const C_ENG   = [0.22, 0.22, 0.24]
const C_BELL  = [0.55, 0.52, 0.50]
const C_HATCH = [0.30, 0.32, 0.36]
const C_FLAME = [0.95, 0.50, 0.10]   // orange engine plume
const C_WIN   = [0.55, 0.75, 0.90]

function c(col, g) { return colorize(col, g) }

function shell() {
  return subtract(
    cylinder({ radius: BODY_R, height: BODY_H, segments: 64 }),
    cylinder({ radius: BODY_R - BODY_W, height: BODY_H - 0.02 * SCALE, segments: 64 }),
  )
}
function noseCone() {
  return cylinder({ radiusBottom: NOSE_R, radiusTop: 0.25 * SCALE, height: NOSE_H, segments: 64 })
}
function cargoHatch(Z_BASE) {
  return c(C_HATCH,
    translate([BODY_R - BODY_W / 2, 0, Z_BASE - 2.0 * SCALE],
      cuboid({ size: [BODY_W + 0.04 * SCALE, HATCH_W, HATCH_H] }),
    ),
  )
}
function landingLegs(Z_BASE) {
  // 4 legs at 45° offsets
  return [0,1,2,3].map(i => {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4
    const xFoot = LEG_SPAN_R * Math.cos(angle)
    const yFoot = LEG_SPAN_R * Math.sin(angle)
    const xBase = BODY_R * 0.85 * Math.cos(angle)
    const yBase = BODY_R * 0.85 * Math.sin(angle)
    const zBase = LEG_Z_PIVOT
    const zFoot = FOOT_H / 2

    // Leg as a cylinder from pivot to foot position
    const dx = xFoot - xBase
    const dy = yFoot - yBase
    const dz = zFoot - zBase
    const legLen = Math.sqrt(dx*dx + dy*dy + dz*dz)
    const tiltZ  = Math.atan2(Math.sqrt(dx*dx + dy*dy), -dz)
    const rotZ   = Math.atan2(dy, dx) + Math.PI / 2

    return [
      c(C_LEG,
        translate([(xBase + xFoot) / 2, (yBase + yFoot) / 2, (zBase + zFoot) / 2],
          rotate([0, tiltZ, rotZ],
            cylinder({ radius: LEG_R, height: legLen, segments: 12 }),
          ),
        ),
      ),
      // Foot pad
      c(C_FOOT,
        translate([xFoot, yFoot, FOOT_H / 2],
          cylinder({ radius: FOOT_R, height: FOOT_H, segments: 16 }),
        ),
      ),
    ]
  }).flat()
}
function engineRing(Z_BASE) {
  return [0,1,2,3,4,5].map(i => {
    const a = (i / 6) * Math.PI * 2
    const x = ENG_RING_R * Math.cos(a)
    const y = ENG_RING_R * Math.sin(a)
    return [
      c(C_ENG,
        translate([x, y, Z_BASE - ENG_H / 2],
          cylinder({ radius: ENG_R, height: ENG_H, segments: 16 }),
        ),
      ),
      c(C_BELL,
        translate([x, y, Z_BASE - ENG_H - BELL_H / 2],
          cylinder({ radiusBottom: BELL_R, radiusTop: ENG_R, height: BELL_H, segments: 16 }),
        ),
      ),
    ]
  }).flat()
}
function flames(Z_BASE) {
  return [0,1,2,3,4,5].map(i => {
    const a = (i / 6) * Math.PI * 2
    const x = ENG_RING_R * Math.cos(a)
    const y = ENG_RING_R * Math.sin(a)
    return c(C_FLAME,
      translate([x, y, Z_BASE - ENG_H - 0.5 * SCALE - FLAME_H / 2 * 0.8],
        cylinder({ radiusTop: FLAME_R, radiusBottom: FLAME_R * 0.1, height: FLAME_H, segments: 12 }),
      ),
    )
  })
}
function groundDisc() {
  return c([0.14, 0.13, 0.12],
    translate([0, 0, -0.02 * SCALE],
      cylinder({ radius: BODY_R * 3.5, height: 0.04 * SCALE, segments: 64 }),
    ),
  )
}

function getParameterDefinitions() {
  return [{ name: 'mode', type: 'choice', initial: 'landed',
    values: ['landed','flight'], captions: ['Landed','Flight'] }]
}

function main(params = {}) {
  const mode = (params.mode ?? 'landed').toLowerCase()
  const Z_BASE = BODY_H / 2
  const parts = []

  parts.push(c(C_BODY, translate([0, 0, Z_BASE], shell())))
  parts.push(c(C_BODY, translate([0, 0, Z_BASE + BODY_H / 2], noseCone())))
  parts.push(cargoHatch(Z_BASE))
  engineRing(Z_BASE).forEach(g => parts.push(g))

  if (mode === 'landed') {
    landingLegs(Z_BASE).forEach(g => parts.push(g))
    parts.push(...accessLadder(0, BODY_R, Z_BASE - 2.0 * SCALE - HATCH_H / 2))
    parts.push(groundDisc())
  }

  if (mode === 'flight') {
    // legs folded up (simplified: small leg stubs at base)
    [0,1,2,3].map(i => {
      const a = (i/4)*Math.PI*2 + Math.PI/4
      parts.push(c(C_LEG,
        translate([BODY_R * 0.85 * Math.cos(a), BODY_R * 0.85 * Math.sin(a), LEG_R * 2],
          cylinder({ radius: LEG_R, height: LEG_R * 4, segments: 12 }),
        ),
      ))
    })
    flames(Z_BASE).forEach(g => parts.push(g))
    // No ground — vehicle is in flight (sky) but we still show ground for reference
    parts.push(c([0.06, 0.05, 0.04],
      translate([0, 0, -FLAME_H - 2.0 * SCALE - 0.04 * SCALE],
        cylinder({ radius: BODY_R * 3.5, height: 0.04 * SCALE, segments: 64 }),
      ),
    ))
  }

  return parts
}

module.exports = { main, getParameterDefinitions }
