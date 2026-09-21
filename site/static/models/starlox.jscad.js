/**
 * Starlox — Liquid oxygen production and cryogenic storage module
 * OpenJSCAD V2 model, 1:10 scale
 *
 * Starlox is a remote polar ISRU unit — deployed near water-ice mining sites,
 * NOT connected to the main habitat ring via Startube. All connections are
 * insulated cryogenic and utility lines running overground or buried.
 *
 * Exterior differences from habitat modules:
 *   — Thick multi-layer insulation cladding (visible MLI rings every 3 m)
 *   — Very few windows (cold/radiation environment; unmanned zones)
 *   — Two Startube ports for maintenance crew access (opposite faces)
 *   — LOX transfer coupling on one face
 *   — Extra-large solar panels (500 kWe power demand)
 *   — LOX vent/relief stack on roof
 *
 * Interior floor plan (bottom → top):
 *   Electrolysis hall (2–7 m):
 *     2 large PEM electrolyser stacks (power-hungry; water in, H₂ + O₂ out)
 *     Water-feed pipe manifold wall
 *     Power bus bar rack (copper-coloured)
 *   Gas processing (7–12 m):
 *     O₂ dryer + purifier column (tall cylindrical unit)
 *     H₂ offtake separator + compressor (H₂ exits to Starmethane)
 *     Two cold-plate heat exchanger blocks
 *   LOX storage (12–18 m):
 *     2 large cryogenic dewars (double-wall insulated cylinders)
 *     Transfer manifold with QD couplings
 *     Process control panel
 *
 * Modes: exterior · interior (cutaway) · descent
 */

const jscad = require('@jscad/modeling')
const { union, subtract }              = jscad.booleans
const { hull }                         = jscad.hulls
const { cylinder, cuboid, sphere }     = jscad.primitives
const { translate, rotate, rotateZ }   = jscad.transforms
const { colorize, colorNameToRgb }     = jscad.colors

const SCALE = 100

const BODY_RADIUS    = 4.5  * SCALE
const BODY_HEIGHT    = 18.0 * SCALE
const BODY_WALL      = 0.20 * SCALE   // thicker wall — insulation cladding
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
const TUBE_PORT_R    = 0.8  * SCALE  // Startube-compatible port radius
const TUBE_PORT_DEPTH= 0.4  * SCALE
const LOX_PORT_R     = 1.0  * SCALE  // large LOX transfer coupling
const LOX_PORT_D     = 0.5  * SCALE
const PANEL_W        = 0.6  * SCALE
const PANEL_L        = 6.0  * SCALE  // big panels — 500 kWe hunger
const PANEL_H_SOL    = 8.0  * SCALE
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

// ---------------------------------------------------------------------------
// Exterior
// ---------------------------------------------------------------------------

function habitatShell () {
  // Dark charcoal — industrial / polar cryo unit
  const outer = cylinder({ radius: BODY_RADIUS, height: BODY_HEIGHT, segments: 32, center: [0, 0, BODY_HEIGHT / 2 + ADAPTER_H] })
  const inner = cylinder({ radius: BODY_RADIUS - BODY_WALL, height: BODY_HEIGHT + 1, segments: 32, center: [0, 0, BODY_HEIGHT / 2 + ADAPTER_H] })
  return colorize(colorNameToRgb('lightsteelblue'), subtract(outer, inner))
}

function mliBands () {
  // Multi-layer insulation rings visible at every 3 m
  const parts = []
  for (let h = 1; h < 6; h++) {
    const z = ADAPTER_H + h * 3.0 * SCALE
    parts.push(colorize(colorNameToRgb('silver'),
      subtract(
        cylinder({ radius: BODY_RADIUS + 0.12 * SCALE, height: 0.5 * SCALE, segments: 32, center: [0, 0, z] }),
        cylinder({ radius: BODY_RADIUS,                height: 0.6 * SCALE, segments: 32, center: [0, 0, z] })
      )
    ))
  }
  return union(...parts)
}

function baseAdapter () {
  const outer = cylinder({ radius: ADAPTER_R_OUT, height: ADAPTER_H, segments: 32, center: [0, 0, ADAPTER_H / 2] })
  const inner = cylinder({ radius: ADAPTER_R_IN,  height: ADAPTER_H + 1, segments: 32, center: [0, 0, ADAPTER_H / 2] })
  return colorize(colorNameToRgb('dimgray'), subtract(outer, inner))
}

