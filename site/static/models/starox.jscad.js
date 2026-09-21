/**
 * Starox — water electrolysis and gas separation module (Starboost Stage 3)
 * OpenJSCAD V2 model, 1:10 scale (1 unit = 1 mm, model represents 1/10th of real size)
 *
 * Real-world dimensions (full scale):
 *   Body diameter:         ~9 m  (Starship-compatible)
 *   Body height:           ~16 m
 *   PEM electrolyser stack: tall rectangular stack inside (~6 m tall)
 *   O₂ buffer tanks:        3 × horizontal compressed-gas cylinders on hull (−X face)
 *   H₂ storage COPVs:       2 × small COPV tanks on +X face
 *   Pipe header ring:       Exterior piping collar at mid-body height
 *   Dryer units:            2 columns inside (O₂ dryer, H₂ dryer)
 *   Startube ports:         2 × standard Startube ports (±Y faces)
 *
 * Modes:
 *   exterior — full module on lunar surface, tanks and pipe work visible
 *   interior — −Y half removed, showing electrolyser stack and dryer units
 *   descent  — nose lander attached for terminal landing
 */

const jscad = require('@jscad/modeling')
const { union, subtract }                     = jscad.booleans
const { cylinder, cuboid, sphere }            = jscad.primitives
const { translate, rotate }                   = jscad.transforms
const { colorize, colorNameToRgb }            = jscad.colors

// ---------------------------------------------------------------------------
// Scale
// ---------------------------------------------------------------------------
const SCALE = 100

// Body
const BODY_R = 4.5  * SCALE
const BODY_H = 16.0 * SCALE
const BODY_W = 0.15 * SCALE

// Base adapter
const ADAPTER_H     = 0.8  * SCALE
const ADAPTER_R_OUT = BODY_R * 1.05
const ADAPTER_R_IN  = BODY_R * 0.3

// Startube ports (±Y)
const TUBE_PORT_R = 0.8  * SCALE
const TUBE_PORT_D = 0.4  * SCALE

// Exterior O₂ buffer tanks (horizontal, on −X face) — 3 tanks stacked vertically
const OX_TANK_R   = 0.55 * SCALE
const OX_TANK_L   = 2.5  * SCALE

// Exterior H₂ COPV tanks (+X face, 2 tanks)
const HY_TANK_R   = 0.4  * SCALE
const HY_TANK_L   = 1.8  * SCALE

// Pipe header ring around hull
const PIPE_R      = 0.07 * SCALE
const PIPE_RING_R = BODY_R + 0.15 * SCALE

// Electrolyser stack (interior)
const STACK_W     = 1.0  * SCALE
const STACK_D     = 1.0  * SCALE
const STACK_H     = 6.0  * SCALE

// Dryer units (interior)
const DRYER_R     = 0.35 * SCALE
const DRYER_H     = 2.5  * SCALE

// Nose lander
const NOSE_R      = 4.5  * SCALE
const NOSE_H      = 12.0 * SCALE
const ENG_R       = 0.38 * SCALE
const ENG_H       = 0.9  * SCALE
const ENG_RING_R  = NOSE_R * 0.55
const NUM_ENG     = 3

// ---------------------------------------------------------------------------
// Exterior helpers
// ---------------------------------------------------------------------------

function bodyShell () {
  const outer = cylinder({ radius: BODY_R, height: BODY_H, segments: 32,
                            center: [0, 0, BODY_H / 2 + ADAPTER_H] })
  const inner = cylinder({ radius: BODY_R - BODY_W, height: BODY_H + 1, segments: 32,
                            center: [0, 0, BODY_H / 2 + ADAPTER_H] })
  return colorize(colorNameToRgb('lightgray'), subtract(outer, inner))
}

function baseAdapter () {
  const outer = cylinder({ radius: ADAPTER_R_OUT, height: ADAPTER_H, segments: 32,
                            center: [0, 0, ADAPTER_H / 2] })
  const inner = cylinder({ radius: ADAPTER_R_IN,  height: ADAPTER_H + 1, segments: 32,
                            center: [0, 0, ADAPTER_H / 2] })
  return colorize(colorNameToRgb('dimgray'), subtract(outer, inner))
}

/** Three horizontal O₂ buffer tanks on −X face */
function o2Tanks () {
  return union(...[0, 1, 2].map(i => {
    const z = ADAPTER_H + 3.5 * SCALE + i * (OX_TANK_R * 2 + 0.3 * SCALE)
    return colorize(colorNameToRgb('silver'),
      translate([-(BODY_R + OX_TANK_R + 0.1 * SCALE), 0, z],
        rotate([0, Math.PI / 2, 0],
          cylinder({ radius: OX_TANK_R, height: OX_TANK_L, segments: 16, center: [0, 0, 0] })
        )
      )
    )
  }))
}

/** Two H₂ COPV tanks on +X face */
function h2Tanks () {
  return union(...[-1, 1].map(sign =>
    colorize(colorNameToRgb('whitesmoke'),
      translate([BODY_R + HY_TANK_R + 0.1 * SCALE, sign * 0.8 * SCALE, ADAPTER_H + 4.5 * SCALE],
        rotate([0, Math.PI / 2, 0],
          cylinder({ radius: HY_TANK_R, height: HY_TANK_L, segments: 16, center: [0, 0, 0] })
        )
      )
    )
  ))
}

