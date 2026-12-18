/**
 * Startrack — self-expanding mass-driver track section (Starboost Stage 3)
 * OpenJSCAD V2 model — 1:10 scale
 *
 * A pair of rails rides on two scissor ("lazy-tongs") lattice trusses joined by
 * cross ties. Folded, the crossing struts stand almost upright and the whole
 * section packs into an 8 m payload envelope; small winch motors then pull the
 * tension cables and the lattice opens, like an expanding geometric toy, until the
 * cables are taut and the section is rigid at about 80 m. Sections land on
 * footpads, ready to be joined end to end.
 *
 * Modes: deployed | expanding | transit   (same structure at three stages of opening)
 */
'use strict'
const jscad = require('@jscad/modeling')
const { cylinder, cuboid }  = jscad.primitives
const { translate, rotate } = jscad.transforms
const { colorize }          = jscad.colors

const SCALE = 100

// Scissor lattice: N units, every strut B long, joined at shared end pivots
const N      = 16
const B      = 5.1 * SCALE
const THETA_FOLDED   = 85 * Math.PI / 180   // strut angle to the track axis when stowed
const THETA_DEPLOYED = 8  * Math.PI / 180   // and when fully open

// Track geometry
const GAUGE   = 3.0  * SCALE   // centre-to-centre distance between the two rails
const FOOT_H  = 0.25 * SCALE   // clearance under the lowest pivots
const BAR_W   = 0.16 * SCALE   // strut width (across the track)
const BAR_T   = 0.10 * SCALE   // strut thickness
const RAIL_W  = 0.5  * SCALE
const RAIL_H  = 0.3  * SCALE
const COND_W  = 0.14 * SCALE
const COND_H  = 0.05 * SCALE
const TIE_T   = 0.2  * SCALE
const CABLE_R = 0.035 * SCALE

const C_BAR   = [0.62, 0.64, 0.68]
const C_RAIL  = [0.50, 0.52, 0.56]
const C_COND  = [0.85, 0.52, 0.25]   // copper strip
const C_TIE   = [0.30, 0.32, 0.36]
const C_PAD   = [0.38, 0.40, 0.44]
const C_CABLE = [0.82, 0.82, 0.78]
const C_MOTOR = [0.85, 0.45, 0.12]

function c(col, g) { return colorize(col, g) }

// Strut from (x0, z0) to (x1, z1) in the track's vertical plane, at lateral offset y
function bar(x0, z0, x1, z1, y, width = BAR_W, thick = BAR_T) {
  const len = Math.hypot(x1 - x0, z1 - z0)
  const phi = Math.atan2(z1 - z0, x1 - x0)
  return translate([(x0 + x1) / 2, y, (z0 + z1) / 2],
    rotate([0, -phi, 0], cuboid({ size: [len, width, thick] })))
}

function geometry(t) {
  const theta = THETA_FOLDED + (THETA_DEPLOYED - THETA_FOLDED) * t
  const w = B * Math.cos(theta)          // length of one unit along the track
  const h = B * Math.sin(theta)          // height of the lattice
  return { w, h, L: N * w }
}

function section(t) {
  const { w, h, L } = geometry(t)
  const x0 = -L / 2
  const z0 = FOOT_H
  const parts = []
  const yLeft = -GAUGE / 2
  const yRight = GAUGE / 2
  const zTop = z0 + h

  for (const y of [yLeft, yRight]) {
    for (let k = 0; k < N; k++) {
      const xa = x0 + k * w
      const xb = xa + w
      parts.push(c(C_BAR, bar(xa, z0, xb, zTop, y)))
      parts.push(c(C_BAR, bar(xa, zTop, xb, z0, y + 0.2 * SCALE * (y < 0 ? 1 : -1))))
      // rail segment between consecutive top pivots, with a copper conductor strip
      parts.push(c(C_RAIL, translate([xa + w / 2, y, zTop + BAR_T / 2 + RAIL_H / 2],
        cuboid({ size: [Math.max(w * 0.96, 0.05 * SCALE), RAIL_W, RAIL_H] }))))
      parts.push(c(C_COND, translate([xa + w / 2, y, zTop + BAR_T / 2 + RAIL_H + COND_H / 2],
        cuboid({ size: [Math.max(w * 0.96, 0.05 * SCALE), COND_W, COND_H] }))))
    }
    // footpads under the bottom pivots
    for (let k = 0; k <= N; k += 2) {
      parts.push(c(C_PAD, translate([x0 + k * w, y, z0 / 2],
        cylinder({ radius: 0.28 * SCALE, height: z0, segments: 14 }))))
    }
    // tension cable along the foot of the lattice
    parts.push(c(C_CABLE, translate([0, y, z0],
      rotate([0, Math.PI / 2, 0], cylinder({ radius: CABLE_R, height: L, segments: 8 })))))
  }

  // cross ties joining the two rails at every top pivot
  for (let k = 0; k <= N; k++) {
    parts.push(c(C_TIE, translate([x0 + k * w, 0, zTop],
      cuboid({ size: [TIE_T, GAUGE, BAR_T] }))))
  }
  // diagonal tension cables between the two sides, bottom level
  for (let k = 0; k < N; k += 2) {
    const xa = x0 + k * w
    const xb = xa + 2 * w
    parts.push(c(C_CABLE, bar(xa, z0, xb, z0, 0, CABLE_R * 2, CABLE_R * 2)))
  }
  // winch motor boxes at both ends, inside the strut span so the folded stack keeps its length
  for (const sx of [-1, 1]) {
    parts.push(c(C_MOTOR, translate([sx * (L / 2 - 0.4 * SCALE), 0, z0 + 0.35 * SCALE],
      cuboid({ size: [0.8 * SCALE, 1.0 * SCALE, 0.7 * SCALE] }))))
  }
  return parts
}

function groundDisc(R) {
  return c([0.14, 0.13, 0.12],
    translate([0, 0, -0.02 * SCALE],
      cylinder({ radius: R, height: 0.04 * SCALE, segments: 64 })))
}

function getParameterDefinitions() {
  return [{ name: 'mode', type: 'choice', initial: 'deployed',
    values: ['deployed', 'expanding', 'transit'],
    captions: ['Deployed', 'Expanding', 'Transit'] }]
}

function main(params = {}) {
  const mode = (params.mode ?? 'deployed').toLowerCase()
  const parts = []
  if (mode === 'transit') {
    section(0).forEach(g => parts.push(g))
    parts.push(groundDisc(8 * SCALE))
  } else if (mode === 'expanding') {
    section(0.5).forEach(g => parts.push(g))
  } else {
    section(1).forEach(g => parts.push(g))
    parts.push(groundDisc(geometry(1).L / 2 * 1.05))
  }
  return parts
}

module.exports = { main, getParameterDefinitions }
