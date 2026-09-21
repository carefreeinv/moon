/**
 * Stargarage — pressurised vehicle and drone maintenance bay (Starboost Stage 3)
 * OpenJSCAD V2 model, 1:10 scale (1 unit = 1 mm, model represents 1/10th of real size)
 *
 * Real-world dimensions (full scale):
 *   Body diameter:        ~9 m  (Starship-compatible)
 *   Body height:          ~16 m
 *   Vehicle airlock:      5.5 m wide × 4 m tall (motorised doors, +X face)
 *   Small drone hatch:    0.8 m wide × 0.8 m tall (+X face, above airlock)
 *   Overhead crane rail:  Full-span beam (2 t rated) at ~12 m height
 *   Floor vehicle pads:   3 × tie-down pads with charging pedestals
 *   Drone rack wall:      12-position charging wall on −Y interior face
 *   Startube port:        −X face (connects toward Starbay)
 *   HEPA vents:           Roof cap with exhaust grille ring
 *
 * Modes:
 *   exterior — full module on lunar surface
 *   interior — −Y half removed, showing crane, vehicle pads, drone rack
 *   descent  — nose lander attached for terminal landing
 */

const jscad = require('@jscad/modeling')
const { union, subtract }                     = jscad.booleans
const { cylinder, cuboid, sphere }            = jscad.primitives
const { translate, rotate, rotateX, rotateZ } = jscad.transforms
const { colorize, colorNameToRgb }            = jscad.colors

// ---------------------------------------------------------------------------
// Scale
// ---------------------------------------------------------------------------
const SCALE = 100

// Body
const BODY_R  = 4.5  * SCALE
const BODY_H  = 16.0 * SCALE
const BODY_W  = 0.15 * SCALE   // wall thickness

// Vehicle airlock door (on +X face)
const DOOR_W  = 5.5  * SCALE
const DOOR_H  = 4.0  * SCALE
const DOOR_D  = BODY_W + 0.02 * SCALE

// Drone hatch (on +X face, above main door)
const DRONE_HATCH_W = 0.8  * SCALE
const DRONE_HATCH_H = 0.8  * SCALE

// Startube port on −X face
const TUBE_PORT_R = 0.8  * SCALE
const TUBE_PORT_D = 0.4  * SCALE

// Base adapter
const ADAPTER_H     = 0.8  * SCALE
const ADAPTER_R_OUT = BODY_R * 1.05
const ADAPTER_R_IN  = BODY_R * 0.3

// Nose lander
const NOSE_R        = 4.5  * SCALE
const NOSE_H        = 12.0 * SCALE
const ENG_R         = 0.38 * SCALE
const ENG_H         = 0.9  * SCALE
const ENG_RING_R    = NOSE_R * 0.55
const NUM_NOSE_ENG  = 3

// HEPA roof
const ROOF_H        = 2.5  * SCALE
const ROOF_FLAT_R   = 1.2  * SCALE

// Overhead crane beam
const CRANE_H       = 12.0 * SCALE
const CRANE_BEAM_W  = 0.25 * SCALE
const CRANE_BEAM_H  = 0.35 * SCALE

// Vehicle pads
const PAD_W  = 1.5  * SCALE
const PAD_L  = 2.5  * SCALE
const PAD_H  = 0.1  * SCALE

// Drone rack wall
const RACK_W = 0.15 * SCALE
const RACK_H = 3.0  * SCALE
const RACK_D = 2.0  * SCALE

// ---------------------------------------------------------------------------
// Exterior helpers
// ---------------------------------------------------------------------------

function bodyShell () {
  const outer = cylinder({ radius: BODY_R, height: BODY_H, segments: 32,
                            center: [0, 0, BODY_H / 2 + ADAPTER_H] })
  const inner = cylinder({ radius: BODY_R - BODY_W, height: BODY_H + 1, segments: 32,
                            center: [0, 0, BODY_H / 2 + ADAPTER_H] })
  return colorize(colorNameToRgb('silver'), subtract(outer, inner))
}

