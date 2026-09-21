/**
 * Starmethane — Sabatier methane synthesis and liquefaction module (Starboost Stage 3)
 * OpenJSCAD V2 model, 1:10 scale (1 unit = 1 mm, model represents 1/10th of real size)
 *
 * Real-world dimensions (full scale):
 *   Body diameter:           ~9 m  (Starship-compatible)
 *   Body height:             ~20 m  (taller industrial module)
 *   Sabatier reactor vessel: Sub-cylinder on +X face (~3.5 m dia × 5 m tall)
 *   Methane cryogenic tank:  Insulated cylinder on −X face (~3 m dia × 6 m tall)
 *   Methane liquefier unit:  Lower +Y face (box, cold-box insulation white)
 *   Catalyst bed stack:      Interior rectangular rack
 *   Electrolyser sub-unit:   Interior right side (water-cracking loop)
 *   Pipe runs:               Visible exterior manifold headers
 *   No Startube ports:       Remote processing plant, utility lines only
 *
 * Modes:
 *   exterior — full plant on lunar surface with reactor and storage visible
 *   interior — −Y half removed, showing catalyst bed and electrolyser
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

// Body (taller industrial cylinder)
const BODY_R = 4.5  * SCALE
const BODY_H = 20.0 * SCALE
const BODY_W = 0.15 * SCALE

// Base adapter
const ADAPTER_H     = 0.8  * SCALE
const ADAPTER_R_OUT = BODY_R * 1.05
const ADAPTER_R_IN  = BODY_R * 0.3

// Sabatier reactor sub-cylinder (+X face)
const REACT_R = 1.75 * SCALE
const REACT_H = 5.0  * SCALE

// Methane cryo storage tank (−X face, insulated white)
const CRYO_R  = 1.5  * SCALE
const CRYO_H  = 6.0  * SCALE

// Methane liquefier cold-box (+Y lower face)
const COLD_W  = 2.0  * SCALE
const COLD_D  = 1.5  * SCALE
const COLD_H  = 3.0  * SCALE

// Exterior pipe manifold (horizontal run around mid-body)
const PIPE_R     = 0.09 * SCALE
const PIPE_RING_R = BODY_R + 0.2 * SCALE

// Interior catalyst bed
const BED_W  = 1.0  * SCALE
const BED_D  = 0.8  * SCALE
const BED_H  = 5.0  * SCALE

// Interior electrolyser sub-unit
const ELEC_W = 0.8  * SCALE
const ELEC_D = 0.8  * SCALE
const ELEC_H = 3.5  * SCALE

// Nose lander
const NOSE_R     = 4.5  * SCALE
const NOSE_H     = 12.0 * SCALE
const ENG_R      = 0.38 * SCALE
const ENG_H      = 0.9  * SCALE
const ENG_RING_R = NOSE_R * 0.55
const NUM_ENG    = 3

// ---------------------------------------------------------------------------
// Exterior helpers
// ---------------------------------------------------------------------------

function bodyShell () {
  const outer = cylinder({ radius: BODY_R, height: BODY_H, segments: 32,
                            center: [0, 0, BODY_H / 2 + ADAPTER_H] })
  const inner = cylinder({ radius: BODY_R - BODY_W, height: BODY_H + 1, segments: 32,
                            center: [0, 0, BODY_H / 2 + ADAPTER_H] })
  return colorize(colorNameToRgb('dimgray'), subtract(outer, inner))
}

function baseAdapter () {
  const outer = cylinder({ radius: ADAPTER_R_OUT, height: ADAPTER_H, segments: 32,
                            center: [0, 0, ADAPTER_H / 2] })
  const inner = cylinder({ radius: ADAPTER_R_IN,  height: ADAPTER_H + 1, segments: 32,
                            center: [0, 0, ADAPTER_H / 2] })
  return colorize(colorNameToRgb('darkslategray'), subtract(outer, inner))
}

/** Sabatier reactor pressure vessel, sub-cylinder on +X face */
function sabatierReactor () {
  const z = ADAPTER_H + 4.0 * SCALE
  // Vessel body
  const vessel = colorize(colorNameToRgb('slategray'),
    translate([BODY_R + REACT_R + 0.1 * SCALE, 0, z + REACT_H / 2],
      cylinder({ radius: REACT_R, height: REACT_H, segments: 20, center: [0, 0, 0] })
    )
  )
  // Connecting collar / flange to main hull
  const flange = colorize(colorNameToRgb('darkgray'),
    translate([BODY_R + 0.2 * SCALE, 0, z + REACT_H * 0.4],
      cuboid({ size: [0.5 * SCALE, REACT_R * 1.5, REACT_R * 0.8] })
    )
  )
  // Reactor top dome
  const domeSrc = sphere({ radius: REACT_R * 0.6, segments: 16, center: [0, 0, 0] })
  const domeCrop = cuboid({ size: [REACT_R * 2, REACT_R * 2, REACT_R],
                             center: [0, 0, -REACT_R * 0.5] })
  const dome = colorize(colorNameToRgb('gray'),
    translate([BODY_R + REACT_R + 0.1 * SCALE, 0, z + REACT_H + REACT_R * 0.3],
      subtract(domeSrc, domeCrop)
    )
  )
  return union(vessel, flange, dome)
}

