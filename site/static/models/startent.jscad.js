/**
 * Startent — deployable radiation / thermal shelter (Starboost Stage 3)
 * OpenJSCAD V2 model — 1:10 scale
 *
 * Real-world:
 *   Central module:   Compact Starboost hull (9 m dia × 12 m tall) — control & life support
 *   Stowed:           Tent bundle (compressed membrane + masts) stowed on roof as a flat pack
 *   Deployed:         4 × corner mast towers ~15 m tall at [±25 m, ±15 m];
 *                     flat membrane ~50 m × 30 m at 12 m height spans between them
 *   Guy wires:        Thin diagonal rods from tower tops to anchors at ground
 *   Tube ports:       2 × Startube ports on ±Y sides of central module
 *
 * Modes: stowed | deployed
 */
'use strict'
const jscad = require('@jscad/modeling')
const { subtract }              = jscad.booleans
const { cylinder, cuboid }     = jscad.primitives
const { translate, rotate }    = jscad.transforms
const { colorize }             = jscad.colors

const SCALE  = 100

// Central module
const BODY_R = 4.5  * SCALE
const BODY_H = 12.0 * SCALE
const BODY_W = 0.15 * SCALE
const ROOF_H = 1.0  * SCALE

// Stowed tent bundle (flat pack on roof)
const BUNDLE_W = BODY_R * 1.6
const BUNDLE_D = BODY_R * 1.6
const BUNDLE_H = 1.2  * SCALE

// Deployed tent geometry
const TENT_SPAN_X = 25.0 * SCALE   // half-span in X (mast at ±25 m)
const TENT_SPAN_Y = 15.0 * SCALE   // half-span in Y (mast at ±15 m)
const TENT_MEM_Z  = 12.0 * SCALE   // membrane height above ground
const TENT_MEM_T  = 0.15 * SCALE   // membrane thickness

// Mast towers
const TOWER_R  = 0.4  * SCALE
const TOWER_H  = 15.0 * SCALE

// Guy wires
const GUY_R    = 0.06 * SCALE

// Tube ports
const TUBE_R   = 0.8  * SCALE
const TUBE_D   = 0.4  * SCALE

const C_BODY   = [0.68, 0.70, 0.72]
const C_DARK   = [0.22, 0.24, 0.28]
const C_BUNDLE = [0.50, 0.52, 0.56]
const C_TOWER  = [0.40, 0.42, 0.46]
const C_TENT   = [0.92, 0.93, 0.95]   // bright aluminised tent membrane
const C_GUY    = [0.38, 0.40, 0.44]
const C_TUBE   = [0.55, 0.58, 0.62]

function c(col, g) { return colorize(col, g) }

function centralModule() {
  const Z_BASE = BODY_H / 2
  return [
    c(C_BODY,
      translate([0, 0, Z_BASE],
        subtract(
          cylinder({ radius: BODY_R, height: BODY_H, segments: 64 }),
          cylinder({ radius: BODY_R - BODY_W, height: BODY_H - 0.02 * SCALE, segments: 64 }),
        ),
      ),
    ),
    // Roof cap
    c(C_DARK,
      translate([0, 0, BODY_H],
        cylinder({ radius: BODY_R, height: ROOF_H, segments: 64 }),
      ),
    ),
    // Tube ports ±Y
    c(C_TUBE,
      translate([0,  BODY_R + TUBE_D / 2, BODY_H * 0.4],
        rotate([Math.PI / 2, 0, 0],
          cylinder({ radius: TUBE_R, height: TUBE_D, segments: 16 }),
        ),
      ),
    ),
    c(C_TUBE,
      translate([0, -BODY_R - TUBE_D / 2, BODY_H * 0.4],
        rotate([Math.PI / 2, 0, 0],
          cylinder({ radius: TUBE_R, height: TUBE_D, segments: 16 }),
        ),
      ),
    ),
  ]
}
function tentBundle() {
  return c(C_BUNDLE,
    translate([0, 0, BODY_H + ROOF_H + BUNDLE_H / 2],
      cuboid({ size: [BUNDLE_W, BUNDLE_D, BUNDLE_H] }),
    ),
  )
}
function mastTowers() {
  const positions = [
    [ TENT_SPAN_X,  TENT_SPAN_Y],
    [-TENT_SPAN_X,  TENT_SPAN_Y],
    [-TENT_SPAN_X, -TENT_SPAN_Y],
    [ TENT_SPAN_X, -TENT_SPAN_Y],
  ]
  return positions.map(([x, y]) =>
    c(C_TOWER,
      translate([x, y, TOWER_H / 2],
        cylinder({ radius: TOWER_R, height: TOWER_H, segments: 12 }),
      ),
    ),
  )
}
function tentMembrane() {
  const memW = TENT_SPAN_X * 2 + TOWER_R * 2
  const memD = TENT_SPAN_Y * 2 + TOWER_R * 2
  return c(C_TENT,
    translate([0, 0, TENT_MEM_Z + TENT_MEM_T / 2],
      cuboid({ size: [memW, memD, TENT_MEM_T] }),
    ),
  )
}
function guyWires() {
  const positions = [
    [ TENT_SPAN_X,  TENT_SPAN_Y],
    [-TENT_SPAN_X,  TENT_SPAN_Y],
    [-TENT_SPAN_X, -TENT_SPAN_Y],
    [ TENT_SPAN_X, -TENT_SPAN_Y],
  ]
  // Each tower top to 2 anchor points at ground near base of tent
  return positions.flatMap(([x, y]) => {
    const anchorX = x * 1.1
    const anchorY = y * 1.1
    const dx = anchorX - x
    const dy = anchorY - y
    const dz = -TOWER_H
    const len = Math.sqrt(dx*dx + dy*dy + dz*dz)
    const tiltZ = Math.atan2(Math.sqrt(dx*dx + dy*dy), -dz)
    const rotZ  = Math.atan2(dy, dx) + Math.PI / 2
    return [
      c(C_GUY,
        translate([x + dx / 2, y + dy / 2, TOWER_H / 2],
          rotate([0, tiltZ, rotZ],
            cylinder({ radius: GUY_R, height: len, segments: 8 }),
          ),
        ),
      ),
    ]
  })
}
function groundDisc(R) {
  return c([0.14, 0.13, 0.12],
    translate([0, 0, -0.02 * SCALE],
      cylinder({ radius: R, height: 0.04 * SCALE, segments: 64 }),
    ),
  )
}

function getParameterDefinitions() {
  return [{ name: 'mode', type: 'choice', initial: 'deployed',
    values: ['stowed','deployed'], captions: ['Stowed','Deployed'] }]
}

function main(params = {}) {
  const mode = (params.mode ?? 'deployed').toLowerCase()
  const parts = []

  centralModule().forEach(g => parts.push(g))

  if (mode === 'stowed') {
    parts.push(tentBundle())
    parts.push(groundDisc(BODY_R * 3.5))
  }

  if (mode === 'deployed') {
    mastTowers().forEach(g => parts.push(g))
    parts.push(tentMembrane())
    guyWires().forEach(g => parts.push(g))
    parts.push(groundDisc(TENT_SPAN_X * 1.5))
  }

  return parts
}

module.exports = { main, getParameterDefinitions }
