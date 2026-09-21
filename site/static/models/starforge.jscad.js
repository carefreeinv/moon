/**
 * Starforge — Lunar industrial foundry and rolling mill (Phase 3)
 * OpenJSCAD V2 model, 1:100 scale
 *
 * Exterior: standard 9 m cylinder, taller than habitat modules (18 m)
 * to accommodate the rolling mill height. Distinctive features:
 *   - Large heat radiator panels on each side (foundry waste heat)
 *   - Ore feed hopper at base (input port for ISRU byproduct)
 *   - Venting stack at crown (vacuum vent / pressure relief)
 *
 * Modes: exterior · descent
 */

const jscad = require('@jscad/modeling')
const { union }                               = jscad.booleans
const { cylinder, cuboid }                    = jscad.primitives
const { translate, rotateY }                  = jscad.transforms
const { colorize, colorNameToRgb }            = jscad.colors

const SCALE        = 100
const BODY_RADIUS  = 4.5 * SCALE
const BODY_HEIGHT  = 18.0 * SCALE   // taller industrial module

// ── main cylinder body ────────────────────────────────────────────────────────
function hull () {
  return colorize(colorNameToRgb('darkslategrey'),
    cylinder({ radius: BODY_RADIUS, height: BODY_HEIGHT, segments: 48 })
  )
}

// ── heat radiator panel: large flat silver rectangle on each side ─────────────
function radiatorPanel (side) {
  const panel = colorize(colorNameToRgb('silver'),
    cuboid({ size: [SCALE * 0.3, SCALE * 18, SCALE * 9] })
  )
  return translate([side * (BODY_RADIUS + SCALE * 1.2), 0, 0], panel)
}

// ── ore feed hopper at base: angled box ───────────────────────────────────────
function hopper () {
  return colorize(colorNameToRgb('dimgrey'),
    translate([BODY_RADIUS * 0.6, 0, -BODY_HEIGHT / 2 + SCALE * 1.5],
      cuboid({ size: [SCALE * 3, SCALE * 2.5, SCALE * 3] })
    )
  )
}

// ── vent stack at crown ───────────────────────────────────────────────────────
function ventStack () {
  return colorize(colorNameToRgb('grey'),
    translate([0, 0, BODY_HEIGHT / 2 + SCALE * 1.5],
      cylinder({ radius: SCALE * 0.4, height: SCALE * 3, segments: 12 })
    )
  )
}

// ── nose cone for descent mode ────────────────────────────────────────────────
function noseCone () {
  return colorize(colorNameToRgb('lightgrey'),
    translate([0, 0, BODY_HEIGHT / 2 + SCALE * 3.5],
      cylinder({ radius: BODY_RADIUS, height: SCALE * 7, segments: 48 })
    )
  )
}

function main (params) {
  const mode = (params && params.mode) || 'exterior'
  const parts = [hull(), radiatorPanel(-1), radiatorPanel(1), hopper(), ventStack()]
  if (mode === 'descent') parts.push(noseCone())
  return union(...parts)
}

module.exports = { main }
