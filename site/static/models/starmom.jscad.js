/**
 * Starmom — prenatal, obstetric and neonatal medical module (surface + orbital tiers)
 * OpenJSCAD V2 model, 1:10 scale
 *
 * Exterior matches the Starhome family (9 m diameter). Per the module
 * description, Starmom exists as a surface suite (T1 — Starhospital-adjacent,
 * Startube-docked) and orbital Pinwheel modules (T2/T3/N — continuous spin gravity):
 *   surface — base adapter, roof cap, Startube port (Starhospital link),
 *             medical cross panel, porthole rows
 *   orbital — no adapter; Pinwheel docking collar + solar panels
 *   descent — nose lander attached (dome, separation collar, engines,
 *             grid fins) for terminal landing
 */

const jscad = require('@jscad/modeling')
const { union, subtract }                     = jscad.booleans
const { cylinder, cuboid, sphere }            = jscad.primitives
const { translate, rotate, rotateZ }          = jscad.transforms
const { colorize, colorNameToRgb }            = jscad.colors

const SCALE        = 100
const BODY_RADIUS  = 4.5  * SCALE
const BODY_HEIGHT  = 18.0 * SCALE
const BODY_WALL    = 0.15 * SCALE
const ADAPTER_H    = 0.8  * SCALE
const ADAPTER_R_OUT = BODY_RADIUS * 1.05
const ADAPTER_R_IN  = BODY_RADIUS * 0.3
const ROOF_H       = 2.0  * SCALE
const ROOF_FLAT_R  = 1.2  * SCALE

// Nose lander (descent mode)
const NOSE_HEIGHT  = 10.0 * SCALE
const NOSE_WALL    = 0.12 * SCALE
const COLLAR_H     = 0.6  * SCALE

// Startube port — centreline 2.65 m above regolith (matches Starhospital)
const TUBE_PORT_R  = 0.8  * SCALE
const TUBE_PORT_Z  = 2.65 * SCALE

function hullShell (zBase) {
  const outer = cylinder({ radius: BODY_RADIUS, height: BODY_HEIGHT,
                            segments: 32, center: [0, 0, zBase + BODY_HEIGHT / 2] })
  const inner = cylinder({ radius: BODY_RADIUS - BODY_WALL, height: BODY_HEIGHT + 1,
                            segments: 32, center: [0, 0, zBase + BODY_HEIGHT / 2] })
  return colorize(colorNameToRgb('whitesmoke'), subtract(outer, inner))
}

function baseAdapter () {
  const outer = cylinder({ radius: ADAPTER_R_OUT, height: ADAPTER_H, segments: 32,
                            center: [0, 0, ADAPTER_H / 2] })
  const inner = cylinder({ radius: ADAPTER_R_IN, height: ADAPTER_H + 1, segments: 32,
                            center: [0, 0, ADAPTER_H / 2] })
  return colorize(colorNameToRgb('dimgray'), subtract(outer, inner))
}

function roofCap (zBase) {
  const zTop = zBase + BODY_HEIGHT
  return colorize(colorNameToRgb('silver'),
    union(
      cylinder({ radius: BODY_RADIUS, height: 0.4 * SCALE, segments: 32,
                 center: [0, 0, zTop + 0.2 * SCALE] }),
      cylinder({ radius: ROOF_FLAT_R, height: ROOF_H, segments: 32,
                 center: [0, 0, zTop + ROOF_H / 2] })
    )
  )
}

// ── Medical cross — white backing panel with red cross, flush on the hull ──
function crossPanel (zBase) {
  const zC = zBase + BODY_HEIGHT * 0.62
  const backing = colorize(colorNameToRgb('white'),
    translate([0, BODY_RADIUS + 0.05 * SCALE, zC],
      cuboid({ size: [3.0 * SCALE, 0.12 * SCALE, 3.0 * SCALE] })
    )
  )
  const cross = colorize(colorNameToRgb('red'),
    union(
      translate([0, BODY_RADIUS + 0.12 * SCALE, zC],
        cuboid({ size: [0.8 * SCALE, 0.06 * SCALE, 2.4 * SCALE] })),
      translate([0, BODY_RADIUS + 0.12 * SCALE, zC],
        cuboid({ size: [2.4 * SCALE, 0.06 * SCALE, 0.8 * SCALE] }))
    )
  )
  return union(backing, cross)
}

// ── Portholes — consultation suites and quarters ────────────────────────────
function portholeRow (zBase, frac, count) {
  const parts = []
  const z = zBase + BODY_HEIGHT * frac
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.PI / count
    parts.push(translate(
      [BODY_RADIUS * Math.cos(a), BODY_RADIUS * Math.sin(a), z],
      rotate([0, Math.PI / 2, a],
        cylinder({ radius: 0.25 * SCALE, height: 0.16 * SCALE, segments: 16, center: [0, 0, 0] })
      )
    ))
  }
  return colorize([0.5, 0.75, 1.0, 1.0], union(...parts))
}

// ── Startube port — connection to Starhospital (T1 surface tier) ────────────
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

// ── Orbital tier hardware — Pinwheel docking collar + solar panels ──────────
function dockingCollar (zBase) {
  const zTop = zBase + BODY_HEIGHT
  const flange = cylinder({ radius: 2.2 * SCALE, height: 0.4 * SCALE, segments: 32,
                             center: [0, 0, zTop + 0.2 * SCALE] })
  const tunnel = subtract(
    cylinder({ radius: 1.5 * SCALE, height: 1.6 * SCALE, segments: 24,
               center: [0, 0, zTop + 0.4 * SCALE + 0.8 * SCALE] }),
    cylinder({ radius: 1.38 * SCALE, height: 1.7 * SCALE, segments: 24,
               center: [0, 0, zTop + 0.4 * SCALE + 0.8 * SCALE] })
  )
  return colorize(colorNameToRgb('silver'), union(flange, tunnel))
}

function solarPanels (zBase) {
  const z = zBase + BODY_HEIGHT * 0.55
  return colorize(colorNameToRgb('navy'),
    union(
      translate([ BODY_RADIUS + 0.25 * SCALE, 0, z],
        cuboid({ size: [0.5 * SCALE, 4.5 * SCALE, 3.0 * SCALE] })),
      translate([-(BODY_RADIUS + 0.25 * SCALE), 0, z],
        cuboid({ size: [0.5 * SCALE, 4.5 * SCALE, 3.0 * SCALE] }))
    )
  )
}

// ── Nose lander — descent stage (dome, collar, engines, grid fins) ──────────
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
  const mode = (params && params.mode) || 'surface'

  if (mode === 'orbital') {
    // Pinwheel T2/T3 module — no surface hardware
    return union(
      hullShell(0),
      crossPanel(0),
      portholeRow(0, 0.35, 6),
      portholeRow(0, 0.75, 6),
      dockingCollar(0),
      solarPanels(0)
    )
  }

  const surfaceParts = [
    baseAdapter(),
    hullShell(ADAPTER_H),
    crossPanel(ADAPTER_H),
    portholeRow(ADAPTER_H, 0.35, 6),
    portholeRow(ADAPTER_H, 0.75, 6),
    tubePort(),
  ]

  if (mode === 'descent') {
    const noseBase = ADAPTER_H + BODY_HEIGHT
    return union(
      ...surfaceParts,
      noseLanderBody(noseBase),
      separationCollar(noseBase),
      noseEngines(noseBase),
      noseGridFins(noseBase)
    )
  }

  // surface
  return union(...surfaceParts, roofCap(ADAPTER_H))
}

module.exports = { main }
