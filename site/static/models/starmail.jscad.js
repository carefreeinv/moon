/**
 * Starmail — logistics and shipping operations module (Starboost Stage 3)
 * OpenJSCAD V2 model — 1:10 scale
 *
 * Real-world:
 *   Body:             9 m dia × 16 m tall
 *   Cargo bay door:   Wide motorised hatch on +X face (lower half)
 *   Telescoping arm:  Folded pressurised arm on +X upper face (stowed)
 *   Startube ports:   2 × (±Y faces)
 *   Interior:         Shelving racks, manifest terminals, cargo airlock
 *
 * Modes: exterior | interior | descent
 */
'use strict'
const jscad = require('@jscad/modeling')
const { subtract }                  = jscad.booleans
const { cylinder, cuboid }          = jscad.primitives
const { translate, rotate }         = jscad.transforms
const { colorize }                  = jscad.colors

const SCALE = 100
const BODY_R = 4.5  * SCALE
const BODY_H = 16.0 * SCALE
const BODY_W = 0.15 * SCALE
const ADPT_H = 0.8  * SCALE
const ROOF_H = 1.5  * SCALE
const TUBE_R = 0.8  * SCALE
const TUBE_D = 0.4  * SCALE
const NOSE_H = 12.0 * SCALE
const ENG_R  = 0.38 * SCALE
const ENG_H  = 0.9  * SCALE

// Cargo bay door on +X face (lower half)
const DOOR_W = 3.5  * SCALE
const DOOR_H = 4.5  * SCALE

// Folded telescoping arm (+X upper face, stowed)
const ARM_L  = 3.0  * SCALE
const ARM_W  = 0.45 * SCALE

const C_BODY = [0.80, 0.82, 0.85]
const C_DARK = [0.22, 0.24, 0.28]
const C_DOOR = [0.35, 0.37, 0.40]   // dark cargo bay recess
const C_ARM  = [0.48, 0.50, 0.54]   // folded arm
const C_WIN  = [0.55, 0.75, 0.90]
const C_RACK = [0.30, 0.32, 0.36]
const C_TERM = [0.10, 0.15, 0.30]   // manifest terminal screen

function c(col, g) { return colorize(col, g) }