function loxTransferCoupling () {
  // Large QD coupling on -X face at mid height
  const z  = ADAPTER_H + BODY_HEIGHT * 0.45
  const px = -(BODY_RADIUS + LOX_PORT_D / 2)
  return colorize(colorNameToRgb('steelblue'),
    translate([px, 0, z],
      rotate([0, Math.PI / 2, 0],
        cylinder({ radius: LOX_PORT_R, height: LOX_PORT_D, segments: 16, center: [0, 0, 0] })
      )
    )
  )
}

function h2OfftakePipe () {
  // Smaller H2 offtake coupling on +X face at mid height
  const z  = ADAPTER_H + BODY_HEIGHT * 0.55
  const px = BODY_RADIUS + PORT_DEPTH / 2
  return colorize(colorNameToRgb('goldenrod'),
    translate([px, 0, z],
      rotate([0, Math.PI / 2, 0],
        cylinder({ radius: PORT_R, height: PORT_DEPTH, segments: 12, center: [0, 0, 0] })
      )
    )
  )
}

function utilityPorts () {
  const parts = []
  for (let i = 0; i < 4; i++) {
    const a  = (i / 4) * Math.PI * 2
    const px = (BODY_RADIUS + PORT_DEPTH / 2) * Math.cos(a)
    const py = (BODY_RADIUS + PORT_DEPTH / 2) * Math.sin(a)
    parts.push(colorize(colorNameToRgb('dimgray'),
      translate([px, py, ADAPTER_H + PORT_R * 2],
        rotate([0, Math.PI / 2, a],
          cylinder({ radius: PORT_R * 0.7, height: PORT_DEPTH, segments: 12, center: [0, 0, 0] })
        )
      )
    ))
  }
  return union(...parts)
}

/** One Startube-compatible maintenance port at mid-body */
function tubePort (angleRad) {
  const px = (BODY_RADIUS + TUBE_PORT_DEPTH / 2) * Math.cos(angleRad)
  const py = (BODY_RADIUS + TUBE_PORT_DEPTH / 2) * Math.sin(angleRad)
  const pz = 2.65 * SCALE // Startube centreline (~2.65 m above regolith)
  return colorize(colorNameToRgb('darkgray'),
    translate([px, py, pz],
      rotate([0, Math.PI / 2, angleRad],
        cylinder({ radius: TUBE_PORT_R, height: TUBE_PORT_DEPTH, segments: 16,
                   center: [0, 0, 0] })
      )
    )
  )
}

/** Two Startube ports — maintenance crew access from opposite sides */
function tubePorts () { return union(tubePort(0), tubePort(Math.PI)) }

function solarPanels () {
  return union(...[-1, 1].map(sign =>
    colorize(colorNameToRgb('navy'),
      translate([sign * (BODY_RADIUS + PANEL_W / 2), 0, ADAPTER_H + BODY_HEIGHT * 0.5 + PANEL_H_SOL / 2],
        cuboid({ size: [PANEL_W, PANEL_L, PANEL_H_SOL] })
      )
    )
  ))
}

function ventStack () {
  // LOX pressure-relief vent stack on the roof
  const z = ADAPTER_H + BODY_HEIGHT + ROOF_H + 0.1 * SCALE
  return colorize(colorNameToRgb('silver'),
    translate([0, 0.8 * SCALE, z],
      cylinder({ radius: 0.12 * SCALE, height: 1.5 * SCALE, segments: 8, center: [0, 0, 0] })
    )
  )
}

function roofCap () {
  const zBase = ADAPTER_H + BODY_HEIGHT
  const diskH = 0.4 * SCALE
  return colorize(colorNameToRgb('lightsteelblue'),
    hull(
      cylinder({ radius: BODY_RADIUS, height: diskH, segments: 32, center: [0, 0, zBase + diskH / 2] }),
      cylinder({ radius: ROOF_FLAT_R, height: diskH, segments: 32, center: [0, 0, zBase + ROOF_H - diskH / 2] })
    )
  )
}

