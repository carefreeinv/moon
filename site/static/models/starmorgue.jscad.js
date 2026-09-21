/**
 * Starmorgue — remains management and civil registry module
 * OpenJSCAD V2 model, 1:10 scale
 *
 * Smallest crewed module (12 m), dark and quiet. Per the module description:
 *   - Refrigeration-dominant power budget → prominent white radiator fins
 *     (cold storage: 2 × 2–4 °C, 2 × −20 °C positions)
 *   - Non-denominational memorial: a flat record panel near the entrance,
 *     not a religious marker (the doc is explicit: "not a chapel")
 *   - 1 × Startube port (Starhospital connection)
 *   - Single porthole at the memorial alcove
 *
 * Modes:
 *   exterior — module on surface
 *   descent  — nose lander attached for terminal landing
 */

const jscad = require('@jscad/modeling')
const { union, subtract }                     = jscad.booleans
const { cylinder, cuboid, sphere }            = jscad.primitives
const { translate, rotate, rotateZ }          = jscad.transforms
const { colorize, colorNameToRgb }            = jscad.colors

const SCALE        = 100
const BODY_RADIUS  = 4.5  * SCALE
const BODY_HEIGHT  = 12.0 * SCALE   // smallest crewed module — quiet and contained
const BODY_WALL    = 0.15 * SCALE
const ADAPTER_H    = 0.8  * SCALE
const ROOF_H       = 1.6  * SCALE
const ROOF_FLAT_R  = 1.2  * SCALE

// Nose lander (descent mode)
const NOSE_HEIGHT  = 8.0  * SCALE
const NOSE_WALL    = 0.12 * SCALE
const COLLAR_H     = 0.6  * SCALE

// Startube port — centreline 2.65 m above regolith (matches Starhospital)
const TUBE_PORT_R  = 0.8  * SCALE
const TUBE_PORT_Z  = 2.65 * SCALE

// Radiators — refrigeration heat rejection
const NUM_RADS     = 4
const RAD_W        = 1.4  * SCALE   // radial protrusion
const RAD_T        = 0.1  * SCALE
const RAD_H        = 3.5  * SCALE

function hullShell () {
  const outer = cylinder({ radius: BODY_RADIUS, height: BODY_HEIGHT,
                            segments: 32, center: [0, 0, ADAPTER_H + BODY_HEIGHT / 2] })
  const inner = cylinder({ radius: BODY_RADIUS - BODY_WALL, height: BODY_HEIGHT + 1,
                            segments: 32, center: [0, 0, ADAPTER_H + BODY_HEIGHT / 2] })
  return colorize(colorNameToRgb('darkslategrey'), subtract(outer, inner))
}

function baseAdapter () {
  const outer = cylinder({ radius: BODY_RADIUS * 1.05, height: ADAPTER_H, segments: 32,
                            center: [0, 0, ADAPTER_H / 2] })
  const inner = cylinder({ radius: BODY_RADIUS * 0.3, height: ADAPTER_H + 1, segments: 32,
                            center: [0, 0, ADAPTER_H / 2] })
  return colorize(colorNameToRgb('dimgray'), subtract(outer, inner))
}

function roofCap () {
  const zTop = ADAPTER_H + BODY_HEIGHT
  return colorize(colorNameToRgb('dimgray'),
    union(
      cylinder({ radius: BODY_RADIUS, height: 0.4 * SCALE, segments: 32,
                 center: [0, 0, zTop + 0.2 * SCALE] }),
      cylinder({ radius: ROOF_FLAT_R, height: ROOF_H, segments: 32,
                 center: [0, 0, zTop + ROOF_H / 2] })
    )
  )
}

// ── Radiator fins — the cold-storage refrigeration plant dominates the
//    module's power budget; its heat rejection is the visible signature ──────
function radiatorFins () {
  const z = ADAPTER_H + BODY_HEIGHT * 0.70
  return colorize(colorNameToRgb('white'),
    union(...[...Array(NUM_RADS)].map((_, i) => {
      const a = (i / NUM_RADS) * Math.PI * 2 + Math.PI / NUM_RADS
      return rotateZ(a,
        translate([BODY_RADIUS + RAD_W / 2 - 0.1 * SCALE, 0, z],
          cuboid({ size: [RAD_W, RAD_T, RAD_H] })
        )
      )
    }))
  )
}

