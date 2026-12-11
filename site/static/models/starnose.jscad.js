/**
 * Starnose — Reusable Descent & Landing Module
 *
 * A terminal-descent stage shaped like an Apollo launch escape tower: a low
 * conical cap on the module's crown, an open lattice tower above it, and a
 * slim motor pole carrying a tight ring of canted thrusters near its tip.
 * The thrusters sit well above the module and point outward, so their plumes
 * pass outside it. After the module is set down, Starnose separates and hops
 * to a staging area for refuelling and reuse.
 *
 * The skirt that wraps around the module crown creates a protected void,
 * used to stow each module's rooftop equipment during transit.
 *
 * Dimensions:
 *   Outer diameter:   9.3 m  (skirt; 9.0 m body interface matches the module)
 *   Height:           ~12 m  (skirt base to probe tip)
 *   Thrusters:        8, canted 30° outward, ~7.6 m above the crown
 *   Void depth:       ~0.8 m
 *
 * Modes:
 *   stacked  — on a generic habitat crown (transit config)
 *   surface  — resting on its skirt rim after separating from a module
 *   descent  — in powered flight
 *
 * SCALE: 100  →  1 unit = 1 cm  →  100 units = 1 m
 */

'use strict'

const jscad = require('@jscad/modeling')
const { cylinder } = jscad.primitives
const { colorize } = jscad.colors
// The stage itself lives in starlib so every module's Descent view shows it.
const { starnoseStage } = require('starlib')

const SCALE   = 100              // 1 unit = 1 cm
const BODY_R  = 4.50 * SCALE     // matches habitat diameter
const SKIRT_H = 0.80 * SCALE

// ── Simple representation of habitat crown (for 'stacked' mode) ───────────
function habitatCrownStub () {
  return colorize([0.30, 0.32, 0.36, 1.0],
    cylinder({ radius: BODY_R, height: 4.0 * SCALE, segments: 48,
               center: [0, 0, -(SKIRT_H + 4.0 * SCALE / 2)] }))
}

// ── Main ───────────────────────────────────────────────────────────────────
function main (params) {
  const mode = (params && params.mode) || 'stacked'

  if (mode === 'stacked') {
    // Starnose sitting on top of a habitat (transit / pre-landing config).
    // Z=0 is the interface plane; we show the habitat crown stub below.
    return [...starnoseStage(), habitatCrownStub()]
  }

  if (mode === 'surface') {
    // Starnose alone on the lunar surface after separating from the module.
    // It rests on its skirt rim, so lift the rim to Z=0.
    return starnoseStage(SKIRT_H)
  }

  if (mode === 'descent') {
    // In powered flight.
    return starnoseStage()
  }

  return starnoseStage()
}

// An open tower has no skin to carry a name, and stacked the largest hull in
// the scene is the habitat stub, so Starnose takes no label.
function labelHull () {
  return null
}

module.exports = { main, labelHull }
