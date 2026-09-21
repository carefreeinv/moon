/**
 * Starscrew — helical screw anchor (Starboost Stage 3)
 * OpenJSCAD V2 model — 1:10 scale
 *
 * Real-world:
 *   Central tube:   7 m dia × 15 m long hollow cylinder
 *   Helical thread: 8 torus-approximated flight rings, ~10 m outer dia, 2 m pitch
 *   Pointed tip:    Conical drill tip at bottom
 *   Head plate:     Wide disc at top with 4 × tangential spin-nozzles
 *   Installation:   Rotation-torque thrusters spin it into regolith
 *   Anchored state: Half buried (8 m of 15 m below surface)
 *
 * Modes: transit | anchored
 *   transit  — full upright vehicle, pointed tip down
 *   anchored — lower half buried in regolith, head and upper thread above surface
 */
'use strict'
const jscad = require('@jscad/modeling')
const { subtract, union }           = jscad.booleans
const { cylinder, cuboid, torus }   = jscad.primitives
const { translate, rotate }         = jscad.transforms
const { colorize }                  = jscad.colors

const SCALE   = 100
const SCR_R   = 3.5  * SCALE   // central tube outer radius
const SCR_H   = 15.0 * SCALE   // total length
const SCR_W   = 0.20 * SCALE   // wall thickness

// Thread (8 × torus rings stacked along Z with 1/8 turn twist — simplified as flat toruses)
const THR_N       = 8
const THR_R_OUT   = 5.0  * SCALE   // outer reach of thread
const THR_R_TUBE  = 0.30 * SCALE   // thread cross-section
const THR_PITCH   = (SCR_H - 3.0 * SCALE) / THR_N   // spacing along Z

// Tip cone (bottom)
const TIP_R = SCR_R
const TIP_H = 3.0  * SCALE

// Head plate (top)
const HEAD_R    = SCR_R * 1.5
const HEAD_H    = 0.8  * SCALE

// Spin nozzles (4 × tangential, on head plate rim)
const NOZ_R     = 0.25 * SCALE
const NOZ_L     = 0.8  * SCALE

// Regolith in anchored mode
const BURY_DEPTH = 8.0  * SCALE
const REG_R      = SCR_R * 4.0
const REG_H      = 0.8  * SCALE

const C_TUBE   = [0.32, 0.34, 0.38]   // dark steel
const C_THREAD = [0.50, 0.52, 0.56]   // slightly lighter thread
const C_TIP    = [0.25, 0.26, 0.30]
const C_HEAD   = [0.45, 0.47, 0.52]
const C_NOZ    = [0.70, 0.72, 0.75]
const C_REGOL  = [0.30, 0.27, 0.24]

function c(col, g) { return colorize(col, g) }

// In transit mode, z=0 is at the pointed tip
function tube(Z_OFFSET) {
  return c(C_TUBE,
    translate([0, 0, Z_OFFSET + SCR_H / 2],
      subtract(
        cylinder({ radius: SCR_R, height: SCR_H, segments: 32 }),
        cylinder({ radius: SCR_R - SCR_W, height: SCR_H - 0.02 * SCALE, segments: 32 }),
      ),
    ),
  )
}
function tip(Z_OFFSET) {
  return c(C_TIP,
    translate([0, 0, Z_OFFSET - TIP_H / 2 + 0.01 * SCALE],
      cylinder({ radiusBottom: 0.15 * SCALE, radiusTop: TIP_R, height: TIP_H, segments: 24 }),
    ),
  )
}
function threads(Z_OFFSET) {
  const parts = []
  for (let i = 0; i < THR_N; i++) {
    const z = Z_OFFSET + TIP_H + (i + 0.5) * THR_PITCH
    parts.push(c(C_THREAD,
      translate([0, 0, z],
        torus({
          innerRadius: THR_R_OUT - THR_R_TUBE,
          outerRadius: THR_R_OUT,
          innerSegments: 16,
          outerSegments: 48,
        }),
      ),
    ))
  }
  return parts
}
function headPlate(Z_TOP) {
  return [
    c(C_HEAD,
      translate([0, 0, Z_TOP - HEAD_H / 2],
        cylinder({ radius: HEAD_R, height: HEAD_H, segments: 32 }),
      ),
    ),
    // 4 × tangential spin nozzles
    ...[0,1,2,3].map(i => {
      const a = (i / 4) * Math.PI * 2
      // Nozzle aimed tangentially: offset by 90° for tangential thrust
      const nozAngle = a + Math.PI / 2
      const xOff = HEAD_R * 0.9 * Math.cos(a)
      const yOff = HEAD_R * 0.9 * Math.sin(a)
      return c(C_NOZ,
        translate([xOff, yOff, Z_TOP],
          rotate([0, Math.PI / 2, nozAngle],
            cylinder({ radius: NOZ_R, height: NOZ_L, segments: 12 }),
          ),
        ),
      )
    }),
  ]
}
function regolithDisc(Z) {
  return c(C_REGOL,
    translate([0, 0, Z - REG_H / 2],
      subtract(
        cylinder({ radius: REG_R, height: REG_H, segments: 64 }),
        cylinder({ radius: SCR_R + 0.01 * SCALE, height: REG_H + 0.02 * SCALE, segments: 32 }),
      ),
    ),
  )
}
function groundDisc() {
  return c([0.14, 0.13, 0.12],
    translate([0, 0, -0.02 * SCALE],
      cylinder({ radius: REG_R * 1.1, height: 0.04 * SCALE, segments: 64 }),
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
    // tip at Z=0, head at Z=TIP_H+SCR_H
    const Z_OFFSET = TIP_H
    parts.push(tip(Z_OFFSET))
    parts.push(tube(Z_OFFSET))
    threads(Z_OFFSET).forEach(g => parts.push(g))
    headPlate(Z_OFFSET + SCR_H).forEach(g => parts.push(g))
    parts.push(groundDisc())
  }

  if (mode === 'anchored') {
    // Regolith at Z=0; screw driven in so surface = BURY_DEPTH from tip
    // tip is at Z=-BURY_DEPTH, head at Z=TIP_H+SCR_H-BURY_DEPTH
    const Z_OFFSET = TIP_H - BURY_DEPTH
    parts.push(tip(Z_OFFSET))
    parts.push(tube(Z_OFFSET))
    threads(Z_OFFSET).forEach(g => parts.push(g))
    headPlate(Z_OFFSET + SCR_H).forEach(g => parts.push(g))
    // Regolith at Z=0
    parts.push(regolithDisc(0))
    parts.push(groundDisc())
  }

  return parts
}

module.exports = { main, getParameterDefinitions }