function shell() {
  return subtract(
    cylinder({ radius: BODY_R, height: BODY_H, segments: 64 }),
    cylinder({ radius: BODY_R - BODY_W, height: BODY_H - 0.02 * SCALE, segments: 64 }),
  )
}
function adapter() {
  return subtract(
    cylinder({ radius: BODY_R * 1.05, height: ADPT_H, segments: 64 }),
    cylinder({ radius: BODY_R * 0.3, height: ADPT_H + 0.01 * SCALE, segments: 64 }),
  )
}
function roofCap(Z_BASE) {
  return translate([0, 0, Z_BASE + BODY_H / 2],
    cylinder({ radius: BODY_R, height: ROOF_H, segments: 64 }),
  )
}
function tubePort(Z_BASE, ySign) {
  return c(C_DARK,
    translate([0, ySign * BODY_R, Z_BASE - 2.0 * SCALE],
      rotate([Math.PI / 2, 0, 0],
        cylinder({ radius: TUBE_R, height: TUBE_D, segments: 32 }),
      ),
    ),
  )
}
function cargoBayDoor(Z_BASE) {
  const Z = Z_BASE - 3.5 * SCALE
  return c(C_DOOR,
    translate([BODY_R - BODY_W / 2, 0, Z],
      cuboid({ size: [BODY_W + 0.04 * SCALE, DOOR_W, DOOR_H] }),
    ),
  )
}
function telescopingArm(Z_BASE) {
  // Stowed folded arm on +X upper face — two segments folded flat
  const seg1 = c(C_ARM,
    translate([BODY_R + ARM_L / 2, 0, Z_BASE + 3.0 * SCALE],
      cuboid({ size: [ARM_L, ARM_W, ARM_W] }),
    ),
  )
  const seg2 = c(C_ARM,
    translate([BODY_R + ARM_L * 1.5 + ARM_W, 0, Z_BASE + 3.0 * SCALE],
      cuboid({ size: [ARM_L, ARM_W, ARM_W] }),
    ),
  )
  return [seg1, seg2]
}
function interior(Z_BASE) {
  const ZF = Z_BASE - BODY_H / 2 + 0.5 * SCALE
  const parts = []
  // 4 shelf rack columns around interior wall
  for (let i = -1; i <= 1; i += 2) {
    parts.push(c(C_RACK,
      translate([i * 2.0 * SCALE, BODY_R * 0.65, ZF + 4.0 * SCALE],
        cuboid({ size: [0.4 * SCALE, 0.4 * SCALE, 6.0 * SCALE] }),
      ),
    ))
    // Shelves (3 per column)
    for (let sh = 0; sh < 3; sh++) {
      parts.push(c(C_RACK,
        translate([i * 2.0 * SCALE, BODY_R * 0.65, ZF + 1.5 * SCALE + sh * 2.0 * SCALE],
          cuboid({ size: [1.5 * SCALE, 0.8 * SCALE, 0.10 * SCALE] }),
        ),
      ))
    }
  }
  // Manifest terminal desk (−Y face)
  parts.push(c(C_RACK,
    translate([0, -BODY_R * 0.55, ZF + 1.0 * SCALE],
      cuboid({ size: [3.0 * SCALE, 0.7 * SCALE, 1.0 * SCALE] }),
    ),
  ))
  parts.push(c(C_TERM,
    translate([0, -BODY_R * 0.48, ZF + 1.7 * SCALE],
      cuboid({ size: [2.4 * SCALE, 0.10 * SCALE, 1.2 * SCALE] }),
    ),
  ))
  // Cargo airlock stub (large internal sled port, +X wall lower)
  parts.push(c(C_DOOR,
    translate([BODY_R * 0.75, 0, ZF + 2.0 * SCALE],
      cuboid({ size: [0.3 * SCALE, 2.5 * SCALE, 2.5 * SCALE] }),
    ),
  ))
  return parts
}
function noseLander(Z_BASE) {
  const cone = c(C_BODY,
    translate([0, 0, Z_BASE + BODY_H / 2 + ROOF_H + NOSE_H / 2],
      cylinder({ radiusBottom: BODY_R, radiusTop: 0.2 * SCALE, height: NOSE_H, segments: 64 }),
    ),
  )
  const engs = [0,1,2,3].map(i => {
    const a = (i/4)*Math.PI*2 + Math.PI/4
    return c(C_DARK,
      translate([ENG_R*5*Math.cos(a), ENG_R*5*Math.sin(a), Z_BASE + BODY_H / 2 + ROOF_H + ENG_H / 2],
        cylinder({ radius: ENG_R, height: ENG_H, segments: 20 }),
      ))
  })
  return [cone, ...engs]
}
function groundDisc() {
  return c([0.14, 0.13, 0.12],
    translate([0, 0, -0.02 * SCALE],
      cylinder({ radius: BODY_R * 3.2, height: 0.04 * SCALE, segments: 64 }),
    ),
  )
}

function getParameterDefinitions() {
  return [{ name: 'mode', type: 'choice', initial: 'exterior',
    values: ['exterior','interior','descent'], captions: ['Exterior','Interior','Descent'] }]
}

function main(params = {}) {
  const mode = (params.mode ?? 'exterior').toLowerCase()
  const Z_BASE = BODY_H / 2
  const parts = []

  if (mode === 'exterior' || mode === 'descent') {
    parts.push(c(C_BODY, translate([0, 0, Z_BASE], shell())))
    parts.push(c(C_DARK, adapter()))
    parts.push(c(C_BODY, roofCap(Z_BASE)))
    parts.push(tubePort(Z_BASE, +1))
    parts.push(tubePort(Z_BASE, -1))
    parts.push(cargoBayDoor(Z_BASE))
    telescopingArm(Z_BASE).forEach(g => parts.push(g))
    parts.push(groundDisc())
    if (mode === 'descent') noseLander(Z_BASE).forEach(g => parts.push(g))
  }
  if (mode === 'interior') {
    const cut = cuboid({ size: [BODY_R * 2.2, BODY_R * 1.1, BODY_H + ROOF_H + 1.0 * SCALE] })
    const shellCut = subtract(
      translate([0, 0, Z_BASE], shell()),
      translate([0, -BODY_R * 0.55, Z_BASE], cut),
    )
    parts.push(c(C_BODY, shellCut))
    parts.push(c(C_DARK, adapter()))
    parts.push(c(C_BODY, roofCap(Z_BASE)))
    interior(Z_BASE).forEach(g => parts.push(g))
    parts.push(groundDisc())
  }
  return parts
}

module.exports = { main, getParameterDefinitions }
