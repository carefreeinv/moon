/**
 * Stargym — fitness and physical conditioning module (Starboost Stage 3)
 * OpenJSCAD V2 model, 1:10 scale
 *
 * Exterior identical to Starhome family (9 m diameter, 18 m body).
 *
 * Defining feature: a 15 m-diameter banked circular running track that
 * occupies the bottom of the module. At 3.5 m/s the bank produces ~1 g
 * effective loading on the runner. Fitted within the 9 m hull the track ring
 * fills nearly the full interior diameter.
 *
 * Interior floor plan (interior mode):
 *   Lower zone  (~2–7 m):  Centrifuge running track (annular banked ring)
 *   Mid zone    (~8–13 m): Resistance machines bay (4 pneumatic units in a row)
 *   Upper zone  (~13–17 m): Physical therapy area — treatment tables + vibration
 *                            platforms + locker/shower partitions
 *
 * Modes:
 *   exterior — surface; roof cap in place
 *   interior — Y+ half removed to expose floor plan
 *   descent  — nose attached for terminal landing
 */

const jscad = require('@jscad/modeling')
const { union, subtract }                     = jscad.booleans
const { hull }                                = jscad.hulls
const { cylinder, cuboid, sphere }            = jscad.primitives
const { translate, rotate, rotateX, rotateZ } = jscad.transforms
const { colorize, colorNameToRgb }            = jscad.colors

// ---------------------------------------------------------------------------
// Scale
// ---------------------------------------------------------------------------
const SCALE = 100

// ---------------------------------------------------------------------------
// Shared hull dimensions
// ---------------------------------------------------------------------------
const BODY_RADIUS    = 4.5  * SCALE
const BODY_HEIGHT    = 18.0 * SCALE
const BODY_WALL      = 0.15 * SCALE
const NOSE_RADIUS    = 4.5  * SCALE
const NOSE_HEIGHT    = 12.0 * SCALE
const NOSE_WALL      = 0.12 * SCALE
const DOME_RADIUS    = 4.5  * SCALE
const ADAPTER_H      = 0.8  * SCALE
const ADAPTER_R_OUT  = BODY_RADIUS * 1.05
const ADAPTER_R_IN   = BODY_RADIUS * 0.3
const COLLAR_H       = 0.6  * SCALE
const COLLAR_R_OUT   = BODY_RADIUS + 0.3 * SCALE
const COLLAR_R_IN    = BODY_RADIUS - 0.1 * SCALE
const PORT_R         = 0.35 * SCALE
const PORT_DEPTH     = 0.5  * SCALE
const TUBE_PORT_R    = 0.8  * SCALE
const TUBE_PORT_DEPTH = 0.4 * SCALE
const WIN_R          = 0.25 * SCALE
const WIN_DEPTH      = BODY_WALL + 0.01 * SCALE
const PANEL_W        = 0.5  * SCALE
const PANEL_L        = 4.5  * SCALE
const PANEL_H_SOL    = 3.0  * SCALE
const ENG_R          = 0.38 * SCALE
const ENG_H          = 0.9  * SCALE
const ENG_RING_R     = NOSE_RADIUS * 0.55
const ROOF_H         = 2.5  * SCALE
const ROOF_FLAT_R    = 1.2  * SCALE
const STUB_R         = 0.10 * SCALE
const STUB_H         = 0.35 * SCALE
const STUB_RING_R    = ROOF_FLAT_R * 0.72
const NUM_STUBS      = 8
const NFIN_CHORD     = 1.8  * SCALE
const NFIN_H         = 3.5  * SCALE
const NFIN_T         = 0.1  * SCALE
const NUM_NOSE_ENG   = 3

// ---------------------------------------------------------------------------
// Shared exterior geometry
// ---------------------------------------------------------------------------

function habitatShell () {
  const outer = cylinder({ radius: BODY_RADIUS, height: BODY_HEIGHT,
                            segments: 32, center: [0, 0, BODY_HEIGHT / 2 + ADAPTER_H] })
  const inner = cylinder({ radius: BODY_RADIUS - BODY_WALL, height: BODY_HEIGHT + 1,
                            segments: 32, center: [0, 0, BODY_HEIGHT / 2 + ADAPTER_H] })
  return colorize(colorNameToRgb('gainsboro'), subtract(outer, inner))
}