// ── Memorial record panel — non-denominational; a flat plaque wall near the
//    entrance with a dark frame. "A wall that will eventually have names." ──
function memorialPanel () {
  const zC = ADAPTER_H + 2.2 * SCALE
  const frame = colorize(colorNameToRgb('dimgray'),
    translate([0, BODY_RADIUS + 0.04 * SCALE, zC],
      cuboid({ size: [2.0 * SCALE, 0.1 * SCALE, 1.4 * SCALE] }))
  )
  const plaque = colorize(colorNameToRgb('silver'),
    translate([0, BODY_RADIUS + 0.10 * SCALE, zC],
      cuboid({ size: [1.7 * SCALE, 0.06 * SCALE, 1.1 * SCALE] }))
  )
  return union(frame, plaque)
}

// ── Startube port — Starhospital connection ─────────────────────────────────
function tubePort () {
  const px = BODY_RADIUS + 0.2 * SCALE
  return colorize(colorNameToRgb('darkgray'),
    translate([px, 0, TUBE_PORT_Z],
      rotate([0, Math.PI / 2, 0],
        cylinder({ radius: TUBE_PORT_R, height: 0.4 * SCALE, segments: 16, center: [0, 0, 0] })
      )
    )
  )
}

// ── Memorial alcove porthole — one quiet window ─────────────────────────────
function alcovePorthole () {
  const z = ADAPTER_H + BODY_HEIGHT * 0.40
  const a = Math.PI  // opposite the Startube port
  return colorize([0.5, 0.75, 1.0, 1.0],
    translate([BODY_RADIUS * Math.cos(a), BODY_RADIUS * Math.sin(a), z],
      rotate([0, Math.PI / 2, a],
        cylinder({ radius: 0.3 * SCALE, height: 0.16 * SCALE, segments: 16, center: [0, 0, 0] })
      )
    )
  )
}

// ── Nose lander — descent stage ─────────────────────────────────────────────
function noseLanderBody (zBase) {
  const shell = subtract(
    cylinder({ radius: BODY_RADIUS, height: NOSE_HEIGHT, segments: 32,
               center: [0, 0, zBase + NOSE_HEIGHT / 2] }),
    cylinder({ radius: BODY_RADIUS - NOSE_WALL, height: NOSE_HEIGHT + 1, segments: 32,
               center: [0, 0, zBase + NOSE_HEIGHT / 2] })
  )
  const domeTop = zBase + NOSE_HEIGHT
  const dome = subtract(
    sphere({ radius: BODY_RADIUS, segments: 24, center: [0, 0, domeTop] }),
    cylinder({ radius: BODY_RADIUS + 1, height: BODY_RADIUS * 2 + 2, segments: 24,
               center: [0, 0, domeTop - (BODY_RADIUS + 1)] })
  )
  return colorize(colorNameToRgb('gainsboro'), union(shell, dome))
}

function separationCollar (z) {
  return colorize(colorNameToRgb('orange'),
    subtract(
      cylinder({ radius: BODY_RADIUS + 0.3 * SCALE, height: COLLAR_H, segments: 32,
                 center: [0, 0, z + COLLAR_H / 2] }),
      cylinder({ radius: BODY_RADIUS - 0.1 * SCALE, height: COLLAR_H + 1, segments: 32,
                 center: [0, 0, z + COLLAR_H / 2] })
    )
  )
}

function noseEngines (zBase) {
  return colorize(colorNameToRgb('steelblue'),
    union(...[0, 1, 2].map(i =>
      rotateZ((i / 3) * Math.PI * 2,
        translate([BODY_RADIUS * 0.55, 0, zBase - 0.45 * SCALE],
          cylinder({ radius: 0.38 * SCALE, height: 0.9 * SCALE, segments: 12, center: [0, 0, 0] })
        )
      )
    ))
  )
}

function noseGridFins (zBase) {
  return colorize(colorNameToRgb('slategray'),
    union(...[0, 1, 2, 3].map(i =>
      rotateZ((i / 4) * Math.PI * 2,
        translate([BODY_RADIUS + 0.9 * SCALE, 0, zBase + 1.75 * SCALE],
          cuboid({ size: [1.8 * SCALE, 0.1 * SCALE, 3.5 * SCALE] })
        )
      )
    ))
  )
}

function main (params) {
  const mode = (params && params.mode) || 'exterior'

  const parts = [
    baseAdapter(),
    hullShell(),
    radiatorFins(),
    memorialPanel(),
    tubePort(),
    alcovePorthole(),
  ]

  if (mode === 'descent') {
    const noseBase = ADAPTER_H + BODY_HEIGHT
    return union(
      ...parts,
      noseLanderBody(noseBase),
      separationCollar(noseBase),
      noseEngines(noseBase),
      noseGridFins(noseBase)
    )
  }

  return union(...parts, roofCap())
}

module.exports = { main }