function roofCrownPlate () {
  const z = ADAPTER_H + BODY_HEIGHT + ROOF_H
  return colorize(colorNameToRgb('dimgray'),
    cylinder({ radius: ROOF_FLAT_R, height: 0.25 * SCALE, segments: 24, center: [0, 0, z + 0.125 * SCALE] })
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
  return colorize(colorNameToRgb('lightsteelblue'), union(shell, dome))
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
      rotateZ((i / 3) * Math.PI * 2,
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
// Interior helpers
// ---------------------------------------------------------------------------
function block (x, y, z, sx, sy, sz, col) {
  return colorize(colorNameToRgb(col),
    translate([x, y, z], cuboid({ size: [sx, sy, sz] }))
  )
}

// ---------------------------------------------------------------------------
// Electrolysis hall (2–7 m)
// ---------------------------------------------------------------------------
function electrolysisHall () {
  const zFloor = ADAPTER_H + 2.2 * SCALE
  const parts  = []
  // 2 PEM electrolyser stacks (large dark blocks, water in one side, gas out other)
  for (const cx of [-1.5, 1.5]) {
    // Main stack body
    parts.push(block(cx * SCALE, -2.0 * SCALE, zFloor + 2.0 * SCALE, 2.0 * SCALE, 1.6 * SCALE, 3.5 * SCALE, 'black'))
    // Cell stack face (lighter coloured membrane pattern)
    parts.push(block(cx * SCALE, -1.23 * SCALE, zFloor + 2.0 * SCALE, 1.6 * SCALE, 0.06 * SCALE, 3.0 * SCALE, 'darkslategray'))
    // Water inlet pipe
    parts.push(colorize(colorNameToRgb('steelblue'),
      translate([(cx - 0.8) * SCALE, -2.0 * SCALE, zFloor + 0.8 * SCALE],
        cylinder({ radius: 0.12 * SCALE, height: 1.2 * SCALE, segments: 8, center: [0, 0, 0] })
      )
    ))
    // O2 outlet pipe
    parts.push(colorize(colorNameToRgb('deepskyblue'),
      translate([cx * SCALE, -2.0 * SCALE, zFloor + 3.9 * SCALE],
        cylinder({ radius: 0.10 * SCALE, height: 0.7 * SCALE, segments: 8, center: [0, 0, 0] })
      )
    ))
    // H2 outlet pipe (yellow — caution / hydrogen)
    parts.push(colorize(colorNameToRgb('goldenrod'),
      translate([(cx + 0.8) * SCALE, -2.0 * SCALE, zFloor + 3.9 * SCALE],
        cylinder({ radius: 0.09 * SCALE, height: 0.7 * SCALE, segments: 8, center: [0, 0, 0] })
      )
    ))
  }
  // Water-feed manifold wall
  parts.push(block(0, -3.8 * SCALE, zFloor + 2.0 * SCALE, 7.0 * SCALE, 0.18 * SCALE, 2.5 * SCALE, 'darkgray'))
  // Incoming water pipe
  parts.push(colorize(colorNameToRgb('steelblue'),
    translate([0, -3.62 * SCALE, zFloor + 1.0 * SCALE],
      cuboid({ size: [6.0 * SCALE, 0.12 * SCALE, 0.12 * SCALE] })
    )
  ))
  // Power bus bars (thick copper bars along +X wall)
  parts.push(colorize([0.72, 0.45, 0.20, 1],
    translate([3.8 * SCALE, -2.5 * SCALE, zFloor + 1.5 * SCALE],
      cuboid({ size: [0.15 * SCALE, 0.15 * SCALE, 3.5 * SCALE] })
    )
  ))
  parts.push(colorize([0.72, 0.45, 0.20, 1],
    translate([3.8 * SCALE, -1.8 * SCALE, zFloor + 1.5 * SCALE],
      cuboid({ size: [0.15 * SCALE, 0.15 * SCALE, 3.5 * SCALE] })
    )
  ))
  return union(...parts)
}

// ---------------------------------------------------------------------------
// Gas processing (7–12 m)
// ---------------------------------------------------------------------------
function gasProcessing () {
  const zFloor = ADAPTER_H + 7.3 * SCALE
  const parts  = []
  // O2 dryer + purifier column (tall cylinder, blue = clean O2)
  parts.push(colorize(colorNameToRgb('deepskyblue'),
    translate([-1.5 * SCALE, -2.0 * SCALE, zFloor + 2.2 * SCALE],
      cylinder({ radius: 0.65 * SCALE, height: 4.0 * SCALE, segments: 16, center: [0, 0, 0] })
    )
  ))
  // Flange rings on dryer column
  for (const fz of [0, 1.5, 3.0]) {
    parts.push(colorize(colorNameToRgb('silver'),
      subtract(
        translate([-1.5 * SCALE, -2.0 * SCALE, zFloor + fz * SCALE],
          cylinder({ radius: 0.8 * SCALE, height: 0.18 * SCALE, segments: 16, center: [0, 0, 0] })
        ),
        translate([-1.5 * SCALE, -2.0 * SCALE, zFloor + fz * SCALE],
          cylinder({ radius: 0.65 * SCALE, height: 0.19 * SCALE, segments: 16, center: [0, 0, 0] })
        )
      )
    ))
  }
  // H2 separator drum (horizontal cylinder, yellow)
  parts.push(colorize(colorNameToRgb('goldenrod'),
    translate([2.0 * SCALE, -2.5 * SCALE, zFloor + 1.5 * SCALE],
      rotate([Math.PI / 2, 0, 0],
        cylinder({ radius: 0.55 * SCALE, height: 2.5 * SCALE, segments: 16, center: [0, 0, 0] })
      )
    )
  ))
  // H2 compressor (grey block)
  parts.push(block(2.5 * SCALE, -1.0 * SCALE, zFloor + 1.5 * SCALE, 1.2 * SCALE, 0.9 * SCALE, 2.0 * SCALE, 'darkgray'))
  // Heat exchanger pair (ribbed cylinders, horizontal)
  for (const cz of [0.8, 2.5]) {
    parts.push(colorize([0.5, 0.6, 0.75, 1],
      translate([0, -1.5 * SCALE, zFloor + cz * SCALE],
        rotate([Math.PI / 2, 0, 0],
          cylinder({ radius: 0.4 * SCALE, height: 2.2 * SCALE, segments: 16, center: [0, 0, 0] })
        )
      )
    ))
  }
  return union(...parts)
}

// ---------------------------------------------------------------------------
// LOX storage (12–18 m)
// ---------------------------------------------------------------------------
function loxStorage () {
  const zFloor = ADAPTER_H + 12.3 * SCALE
  const parts  = []
  // 2 large cryogenic dewars (double-wall look: outer insulation + inner tank)
  for (const cx of [-2.0, 2.0]) {
    // Outer insulation jacket (lighter blue-grey)
    parts.push(colorize([0.55, 0.68, 0.82, 1],
      subtract(
        translate([cx * SCALE, -2.2 * SCALE, zFloor + 2.4 * SCALE],
          cylinder({ radius: 1.3 * SCALE, height: 4.2 * SCALE, segments: 20, center: [0, 0, 0] })
        ),
        translate([cx * SCALE, -2.2 * SCALE, zFloor + 2.4 * SCALE],
          cylinder({ radius: 1.12 * SCALE, height: 4.3 * SCALE, segments: 20, center: [0, 0, 0] })
        )
      )
    ))
    // Inner tank (colder, deeper blue = liquid oxygen)
    parts.push(colorize([0.05, 0.25, 0.8, 0.9],
      translate([cx * SCALE, -2.2 * SCALE, zFloor + 2.4 * SCALE],
        cylinder({ radius: 1.1 * SCALE, height: 4.0 * SCALE, segments: 20, center: [0, 0, 0] })
      )
    ))
    // Top dome
    parts.push(colorize([0.05, 0.25, 0.8, 0.9],
      subtract(
        translate([cx * SCALE, -2.2 * SCALE, zFloor + 4.4 * SCALE],
          sphere({ radius: 1.1 * SCALE, segments: 16, center: [0, 0, 0] })
        ),
        translate([cx * SCALE, -2.2 * SCALE, zFloor + 3.3 * SCALE],
          cuboid({ size: [2.5 * SCALE, 2.5 * SCALE, 2.5 * SCALE] })
        )
      )
    ))
    // LOX level indicator (vertical stripe)
    parts.push(colorize([0.85, 0.95, 1.0, 1],
      translate([(cx + 0.6) * SCALE, -1.12 * SCALE, zFloor + 2.2 * SCALE],
        cuboid({ size: [0.04 * SCALE, 0.04 * SCALE, 3.5 * SCALE] })
      )
    ))
  }
  // Transfer manifold (pipe cluster at lower level)
  parts.push(block(0, -3.5 * SCALE, zFloor + 0.8 * SCALE, 5.0 * SCALE, 0.7 * SCALE, 0.7 * SCALE, 'silver'))
  for (let p = 0; p < 5; p++) {
    parts.push(colorize(colorNameToRgb('steelblue'),
      translate([(-2.0 + p * 1.0) * SCALE, -3.5 * SCALE, zFloor + 1.4 * SCALE],
        cylinder({ radius: 0.10 * SCALE, height: 0.6 * SCALE, segments: 8, center: [0, 0, 0] })
      )
    ))
  }
  // Control panel
  parts.push(block(0, -3.85 * SCALE, zFloor + 1.4 * SCALE, 3.0 * SCALE, 0.12 * SCALE, 1.5 * SCALE, 'darkslategray'))
  return union(...parts)
}

function deckSlabs () {
  return union(...[7.0, 12.0].map(h => {
    const z = ADAPTER_H + h * SCALE
    return colorize(colorNameToRgb('lightgray'),
      subtract(
        cylinder({ radius: BODY_RADIUS - BODY_WALL, height: 0.22 * SCALE, segments: 32, center: [0, 0, z] }),
        cylinder({ radius: 0.4 * SCALE, height: 0.23 * SCALE, segments: 16, center: [0, 0, z] })
      )
    )
  }))
}

function loxInterior () {
  return union(deckSlabs(), electrolysisHall(), gasProcessing(), loxStorage())
}

// ---------------------------------------------------------------------------
// Cutaway mask
// ---------------------------------------------------------------------------
function cutawayMask () {
  return cuboid({
    size:   [BODY_RADIUS * 2 + 2, BODY_RADIUS + 2, BODY_HEIGHT + ADAPTER_H * 2 + 4],
    center: [0, (BODY_RADIUS + 2) / 2 + 0.01, (BODY_HEIGHT + ADAPTER_H * 2) / 2],
  })
}

function exteriorParts () {
  return [habitatShell(), baseAdapter(), mliBands(), roofAccessories(), tubePorts()]
}

// ---------------------------------------------------------------------------
// Parameters + main
// ---------------------------------------------------------------------------
function getParameterDefinitions () {
  return [{
    name: 'mode', type: 'choice',
    values:   ['exterior', 'interior', 'descent'],
    captions: ['🌕 Exterior', '🧊 Interior cutaway', '🚀 Descent (nose on)'],
    initial:  'exterior',
    caption:  'Configuration',
  }]
}

function roofAccessories () {
  const Z_CROWN = 2155 // crown plate top (~21.55 m above ground)
  // Pressure-relief manifold — cryogenic storage tanks must vent boil-off
  // safely; four pipes cluster around the crown with upward-facing diffusers.
  const reliefPipes = [0, 1, 2, 3].map(i => {
    const a = i * Math.PI / 2
    const px = 70 * Math.cos(a)
    const py = 70 * Math.sin(a)
    const pipe = colorize([0.72, 0.76, 0.82, 1.0],
      translate([px, py, Z_CROWN + 100],
        cylinder({ radius: 10, height: 200, segments: 8, center: [0,0,0] })))
    const cap  = colorize([0.55, 0.60, 0.68, 1.0],
      translate([px, py, Z_CROWN + 206],
        cylinder({ radiusBottom: 18, radiusTop: 8, height: 20, segments: 8, center: [0,0,0] })))
    return union(pipe, cap)
  })
  // Cryo boil-off vent stack — main central vent for larger pressure events
  const mainVent = colorize([0.78, 0.82, 0.88, 1.0],
    translate([0, 0, Z_CROWN + 150],
      cylinder({ radius: 18, height: 300, segments: 10, center: [0,0,0] })))
  const mainCap  = colorize([0.60, 0.65, 0.72, 1.0],
    translate([0, 0, Z_CROWN + 308],
      cylinder({ radiusBottom: 32, radiusTop: 14, height: 30, segments: 12, center: [0,0,0] })))
  return union(...reliefPipes, mainVent, mainCap)
}

function main (params) {
  const mode = params?.mode ?? 'exterior'

  if (mode === 'exterior') {
    return [...exteriorParts(), roofCap(), roofCrownPlate(), attachmentStubs(), ventStack()]
  }

  if (mode === 'interior') {
    const mask = cutawayMask()
    return [
      colorize(colorNameToRgb('lightsteelblue'), subtract(habitatShell(), mask)),
      colorize(colorNameToRgb('dimgray'),         subtract(baseAdapter(), mask)),
      mliBands(), roofCap(), ventStack(),
      loxInterior(),
      loxStairways(),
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
// Inter-level ladders (maintenance access between cryogenic tank levels)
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

/** Starlox — maintenance ladder connecting lower tank → mid connects → upper manifold */
function loxStairways () {
  const cx = 3.2 * SCALE
  const cy = -1.8 * SCALE
  return union(
    ladderSection(ADAPTER_H,                ADAPTER_H + 2.2 * SCALE,  cx, cy),
    ladderSection(ADAPTER_H + 2.2 * SCALE,  ADAPTER_H + 7.3 * SCALE,  cx, cy),
    ladderSection(ADAPTER_H + 7.3 * SCALE,  ADAPTER_H + 12.3 * SCALE, cx, cy),
  )
}

module.exports = { main, getParameterDefinitions }