function baseAdapter () {
  const outer = cylinder({ radius: ADAPTER_R_OUT, height: ADAPTER_H, segments: 32,
                            center: [0, 0, ADAPTER_H / 2] })
  const inner = cylinder({ radius: ADAPTER_R_IN,  height: ADAPTER_H + 1, segments: 32,
                            center: [0, 0, ADAPTER_H / 2] })
  return colorize(colorNameToRgb('dimgray'), subtract(outer, inner))
}

function porthole (x, y, z, angleRad) {
  return colorize([0.5, 0.75, 1.0, 1.0],
    translate([x, y, z],
      rotate([0, Math.PI / 2, angleRad],
        cylinder({ radius: WIN_R, height: WIN_DEPTH, segments: 16, center: [0, 0, 0] })
      )
    )
  )
}

function windows () {
  const parts = []
  for (let r = 0; r < 3; r++) {
    const z = ADAPTER_H + BODY_HEIGHT * (0.35 + r * 0.18)
    for (let c = 0; c < 6; c++) {
      const angle = (c / 6) * Math.PI * 2
      parts.push(porthole(BODY_RADIUS * Math.cos(angle), BODY_RADIUS * Math.sin(angle), z, angle))
    }
  }
  return union(...parts)
}

function utilityPort (angleRad) {
  const px = (BODY_RADIUS + PORT_DEPTH / 2) * Math.cos(angleRad)
  const py = (BODY_RADIUS + PORT_DEPTH / 2) * Math.sin(angleRad)
  return colorize(colorNameToRgb('steelblue'),
    translate([px, py, ADAPTER_H + PORT_R * 2],
      rotate([0, Math.PI / 2, angleRad],
        cylinder({ radius: PORT_R, height: PORT_DEPTH, segments: 12, center: [0, 0, 0] })
      )
    )
  )
}

function utilityPorts () {
  return union(...[0, 1, 2, 3].map(i => utilityPort((i / 4) * Math.PI * 2)))
}

function tubePort (angleRad) {
  const px = (BODY_RADIUS + TUBE_PORT_DEPTH / 2) * Math.cos(angleRad)
  const py = (BODY_RADIUS + TUBE_PORT_DEPTH / 2) * Math.sin(angleRad)
  return colorize(colorNameToRgb('darkgray'),
    translate([px, py, 2.65 * SCALE], // Startube centreline (1.85+0.80 m above regolith)
      rotate([0, Math.PI / 2, angleRad],
        cylinder({ radius: TUBE_PORT_R, height: TUBE_PORT_DEPTH, segments: 16, center: [0, 0, 0] })
      )
    )
  )
}

function tubePorts () {
  return union(tubePort(0), tubePort(Math.PI / 2), tubePort(Math.PI), tubePort(3 * Math.PI / 2))
}

function solarPanel (sign) {
  return colorize(colorNameToRgb('navy'),
    translate([sign * (BODY_RADIUS + PANEL_W / 2), 0, ADAPTER_H + BODY_HEIGHT * 0.55 + PANEL_H_SOL / 2],
      cuboid({ size: [PANEL_W, PANEL_L, PANEL_H_SOL] })
    )
  )
}

function solarPanels () { return union(solarPanel(1), solarPanel(-1)) }

function roofCap () {
  const zBase = ADAPTER_H + BODY_HEIGHT
  const diskH = 0.4 * SCALE
  return colorize(colorNameToRgb('silver'),
    hull(
      cylinder({ radius: BODY_RADIUS, height: diskH, segments: 32, center: [0, 0, zBase + diskH / 2] }),
      cylinder({ radius: ROOF_FLAT_R, height: diskH, segments: 32, center: [0, 0, zBase + ROOF_H - diskH / 2] })
    )
  )
}

function roofCrownPlate () {
  const z = ADAPTER_H + BODY_HEIGHT + ROOF_H
  return colorize(colorNameToRgb('dimgray'),
    cylinder({ radius: ROOF_FLAT_R, height: 0.25 * SCALE, segments: 24,
               center: [0, 0, z + 0.125 * SCALE] })
  )
}