/** Pipe ring at mid-body — four 90° arcs represented as short cylinders */
function pipeHeader () {
  const z = ADAPTER_H + BODY_H * 0.55
  return union(...[0, 1, 2, 3, 4, 5, 6, 7].map(i => {
    const ang = (i / 8) * Math.PI * 2
    const px = PIPE_RING_R * Math.cos(ang)
    const py = PIPE_RING_R * Math.sin(ang)
    const pxn = PIPE_RING_R * Math.cos(ang + Math.PI / 8)
    const pyn = PIPE_RING_R * Math.sin(ang + Math.PI / 8)
    return colorize(colorNameToRgb('dimgray'),
      translate([(px + pxn) / 2, (py + pyn) / 2, z],
        rotate([0, Math.PI / 2, ang + Math.PI / 16],
          cylinder({ radius: PIPE_R, height: PIPE_RING_R * 0.4, segments: 6, center: [0, 0, 0] })
        )
      )
    )
  }))
}

/** Startube port (±Y face) */
function tubePort (ySign) {
  const py = ySign * (BODY_R + TUBE_PORT_D / 2)
  const z  = ADAPTER_H + BODY_H * 0.3
  return colorize(colorNameToRgb('darkgray'),
    translate([0, py, z],
      rotate([Math.PI / 2, 0, 0],
        cylinder({ radius: TUBE_PORT_R, height: TUBE_PORT_D, segments: 16, center: [0, 0, 0] })
      )
    )
  )
}

function tubePorts () { return union(tubePort(1), tubePort(-1)) }

// ---------------------------------------------------------------------------
// Interior helpers
// ---------------------------------------------------------------------------

/** PEM electrolyser stack — large rectangular stack in centre of module */
function electrolyserStack () {
  const z = ADAPTER_H + 2.0 * SCALE
  return colorize(colorNameToRgb('steelblue'),
    translate([0, 0, z + STACK_H / 2],
      cuboid({ size: [STACK_W, STACK_D, STACK_H] })
    )
  )
}

/** Dryer columns (O₂ and H₂) flanking the stack */
function dryerUnit (xOff) {
  const z = ADAPTER_H + 1.5 * SCALE
  return colorize(colorNameToRgb('slategray'),
    translate([xOff, 0, z + DRYER_H / 2],
      cylinder({ radius: DRYER_R, height: DRYER_H, segments: 12, center: [0, 0, 0] })
    )
  )
}

function dryerUnits () { return union(dryerUnit(-1.8 * SCALE), dryerUnit(1.8 * SCALE)) }

// ---------------------------------------------------------------------------
// Nose lander (shared)
// ---------------------------------------------------------------------------

function noseCone () {
  const s    = sphere({ radius: NOSE_R, segments: 32, center: [0, 0, 0] })
  const crop = cuboid({ size: [NOSE_R * 3, NOSE_R * 3, NOSE_R * 2], center: [0, 0, -NOSE_R] })
  const tip  = colorize(colorNameToRgb('lightgray'), subtract(s, crop))
  const body = colorize(colorNameToRgb('silver'),
    cylinder({ radius: NOSE_R, height: NOSE_H, segments: 32, center: [0, 0, -NOSE_H / 2] })
  )
  return union(body, tip)
}

function noseEngine (i) {
  const ang = (i / NUM_ENG) * Math.PI * 2
  const px  = ENG_RING_R * Math.cos(ang)
  const py  = ENG_RING_R * Math.sin(ang)
  return colorize(colorNameToRgb('dimgray'),
    translate([px, py, -(NOSE_H + ENG_H / 2)],
      cylinder({ radius: ENG_R, height: ENG_H, segments: 12, center: [0, 0, 0] })
    )
  )
}

function noseLander () {
  return translate([0, 0, ADAPTER_H - NOSE_H],
    union(noseCone(), ...Array.from({ length: NUM_ENG }, (_, i) => noseEngine(i)))
  )
}

// ---------------------------------------------------------------------------
// Mode assembly
// ---------------------------------------------------------------------------

function exteriorMode () {
  return union(
    baseAdapter(),
    bodyShell(),
    o2Tanks(),
    h2Tanks(),
    pipeHeader(),
    tubePorts()
  )
}

function interiorMode () {
  const full = union(
    baseAdapter(),
    bodyShell(),
    o2Tanks(),
    h2Tanks(),
    pipeHeader(),
    tubePorts(),
    electrolyserStack(),
    dryerUnits()
  )
  const cutter = cuboid({ size: [BODY_R * 2.5, BODY_R * 2.5, BODY_H * 2 + 4],
                           center: [0, -BODY_R * 1.25, BODY_H / 2 + ADAPTER_H] })
  return subtract(full, cutter)
}

function descentMode () {
  return union(exteriorMode(), noseLander())
}

// ---------------------------------------------------------------------------
// JSCAD entry points
// ---------------------------------------------------------------------------

function getParameterDefinitions () {
  return [
    {
      name: 'mode',
      type: 'choice',
      values:  ['exterior', 'interior', 'descent'],
      initial: 'exterior',
      caption: 'Mode',
    },
  ]
}

function main ({ mode = 'exterior' } = {}) {
  if (mode === 'interior') return interiorMode()
  if (mode === 'descent')  return descentMode()
  return exteriorMode()
}

module.exports = { main, getParameterDefinitions }