function baseAdapter () {
  const outer = cylinder({ radius: ADAPTER_R_OUT, height: ADAPTER_H, segments: 32,
                            center: [0, 0, ADAPTER_H / 2] })
  const inner = cylinder({ radius: ADAPTER_R_IN,  height: ADAPTER_H + 1, segments: 32,
                            center: [0, 0, ADAPTER_H / 2] })
  return colorize(colorNameToRgb('dimgray'), subtract(outer, inner))
}

/** Large vehicle airlock door panel, recessed on +X face */
function vehicleAirlockDoor () {
  const z = ADAPTER_H + 2.5 * SCALE
  return colorize(colorNameToRgb('darkgray'),
    translate([BODY_R - DOOR_D / 2, 0, z + DOOR_H / 2],
      cuboid({ size: [DOOR_D, DOOR_W, DOOR_H] })
    )
  )
}

/** Proud frame around the vehicle airlock */
function vehicleAirlockFrame () {
  const z     = ADAPTER_H + 2.5 * SCALE
  const FRAME = 0.15 * SCALE
  return colorize(colorNameToRgb('steelblue'),
    translate([BODY_R + 0.03 * SCALE, 0, z + DOOR_H / 2],
      cuboid({ size: [0.06 * SCALE, DOOR_W + FRAME * 2, DOOR_H + FRAME * 2] })
    )
  )
}

/** Small drone hatch on +X face, above main airlock */
function droneHatch () {
  const z = ADAPTER_H + DOOR_H + 3.0 * SCALE
  return colorize(colorNameToRgb('dimgray'),
    translate([BODY_R - DOOR_D / 2, 0, z + DRONE_HATCH_H / 2],
      cuboid({ size: [DOOR_D, DRONE_HATCH_W, DRONE_HATCH_H] })
    )
  )
}

/** Startube connection port on −X face */
function startubePort () {
  const px = -(BODY_R + TUBE_PORT_D / 2)
  const z  = ADAPTER_H + BODY_H * 0.35
  return colorize(colorNameToRgb('darkgray'),
    translate([px, 0, z],
      rotate([0, Math.PI / 2, 0],
        cylinder({ radius: TUBE_PORT_R, height: TUBE_PORT_D, segments: 16, center: [0, 0, 0] })
      )
    )
  )
}

/** HEPA vent ring on roof cap */
function roofCap () {
  const z = ADAPTER_H + BODY_H
  const dome = colorize(colorNameToRgb('lightgray'),
    cylinder({ radius: BODY_R * 0.5, height: 0.8 * SCALE, segments: 16,
               center: [0, 0, z + 0.4 * SCALE] })
  )
  // Exhaust grille ring
  const ring = colorize(colorNameToRgb('dimgray'),
    subtract(
      cylinder({ radius: BODY_R * 0.95, height: 0.4 * SCALE, segments: 32,
                 center: [0, 0, z + 0.2 * SCALE] }),
      cylinder({ radius: BODY_R * 0.75, height: 0.5 * SCALE, segments: 32,
                 center: [0, 0, z + 0.2 * SCALE] })
    )
  )
  return union(dome, ring)
}

// ---------------------------------------------------------------------------
// Interior helpers (shown in 'interior' mode)
// ---------------------------------------------------------------------------

/** Overhead crane rail beam, spanning full diameter at crane height */
function craneBoom () {
  const z = ADAPTER_H + CRANE_H
  return colorize(colorNameToRgb('goldenrod'),
    translate([0, 0, z],
      cuboid({ size: [BODY_R * 1.6, CRANE_BEAM_W, CRANE_BEAM_H] })
    )
  )
}

/** Crane trolley hanging from beam */
function craneTrolley () {
  const z = ADAPTER_H + CRANE_H - 0.4 * SCALE
  return colorize(colorNameToRgb('darkorange'),
    translate([0, 0, z],
      cuboid({ size: [0.6 * SCALE, CRANE_BEAM_W * 1.5, 0.5 * SCALE] })
    )
  )
}

/** Crane hoist hook (simple vertical bar below trolley) */
function craneHook () {
  return colorize(colorNameToRgb('goldenrod'),
    translate([0, 0, ADAPTER_H + CRANE_H - 1.5 * SCALE],
      cylinder({ radius: 0.06 * SCALE, height: 1.5 * SCALE, segments: 8,
                 center: [0, 0, 0] })
    )
  )
}

