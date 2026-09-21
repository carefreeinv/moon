/**
 * Starpotash — potash chemical production module (Starboost Stage 3)
 * OpenJSCAD V2 model — 1:10 scale
 *
 * Real-world:
 *   Body:            9 m dia × 16 m tall
 *   Leach tank:      Large open-top vessel on +X face (~2.5 m dia × 4 m tall)
 *   Evaporator:      Tall thin column on −X face (~1.2 m dia × 6 m tall)
 *   Electrolysis box: Wide box on +Y lower face
 *   Filter column:   Short cylinder on +X lower
 *   Startube ports:  2 × (±Y faces)
 *   Interior:        Leach tub, filtration rack, evaporator heat coils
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

// External vessels
const LEACH_R = 1.25 * SCALE
const LEACH_H = 4.0  * SCALE
const EVAP_R  = 0.6  * SCALE
const EVAP_H  = 6.0  * SCALE
const ELEC_W  = 2.0  * SCALE
const ELEC_D  = 0.8  * SCALE
const ELEC_H  = 2.5  * SCALE
const FILT_R  = 0.55 * SCALE
const FILT_H  = 2.5  * SCALE

const C_BODY  = [0.82, 0.84, 0.86]
const C_DARK  = [0.22, 0.24, 0.28]
const C_LEACH = [0.55, 0.52, 0.48]   // brown-grey leach tank
const C_EVAP  = [0.85, 0.87, 0.90]   // bright evaporator column
const C_ELEC  = [0.32, 0.34, 0.38]   // electrolysis box
const C_FILT  = [0.68, 0.65, 0.60]
const C_COIL  = [0.90, 0.65, 0.10]   // yellow heating coil
const C_WIN   = [0.55, 0.75, 0.90]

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
function externalVessels(Z_BASE) {
  const parts = []
  // Leach tank (+X face, mid-upper)
  parts.push(c(C_LEACH,
    translate([BODY_R + LEACH_R * 0.7, 0, Z_BASE + 1.5 * SCALE],
      cylinder({ radius: LEACH_R, height: LEACH_H, segments: 28 }),
    ),
  ))
  // Evaporator column (−X face)
  parts.push(c(C_EVAP,
    translate([-BODY_R - EVAP_R * 0.7, 0, Z_BASE + 1.0 * SCALE],
      cylinder({ radius: EVAP_R, height: EVAP_H, segments: 20 }),
    ),
  ))
  // Electrolysis box (+Y lower)
  parts.push(c(C_ELEC,
    translate([0, BODY_R + ELEC_D / 2, Z_BASE - 4.0 * SCALE],
      cuboid({ size: [ELEC_W, ELEC_D, ELEC_H] }),
    ),
  ))
  // Filter column (+X lower)
  parts.push(c(C_FILT,
    translate([BODY_R + FILT_R * 0.7, 0, Z_BASE - 3.5 * SCALE],
      cylinder({ radius: FILT_R, height: FILT_H, segments: 20 }),
    ),
  ))
  return parts
}
function interior(Z_BASE) {
  const ZF = Z_BASE - BODY_H / 2 + 0.5 * SCALE
  const parts = []
  // Interior leach tub (large open cylinder)
  parts.push(c(C_LEACH,
    translate([0.5 * SCALE, 0, ZF + 2.5 * SCALE],
      cylinder({ radius: 1.8 * SCALE, height: 3.0 * SCALE, segments: 28 }),
    ),
  ))
  // Heating coil rings around leach tub (3 rings)
  for (let i = 0; i < 3; i++) {
    parts.push(c(C_COIL,
      translate([0.5 * SCALE, 0, ZF + 1.5 * SCALE + i * 1.0 * SCALE],
        rotate([Math.PI / 2, 0, 0],
          cylinder({ radius: 1.9 * SCALE, height: 0.12 * SCALE, segments: 32 }),
        ),
      ),
    ))
  }
  // Filtration rack (−Y wall)
  parts.push(c(C_FILT,
    translate([0, BODY_R * 0.65, ZF + 3.0 * SCALE],
      cuboid({ size: [3.5 * SCALE, 0.4 * SCALE, 5.5 * SCALE] }),
    ),
  ))
  // Floor inspection window grate (just a dark flat surface)
  parts.push(c(C_DARK,
    translate([0, 0, ZF + 0.08 * SCALE],
      cylinder({ radius: BODY_R - BODY_W - 0.01 * SCALE, height: 0.08 * SCALE, segments: 64 }),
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
    externalVessels(Z_BASE).forEach(g => parts.push(g))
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
