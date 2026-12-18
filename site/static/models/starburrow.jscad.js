/**
 * Starburrow — subterranean base hub module (Starboost Stage 3)
 * OpenJSCAD V2 model — 1:10 scale
 *
 * Real-world:
 *   Body:          9 m dia × 18 m tall cylinder — fully buried underground
 *   Top collar:    Ring at surface grade with 6 × tunnel dock ports
 *   Burial:        Full hull below surface; only collar visible
 *   Regolith:      Represented as thick disc at surface with hole for collar
 *
 * Modes:
 *   cutaway  — a block of regolith and the buried hull both sliced open (−Y half
 *              removed): hub floors and column in section, collar and docks at grade
 *   surface  — view from above: regolith disc with collar ring + 6 dock stubs visible
 *   interior — regolith removed, cylinder cut open to show pressurised underground hub
 *   transit  — Starnose + shipping ring (pre-burial delivery config)
 */
'use strict'
const jscad = require('@jscad/modeling')
const { subtract } = jscad.booleans
const { cylinder, cuboid }          = jscad.primitives
const { translate, rotate }         = jscad.transforms
const { colorize }                  = jscad.colors
const { seatStarnose, trimToHull } = require('starlib')

const SCALE  = 100
const BODY_R = 4.5  * SCALE
const BODY_H = 18.0 * SCALE
const BODY_W = 0.15 * SCALE
const ADPT_H = 0.8  * SCALE
const ROOF_H = 1.5  * SCALE
const RING_H = 4.5  * SCALE   // shipping ring
const RING_T = 0.20 * SCALE

// Collar ring at surface grade (top of buried cylinder)
const COLLAR_H   = 1.5  * SCALE
const COLLAR_R   = BODY_R * 1.08

// Dock tunnel port stubs (6 × around collar ring at 60° spacing)
const DOCK_R     = 1.2  * SCALE
const DOCK_L     = 0.8  * SCALE

// Regolith cap disc (surface)
const REG_R      = BODY_R * 4.0
const REG_H      = 0.8  * SCALE   // depth of visible regolith slab

// Interior hub room features
const CENT_R     = 2.0  * SCALE   // central hub column
const GALLERY_H  = 4.0  * SCALE   // habitable height per level

const C_BODY     = [0.80, 0.82, 0.84]
const C_DARK     = [0.22, 0.24, 0.28]
const C_COLLAR   = [0.55, 0.58, 0.62]
const C_REGOLITH = [0.32, 0.29, 0.26]
const C_DOCK     = [0.45, 0.48, 0.52]
const C_HUB      = [0.28, 0.30, 0.34]   // interior hub column
const C_FLOOR    = [0.40, 0.42, 0.45]
const C_RING     = [0.72, 0.74, 0.76]

function c(col, g) { return colorize(col, g) }

