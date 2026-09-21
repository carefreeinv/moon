/**
 * Starheater — nuclear thermal distribution module (Starboost Stage 3)
 * OpenJSCAD V2 model — 1:10 scale
 *
 * Real-world:
 *   Body:               9 m dia × 12 m tall (shorter than habitat modules)
 *   Reactor core:       Compact fission unit inside body
 *   Pipe distribution:  4 × insulated pipe stubs at base ring going outward
 *   Safety berm:        Earthwork ring of regolith around base
 *   Warning stripes:    Alternating yellow/black bands on hull
 *   No Startube ports:  Nuclear heat source; thermal pipe connections only
 *
 * Modes: exterior | descent
 */
'use strict'
const jscad = require('@jscad/modeling')
const { subtract }             = jscad.booleans
const { cylinder, cuboid }     = jscad.primitives
const { translate, rotate }    = jscad.transforms
const { colorize }             = jscad.colors

const SCALE   = 100
const BODY_R  = 4.5  * SCALE
const BODY_H  = 12.0 * SCALE
const BODY_W  = 0.15 * SCALE
const ADPT_H  = 0.8  * SCALE
const ROOF_H  = 1.2  * SCALE
const NOSE_H  = 12.0 * SCALE
const ENG_R   = 0.38 * SCALE
const ENG_H   = 0.9  * SCALE

// Warning stripe bands on hull (alternating sections)
const N_STRIPES  = 6
const STRIPE_H   = BODY_H / N_STRIPES * 0.45
const STRIPE_W   = BODY_W + 0.02 * SCALE

// Distribution pipe stubs (4 × at base going outward like clock at 12/3/6/9)
const PIPE_R     = 0.30 * SCALE
const PIPE_L     = 3.5  * SCALE
const PIPE_Z     = 0.6  * SCALE   // height above ground

// Safety berm
const BERM_R_OUT = BODY_R * 3.2
const BERM_R_IN  = BODY_R * 1.25
const BERM_H     = 1.0  * SCALE

// Reactor indicator (glowing ring at top of body)
const IND_R   = BODY_R * 0.4
const IND_H   = 0.3  * SCALE

const C_BODY   = [0.68, 0.70, 0.72]
const C_DARK   = [0.20, 0.22, 0.25]
const C_YELLOW = [0.96, 0.85, 0.02]
const C_BERM   = [0.30, 0.27, 0.24]
const C_PIPE   = [0.75, 0.78, 0.80]
const C_GLOW   = [0.20, 0.90, 0.40]   // reactor indicator green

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
function warnStripes(Z_BASE) {
  const parts = []
  for (let i = 0; i < N_STRIPES; i += 2) {
    const z = Z_BASE - BODY_H / 2 + (i + 0.5) * (BODY_H / N_STRIPES)
    parts.push(c(C_YELLOW,
      translate([0, 0, z],
        subtract(
          cylinder({ radius: BODY_R + 0.01 * SCALE, height: STRIPE_H, segments: 64 }),
          cylinder({ radius: BODY_R - BODY_W, height: STRIPE_H + 0.02 * SCALE, segments: 64 }),
        ),
      ),
    ))
  }
  return parts
}
function pipeDist(Z_BASE) {
  return [0, 1, 2, 3].map(i => {
    const angle = (i / 4) * Math.PI * 2
    const xOff = (BODY_R + PIPE_L / 2) * Math.cos(angle)
    const yOff = (BODY_R + PIPE_L / 2) * Math.sin(angle)
    return c(C_PIPE,
      translate([xOff, yOff, PIPE_Z],
        rotate([0, Math.PI / 2, angle],
          cylinder({ radius: PIPE_R, height: PIPE_L, segments: 16 }),
        ),
      ),
    )
  })
}
function berm() {
  return c(C_BERM,
    subtract(
      cylinder({ radius: BERM_R_OUT, height: BERM_H, segments: 64 }),
      cylinder({ radius: BERM_R_IN,  height: BERM_H + 0.01 * SCALE, segments: 64 }),
    ),
  )
}
function reactorIndicator(Z_BASE) {
  return c(C_GLOW,
    translate([0, 0, Z_BASE + BODY_H / 2 - IND_H],
      cylinder({ radius: IND_R, height: IND_H, segments: 32 }),
    ),
  )
}
function groundDisc() {
  return c([0.14, 0.13, 0.12],
    translate([0, 0, -0.02 * SCALE],
      cylinder({ radius: BERM_R_OUT * 1.1, height: 0.04 * SCALE, segments: 64 }),
    ),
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

function getParameterDefinitions() {
  return [{ name: 'mode', type: 'choice', initial: 'exterior',
    values: ['exterior','descent'], captions: ['Exterior','Descent'] }]
}

function main(params = {}) {
  const mode = (params.mode ?? 'exterior').toLowerCase()
  const Z_BASE = BODY_H / 2
  const parts = []

  parts.push(c(C_BODY, translate([0, 0, Z_BASE], shell())))
  parts.push(c(C_DARK, adapter()))
  parts.push(c(C_BODY, roofCap(Z_BASE)))
  warnStripes(Z_BASE).forEach(g => parts.push(g))
  pipeDist(Z_BASE).forEach(g => parts.push(g))
  parts.push(translate([0, 0, ADPT_H / 2], berm()))
  parts.push(reactorIndicator(Z_BASE))
  parts.push(groundDisc())

  if (mode === 'descent') noseLander(Z_BASE).forEach(g => parts.push(g))

  return parts
}

module.exports = { main, getParameterDefinitions }
