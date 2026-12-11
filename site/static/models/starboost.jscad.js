/**
 * Starboost — reusable Earth–Moon transfer bus (Stage 2)
 * OpenJSCAD V2 model, 1:10 scale (1 unit = 1 mm, model represents 1/10th of real size)
 *
 * Real-world dimensions (full scale):
 *   Overall height:    ~31 m (engine exit to top rim); flat-topped body 28 m
 *   Body diameter:     ~9 m  (Starship-compatible)
 *   Top:               open interstage collar, 2 m deep (no nose, no heat shield)
 *   Docking ring OD:   ~10.4 m (top mate interface)
 *   Engine count:      6 Raptor-class methalox bells
 *   Grid fins:         4, mounted high on the body, clear of the crew ports
 *   Exoskeleton ribs:  6 longitudinal ribs (Starboost-X variant)
 *   Hardpoint rings:   3 levels (Starboost-X), lateral docking interfaces
 *
 * Modes:
 *   solo — single standard Starboost (no exoskeleton)
 *   hex7 — Hex-7 cluster: 1 core + 6 Starboost-X units in hex lattice, fins stowed
 */

const jscad = require('@jscad/modeling')
const { union, subtract }          = jscad.booleans
const { cylinder, cuboid }         = jscad.primitives
const { translate, rotate, rotateZ } = jscad.transforms
const { colorize, colorNameToRgb }   = jscad.colors

// ---------------------------------------------------------------------------
// Scale factor: all real-world metres × SCALE → model mm
// ---------------------------------------------------------------------------
const SCALE = 100  // 1:10 — 1 real metre = 100 model mm

// ---------------------------------------------------------------------------
// Key dimensions (model mm at 1:10)
// ---------------------------------------------------------------------------
const BODY_RADIUS     =  4.5 * SCALE  //  450 mm  (4.5 m real)
const BODY_HEIGHT     = 28.0 * SCALE  // 2800 mm  (28 m real)
const COLLAR_DEPTH    =  2.0 * SCALE  //  200 mm  open interstage collar at the top

const DOCK_R_OUT      =  5.2 * SCALE  //  520 mm  docking ring outer edge
const DOCK_R_IN       =  4.3 * SCALE  //  430 mm  docking ring inner edge
const DOCK_HEIGHT     =  0.8 * SCALE  //   80 mm  ring height

const BASE_SKIRT_R    =  4.9 * SCALE  //  490 mm  base skirt outer
const BASE_SKIRT_H    =  0.6 * SCALE  //   60 mm

const ENGINE_RING_R   =  3.0 * SCALE  //  300 mm  engine placement radius
const ENGINE_R        =  0.55 * SCALE //   55 mm  nozzle outer radius
const ENGINE_H        =  2.5 * SCALE  //  250 mm  bell height
const NUM_ENGINES     = 6

const FIN_NUM         = 4
const FIN_HEIGHT      =  5.5 * SCALE  //  550 mm
const FIN_BOTTOM_Z    = 21.5 * SCALE  // above the top hardpoint ring, below the rim
const FIN_CHORD       =  3.0 * SCALE  //  300 mm  chord (radial extent)
const FIN_THICK       =  0.12 * SCALE //   12 mm  thickness

const EXO_RIB_R       =  0.12 * SCALE //   12 mm  rib cross-section radius
const EXO_NUM_RIBS    = 6
const EXO_PORT_H      =  0.5  * SCALE //   50 mm  hardpoint ring height
const EXO_PORT_R_OUT  = BODY_RADIUS + EXO_RIB_R * 5   // just beyond ribs
const EXO_PORT_R_IN   = BODY_RADIUS - EXO_RIB_R       // bites slightly into body
const EXO_PORT_LEVELS = 3  // evenly spaced hardpoint rings
const HULL_COLOUR     = [0.66, 0.68, 0.71, 1.0] // bare stainless
const TUBE_PORT_R     =  0.8 * SCALE  //   80 mm  Startube-compatible port radius
const TUBE_PORT_DEPTH =  0.4 * SCALE  //   40 mm

// Hex-7 cluster: centre-to-centre distance between adjacent units, so that
// their docking rings (the widest part with the fins stowed) just meet.
const HEX_SPACING     = DOCK_R_OUT * 2

