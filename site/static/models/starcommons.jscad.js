/**
 * Starcommons — multipurpose community gathering module
 * OpenJSCAD V2 model — placeholder stub
 *
 * Renders the largest-profile Starship-diameter cylinder (full length),
 * suggesting the spacious interior of the communal hall.
 *
 * Modes:
 *   exterior — module on surface
 *   descent  — nose attached for terminal landing
 */

const jscad = require('@jscad/modeling')
const { union }                               = jscad.booleans
const { cylinder, cuboid }                    = jscad.primitives
const { translate, rotateZ }                  = jscad.transforms
const { colorize, colorNameToRgb }            = jscad.colors

const SCALE       = 100
const BODY_RADIUS = 4.5 * SCALE
const BODY_HEIGHT = 22.0 * SCALE   // largest module — full community hall

function hull () {
  return colorize(colorNameToRgb('whitesmoke'),
    cylinder({ radius: BODY_RADIUS, height: BODY_HEIGHT, segments: 64 })
  )
}

// Entrance canopy — a small rectangular overhang at the base
function entrance () {
  return colorize(colorNameToRgb('gainsboro'),
    translate([0, BODY_RADIUS + SCALE * 0.5, -BODY_HEIGHT / 2 + SCALE * 2],
      cuboid({ size: [SCALE * 3, SCALE * 1, SCALE * 0.4] })
    )
  )
}

// Panoramic window strip — a band of eight evenly-spaced rectangular windows
// at mid-height, wrapping the cylinder exterior
function windowStrip () {
  const windows = []
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * 2 * Math.PI
    const wx = Math.cos(angle) * (BODY_RADIUS + SCALE * 0.15)
    const wy = Math.sin(angle) * (BODY_RADIUS + SCALE * 0.15)
    windows.push(
      colorize(colorNameToRgb('lightskyblue'),
        rotateZ(angle,
          translate([wx, 0, SCALE * 2],
            cuboid({ size: [SCALE * 1.8, SCALE * 0.3, SCALE * 1.4] })
          )
        )
      )
    )
  }
  return union(...windows)
}

// Solar panel pair on roof — community space needs lots of power for lighting & HVAC
function solarPanels () {
  const panel = colorize(colorNameToRgb('midnightblue'),
    cuboid({ size: [SCALE * 6, SCALE * 2.5, SCALE * 0.2] })
  )
  return union(
    translate([ SCALE * 3.5, 0, BODY_HEIGHT / 2 + SCALE * 0.1], panel),
    translate([-SCALE * 3.5, 0, BODY_HEIGHT / 2 + SCALE * 0.1], panel)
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
  const parts = [hull(), entrance(), windowStrip(), solarPanels()]
  if (mode === 'descent') parts.push(noseCone())
  return union(...parts)
}

module.exports = { main }
