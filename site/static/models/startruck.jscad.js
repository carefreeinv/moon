/**
 * Startruck — intra-base electric cart train (surface vehicle)
 * OpenJSCAD V2 model — 1:10 scale
 *
 * Real-world:
 *   Drive unit:    Low boxy electric tractor, ~1.4 m × 2.5 m × 1.5 m, 4 small wheels
 *   LiDAR pod:    Cylinder on roof of drive unit, ~0.3 m dia × 0.25 m tall
 *   Headlights:   2 × small cylinder protrusions on front face
 *   Cargo carts:  2 × flatbed trailers hitched behind drive unit
 *                 Each ~1.2 m × 2.0 m × 0.4 m deck, 4 small wheels
 *   Hitch:        Thin rod connecting each unit
 *   Single mode:  operating (cart train on lunar surface)
 *
 * NOTE: No descent stage, no shipping ring — surface-only vehicle.
 *       Scale multiplied by 10× for visual clarity at scene scale.
 */
'use strict'
const jscad = require('@jscad/modeling')
const { cylinder, cuboid }  = jscad.primitives
const { translate, rotate } = jscad.transforms
const { colorize }          = jscad.colors

const SCALE = 100

// Tractor drive unit (1.4 m × 2.5 m × 1.5 m real → × 100)
const DU_W  = 1.4 * SCALE
const DU_L  = 2.5 * SCALE
const DU_H  = 1.5 * SCALE

// Wheel (small, solid rubber)
const WHL_R = 0.28 * SCALE
const WHL_W = 0.25 * SCALE

// Wheel axle heights
const WHL_Z = WHL_R

// LiDAR pod on cab roof
const LDR_R = 0.18 * SCALE
const LDR_H = 0.25 * SCALE

// Headlights on front face
const HDL_R = 0.10 * SCALE
const HDL_H = 0.08 * SCALE

// Cargo cart (1.2 m × 2.0 m × 0.4 m deck)
const CART_W  = 1.2 * SCALE
const CART_L  = 2.0 * SCALE
const CART_DK = 0.4 * SCALE   // deck height

// Gap between units
const GAP = 0.4 * SCALE

// Hitch rod
const HITCH_R = 0.04 * SCALE

const C_DU    = [0.90, 0.68, 0.08]   // yellow/orange drive unit
const C_WHEEL = [0.12, 0.12, 0.12]
const C_LIDAR = [0.30, 0.32, 0.36]
const C_LIGHT = [0.95, 0.90, 0.70]   // warm white headlights
const C_CART  = [0.50, 0.52, 0.56]   // grey cart deck
const C_HITCH = [0.40, 0.42, 0.46]

function c(col, g) { return colorize(col, g) }

function driveUnit(xOffset) {
  const ZDU  = WHL_Z * 2 + CART_DK + DU_H / 2  // sit high (DU is taller than carts)
  const ZBOD = WHL_Z + DU_H / 2 - WHL_R

  return [
    // Body
    c(C_DU,
      translate([xOffset, 0, ZBOD],
        cuboid({ size: [DU_L, DU_W, DU_H] }),
      ),
    ),
    // 4 wheels
    ...[-1, 1].flatMap(side =>
      [-1, 1].map(end =>
        c(C_WHEEL,
          translate([xOffset + end * (DU_L / 2 - WHL_W / 2 * 0.5), side * (DU_W / 2 + WHL_W / 2), WHL_Z],
            rotate([Math.PI / 2, 0, 0],
              cylinder({ radius: WHL_R, height: WHL_W, segments: 16 }),
            ),
          ),
        ),
      ),
    ),
    // LiDAR pod on roof
    c(C_LIDAR,
      translate([xOffset, 0, ZBOD + DU_H / 2 + LDR_H / 2],
        cylinder({ radius: LDR_R, height: LDR_H, segments: 16 }),
      ),
    ),
    // Headlights on +X face (front)
    ...[-0.35, 0.35].map(yOff =>
      c(C_LIGHT,
        translate([xOffset + DU_L / 2 + HDL_H / 2, yOff * SCALE, ZBOD],
          rotate([0, Math.PI / 2, 0],
            cylinder({ radius: HDL_R, height: HDL_H, segments: 10 }),
          ),
        ),
      ),
    ),
  ]
}

function cart(xOffset) {
  const ZDECK = WHL_Z
  return [
    // Deck
    c(C_CART,
      translate([xOffset, 0, ZDECK + CART_DK / 2],
        cuboid({ size: [CART_L, CART_W, CART_DK] }),
      ),
    ),
    // 4 wheels
    ...[-1, 1].flatMap(side =>
      [-1, 1].map(end =>
        c(C_WHEEL,
          translate([xOffset + end * (CART_L / 2 - WHL_W / 2 * 0.5), side * (CART_W / 2 + WHL_W / 2), WHL_Z],
            rotate([Math.PI / 2, 0, 0],
              cylinder({ radius: WHL_R, height: WHL_W, segments: 16 }),
            ),
          ),
        ),
      ),
    ),
  ]
}

function hitch(x1, x2) {
  const xMid = (x1 + x2) / 2
  return c(C_HITCH,
    translate([xMid, 0, WHL_Z],
      cuboid({ size: [Math.abs(x2 - x1), HITCH_R * 2, HITCH_R * 2] }),
    ),
  )
}

function groundDisc() {
  return c([0.14, 0.13, 0.12],
    translate([0, 0, -0.02 * SCALE],
      cylinder({ radius: (DU_L + CART_L * 2 + GAP * 2) * 0.8, height: 0.04 * SCALE, segments: 64 }),
    ),
  )
}

function getParameterDefinitions() {
  return []
}

function main(params = {}) {
  const parts = []

  // Layout along X: drive unit (front, +X), then 2 carts behind
  const X_DU    =  DU_L / 2                                       // drive unit centre
  const X_CART1 = -(GAP + CART_L / 2)                             // first cart centre
  const X_CART2 = -(GAP * 2 + CART_L * 1.5)                       // second cart centre

  driveUnit(X_DU).forEach(g => parts.push(g))
  cart(X_CART1).forEach(g => parts.push(g))
  cart(X_CART2).forEach(g => parts.push(g))
  parts.push(hitch(X_DU - DU_L / 2, X_CART1 + CART_L / 2))
  parts.push(hitch(X_CART1 - CART_L / 2, X_CART2 + CART_L / 2))
  parts.push(groundDisc())

  return parts
}

module.exports = { main, getParameterDefinitions }
