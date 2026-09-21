/**
 * Startrack — electromagnetic mass-driver rail section (Starboost Stage 3)
 * OpenJSCAD V2 model — 1:10 scale
 *
 * Real-world:
 *   Transit package: Folded rail section on descent stage, 8 m × 8 m × 6 m
 *   Deployed:        One 80 m I-beam rail section lying flat on regolith surface,
 *                    with conductor channel, 21 × rail ties at 4 m spacing,
 *                    flange + web cross-section details, levelling feet at each tie
 *
 * Modes: transit | deployed
 */
'use strict'
const jscad = require('@jscad/modeling')
const { subtract, union }           = jscad.booleans
const { cylinder, cuboid }         = jscad.primitives
const { translate, rotate }        = jscad.transforms
const { colorize }                 = jscad.colors

const SCALE = 100

// Transit package
const PKG_W   = 8.0 * SCALE
const PKG_D   = 8.0 * SCALE
const PKG_H   = 6.0 * SCALE

// Descent engines on transit package (4 ×)
const ENG_R   = 0.40 * SCALE
const ENG_H   = 0.9  * SCALE
const ENG_OFF = PKG_W / 2 * 0.65

// Deployed rail geometry
const RAIL_L  = 80.0 * SCALE   // rail length (X axis)
const RAIL_W  = 0.8  * SCALE   // total flange width
const RAIL_H  = 0.6  * SCALE   // total web height
const RAIL_T  = 0.08 * SCALE   // flange/web thickness

// Rail ties
const TIE_W   = 1.2  * SCALE   // extends beyond rail flanges
const TIE_D   = 0.4  * SCALE
const TIE_H   = 0.15 * SCALE
const TIE_N   = 21
const TIE_SPACING = RAIL_L / (TIE_N - 1)

// Levelling feet under each tie
const FOOT_R  = 0.12 * SCALE
const FOOT_H  = 0.3  * SCALE

// Conductor channel (runs along top of rail, thin strip)
const COND_W  = 0.2  * SCALE
const COND_H  = 0.06 * SCALE

const C_RAIL   = [0.55, 0.56, 0.60]
const C_FLANGE = [0.65, 0.66, 0.70]
const C_TIE    = [0.28, 0.30, 0.33]
const C_FOOT   = [0.40, 0.42, 0.46]
const C_COND   = [0.85, 0.72, 0.20]   // copper conductor strip
const C_PKG    = [0.45, 0.47, 0.52]
const C_ENG    = [0.22, 0.22, 0.24]

function c(col, g) { return colorize(col, g) }

function railIBeam() {
  // Bottom flange
  const botFlange = translate([0, 0, TIE_H + RAIL_T / 2],
    cuboid({ size: [RAIL_L, RAIL_W, RAIL_T] }),
  )
  // Web
  const web = translate([0, 0, TIE_H + RAIL_T + (RAIL_H - RAIL_T * 2) / 2],
    cuboid({ size: [RAIL_L, RAIL_T, RAIL_H - RAIL_T * 2] }),
  )
  // Top flange
  const topFlange = translate([0, 0, TIE_H + RAIL_H - RAIL_T / 2],
    cuboid({ size: [RAIL_L, RAIL_W, RAIL_T] }),
  )
  // Conductor strip on top of top flange
  const cond = c(C_COND,
    translate([0, 0, TIE_H + RAIL_H + COND_H / 2],
      cuboid({ size: [RAIL_L, COND_W, COND_H] }),
    ),
  )
  return [
    c(C_RAIL, botFlange),
    c(C_FLANGE, web),
    c(C_FLANGE, topFlange),
    cond,
  ]
}
function railTies() {
  const parts = []
  for (let i = 0; i < TIE_N; i++) {
    const x = -RAIL_L / 2 + i * TIE_SPACING
    parts.push(c(C_TIE,
      translate([x, 0, TIE_H / 2],
        cuboid({ size: [TIE_D, TIE_W, TIE_H] }),
      ),
    ))
    // Levelling feet (2 × per tie, at ±Y = TIE_W / 2)
    ;[-1, 1].forEach(side => {
      parts.push(c(C_FOOT,
        translate([x, side * (TIE_W / 2 - FOOT_R), FOOT_H / 2],
          cylinder({ radius: FOOT_R, height: FOOT_H, segments: 10 }),
        ),
      ))
    })
  }
  return parts
}
function transitPackage() {
  const box = c(C_PKG,
    translate([0, 0, PKG_H / 2],
      cuboid({ size: [PKG_W, PKG_D, PKG_H] }),
    ),
  )
  // Corner detail panels
  const corner = (sx, sy) =>
    c([0.35, 0.37, 0.42],
      translate([sx * (PKG_W / 2 - 0.3 * SCALE), sy * (PKG_D / 2 - 0.3 * SCALE), PKG_H - 0.3 * SCALE],
        cuboid({ size: [0.6 * SCALE, 0.6 * SCALE, 0.6 * SCALE] }),
      ),
    )
  // Descent engines at base
  const engs = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([sx, sy]) =>
    c(C_ENG,
      translate([sx * ENG_OFF, sy * ENG_OFF, ENG_H / 2],
        cylinder({ radius: ENG_R, height: ENG_H, segments: 16 }),
      ),
    ),
  )
  return [box, corner(1,1), corner(-1,1), corner(1,-1), corner(-1,-1), ...engs]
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
    values: ['transit','deployed'], captions: ['Transit','Deployed'] }]
}

function main(params = {}) {
  const mode = (params.mode ?? 'deployed').toLowerCase()
  const parts = []

  if (mode === 'transit') {
    transitPackage().forEach(g => parts.push(g))
    parts.push(groundDisc(PKG_W * 1.2))
  }

  if (mode === 'deployed') {
    railIBeam().forEach(g => parts.push(g))
    railTies().forEach(g => parts.push(g))
    parts.push(groundDisc(RAIL_L / 2 * 1.05))
  }

  return parts
}

module.exports = { main, getParameterDefinitions }