function shell() {
  return subtract(
    cylinder({ radius: BODY_R, height: BODY_H, segments: 64 }),
    cylinder({ radius: BODY_R - BODY_W, height: BODY_H - 0.02 * SCALE, segments: 64 }),
  )
}
function collar(Z) {
  return c(C_COLLAR,
    translate([0, 0, Z],
      subtract(
        cylinder({ radius: COLLAR_R, height: COLLAR_H, segments: 64 }),
        cylinder({ radius: BODY_R - BODY_W * 0.5, height: COLLAR_H + 0.01 * SCALE, segments: 64 }),
      ),
    ),
  )
}
function dockPorts(Z) {
  return [0,1,2,3,4,5].map(i => {
    const angle = (i / 6) * Math.PI * 2
    const x = (COLLAR_R + DOCK_L * 0.5) * Math.cos(angle)
    const y = (COLLAR_R + DOCK_L * 0.5) * Math.sin(angle)
    return c(C_DOCK,
      translate([x, y, Z + COLLAR_H / 2],
        rotate([Math.PI / 2, 0, angle],
          cylinder({ radius: DOCK_R, height: DOCK_L, segments: 20 }),
        ),
      ),
    )
  })
}
function regolithDisc(Z) {
  return c(C_REGOLITH,
    translate([0, 0, Z - REG_H / 2],
      subtract(
        cylinder({ radius: REG_R, height: REG_H, segments: 64 }),
        cylinder({ radius: COLLAR_R + 0.01 * SCALE, height: REG_H + 0.02 * SCALE, segments: 64 }),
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

// Interior: show 2-level underground hub (body centred below ground)
function interior(Z_BODY_CTR) {
  const parts = []
  const ZF = Z_BODY_CTR - BODY_H / 2 + 0.3 * SCALE

  // Central structural column
  parts.push(c(C_HUB,
    translate([0, 0, ZF + BODY_H / 2],
      cylinder({ radius: CENT_R, height: BODY_H - 0.3 * SCALE, segments: 24 }),
    ),
  ))
  // Level floors (3 of them)
  for (let lv = 1; lv <= 3; lv++) {
    parts.push(c(C_FLOOR,
      translate([0, 0, ZF + lv * GALLERY_H],
        subtract(
          cylinder({ radius: BODY_R - BODY_W - 0.01 * SCALE, height: 0.12 * SCALE, segments: 48 }),
          cylinder({ radius: CENT_R + 0.1 * SCALE, height: 0.14 * SCALE, segments: 24 }),
        ),
      ),
    ))
  }
  return parts
}

// Shipping ring (transit mode)
function shippingRing(Z) {
  const shell = subtract(
    cylinder({ radius: BODY_R * 1.02, height: RING_H, segments: 64 }),
    cylinder({ radius: BODY_R * 1.02 - RING_T, height: RING_H, segments: 64 }),
  )
  return [
    c(C_RING, translate([0, 0, Z + RING_H / 2], shell)),
    c([1.0, 0.42, 0.02], translate([0, 0, Z],        cylinder({ radius: BODY_R * 1.05, height: 0.4 * SCALE, segments: 64 }))),
    c([1.0, 0.42, 0.02], translate([0, 0, Z + RING_H], cylinder({ radius: BODY_R * 1.05, height: 0.4 * SCALE, segments: 64 }))),
  ]
}
function adapter() {
  return subtract(
    cylinder({ radius: BODY_R * 1.05, height: ADPT_H, segments: 64 }),
    cylinder({ radius: BODY_R * 0.3, height: ADPT_H + 0.01 * SCALE, segments: 64 }),
  )
}

function getParameterDefinitions() {
  return [{ name: 'mode', type: 'choice', initial: 'cutaway',
    values: ['cutaway','surface','interior','transit'], captions: ['Cutaway','Surface','Interior','Transit'] }]
}

function main(params = {}) {
  const mode = (params.mode ?? 'cutaway').toLowerCase()
  const parts = []

  if (mode === 'surface') {
    // Only collar + dock ports + regolith are visible
    const Z_COLLAR = 0   // collar at surface grade (Z=0)
    parts.push(collar(Z_COLLAR))
    dockPorts(Z_COLLAR).forEach(g => parts.push(g))
    parts.push(regolithDisc(Z_COLLAR))
    parts.push(groundDisc())
  }

  if (mode === 'interior') {
    // Body buried: body top at Z=0, body bottom at Z=-BODY_H
    const Z_BODY_CTR = -BODY_H / 2
    const Z_COLLAR   = 0
    // Cut body open (−Y half removed)
    const cut = cuboid({ size: [BODY_R * 2.2, BODY_R * 1.1, BODY_H + ROOF_H + 1.0 * SCALE] })
    const shellCut = subtract(
      translate([0, 0, Z_BODY_CTR], shell()),
      translate([0, -BODY_R * 0.55, Z_BODY_CTR], cut),
    )
    parts.push(c(C_BODY, shellCut))
    // Collar
    parts.push(collar(Z_COLLAR))
    dockPorts(Z_COLLAR).forEach(g => parts.push(g))
    // Interior hub features
    trimToHull(BODY_R - BODY_W, interior(Z_BODY_CTR)).forEach(g => parts.push(g))
    // Partial regolith (cut away on −Y side)
    parts.push(c(C_REGOLITH,
      translate([BODY_R, 0, -REG_H / 2],
        subtract(
          cylinder({ radius: REG_R, height: REG_H, segments: 64 }),
          cylinder({ radius: COLLAR_R + 0.01 * SCALE, height: REG_H + 0.02 * SCALE, segments: 64 }),
        ),
      ),
    ))
  }

  if (mode === 'cutaway') {
    // A block of lunar ground with the buried hull in it, both cut along the
    // same plane (−Y half removed) so the viewer can look into the regolith and
    // into the module: hull wall, hub column and three gallery floors in section.
    const Z_BODY_CTR = -BODY_H / 2
    const SOIL_DEPTH = BODY_H + 2.0 * SCALE
    const SOIL_R     = BODY_R * 3.2
    const cutAll = translate([0, -SOIL_R * 0.6, -SOIL_DEPTH / 2],
      cuboid({ size: [SOIL_R * 2.4, SOIL_R * 1.2, SOIL_DEPTH + 4.0 * SCALE] }))
    const soil = subtract(
      translate([0, 0, -SOIL_DEPTH / 2], cylinder({ radius: SOIL_R, height: SOIL_DEPTH, segments: 64 })),
      translate([0, 0, Z_BODY_CTR], cylinder({ radius: BODY_R, height: BODY_H, segments: 64 })),
      cutAll,
    )
    parts.push(c(C_REGOLITH, soil))
    const hull = subtract(translate([0, 0, Z_BODY_CTR], shell()), cutAll)
    parts.push(c(C_BODY, hull))
    // Collar and interior are sliced by the same plane, so nothing hangs in the
    // open on the removed side; dock stubs are left whole at grade.
    parts.push(subtract(collar(0), cutAll))
    dockPorts(0).forEach(g => parts.push(g))
    trimToHull(BODY_R - BODY_W, interior(Z_BODY_CTR)).forEach(g => parts.push(subtract(g, cutAll)))
  }

  if (mode === 'transit') {
    // Full cylinder, upright, shipping ring around mid section, Starnose on top
    const Z_BASE = BODY_H / 2
    parts.push(c(C_BODY, translate([0, 0, Z_BASE], shell())))
    parts.push(c(C_DARK, adapter()))
    parts.push(c(C_BODY, translate([0, 0, Z_BASE + BODY_H / 2], cylinder({ radius: BODY_R, height: ROOF_H, segments: 64 }))))
    shippingRing(Z_BASE - 2.0 * SCALE).forEach(g => parts.push(g))
    parts.splice(0, Infinity, ...seatStarnose(parts, Z_BASE + BODY_H / 2 + ROOF_H / 2))
    parts.push(groundDisc())
  }

  return parts
}

module.exports = { main, getParameterDefinitions }
