/**
 * Starmind — psychological health and psychiatric support module
 * OpenJSCAD V2 model — placeholder stub
 *
 * Renders a compact Starship-diameter cylinder in a warm off-white,
 * with a row of portholes and a small greenhouse dome at the top to
 * suggest a calming, plant-filled therapeutic environment.
 *
 * Modes:
 *   exterior — module on surface
 *   descent  — nose attached for terminal landing
 */

const jscad = require('@jscad/modeling')
const { union, subtract }                     = jscad.booleans
const { cylinder, sphere }                    = jscad.primitives
const { translate, rotateZ }                  = jscad.transforms
const { colorize, colorNameToRgb }            = jscad.colors

const SCALE       = 100
const BODY_RADIUS = 4.5 * SCALE
const BODY_HEIGHT = 14.0 * SCALE

function hull () {
  return colorize(colorNameToRgb('floralwhite'),
    cylinder({ radius: BODY_RADIUS, height: BODY_HEIGHT, segments: 64 })
  )
}

// Row of five circular portholes at mid-height, evenly spaced around the hull
function portholes () {
  const holes = []
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * 2 * Math.PI
    const px = Math.cos(angle) * (BODY_RADIUS + SCALE * 0.15)
    const py = Math.sin(angle) * (BODY_RADIUS + SCALE * 0.15)
    holes.push(
      colorize(colorNameToRgb('lightyellow'),
        rotateZ(angle,
          translate([px, 0, SCALE * 1.5],
            cylinder({ radius: SCALE * 0.65, height: SCALE * 0.25, segments: 24 })
          )
        )
      )
    )
  }
  return union(...holes)
}

// Small greenhouse dome at crown — biophilic design for crew wellbeing
function greenhouseDome () {
  return colorize(colorNameToRgb('lightcyan'),
    translate([0, 0, BODY_HEIGHT / 2 + SCALE * 1.5],
      sphere({ radius: SCALE * 2.0, segments: 32 })
    )
  )
}

function noseCone () {
  return colorize(colorNameToRgb('lightgrey'),
    translate([0, 0, BODY_HEIGHT / 2 + SCALE * 3.5],
      cylinder({ radius: BODY_RADIUS, height: SCALE * 7, segments: 64 })
    )
  )
}

function main (params) {
  const mode = (params && params.mode) || 'exterior'
  const parts = [hull(), portholes(), greenhouseDome()]
  if (mode === 'descent') {
    // In descent mode, replace the dome with the nose cone
    return union(hull(), portholes(), noseCone())
  }
  return union(...parts)
}

module.exports = { main }
