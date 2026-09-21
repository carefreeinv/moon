/**
 * Startriage — emergency trauma bay and surgical suite
 * OpenJSCAD V2 model, 1:10 scale
 *
 * Compact (14 m) Starship-diameter module. Per the module description:
 *   - Stretcher-width forward hatch with decontamination anteroom — a
 *     protruding airlock box at ground level on the +X (forward) face,
 *     sized for suited EVA crew carrying a casualty
 *   - 2 × Startube ports (Starhospital connection) at ±Y
 *   - Red cross panels on both ±Y faces
 *   - Roof emergency beacon + comms whip (Earth surgical panel uplink)
 *
 * Modes:
 *   active  — module active on surface
 *   descent — nose lander attached for terminal landing
 */

const jscad = require('@jscad/modeling')
const { union, subtract }                     = jscad.booleans
const { cylinder, cuboid, sphere }            = jscad.primitives
const { translate, rotate, rotateZ }          = jscad.transforms
const { colorize, colorNameToRgb }            = jscad.colors

const SCALE        = 100
const BODY_RADIUS  = 4.5  * SCALE
const BODY_HEIGHT  = 14.0 * SCALE   // shorter than Starhospital — focused module
const BODY_WALL    = 0.15 * SCALE
const ADAPTER_H    = 0.8  * SCALE
const ROOF_H       = 2.0  * SCALE
const ROOF_FLAT_R  = 1.2  * SCALE

// Nose lander (descent mode)
const NOSE_HEIGHT  = 9.0  * SCALE
const NOSE_WALL    = 0.12 * SCALE
const COLLAR_H     = 0.6  * SCALE

// Startube ports — centreline 2.65 m above regolith (matches Starhospital)
const TUBE_PORT_R  = 0.8  * SCALE
const TUBE_PORT_Z  = 2.65 * SCALE

// Decontamination anteroom (forward casualty intake)
const ANTE_W = 2.4 * SCALE   // tangential width — stretcher + two bearers
const ANTE_D = 2.0 * SCALE   // protrusion from hull
const ANTE_H = 2.8 * SCALE

function hullShell () {
  const outer = cylinder({ radius: BODY_RADIUS, height: BODY_HEIGHT,
                            segments: 32, center: [0, 0, ADAPTER_H + BODY_HEIGHT / 2] })
  const inner = cylinder({ radius: BODY_RADIUS - BODY_WALL, height: BODY_HEIGHT + 1,
                            segments: 32, center: [0, 0, ADAPTER_H + BODY_HEIGHT / 2] })
  return colorize(colorNameToRgb('whitesmoke'), subtract(outer, inner))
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
  return colorize(colorNameToRgb('silver'),
    union(
      cylinder({ radius: BODY_RADIUS, height: 0.4 * SCALE, segments: 32,
                 center: [0, 0, zTop + 0.2 * SCALE] }),
      cylinder({ radius: ROOF_FLAT_R, height: ROOF_H, segments: 32,
                 center: [0, 0, zTop + ROOF_H / 2] })
    )
  )
}

// ── Decontamination anteroom — stretcher-width forward hatch (+X) ───────────
function decontaminationAnteroom () {
  const cx = BODY_RADIUS + ANTE_D / 2 - 0.3 * SCALE  // tucked into the hull curve
  const cz = ADAPTER_H + ANTE_H / 2
  const box = colorize(colorNameToRgb('lightgray'),
    translate([cx, 0, cz], cuboid({ size: [ANTE_D, ANTE_W, ANTE_H] }))
  )
  // Outer hatch — stretcher-width, full-height door on the outboard face
  const hatch = colorize(colorNameToRgb('darkslategray'),
    translate([cx + ANTE_D / 2, 0, cz],
      cuboid({ size: [0.08 * SCALE, 1.4 * SCALE, 2.2 * SCALE] }))
  )
  // Red emergency intake stripe over the hatch
  const stripe = colorize(colorNameToRgb('red'),
    translate([cx + ANTE_D / 2, 0, ADAPTER_H + ANTE_H - 0.25 * SCALE],
      cuboid({ size: [0.1 * SCALE, ANTE_W * 0.9, 0.3 * SCALE] }))
  )
  return union(box, hatch, stripe)
}

