/**
 * Starpiles — crash-landing foundation anchor system (Starboost Stage 3)
 * OpenJSCAD V2 model — 1:10 scale
 *
 * Real-world:
 *   Vehicle arrives at surface in a controlled-crash manoeuvre.
 *   12 × anchor rod piles (150 mm dia × 6 m long) are driven into regolith on impact.
 *   Upper hull is expended / crushed; rods remain as foundation.
 *   Other modules can dock onto the exposed rod heads.
 *
 * Modes: transit | anchored
 *   transit  — full Starship cylinder with 12 rod stubs pointing down
 *   anchored — crushed/expended upper hull, rods half-exposed above regolith
 */
'use strict'
const jscad = require('@jscad/modeling')
const { subtract }              = jscad.booleans
const { cylinder, cuboid }     = jscad.primitives
const { translate, rotate }    = jscad.transforms
const { colorize }             = jscad.colors

const SCALE  = 100
const BODY_R = 4.5  * SCALE
const BODY_H = 16.0 * SCALE
const BODY_W = 0.15 * SCALE
const ADPT_H = 0.8  * SCALE
const ROOF_H = 1.5  * SCALE
const NOSE_H = 12.0 * SCALE
const ENG_R  = 0.38 * SCALE
const ENG_H  = 0.9  * SCALE

// Foundation rods (12 ×)
const ROD_N  = 12
const ROD_R  = 0.25 * SCALE
const ROD_L  = 6.0  * SCALE
const ROD_RING_R = BODY_R * 0.75

// Anchored mode: crushed hull
const CRUSH_H  = 3.5  * SCALE   // height of crushed hull remnant
const ROD_EXP  = ROD_L * 0.48   // how much of rod is above regolith

// Regolith surface (anchored mode)
const REG_R    = BODY_R * 3.5
const REG_H    = 0.6  * SCALE

const C_BODY   = [0.80, 0.82, 0.84]
const C_DARK   = [0.22, 0.24, 0.28]
const C_ROD    = [0.35, 0.36, 0.40]   // dark steel
const C_CRUSH  = [0.50, 0.42, 0.38]   // heat-discoloured steel
const C_REGOL  = [0.30, 0.27, 0.24]
const C_ORANGE = [1.00, 0.42, 0.02]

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
function rods(zCenter, rodLen) {
  return Array.from({ length: ROD_N }, (_, i) => {
    const a = (i / ROD_N) * Math.PI * 2
    return c(C_ROD,
      translate([ROD_RING_R * Math.cos(a), ROD_RING_R * Math.sin(a), zCenter],
        cylinder({ radius: ROD_R, height: rodLen, segments: 12 }),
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
  return [{ name: 'mode', type: 'choice', initial: 'transit',
    values: ['transit','anchored'], captions: ['Transit','Anchored'] }]
}

function main(params = {}) {
  const mode = (params.mode ?? 'transit').toLowerCase()
  const parts = []

  if (mode === 'transit') {
    const Z_BASE = BODY_H / 2
    parts.push(c(C_BODY, translate([0, 0, Z_BASE], shell())))
    parts.push(c(C_DARK, adapter()))
    parts.push(c(C_BODY, translate([0, 0, Z_BASE + BODY_H / 2],
      cylinder({ radius: BODY_R, height: ROOF_H, segments: 64 }),
    )))
    noseLander(Z_BASE).forEach(g => parts.push(g))
    // Rods pointing downward from base (below adapter)
    rods(-ROD_L / 2, ROD_L).forEach(g => parts.push(g))
    parts.push(groundDisc())
  }

  if (mode === 'anchored') {
    // Regolith at Z=0, rods pierce it from z=-ROD_L to z=+ROD_EXP
    const ROD_CTR = (ROD_EXP - ROD_L) / 2
    rods(ROD_CTR, ROD_L).forEach(g => parts.push(g))

    // Crushed hull sits above regolith at z=ROD_EXP
    const Z_CRUSH = ROD_EXP + CRUSH_H / 2
    parts.push(c(C_CRUSH,
      translate([0, 0, Z_CRUSH],
        subtract(
          cylinder({ radius: BODY_R * 1.08, height: CRUSH_H, segments: 48 }),
          cylinder({ radius: BODY_R * 0.85, height: CRUSH_H - 0.1 * SCALE, segments: 48 }),
        ),
      ),
    ))
    // Orange hazard stripe on crushed hull
    parts.push(c(C_ORANGE,
      translate([0, 0, ROD_EXP + CRUSH_H],
        cylinder({ radius: BODY_R * 1.1, height: 0.3 * SCALE, segments: 48 }),
      ),
    ))

    // Regolith disc with cutouts for rods
    parts.push(c(C_REGOL,
      translate([0, 0, -REG_H / 2],
        cylinder({ radius: REG_R, height: REG_H, segments: 64 }),
      ),
    ))
    parts.push(groundDisc())
  }

  return parts
}

module.exports = { main, getParameterDefinitions }
