/**
 * Starmirror — crater-rim solar concentrator station (Starboost Stage 3)
 * OpenJSCAD V2 model — 1:10 scale
 *
 * Real-world:
 *   Base module:    Compact Starboost remnant hull, ~9 m dia × 6 m tall
 *   Gimbal mast:   Hollow structural column, ~1 m dia × 8 m tall
 *   Mirror panel:  Large flat reflector, 8 m × 4 m, aluminised surface
 *   Gimbal rings:  Two-axis mount at top of mast
 *   Rim foundation: Set onto crater rim; rim slope implied by terrain disc
 *
 * Modes: stowed | deployed
 *   stowed   — mirror folded flat, lying horizontal atop mast
 *   deployed — mirror angled at ~45°, aimed at sun direction
 */
'use strict'
const jscad = require('@jscad/modeling')
const { subtract }              = jscad.booleans
const { cylinder, cuboid }     = jscad.primitives
const { translate, rotate }    = jscad.transforms
const { colorize }             = jscad.colors

const SCALE  = 100
const BODY_R = 4.5  * SCALE
const BODY_H = 6.0  * SCALE
const BODY_W = 0.15 * SCALE

// Gimbal mast
const MAST_R = 0.5  * SCALE
const MAST_H = 8.0  * SCALE

// Mirror panel
const MIRROR_W = 8.0  * SCALE
const MIRROR_D = 4.0  * SCALE
const MIRROR_T = 0.12 * SCALE

// Gimbal ring (two rings at mast top)
const GIMB_R   = 1.0  * SCALE
const GIMB_T   = 0.12 * SCALE
const GIMB_H   = 0.4  * SCALE

// Stabiliser guy-wires (simplified as thin rods)
const GUY_R    = 0.06 * SCALE

const C_BODY   = [0.68, 0.70, 0.72]
const C_DARK   = [0.22, 0.24, 0.28]
const C_MAST   = [0.55, 0.58, 0.62]
const C_MIRROR = [0.90, 0.92, 0.95]   // bright aluminised
const C_GIMBAL = [0.50, 0.52, 0.55]
const C_GUY    = [0.40, 0.42, 0.46]

function c(col, g) { return colorize(col, g) }

function baseModule() {
  return c(C_BODY,
    translate([0, 0, BODY_H / 2],
      subtract(
        cylinder({ radius: BODY_R, height: BODY_H, segments: 64 }),
        cylinder({ radius: BODY_R - BODY_W, height: BODY_H - 0.02 * SCALE, segments: 64 }),
      ),
    ),
  )
}
function roofPlate() {
  return c(C_DARK,
    translate([0, 0, BODY_H],
      cylinder({ radius: BODY_R, height: 0.3 * SCALE, segments: 64 }),
    ),
  )
}
function mast() {
  return c(C_MAST,
    translate([0, 0, BODY_H + MAST_H / 2],
      cylinder({ radius: MAST_R, height: MAST_H, segments: 20 }),
    ),
  )
}
const MAST_TOP_Z = BODY_H + MAST_H

function gimbalRings() {
  return [
    c(C_GIMBAL,
      translate([0, 0, MAST_TOP_Z],
        subtract(
          cylinder({ radius: GIMB_R, height: GIMB_H, segments: 24 }),
          cylinder({ radius: GIMB_R - GIMB_T, height: GIMB_H + 0.01 * SCALE, segments: 24 }),
        ),
      ),
    ),
    c(C_GIMBAL,
      translate([0, 0, MAST_TOP_Z + GIMB_H + 0.1 * SCALE],
        subtract(
          cylinder({ radius: GIMB_R * 0.85, height: GIMB_H, segments: 24 }),
          cylinder({ radius: GIMB_R * 0.85 - GIMB_T, height: GIMB_H + 0.01 * SCALE, segments: 24 }),
        ),
      ),
    ),
  ]
}
function mirrorPanel(deployed) {
  const Z = MAST_TOP_Z + GIMB_H * 2 + MIRROR_T / 2 + 0.1 * SCALE
  const panelGeo = cuboid({ size: [MIRROR_W, MIRROR_D, MIRROR_T] })
  if (deployed) {
    // Angled 45° to catch sunlight from the sky
    return c(C_MIRROR,
      translate([0, -MIRROR_D / 4, Z],
        rotate([Math.PI / 4, 0, 0], panelGeo),
      ),
    )
  } else {
    // Flat horizontal (stowed on top of mast)
    return c(C_MIRROR,
      translate([0, 0, Z], panelGeo),
    )
  }
}
function guyWires() {
  // 4 × diagonal rods from mast top to base rim
  return [0,1,2,3].map(i => {
    const angle = (i / 4) * Math.PI * 2
    const xTip = 0
    const yTip = 0
    const zTip = MAST_TOP_Z
    const xFoot = BODY_R * Math.cos(angle)
    const yFoot = BODY_R * Math.sin(angle)
    const zFoot = BODY_H
    const dx = xFoot - xTip
    const dy = yFoot - yTip
    const dz = zFoot - zTip
    const len = Math.sqrt(dx*dx + dy*dy + dz*dz)
    const tiltZ = Math.atan2(Math.sqrt(dx*dx + dy*dy), -dz)
    const rotZ  = Math.atan2(dy, dx) + Math.PI / 2
    return c(C_GUY,
      translate([(xTip + xFoot) / 2, (yTip + yFoot) / 2, (zTip + zFoot) / 2],
        rotate([0, tiltZ, rotZ],
          cylinder({ radius: GUY_R, height: len, segments: 8 }),
        ),
      ),
    )
  })
}
function groundDisc() {
  return c([0.14, 0.13, 0.12],
    translate([0, 0, -0.02 * SCALE],
      cylinder({ radius: BODY_R * 2.5, height: 0.04 * SCALE, segments: 64 }),
    ),
  )
}

function getParameterDefinitions() {
  return [{ name: 'mode', type: 'choice', initial: 'deployed',
    values: ['stowed','deployed'], captions: ['Stowed','Deployed'] }]
}

function main(params = {}) {
  const mode = (params.mode ?? 'deployed').toLowerCase()
  const deployed = mode === 'deployed'
  const parts = []

  parts.push(baseModule())
  parts.push(roofPlate())
  parts.push(mast())
  gimbalRings().forEach(g => parts.push(g))
  parts.push(mirrorPanel(deployed))
  guyWires().forEach(g => parts.push(g))
  parts.push(groundDisc())

  return parts
}

module.exports = { main, getParameterDefinitions }
