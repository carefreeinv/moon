/**
 * Starfusion — ³He fusion reactor module (Starboost Stage 3)
 * OpenJSCAD V2 model — 1:10 scale (1 unit = 1 mm representing 1 cm real)
 *
 * Real-world:
 *   Body:                9 m dia × 18 m tall Starship cylinder
 *   Magnetic coil ring:  8 toroidal coil bands at mid-body (~10.5 m dia)
 *   ³He fuel tanks:      2 × cryogenic spheres on +X face (~2.5 m dia)
 *   Deuterium COPV:      1 × COPV on −X face (~1.8 m dia × 3 m)
 *   Power conditioning:  Large conduit box on +Y face lower half
 *   Radiation berm:      Low earthwork ring around base (visible in exterior)
 *   Startube ports:      None (power-only connection via base grid cable)
 *
 * Modes: exterior | interior | descent
 */
'use strict'
const jscad = require('@jscad/modeling')
const { union, subtract }               = jscad.booleans
const { cylinder, cuboid, sphere, torus } = jscad.primitives
const { translate, rotate }             = jscad.transforms
const { colorize }                      = jscad.colors

const SCALE = 100
const BODY_R = 4.5  * SCALE
const BODY_H = 18.0 * SCALE
const BODY_W = 0.15 * SCALE
const ADPT_H = 0.8  * SCALE
const ADPT_R = BODY_R * 1.05
const ADPT_I = BODY_R * 0.3
const ROOF_H = 1.5  * SCALE
const NOSE_H = 12.0 * SCALE
const ENG_R  = 0.38 * SCALE
const ENG_H  = 0.9  * SCALE

// Magnetic coil rings (8 bands, stacked mid-body)
const COIL_R_OUT = BODY_R + 0.6 * SCALE
const COIL_T     = 0.22 * SCALE
const N_COILS    = 8
const COIL_SPAN  = 8.0 * SCALE   // total band region height
const COIL_STEP  = COIL_SPAN / (N_COILS - 1)
const COIL_Z0    = -1.0 * SCALE  // relative to body centre

// Fuel sphere tanks (+X)
const FSPH_R  = 1.25 * SCALE
// Deuterium COPV (−X)
const DT_R    = 0.9  * SCALE
const DT_L    = 3.0  * SCALE
// Power conditioner box (+Y lower)
const PCOND_W = 2.5 * SCALE
const PCOND_D = 0.9 * SCALE
const PCOND_H = 3.0 * SCALE
// Regolith berm ring
const BERM_R_OUT = BODY_R * 2.8
const BERM_R_IN  = BODY_R * 1.3
const BERM_H     = 0.8 * SCALE

const C_BODY  = [0.80, 0.82, 0.84]
const C_DARK  = [0.22, 0.24, 0.27]
const C_COIL  = [0.10, 0.45, 1.00]   // electric blue coil rings
const C_FUEL  = [0.88, 0.92, 0.94]   // silver cryogenic spheres
const C_BERM  = [0.28, 0.25, 0.22]   // dark regolith berm
const C_PCOND = [0.30, 0.32, 0.36]
const C_INT   = [0.30, 0.80, 0.90]   // plasma glow cyan

function c(col, g) { return colorize(col, g) }