function attachmentStubs () {
  const zPlate = ADAPTER_H + BODY_HEIGHT + ROOF_H + 0.25 * SCALE
  return colorize(colorNameToRgb('orange'),
    union(...[...Array(NUM_STUBS)].map((_, i) => {
      const angle = (i / NUM_STUBS) * Math.PI * 2
      return translate([STUB_RING_R * Math.cos(angle), STUB_RING_R * Math.sin(angle), zPlate + STUB_H / 2],
        cylinder({ radius: STUB_R, height: STUB_H, segments: 8, center: [0, 0, 0] })
      )
    }))
  )
}

// ---------------------------------------------------------------------------
// Nose lander
// ---------------------------------------------------------------------------

function noseLanderBody (zBase) {
  const shell = subtract(
    cylinder({ radius: NOSE_RADIUS, height: NOSE_HEIGHT, segments: 32, center: [0, 0, zBase + NOSE_HEIGHT / 2] }),
    cylinder({ radius: NOSE_RADIUS - NOSE_WALL, height: NOSE_HEIGHT + 1, segments: 32, center: [0, 0, zBase + NOSE_HEIGHT / 2] })
  )
  const domeTop = zBase + NOSE_HEIGHT
  const dome = subtract(
    sphere({ radius: DOME_RADIUS, segments: 24, center: [0, 0, domeTop] }),
    cylinder({ radius: DOME_RADIUS + 1, height: DOME_RADIUS * 2 + 2, segments: 24, center: [0, 0, domeTop - (DOME_RADIUS + 1)] })
  )
  return colorize(colorNameToRgb('whitesmoke'), union(shell, dome))
}

function separationCollar (z) {
  return colorize(colorNameToRgb('orange'),
    subtract(
      cylinder({ radius: COLLAR_R_OUT, height: COLLAR_H, segments: 32, center: [0, 0, z + COLLAR_H / 2] }),
      cylinder({ radius: COLLAR_R_IN,  height: COLLAR_H + 1, segments: 32, center: [0, 0, z + COLLAR_H / 2] })
    )
  )
}

function noseEngines (zBase) {
  return colorize(colorNameToRgb('steelblue'),
    union(...[0, 1, 2].map(i =>
      rotateZ((i / NUM_NOSE_ENG) * Math.PI * 2,
        translate([ENG_RING_R, 0, zBase - ENG_H / 2],
          cylinder({ radius: ENG_R, height: ENG_H, segments: 12, center: [0, 0, 0] })
        )
      )
    ))
  )
}

function noseGridFins (zBase) {
  return colorize(colorNameToRgb('slategray'),
    union(...[0, 1, 2, 3].map(i =>
      rotateZ((i / 4) * Math.PI * 2,
        translate([NOSE_RADIUS + NFIN_CHORD / 2, 0, zBase + NFIN_H / 2],
          cuboid({ size: [NFIN_CHORD, NFIN_T, NFIN_H] })
        )
      )
    ))
  )
}

// ---------------------------------------------------------------------------
// Interior — Stargym floor plan
// ---------------------------------------------------------------------------

function block (x, y, z, sx, sy, sz, col) {
  return colorize(colorNameToRgb(col),
    translate([x, y, z], cuboid({ size: [sx, sy, sz] }))
  )
}