// Crew ports sit midway between two of the exoskeleton's ribs.
const PORT_AZIMUTH    = Math.PI / 6

// ---------------------------------------------------------------------------
// Geometry helpers
// ---------------------------------------------------------------------------

/** One Startube-compatible crew-boarding port at lower body */
function tubePort (angleRad) {
  const px = (BODY_RADIUS + TUBE_PORT_DEPTH / 2) * Math.cos(angleRad)
  const py = (BODY_RADIUS + TUBE_PORT_DEPTH / 2) * Math.sin(angleRad)
  const pz = 2.65 * SCALE // Startube centreline (~2.65 m above ground)
  return colorize(colorNameToRgb('darkgray'),
    translate([px, py, pz],
      rotate([0, Math.PI / 2, angleRad],
        cylinder({ radius: TUBE_PORT_R, height: TUBE_PORT_DEPTH, segments: 16,
                   center: [0, 0, 0] })
      )
    )
  )
}

/** Two Startube ports — crew boarding access at opposite sides */
function tubePorts () { return union(tubePort(PORT_AZIMUTH), tubePort(PORT_AZIMUTH + Math.PI)) }

/** Main propellant tank body, ending in an open collar with a flat bulkhead */
function tankBody () {
  const body = cylinder({ radius: BODY_RADIUS, height: BODY_HEIGHT, segments: 32,
                          center: [0, 0, BODY_HEIGHT / 2] })
  const collar = cylinder({ radius: DOCK_R_IN, height: COLLAR_DEPTH * 2, segments: 32,
                            center: [0, 0, BODY_HEIGHT] })
  return colorize(HULL_COLOUR, subtract(body, collar))
}

/** Top docking ring — the structural Stage 3 mate interface on the rim */
function dockingRing () {
  const outer = cylinder({ radius: DOCK_R_OUT, height: DOCK_HEIGHT, segments: 32,
                            center: [0, 0, BODY_HEIGHT] })
  const inner = cylinder({ radius: DOCK_R_IN,  height: DOCK_HEIGHT + 1, segments: 32,
                            center: [0, 0, BODY_HEIGHT] })
  return colorize(colorNameToRgb('dimgray'), subtract(outer, inner))
}

/** Base skirt / interstage ring at the bottom of the body */
function baseSkirt () {
  const outer = cylinder({ radius: BASE_SKIRT_R, height: BASE_SKIRT_H, segments: 32,
                            center: [0, 0, BASE_SKIRT_H / 2] })
  const inner = cylinder({ radius: BODY_RADIUS,  height: BASE_SKIRT_H + 1, segments: 32,
                            center: [0, 0, BASE_SKIRT_H / 2] })
  return colorize(colorNameToRgb('dimgray'), subtract(outer, inner))
}

/** Single engine bell, placed at offsetX then rotated around Z */
function engineBell (offsetX, angleRad) {
  const bell = translate([offsetX, 0, -ENGINE_H / 2],
    cylinder({ radius: ENGINE_R, height: ENGINE_H, segments: 12,
               center: [0, 0, 0] })
  )
  return colorize(colorNameToRgb('steelblue'), rotateZ(angleRad, bell))
}

/** Six methalox engine bells in a ring */
function engines () {
  const bells = []
  for (let i = 0; i < NUM_ENGINES; i++) {
    bells.push(engineBell(ENGINE_RING_R, (i / NUM_ENGINES) * Math.PI * 2))
  }
  return colorize(colorNameToRgb('steelblue'), union(...bells))
}

/** One grid fin — simplified as a flat plate at BODY_RADIUS */
function gridFin (angleRad) {
  const fin = colorize(colorNameToRgb('slategray'),
    translate([BODY_RADIUS + FIN_CHORD / 2, 0, FIN_BOTTOM_Z + FIN_HEIGHT / 2],
      cuboid({ size: [FIN_CHORD, FIN_THICK, FIN_HEIGHT] })
    )
  )
  return rotateZ(angleRad, fin)
}