/** Cryogenic methane storage tank on −X face (white insulated) */
function methaneTank () {
  const z = ADAPTER_H + 5.0 * SCALE
  const tank = colorize(colorNameToRgb('whitesmoke'),
    translate([-(BODY_R + CRYO_R + 0.1 * SCALE), 0, z + CRYO_H / 2],
      cylinder({ radius: CRYO_R, height: CRYO_H, segments: 20, center: [0, 0, 0] })
    )
  )
  // Insulation band markings
  const band = colorize(colorNameToRgb('lightblue'),
    translate([-(BODY_R + CRYO_R + 0.1 * SCALE), 0, z + CRYO_H * 0.45],
      cylinder({ radius: CRYO_R + 0.05 * SCALE, height: 0.3 * SCALE, segments: 20,
                 center: [0, 0, 0] })
    )
  )
  return union(tank, band)
}

/** Liquefier cold-box on +Y lower face */
function liquefierColdBox () {
  const z = ADAPTER_H + 1.0 * SCALE
  return colorize(colorNameToRgb('aliceblue'),
    translate([0, BODY_R + COLD_D / 2 + 0.1 * SCALE, z + COLD_H / 2],
      cuboid({ size: [COLD_W, COLD_D, COLD_H] })
    )
  )
}

/** Exterior pipe manifold — short segments around hull at mid height */
function pipeManifold () {
  const z = ADAPTER_H + BODY_H * 0.5
  return union(...Array.from({ length: 10 }, (_, i) => {
    const ang = (i / 10) * Math.PI * 2
    const px  = PIPE_RING_R * Math.cos(ang)
    const py  = PIPE_RING_R * Math.sin(ang)
    const px2 = PIPE_RING_R * Math.cos(ang + Math.PI / 10)
    const py2 = PIPE_RING_R * Math.sin(ang + Math.PI / 10)
    return colorize(colorNameToRgb('darkgray'),
      translate([(px + px2) / 2, (py + py2) / 2, z],
        rotate([0, Math.PI / 2, ang + Math.PI / 20],
          cylinder({ radius: PIPE_R, height: PIPE_RING_R * 0.35, segments: 6, center: [0, 0, 0] })
        )
      )
    )
  }))
}

// ---------------------------------------------------------------------------
// Interior helpers
// ---------------------------------------------------------------------------

/** Catalyst bed — rectangular packed-bed column */
function catalystBed () {
  const z = ADAPTER_H + 1.5 * SCALE
  return colorize(colorNameToRgb('peru'),
    translate([-1.0 * SCALE, 0, z + BED_H / 2],
      cuboid({ size: [BED_W, BED_D, BED_H] })
    )
  )
}

/** Electrolyser water-cracking sub-unit */
function electrolyserUnit () {
  const z = ADAPTER_H + 1.5 * SCALE
  return colorize(colorNameToRgb('steelblue'),
    translate([1.5 * SCALE, 0, z + ELEC_H / 2],
      cuboid({ size: [ELEC_W, ELEC_D, ELEC_H] })
    )
  )
}

// ---------------------------------------------------------------------------
// Nose lander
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
    sabatierReactor(),
    methaneTank(),
    liquefierColdBox(),
    pipeManifold()
  )
}

function interiorMode () {
  const full = union(
    baseAdapter(),
    bodyShell(),
    pipeManifold(),
    catalystBed(),
    electrolyserUnit()
  )
  const cutter = cuboid({ size: [BODY_R * 2.5, BODY_R * 2.5, BODY_H * 2 + 4],
                           center: [0, BODY_R * 1.25, BODY_H / 2 + ADAPTER_H] })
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