function shell() {
  return subtract(
    cylinder({ radius: BODY_R, height: BODY_H, segments: 64 }),
    cylinder({ radius: BODY_R - BODY_W, height: BODY_H - 0.02 * SCALE, segments: 64 }),
  )
}
function adapter() {
  return subtract(
    cylinder({ radius: ADPT_R, height: ADPT_H, segments: 64 }),
    cylinder({ radius: ADPT_I, height: ADPT_H + 0.01 * SCALE, segments: 64 }),
  )
}
function roofCap() {
  return translate([0, 0, BODY_H / 2],
    cylinder({ radius: BODY_R, height: ROOF_H, segments: 64 }),
  )
}
function coilRings(Z_BASE) {
  const rings = []
  for (let i = 0; i < N_COILS; i++) {
    const z = COIL_Z0 + i * COIL_STEP + Z_BASE
    rings.push(c(C_COIL,
      translate([0, 0, z],
        rotate([Math.PI / 2, 0, 0],
          torus({ innerRadius: COIL_T, outerRadius: COIL_R_OUT, segments: 48, tubeSections: 16 }),
        ),
      ),
    ))
  }
  return rings
}
function fuelSpheres(Z_BASE) {
  return [2.5, 5.5].map((zOff, i) =>
    c(C_FUEL,
      translate([BODY_R + FSPH_R * 0.6, 0, Z_BASE - 2.0 * SCALE + i * 3.2 * SCALE],
        sphere({ radius: FSPH_R, segments: 24 }),
      ),
    ),
  )
}
function deuteriumTank(Z_BASE) {
  return c(C_DARK,
    translate([-BODY_R - DT_R * 0.8, 0, Z_BASE - 1.5 * SCALE],
      rotate([0, Math.PI / 2, 0],
        cylinder({ radius: DT_R, height: DT_L, segments: 24 }),
      ),
    ),
  )
}
function powerConditioner(Z_BASE) {
  return c(C_PCOND,
    translate([0, BODY_R + PCOND_D / 2, Z_BASE - 5.0 * SCALE],
      cuboid({ size: [PCOND_W, PCOND_D, PCOND_H] }),
    ),
  )
}
function berm() {
  return c(C_BERM,
    subtract(
      cylinder({ radius: BERM_R_OUT, height: BERM_H, segments: 64 }),
      cylinder({ radius: BERM_R_IN,  height: BERM_H + 0.01 * SCALE, segments: 64 }),
    ),
  )
}
function groundDisc() {
  return c([0.14, 0.13, 0.12],
    translate([0, 0, -0.02 * SCALE],
      cylinder({ radius: BODY_R * 3.5, height: 0.04 * SCALE, segments: 64 }),
    ),
  )
}
function noseLander(Z_BASE) {
  const cone = c(C_BODY,
    translate([0, 0, Z_BASE + BODY_H / 2 + ROOF_H + NOSE_H / 2],
      cylinder({ radiusBottom: BODY_R, radiusTop: 0.2 * SCALE, height: NOSE_H, segments: 64 }),
    ),
  )
  const engs = [0, 1, 2, 3].map(i => {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4
    return c(C_DARK,
      translate([ENG_R * 5 * Math.cos(a), ENG_R * 5 * Math.sin(a), Z_BASE + BODY_H / 2 + ROOF_H + ENG_H / 2],
        cylinder({ radius: ENG_R, height: ENG_H, segments: 20 }),
      ),
    )
  })
  return [cone, ...engs]
}
// Interior: plasma vessel + direct converter
function interior(Z_BASE) {
  const ZF = Z_BASE - BODY_H / 2 + 1.0 * SCALE
  const plasmaVessel = c(C_INT,
    translate([0, 0, ZF + 4.0 * SCALE],
      cylinder({ radius: 2.5 * SCALE, height: 5.0 * SCALE, segments: 32 }),
    ),
  )
  const innerCoil = c(C_COIL,
    translate([0, 0, ZF + 6.5 * SCALE],
      rotate([Math.PI / 2, 0, 0],
        torus({ innerRadius: 0.3 * SCALE, outerRadius: 2.8 * SCALE, segments: 32, tubeSections: 12 }),
      ),
    ),
  )
  const converter = c(C_DARK,
    translate([0, -1.5 * SCALE, ZF + 1.5 * SCALE],
      cuboid({ size: [2.0 * SCALE, 1.0 * SCALE, 2.0 * SCALE] }),
    ),
  )
  return [plasmaVessel, innerCoil, converter]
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
    parts.push(c(C_BODY, translate([0, 0, Z_BASE], roofCap())))
    coilRings(Z_BASE).forEach(g => parts.push(g))
    fuelSpheres(Z_BASE).forEach(g => parts.push(g))
    parts.push(deuteriumTank(Z_BASE))
    parts.push(powerConditioner(Z_BASE))
    parts.push(translate([0, 0, ADPT_H / 2], berm()))
    parts.push(groundDisc())
    if (mode === 'descent') noseLander(Z_BASE).forEach(g => parts.push(g))
  }

  if (mode === 'interior') {
    const cut = cuboid({ size: [BODY_R * 2.2, BODY_R * 1.1, BODY_H + ROOF_H + 1.0 * SCALE] })
    const shellCut = subtract(
      translate([0, 0, Z_BASE], shell()),
      translate([0, BODY_R * 0.55, Z_BASE], cut),
    )
    parts.push(c(C_BODY, shellCut))
    parts.push(c(C_DARK, adapter()))
    parts.push(c(C_BODY, translate([0, 0, Z_BASE], roofCap())))
    coilRings(Z_BASE).forEach(g => parts.push(g))
    interior(Z_BASE).forEach(g => parts.push(g))
    parts.push(groundDisc())
  }

  return parts
}

module.exports = { main, getParameterDefinitions }