/** A grid fin folded flat outside the ribs, on two hinge arms from the hull */
function stowedGridFin (angleRad) {
  const standoff = BODY_RADIUS + EXO_RIB_R * 2 + FIN_THICK / 2
  const plate = translate([standoff, 0, FIN_BOTTOM_Z + FIN_HEIGHT / 2],
    cuboid({ size: [FIN_THICK, FIN_CHORD, FIN_HEIGHT] }))
  const root = BODY_RADIUS - EXO_RIB_R // sunk into the hull wall
  const arms = [0.2, 0.8].map((up) => translate(
    [(root + standoff) / 2, 0, FIN_BOTTOM_Z + FIN_HEIGHT * up],
    cuboid({ size: [standoff - root, 0.4 * SCALE, 0.25 * SCALE] })))
  return rotateZ(angleRad, union(plate, ...arms))
}

/** Four grid fins equally spaced; `stowed` folds them for a cluster */
function gridFins (stowed) {
  const fins = []
  for (let i = 0; i < FIN_NUM; i++) {
    const angle = (i / FIN_NUM) * Math.PI * 2
    fins.push(stowed ? stowedGridFin(angle) : gridFin(angle))
  }
  return colorize(colorNameToRgb('slategray'), union(...fins))
}

// ---------------------------------------------------------------------------
// Starboost-X exoskeleton
// ---------------------------------------------------------------------------

/** One full-length longitudinal rib */
function exoRib (angleRad) {
  const rib = translate([BODY_RADIUS + EXO_RIB_R, 0, BODY_HEIGHT / 2],
    cylinder({ radius: EXO_RIB_R, height: BODY_HEIGHT, segments: 8,
               center: [0, 0, 0] })
  )
  return colorize(colorNameToRgb('lightgray'), rotateZ(angleRad, rib))
}

/** Lateral docking hardpoint ring at height z */
function exoHardpointRing (z) {
  const outer = cylinder({ radius: EXO_PORT_R_OUT, height: EXO_PORT_H, segments: 32,
                            center: [0, 0, z] })
  const inner = cylinder({ radius: EXO_PORT_R_IN,  height: EXO_PORT_H + 1, segments: 32,
                            center: [0, 0, z] })
  return colorize(colorNameToRgb('darkgray'), subtract(outer, inner))
}

/** Full Starboost-X exoskeleton: 6 ribs + 3 hardpoint rings */
function exoskeleton () {
  const parts = []
  for (let i = 0; i < EXO_NUM_RIBS; i++) {
    parts.push(exoRib((i / EXO_NUM_RIBS) * Math.PI * 2))
  }
  for (let k = 1; k <= EXO_PORT_LEVELS; k++) {
    parts.push(exoHardpointRing((k / (EXO_PORT_LEVELS + 1)) * BODY_HEIGHT))
  }
  return colorize(colorNameToRgb('lightgray'), union(...parts))
}

// ---------------------------------------------------------------------------
// Vehicle assembly
// ---------------------------------------------------------------------------

/**
 * Single Starboost unit as an array of coloured geometry objects.
 * withExo — true adds the Starboost-X exoskeleton.
 */
function starboostUnit (withExo, clustered) {
  const parts = [
    tankBody(),
    dockingRing(),
    baseSkirt(),
    engines(),
    gridFins(clustered),
    tubePorts(),
  ]
  if (withExo) parts.push(exoskeleton())
  return parts
}

/**
 * Hex-7 cluster — one core Starboost-X at origin plus 6 surrounding units
 * at HEX_SPACING separation (hex lattice).
 */
function hex7Cluster () {
  const all = []

  // Central unit
  for (const g of starboostUnit(true, true)) all.push(g)

  // Six surrounding units
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2
    const dx = HEX_SPACING * Math.cos(angle)
    const dy = HEX_SPACING * Math.sin(angle)
    for (const g of starboostUnit(true, true)) {
      all.push(translate([dx, dy, 0], g))
    }
  }
  return all
}

// ---------------------------------------------------------------------------
// UI Parameters — rendered as controls in openjscad.xyz
// ---------------------------------------------------------------------------

function getParameterDefinitions () {
  return [
    {
      name: 'mode',
      type: 'choice',
      values: ['solo', 'hex7'],
      captions: ['Solo (standard Starboost)', 'Hex-7 cluster (Starboost-X)'],
      initial: 'solo',
      caption: 'Configuration',
    },
  ]
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

function main (params) {
  const mode = params?.mode ?? 'solo'
  if (mode === 'hex7') return hex7Cluster()
  return starboostUnit(false)
}

module.exports = { main, getParameterDefinitions }
