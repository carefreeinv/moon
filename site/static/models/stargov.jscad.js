/**
 * Stargov — base governance and civil administration module (Starboost Stage 3)
 * OpenJSCAD V2 model — 1:10 scale
 *
 * Real-world:
 *   Body:             9 m dia × 16 m tall
 *   Civic panel:      Wide dark facade strip on +X face at upper mid-body
 *   Chamber windows:  Row of small rectangular windows on +X face
 *   Startube ports:   2 × (±Y faces)
 *   Interior:         Formal chamber (rows of seats), dais/podium, Mayor's office partition
 *
 * Modes: exterior | interior | descent
 */
'use strict'
const jscad = require('@jscad/modeling')
const { union, subtract }           = jscad.booleans
const { cylinder, cuboid, sphere }  = jscad.primitives
const { translate, rotate }         = jscad.transforms
const { colorize }                  = jscad.colors

const SCALE = 100
const BODY_R = 4.5  * SCALE
const BODY_H = 16.0 * SCALE
const BODY_W = 0.15 * SCALE
const ADPT_H = 0.8  * SCALE
const ROOF_H = 1.5  * SCALE
const ENG_R  = 0.38 * SCALE
const ENG_H  = 0.9  * SCALE
const NOSE_H = 12.0 * SCALE
const TUBE_R = 0.8  * SCALE
const TUBE_D = 0.4  * SCALE

const C_BODY   = [0.82, 0.84, 0.87]   // light silver
const C_DARK   = [0.22, 0.24, 0.28]
const C_FACADE = [0.18, 0.20, 0.25]   // dark civic panel
const C_WIN    = [0.60, 0.78, 0.92]   // blue glass
const C_SEAT   = [0.35, 0.37, 0.42]
const C_DAIS   = [0.28, 0.30, 0.34]
const C_DESK   = [0.40, 0.42, 0.46]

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
// Civic facade strip
function civicFacade(Z_BASE) {
  const Z = Z_BASE + 1.5 * SCALE
  return c(C_FACADE,
    translate([BODY_R - BODY_W / 2, 0, Z],
      cuboid({ size: [BODY_W + 0.02 * SCALE, 3.5 * SCALE, 4.0 * SCALE] }),
    ),
  )
}
// Chamber windows (row of 5)
function chamberWindows(Z_BASE) {
  return [-2, -1, 0, 1, 2].map(i =>
    c(C_WIN,
      translate([BODY_R - BODY_W / 2, i * 0.65 * SCALE, Z_BASE + 1.0 * SCALE],
        cuboid({ size: [BODY_W + 0.02 * SCALE, 0.5 * SCALE, 0.9 * SCALE] }),
      ),
    ),
  )
}
// Interior: chamber seats + dais + Mayor office partition
function interior(Z_BASE) {
  const ZF = Z_BASE - BODY_H / 2 + 0.5 * SCALE
  const parts = []
  // Seat rows (3 rows of 4 small seat cuboids)
  for (let row = 0; row < 3; row++) {
    for (let col = -1; col <= 1; col++) {
      parts.push(c(C_SEAT,
        translate([col * 1.2 * SCALE, -BODY_R * 0.5 + row * 1.8 * SCALE, ZF + 0.4 * SCALE],
          cuboid({ size: [0.45 * SCALE, 0.45 * SCALE, 0.45 * SCALE] }),
        ),
      ))
    }
  }
  // Dais platform at +Y end
  parts.push(c(C_DAIS,
    translate([0, BODY_R * 0.62, ZF + 0.25 * SCALE],
      cuboid({ size: [4.0 * SCALE, 2.0 * SCALE, 0.5 * SCALE] }),
    ),
  ))
  // Podium on dais
  parts.push(c(C_DESK,
    translate([0, BODY_R * 0.62, ZF + 0.75 * SCALE],
      cuboid({ size: [0.5 * SCALE, 0.4 * SCALE, 1.0 * SCALE] }),
    ),
  ))
  // Mayor's office partition wall (−X side)
  parts.push(c(C_DARK,
    translate([-BODY_R * 0.6, 0, ZF + 2.0 * SCALE],
      cuboid({ size: [0.12 * SCALE, BODY_R * 1.5, 3.5 * SCALE] }),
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
      translate([ENG_R*5*Math.cos(a), ENG_R*5*Math.sin(a),
        Z_BASE + BODY_H / 2 + ROOF_H + ENG_H / 2],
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
    parts.push(civicFacade(Z_BASE))
    chamberWindows(Z_BASE).forEach(g => parts.push(g))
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