// ── Red cross panels — both ±Y faces ────────────────────────────────────────
function crossPanel (sign) {
  const zC = ADAPTER_H + BODY_HEIGHT * 0.62
  const y  = sign * (BODY_RADIUS + 0.05 * SCALE)
  const yC = sign * (BODY_RADIUS + 0.12 * SCALE)
  const backing = colorize(colorNameToRgb('white'),
    translate([0, y, zC], cuboid({ size: [3.0 * SCALE, 0.12 * SCALE, 3.0 * SCALE] }))
  )
  const cross = colorize(colorNameToRgb('red'),
    union(
      translate([0, yC, zC], cuboid({ size: [0.8 * SCALE, 0.06 * SCALE, 2.4 * SCALE] })),
      translate([0, yC, zC], cuboid({ size: [2.4 * SCALE, 0.06 * SCALE, 0.8 * SCALE] }))
    )
  )
  return union(backing, cross)
}

// ── Startube ports — Starhospital connection, ±Y ────────────────────────────
function tubePort (angleRad) {
  const px = (BODY_RADIUS + 0.2 * SCALE) * Math.cos(angleRad)
  const py = (BODY_RADIUS + 0.2 * SCALE) * Math.sin(angleRad)
  return colorize(colorNameToRgb('darkgray'),
    translate([px, py, TUBE_PORT_Z],
      rotate([0, Math.PI / 2, angleRad],
        cylinder({ radius: TUBE_PORT_R, height: 0.4 * SCALE, segments: 16, center: [0, 0, 0] })
      )
    )
  )
}

// ── Roof — emergency beacon + comms whip ────────────────────────────────────
function roofEquipment () {
  const zTop = ADAPTER_H + BODY_HEIGHT + ROOF_H
  const beaconMast = colorize(colorNameToRgb('silver'),
    cylinder({ radius: 0.08 * SCALE, height: 0.8 * SCALE, segments: 8,
               center: [0.6 * SCALE, 0, zTop + 0.4 * SCALE] })
  )
  const beaconLight = colorize([1.0, 0.2, 0.2, 1.0],
    sphere({ radius: 0.18 * SCALE, segments: 12, center: [0.6 * SCALE, 0, zTop + 0.9 * SCALE] })
  )
  // Telemedicine whip antenna — Earth surgical panel uplink
  const whip = colorize(colorNameToRgb('dimgray'),
    cylinder({ radius: 0.04 * SCALE, height: 2.5 * SCALE, segments: 8,
               center: [-0.6 * SCALE, 0, zTop + 1.25 * SCALE] })
  )
  return union(beaconMast, beaconLight, whip)
}

// ── Portholes — single row (trauma bay observation) ─────────────────────────
function portholes () {
  const parts = []
  const z = ADAPTER_H + BODY_HEIGHT * 0.35
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4
    parts.push(translate(
      [BODY_RADIUS * Math.cos(a), BODY_RADIUS * Math.sin(a), z],
      rotate([0, Math.PI / 2, a],
        cylinder({ radius: 0.25 * SCALE, height: 0.16 * SCALE, segments: 16, center: [0, 0, 0] })
      )
    ))
  }
  return colorize([0.5, 0.75, 1.0, 1.0], union(...parts))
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
  const mode = (params && params.mode) || 'active'

  const parts = [
    baseAdapter(),
    hullShell(),
    decontaminationAnteroom(),
    crossPanel(1),
    crossPanel(-1),
    tubePort(Math.PI / 2),
    tubePort(3 * Math.PI / 2),
    portholes(),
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

  return union(...parts, roofCap(), roofEquipment())
}

module.exports = { main }