function crane () { return union(craneBoom(), craneTrolley(), craneHook()) }

/** Single vehicle floor pad */
function vehiclePad (xOff) {
  return colorize(colorNameToRgb('slategray'),
    translate([xOff, -1.0 * SCALE, ADAPTER_H + PAD_H / 2],
      cuboid({ size: [PAD_W, PAD_L, PAD_H] })
    )
  )
}

/** 3 vehicle pads across the bay */
function vehiclePads () {
  return union(
    vehiclePad(-2.5 * SCALE),
    vehiclePad(0),
    vehiclePad(2.5 * SCALE)
  )
}

/** Charging pedestal at each pad */
function chargePedestal (xOff) {
  return colorize(colorNameToRgb('steelblue'),
    translate([xOff, 2.0 * SCALE, ADAPTER_H + 0.7 * SCALE],
      cuboid({ size: [0.2 * SCALE, 0.2 * SCALE, 1.4 * SCALE] })
    )
  )
}

function chargePedestals () {
  return union(
    chargePedestal(-2.5 * SCALE),
    chargePedestal(0),
    chargePedestal(2.5 * SCALE)
  )
}

/** Drone charging rack wall on +Y interior face */
function droneRack () {
  const baseZ = ADAPTER_H + 0.5 * SCALE
  // Vertical frame
  const frame = colorize(colorNameToRgb('darkgray'),
    translate([0, BODY_R * 0.7, baseZ + RACK_H / 2],
      cuboid({ size: [RACK_D * 1.1, RACK_W, RACK_H] })
    )
  )
  // 4 charging shelves
  const shelves = union(...[0, 1, 2, 3].map(i =>
    colorize(colorNameToRgb('steelblue'),
      translate([0, BODY_R * 0.7 + RACK_W / 2, baseZ + (i + 0.5) * (RACK_H / 4)],
        cuboid({ size: [RACK_D, 0.2 * SCALE, 0.08 * SCALE] })
      )
    )
  ))
  return union(frame, shelves)
}

// ---------------------------------------------------------------------------
// Shared: nose lander (descent mode)
// ---------------------------------------------------------------------------

function noseCone () {
  const s = sphere({ radius: NOSE_R, segments: 32, center: [0, 0, 0] })
  const crop = cuboid({ size: [NOSE_R * 3, NOSE_R * 3, NOSE_R * 2], center: [0, 0, -NOSE_R] })
  const tip  = colorize(colorNameToRgb('lightgray'), subtract(s, crop))
  const body = colorize(colorNameToRgb('silver'),
    cylinder({ radius: NOSE_R, height: NOSE_H, segments: 32,
               center: [0, 0, -NOSE_H / 2] })
  )
  return union(body, tip)
}

function noseEngine (i) {
  const ang = (i / NUM_NOSE_ENG) * Math.PI * 2
  const px  = ENG_RING_R * Math.cos(ang)
  const py  = ENG_RING_R * Math.sin(ang)
  return colorize(colorNameToRgb('dimgray'),
    translate([px, py, -(NOSE_H + ENG_H / 2)],
      cylinder({ radius: ENG_R, height: ENG_H, segments: 12, center: [0, 0, 0] })
    )
  )
}

function noseLander () {
  const bottom = ADAPTER_H
  return translate([0, 0, bottom - (NOSE_H)],
    union(noseCone(), ...Array.from({ length: NUM_NOSE_ENG }, (_, i) => noseEngine(i)))
  )
}

// ---------------------------------------------------------------------------
// Mode assembly
// ---------------------------------------------------------------------------

function exteriorMode () {
  return union(
    baseAdapter(),
    bodyShell(),
    vehicleAirlockDoor(),
    vehicleAirlockFrame(),
    droneHatch(),
    startubePort(),
    roofCap()
  )
}

function interiorMode () {
  const full = union(
    baseAdapter(),
    bodyShell(),
    vehicleAirlockDoor(),
    vehicleAirlockFrame(),
    droneHatch(),
    startubePort(),
    roofCap(),
    crane(),
    vehiclePads(),
    chargePedestals(),
    droneRack()
  )
  // Cut away −Y half to reveal interior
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