/** Banked centrifuge running track — annular disk with outer banking wall */
function centrifugeTrack () {
  const zTrack = ADAPTER_H + 3.5 * SCALE
  const parts  = []

  // Track surface — annular disk
  const trackOuter = cylinder({ radius: 4.2 * SCALE, height: 0.14 * SCALE,
                                  segments: 48, center: [0, 0, zTrack] })
  const trackInner = cylinder({ radius: 2.4 * SCALE, height: 0.16 * SCALE,
                                  segments: 48, center: [0, 0, zTrack] })
  parts.push(colorize([0.25, 0.25, 0.25, 1], subtract(trackOuter, trackInner)))

  // Outer sloped banking wall (thin annular wall)
  const bankOuter = cylinder({ radius: 4.35 * SCALE, height: 1.0 * SCALE,
                                 segments: 48, center: [0, 0, zTrack + 0.5 * SCALE] })
  const bankInner = cylinder({ radius: 4.0 * SCALE,  height: 1.1 * SCALE,
                                 segments: 48, center: [0, 0, zTrack + 0.5 * SCALE] })
  parts.push(colorize(colorNameToRgb('darkslategray'), subtract(bankOuter, bankInner)))

  // Inner guard rail (low wall at inner track edge)
  const railOuter = cylinder({ radius: 2.5 * SCALE, height: 0.9 * SCALE,
                                  segments: 48, center: [0, 0, zTrack + 0.45 * SCALE] })
  const railInner = cylinder({ radius: 2.3 * SCALE, height: 1.0 * SCALE,
                                  segments: 48, center: [0, 0, zTrack + 0.45 * SCALE] })
  parts.push(colorize(colorNameToRgb('goldenrod'), subtract(railOuter, railInner)))

  // Lane stripe markings on track (2 arc traces — decorative flat rings)
  const stripe1O = cylinder({ radius: 3.5 * SCALE, height: 0.02 * SCALE, segments: 48, center: [0, 0, zTrack + 0.15 * SCALE] })
  const stripe1I = cylinder({ radius: 3.35 * SCALE, height: 0.03 * SCALE, segments: 48, center: [0, 0, zTrack + 0.15 * SCALE] })
  parts.push(colorize([1, 0.9, 0, 1], subtract(stripe1O, stripe1I)))

  // Center equipment zone floor (gray disk)
  parts.push(colorize(colorNameToRgb('dimgray'),
    cylinder({ radius: 2.2 * SCALE, height: 0.1 * SCALE, segments: 32,
               center: [0, 0, zTrack - 0.05 * SCALE] })
  ))

  return union(...parts)
}

/** Resistance machine bay — 4 pneumatic units in a row */
function resistanceBay () {
  const zFloor = ADAPTER_H + 8.5 * SCALE
  const parts  = []
  for (let i = 0; i < 4; i++) {
    const tx = (-2.2 + i * 1.4) * SCALE
    const ty = -2.2 * SCALE
    // Machine housing
    parts.push(block(tx, ty, zFloor + 0.9 * SCALE, 0.9 * SCALE, 0.7 * SCALE, 1.8 * SCALE, 'dimgray'))
    // Seat pad on front
    parts.push(block(tx, ty + 0.55 * SCALE, zFloor + 0.6 * SCALE, 0.6 * SCALE, 0.3 * SCALE, 0.15 * SCALE, 'darkred'))
    // Arm/resistance bar
    parts.push(block(tx, ty + 0.4 * SCALE, zFloor + 1.5 * SCALE, 0.1 * SCALE, 0.9 * SCALE, 0.1 * SCALE, 'silver'))
    // Horizontal handle bar
    parts.push(block(tx, ty + 0.85 * SCALE, zFloor + 1.5 * SCALE, 0.5 * SCALE, 0.08 * SCALE, 0.08 * SCALE, 'silver'))
  }
  // Floor mat strip in front of machines
  parts.push(block(0, -2.8 * SCALE, zFloor + 0.02 * SCALE, 6.0 * SCALE, 0.8 * SCALE, 0.05 * SCALE, 'darkgreen'))
  return union(...parts)
}

