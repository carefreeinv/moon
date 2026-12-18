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
 *   descent  — carried under Starnose for terminal landing
 */

const jscad = require('@jscad/modeling')
const { union, subtract }                     = jscad.booleans
const { cylinder, cuboid } = jscad.primitives
const { translate, rotate }                   = jscad.transforms
const { colorize, colorNameToRgb }            = jscad.colors
const { seatStarnose, portedHull, portSteps, strut } = require('starlib')

const PORT_ANGLES = [Math.PI / 2, 3 * Math.PI / 2] // standard Startube ports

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

// Exterior O₂ buffer tanks (horizontal, on −X face) — 3 tanks stacked vertically
const OX_TANK_R   = 0.95 * SCALE
const OX_TANK_L   = 4.5  * SCALE

// Exterior H₂ COPV tanks (+X face, 2 tanks)
const HY_TANK_R   = 0.6  * SCALE
const HY_TANK_L   = 2.6  * SCALE

// Pipe header ring around hull
const PIPE_R      = 0.18 * SCALE
const PIPE_RING_R = BODY_R + 0.15 * SCALE

// Electrolyser stack (interior)
const STACK_W     = 1.0  * SCALE
const STACK_D     = 1.0  * SCALE
const STACK_H     = 6.0  * SCALE

// Dryer units (interior)
const DRYER_R     = 0.35 * SCALE
const DRYER_H     = 2.5  * SCALE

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
    const z = ADAPTER_H + 3.0 * SCALE + i * (OX_TANK_R * 2 + 0.4 * SCALE)
    return colorize(colorNameToRgb('silver'),
      translate([-(BODY_R + OX_TANK_L / 2 + 0.3 * SCALE), 0, z],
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
      translate([BODY_R + HY_TANK_L / 2 + 0.3 * SCALE, sign * 1.4 * SCALE, ADAPTER_H + 5.0 * SCALE],
        rotate([0, Math.PI / 2, 0],
          cylinder({ radius: HY_TANK_R, height: HY_TANK_L, segments: 16, center: [0, 0, 0] })
        )
      )
    )
  ))
}

/** Pipe header: a closed 16-segment ring round the hull at mid-height, with a
 *  vertical manifold on the −X side feeding the O₂ tank bank and short
 *  branch pipes to each tank, and a pair of lines to the H₂ tanks on +X. */
function pipeHeader () {
  const z = ADAPTER_H + BODY_H * 0.55
  const N = 16
  const at = (r, a, zz) => [r * Math.cos(a), r * Math.sin(a), zz]
  const ring = [...Array(N).keys()].map(i =>
    strut(at(PIPE_RING_R, (i / N) * 2 * Math.PI, z), at(PIPE_RING_R, ((i + 1) / N) * 2 * Math.PI, z), PIPE_R))
  const tankZ = i => ADAPTER_H + 3.0 * SCALE + i * (OX_TANK_R * 2 + 0.4 * SCALE)
  const xm = -(BODY_R + 0.15 * SCALE)
  const manifold = strut([xm, 0, tankZ(0)], [xm, 0, tankZ(2)], PIPE_R)
  const branches = [0, 1, 2].map(i => strut([xm, 0, tankZ(i)], [xm - 0.3 * SCALE, 0, tankZ(i)], PIPE_R))
  const h2Lines = [-1, 1].map(sign =>
    strut([PIPE_RING_R, 0, z], [BODY_R + 0.3 * SCALE, sign * 1.4 * SCALE, ADAPTER_H + 5.0 * SCALE], PIPE_R * 0.7))
  return colorize(colorNameToRgb('dimgray'), union(...ring, manifold, ...branches, ...h2Lines))
}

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
// Mode assembly
// ---------------------------------------------------------------------------

function exteriorMode () {
  return union(
    baseAdapter(),
    ...portedHull(bodyShell(), BODY_R, { angles: PORT_ANGLES }),
    o2Tanks(),
    h2Tanks(),
    pipeHeader(),
  )
}

function interiorMode () {
  const full = union(
    baseAdapter(),
    ...portedHull(bodyShell(), BODY_R, { angles: PORT_ANGLES }),
    o2Tanks(),
    h2Tanks(),
    pipeHeader(),
    electrolyserStack(),
    dryerUnits()
  )
  const cutter = cuboid({ size: [BODY_R * 2.5, BODY_R * 2.5, BODY_H * 2 + 4],
                           center: [0, -BODY_R * 1.25, BODY_H / 2 + ADAPTER_H] })
  return subtract(full, cutter)
}

function descentMode () {
  return seatStarnose(exteriorMode(), ADAPTER_H + BODY_H)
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
  return [exteriorMode(), ...portSteps(BODY_R, { angles: PORT_ANGLES })]
}

module.exports = { main, getParameterDefinitions }