/** Physical therapy and recovery area — upper zone */
function ptArea () {
  const zFloor = ADAPTER_H + 13.5 * SCALE
  const parts  = []

  // Two treatment tables
  for (const tx of [-1.8 * SCALE, 0.8 * SCALE]) {
    parts.push(block(tx, -2.0 * SCALE, zFloor + 0.5 * SCALE, 1.8 * SCALE, 0.65 * SCALE, 0.5 * SCALE, 'wheat'))
    // Pillow
    parts.push(block(tx - 0.7 * SCALE, -2.0 * SCALE, zFloor + 0.76 * SCALE, 0.4 * SCALE, 0.55 * SCALE, 0.08 * SCALE, 'white'))
  }

  // Vibration platform tiles (3 tiles flush with floor)
  for (let v = 0; v < 3; v++) {
    parts.push(block((-1.5 + v * 1.4) * SCALE, 1.5 * SCALE, zFloor + 0.03 * SCALE,
      1.2 * SCALE, 1.2 * SCALE, 0.07 * SCALE, 'darkgray'))
    // Control panel stub on each tile
    parts.push(block((-1.5 + v * 1.4) * SCALE, 0.85 * SCALE, zFloor + 0.35 * SCALE,
      0.3 * SCALE, 0.12 * SCALE, 0.25 * SCALE, 'black'))
  }

  // Locker row partition (upper aft)
  parts.push(block(0, 3.5 * SCALE, zFloor + 1.1 * SCALE, 6.0 * SCALE, 0.6 * SCALE, 2.2 * SCALE, 'lightgray'))
  // Individual locker doors
  for (let l = 0; l < 8; l++) {
    parts.push(block((-3.2 + l * 0.9) * SCALE, 3.2 * SCALE, zFloor + 1.1 * SCALE,
      0.8 * SCALE, 0.04 * SCALE, 2.0 * SCALE, 'silver'))
  }

  return union(...parts)
}

// ---------------------------------------------------------------------------
// Human-scale figure (~1.8 m tall: torso/legs cylinder + head sphere)
// Placed at first-floor positions to provide visual scale reference.
// ---------------------------------------------------------------------------
function humanFigure (cx, cy, zFloor) {
  const body = colorize([0.80, 0.65, 0.55, 1.0],
    cylinder({ radius: 0.22 * SCALE, height: 1.45 * SCALE, segments: 8,
               center: [cx, cy, zFloor + 0.725 * SCALE] }))
  const head = colorize([0.80, 0.65, 0.55, 1.0],
    sphere({ radius: 0.18 * SCALE, segments: 8,
             center: [cx, cy, zFloor + 1.63 * SCALE] }))
  return union(body, head)
}

function gymInterior () {
  return union(centrifugeTrack(), resistanceBay(), ptArea(),
    humanFigure(-3.0 * SCALE, 0.0 * SCALE, ADAPTER_H + 3.5 * SCALE),
    humanFigure(3.0 * SCALE, 0.0 * SCALE, ADAPTER_H + 3.5 * SCALE),
  )
}

// ---------------------------------------------------------------------------
// Cutaway mask (removes +Y half)
// ---------------------------------------------------------------------------
function cutawayMask () {
  return cuboid({
    size:   [BODY_RADIUS * 2 + 2, BODY_RADIUS + 2, BODY_HEIGHT + ADAPTER_H * 2 + 4],
    center: [0, (BODY_RADIUS + 2) / 2 + 0.01, (BODY_HEIGHT + ADAPTER_H * 2) / 2],
  })
}

function exteriorParts () {
  return [habitatShell(), baseAdapter(), windows(), roofAccessories(), tubePorts()]
}

// ---------------------------------------------------------------------------
// Parameters
// ---------------------------------------------------------------------------
function getParameterDefinitions () {
  return [{
    name: 'mode', type: 'choice',
    values:   ['exterior', 'interior', 'descent'],
    captions: ['🌕 Exterior (surface)', '🏃 Interior cutaway', '🚀 Descent (nose on)'],
    initial:  'exterior',
    caption:  'Configuration',
  }]
}

function roofAccessories () {
  const Z_CROWN = 2155 // crown plate top (~21.55 m above ground)
  // Exercise air-exchange vent ducts — the gym produces the highest CO2 and
  // humidity output per square metre of any module; two large intake/exhaust
  // stacks with louvred diffuser caps.
  const ductA = colorize([0.72, 0.74, 0.78, 1.0],
    translate([-70, 0, Z_CROWN + 100],
      cylinder({ radius: 22, height: 200, segments: 10, center: [0,0,0] })))
  const capA  = colorize([0.60, 0.62, 0.68, 1.0],
    translate([-70, 0, Z_CROWN + 205],
      cylinder({ radiusBottom: 30, radiusTop: 22, height: 20, segments: 10, center: [0,0,0] })))
  const ductB = colorize([0.72, 0.74, 0.78, 1.0],
    translate([ 70, 0, Z_CROWN + 100],
      cylinder({ radius: 22, height: 200, segments: 10, center: [0,0,0] })))
  const capB  = colorize([0.60, 0.62, 0.68, 1.0],
    translate([ 70, 0, Z_CROWN + 205],
      cylinder({ radiusBottom: 30, radiusTop: 22, height: 20, segments: 10, center: [0,0,0] })))
  // Seismic monitoring post — the gym's impact floor (for plyometrics etc.)
  // makes it a useful reference for seismic baseline subtraction.
  const seisPost = colorize([0.82, 0.70, 0.30, 1.0],
    translate([0, 0, Z_CROWN + 50],
      cylinder({ radius: 6, height: 100, segments: 8, center: [0,0,0] })))
  const seisHead = colorize([0.75, 0.60, 0.25, 1.0],
    translate([0, 0, Z_CROWN + 106],
      sphere({ radius: 16, segments: 10 })))
  return union(ductA, capA, ductB, capB, seisPost, seisHead)
}

function main (params) {
  const mode = params?.mode ?? 'exterior'

  if (mode === 'exterior') {
    return [...exteriorParts(), roofCap(), roofCrownPlate(), attachmentStubs()]
  }

  if (mode === 'interior') {
    const mask = cutawayMask()
    return [
      colorize(colorNameToRgb('gainsboro'), subtract(habitatShell(), mask)),
      colorize(colorNameToRgb('dimgray'),   subtract(baseAdapter(), mask)),
      windows(), roofCap(),
      gymInterior(),
      gymStairways(),
    ]
  }

  if (mode === 'descent') {
    const noseBase = ADAPTER_H + BODY_HEIGHT
    return [
      ...exteriorParts(),
      noseLanderBody(noseBase),
      separationCollar(noseBase),
      noseEngines(noseBase),
      noseGridFins(noseBase),
    ]
  }
  return exteriorParts()
}

// ---------------------------------------------------------------------------
// Inter-level ladders (crew access between decks in lunar gravity)
// ---------------------------------------------------------------------------
function ladderSection (zBott, zTop, cx, cy) {
  const POST_R   = 0.06 * SCALE
  const RUNG_R   = 0.03 * SCALE
  const RUNG_W   = 0.46 * SCALE
  const RUNG_GAP = 0.30 * SCALE

  const h        = zTop - zBott
  const parts    = []
  parts.push(colorize(colorNameToRgb('silver'),
    translate([cx - RUNG_W / 2, cy, (zBott + zTop) / 2],
      cylinder({ radius: POST_R, height: h, segments: 8, center: [0, 0, 0] })
    )
  ))
  parts.push(colorize(colorNameToRgb('silver'),
    translate([cx + RUNG_W / 2, cy, (zBott + zTop) / 2],
      cylinder({ radius: POST_R, height: h, segments: 8, center: [0, 0, 0] })
    )
  ))
  for (let z = zBott + 0.25 * SCALE; z < zTop - 0.05 * SCALE; z += RUNG_GAP) {
    parts.push(colorize(colorNameToRgb('dimgray'),
      translate([cx, cy, z],
        rotate([0, Math.PI / 2, 0],
          cylinder({ radius: RUNG_R, height: RUNG_W, segments: 6, center: [0, 0, 0] })
        )
      )
    ))
  }
  return union(...parts)
}

/** Stargym — ladders connecting running track → weights → recreation */
function gymStairways () {
  const cx = 3.2 * SCALE
  const cy = -1.8 * SCALE
  return union(
    ladderSection(ADAPTER_H,               ADAPTER_H + 3.5 * SCALE,  cx, cy),
    ladderSection(ADAPTER_H + 3.5 * SCALE, ADAPTER_H + 8.5 * SCALE,  cx, cy),
    ladderSection(ADAPTER_H + 8.5 * SCALE, ADAPTER_H + 13.5 * SCALE, cx, cy),
  )
}

module.exports = { main, getParameterDefinitions }
