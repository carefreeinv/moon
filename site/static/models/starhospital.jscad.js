/**
 * Starhospital — medical facility module (Starboost Stage 3)
 * OpenJSCAD V2 model, 1:10 scale
 *
 * Exterior identical to Starhome family (9 m diameter, 18 m body).
 *
 * Interior floor plan (bottom → top):
 *   Trauma bay     (~2–5 m): two treatment stations + overhead light rigs
 *                            + emergency equipment alcoves
 *   Surgical suite (~5–9 m): sterile table + articulated robot-arm stub
 *                            + anaesthetic/ventilator tower
 *   Diagnostic     (~9–12 m): CT scanner drum, X-ray panel, ultrasound trolley
 *   Recovery ward  (~12–16 m): 4 beds + 2 isolation cubicle frames
 *   Pharmacy bay   (~16–18 m): refrigerated unit + shelving wall + dispensary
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

const SCALE = 100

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
const TUBE_PORT_DEPTH= 0.4  * SCALE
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
  const outer = cylinder({ radius: ADAPTER_R_OUT, height: ADAPTER_H, segments: 32, center: [0, 0, ADAPTER_H / 2] })
  const inner = cylinder({ radius: ADAPTER_R_IN,  height: ADAPTER_H + 1, segments: 32, center: [0, 0, ADAPTER_H / 2] })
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
    const z = ADAPTER_H + BODY_HEIGHT * (0.3 + r * 0.17)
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
// Interior — hospital floor plan
// ---------------------------------------------------------------------------

function block (x, y, z, sx, sy, sz, col) {
  return colorize(colorNameToRgb(col),
    translate([x, y, z], cuboid({ size: [sx, sy, sz] }))
  )
}

// Deck slabs — 4 levels
function deckSlabs () {
  const heights = [4.8, 9.0, 12.5, 16.0]
  return union(...heights.map(h => {
    const z = ADAPTER_H + h * SCALE
    const slab = subtract(
      cylinder({ radius: BODY_RADIUS - BODY_WALL, height: 0.25 * SCALE, segments: 32, center: [0, 0, z] }),
      cylinder({ radius: 0.5 * SCALE, height: 0.26 * SCALE, segments: 16, center: [0, 0, z] })
    )
    return colorize(colorNameToRgb('lightgray'), slab)
  }))
}

// Trauma bay — bottom zone (~2–5 m)
function traumaBay () {
  const zFloor = ADAPTER_H + 2.0 * SCALE
  const parts  = []
  for (const [tx, ty] of [[-1.8, -2.0], [1.8, -2.0]]) {
    // Treatment stretcher
    parts.push(block(tx * SCALE, ty * SCALE, zFloor + 0.45 * SCALE, 0.7 * SCALE, 2.0 * SCALE, 0.9 * SCALE, 'whitesmoke'))
    // Cuffed pillow
    parts.push(block(tx * SCALE, (ty - 0.8) * SCALE, zFloor + 0.95 * SCALE, 0.55 * SCALE, 0.4 * SCALE, 0.2 * SCALE, 'ivory'))
    // Overhead surgical light rig (T-bar + lamp cylinders)
    parts.push(block(tx * SCALE, ty * SCALE, zFloor + 2.6 * SCALE, 1.2 * SCALE, 0.1 * SCALE, 0.1 * SCALE, 'silver'))
    parts.push(block(tx * SCALE, ty * SCALE, zFloor + 2.6 * SCALE, 0.1 * SCALE, 0.8 * SCALE, 0.1 * SCALE, 'silver'))
    for (const [lx, ly] of [[-0.4, -0.3], [0.4, -0.3], [0, 0.3]]) {
      parts.push(colorize([1, 0.98, 0.8, 1],
        translate([(tx + lx) * SCALE, (ty + ly) * SCALE, zFloor + 2.45 * SCALE],
          cylinder({ radius: 0.2 * SCALE, height: 0.14 * SCALE, segments: 12, center: [0, 0, 0] })
        )
      ))
    }
    // Equipment box by stretcher side
    parts.push(block((tx + 0.7) * SCALE, (ty - 0.4) * SCALE, zFloor + 0.6 * SCALE, 0.5 * SCALE, 0.5 * SCALE, 1.2 * SCALE, 'darkgray'))
  }
  // Crash cart
  parts.push(block(3.2 * SCALE, -3.2 * SCALE, zFloor + 0.6 * SCALE, 0.6 * SCALE, 0.4 * SCALE, 1.0 * SCALE, 'tomato'))
  return union(...parts)
}

// Surgical suite — 5–9 m
function surgicalSuite () {
  const zFloor = ADAPTER_H + 5.1 * SCALE
  const parts  = []
  // Sterile operating table
  parts.push(block(0, -1.8 * SCALE, zFloor + 0.48 * SCALE, 0.65 * SCALE, 2.0 * SCALE, 0.95 * SCALE, 'whitesmoke'))
  parts.push(block(0, -2.6 * SCALE, zFloor + 0.98 * SCALE, 0.5 * SCALE, 0.35 * SCALE, 0.15 * SCALE, 'ivory'))
  // Surgical robot arm stub (column + horizontal arm + tool tip)
  parts.push(colorize(colorNameToRgb('silver'),
    translate([-2.0 * SCALE, -0.5 * SCALE, zFloor + 1.5 * SCALE],
      cylinder({ radius: 0.22 * SCALE, height: 3.0 * SCALE, segments: 12, center: [0, 0, 0] })
    )
  ))
  parts.push(block(-2.0 * SCALE, -0.5 * SCALE, zFloor + 3.05 * SCALE, 0.15 * SCALE, 1.8 * SCALE, 0.15 * SCALE, 'silver'))
  parts.push(colorize(colorNameToRgb('steelblue'),
    translate([-2.0 * SCALE, -1.5 * SCALE, zFloor + 2.9 * SCALE],
      sphere({ radius: 0.2 * SCALE, segments: 12, center: [0, 0, 0] })
    )
  ))
  // Anaesthetic / ventilator tower
  parts.push(block(2.0 * SCALE, -0.8 * SCALE, zFloor + 0.9 * SCALE, 0.7 * SCALE, 0.5 * SCALE, 1.8 * SCALE, 'lightgray'))
  parts.push(block(2.0 * SCALE, -0.8 * SCALE, zFloor + 1.8 * SCALE, 0.55 * SCALE, 0.35 * SCALE, 0.4 * SCALE, 'midnightblue'))
  // Sterile scrub sink
  parts.push(block(-3.0 * SCALE, -3.0 * SCALE, zFloor + 0.8 * SCALE, 1.2 * SCALE, 0.6 * SCALE, 0.9 * SCALE, 'lightblue'))
  return union(...parts)
}

// Diagnostic suite — 9–12.5 m
function diagnosticSuite () {
  const zFloor = ADAPTER_H + 9.3 * SCALE
  const parts  = []
  // CT scanner drum (large flattened torus approximation: cylinder with hole)
  const ctOuter = cylinder({ radius: 2.0 * SCALE, height: 0.7 * SCALE, segments: 32, center: [0, -1.5 * SCALE, zFloor + 0.35 * SCALE] })
  const ctHole  = cylinder({ radius: 0.9 * SCALE, height: 0.8 * SCALE, segments: 32, center: [0, -1.5 * SCALE, zFloor + 0.35 * SCALE] })
  parts.push(colorize([0.85, 0.85, 0.85, 1.0], subtract(ctOuter, ctHole)))
  // CT patient bed extending from scanner
  parts.push(block(0, -1.4 * SCALE, zFloor + 0.45 * SCALE, 0.45 * SCALE, 2.8 * SCALE, 0.55 * SCALE, 'whitesmoke'))
  // X-ray panel (flat rectangular slab on wall)
  parts.push(block(-3.8 * SCALE, -2.5 * SCALE, zFloor + 1.2 * SCALE, 0.15 * SCALE, 2.2 * SCALE, 1.8 * SCALE, 'darkslategray'))
  // X-ray arm (L-shaped tube)
  parts.push(block(-2.8 * SCALE, -2.5 * SCALE, zFloor + 2.1 * SCALE, 1.8 * SCALE, 0.12 * SCALE, 0.12 * SCALE, 'silver'))
  parts.push(colorize([1, 0.95, 0.85, 1],
    translate([-3.2 * SCALE, -2.5 * SCALE, zFloor + 1.9 * SCALE],
      cylinder({ radius: 0.2 * SCALE, height: 0.2 * SCALE, segments: 8, center: [0, 0, 0] })
    )
  ))
  // Ultrasound trolley
  parts.push(block(2.8 * SCALE, -2.8 * SCALE, zFloor + 0.7 * SCALE, 0.5 * SCALE, 0.6 * SCALE, 1.4 * SCALE, 'gainsboro'))
  parts.push(block(2.8 * SCALE, -2.55 * SCALE, zFloor + 1.4 * SCALE, 0.4 * SCALE, 0.3 * SCALE, 0.5 * SCALE, 'midnightblue'))
  return union(...parts)
}

// Recovery ward — 12.5–16 m
function recoveryWard () {
  const zFloor = ADAPTER_H + 12.8 * SCALE
  const parts  = []
  // 4 standard recovery beds (in 2 pairs)
  const bedPositions = [[-2.5, -2.0], [2.5, -2.0], [-2.5, -3.5], [2.5, -3.5]]
  for (const [bx, by] of bedPositions) {
    parts.push(block(bx * SCALE, by * SCALE, zFloor + 0.45 * SCALE, 0.9 * SCALE, 2.0 * SCALE, 0.9 * SCALE, 'ivory'))
    parts.push(block(bx * SCALE, (by - 0.8) * SCALE, zFloor + 0.95 * SCALE, 0.7 * SCALE, 0.45 * SCALE, 0.18 * SCALE, 'whitesmoke'))
    // IV pole
    parts.push(colorize(colorNameToRgb('silver'),
      translate([(bx + 0.55) * SCALE, by * SCALE, zFloor + 1.2 * SCALE],
        cylinder({ radius: 0.04 * SCALE, height: 1.5 * SCALE, segments: 6, center: [0, 0, 0] })
      )
    ))
    // Monitoring equipment slab
    parts.push(block((bx + 0.55) * SCALE, by * SCALE, zFloor + 0.55 * SCALE, 0.45 * SCALE, 0.4 * SCALE, 1.1 * SCALE, 'darkslategray'))
  }
  // 2 isolation cubicles (double-wall box with gap)
  for (const [ix, side] of [[1.5, -1], [-1.5, 1]]) {
    const iy = -3.8
    const innerW = 1.8 * SCALE, innerD = 1.6 * SCALE
    parts.push(colorize([0.3, 0.7, 1.0, 0.35],
      subtract(
        cuboid({ size: [innerW + 0.25 * SCALE, innerD + 0.25 * SCALE, 2.2 * SCALE],
                  center: [ix * SCALE, iy * SCALE, zFloor + 1.1 * SCALE] }),
        cuboid({ size: [innerW, innerD, 2.3 * SCALE],
                  center: [ix * SCALE, iy * SCALE, zFloor + 1.1 * SCALE] })
      )
    ))
  }
  return union(...parts)
}

// Pharmacy bay — 16–18 m
function pharmacyBay () {
  const zFloor = ADAPTER_H + 16.2 * SCALE
  const parts  = []
  // Long shelving wall (-Y side)
  for (let shelf = 0; shelf < 4; shelf++) {
    parts.push(block(0, -3.5 * SCALE, zFloor + (0.25 + shelf * 0.4) * SCALE, 6.0 * SCALE, 0.35 * SCALE, 0.1 * SCALE, 'beige'))
    // Small medicine boxes on each shelf
    for (let b = 0; b < 8; b++) {
      parts.push(block((-3.0 + b * 0.85) * SCALE, -3.35 * SCALE, zFloor + (0.35 + shelf * 0.4) * SCALE,
        0.3 * SCALE, 0.12 * SCALE, 0.15 * SCALE, b % 3 === 0 ? 'steelblue' : b % 3 === 1 ? 'mediumseagreen' : 'tomato'))
    }
  }
  // Refrigerated cabinet (cold drug storage)
  parts.push(block(-3.5 * SCALE, -2.8 * SCALE, zFloor + 0.75 * SCALE, 0.8 * SCALE, 0.65 * SCALE, 1.5 * SCALE, 'lightblue'))
  // Dispensary counter
  parts.push(block(0, -2.2 * SCALE, zFloor + 0.9 * SCALE / 2, 3.5 * SCALE, 0.6 * SCALE, 0.9 * SCALE, 'whitesmoke'))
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

function hospitalInterior () {
  return union(deckSlabs(), traumaBay(), surgicalSuite(), diagnosticSuite(), recoveryWard(), pharmacyBay(),
    humanFigure(-2.0 * SCALE, -1.5 * SCALE, ADAPTER_H + 2.0 * SCALE),
    humanFigure(2.0 * SCALE, 1.0 * SCALE, ADAPTER_H + 2.0 * SCALE),
  )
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
  return [habitatShell(), baseAdapter(), windows(), roofAccessories(), tubePorts()]
}

// ---------------------------------------------------------------------------
// Parameters
// ---------------------------------------------------------------------------
function getParameterDefinitions () {
  return [{
    name: 'mode', type: 'choice',
    values:   ['exterior', 'interior', 'descent'],
    captions: ['🌕 Exterior (surface)', '🏥 Interior cutaway', '🚀 Descent (nose on)'],
    initial:  'exterior',
    caption:  'Configuration',
  }]
}

function roofAccessories () {
  const Z_CROWN = 2155 // crown plate top (~21.55 m above ground)
  // Medical relay dish — larger than Starcare's because Starhospital handles
  // real-time surgical teleconsultation and high-resolution imaging transfer.
  const mastH = colorize([0.78, 0.80, 0.85, 1.0],
    translate([0, 0, Z_CROWN + 180],
      cylinder({ radius: 11, height: 360, segments: 8, center: [0,0,0] })))
  const focH  = translate([0, 0, Z_CROWN + 430],
    sphere({ radius: 18, segments: 12 }))
  const rimH  = translate([0, 0, Z_CROWN + 360],
    cylinder({ radius: 95, height: 12, segments: 28, center: [0,0,0] }))
  const dishH = colorize([0.88, 0.90, 0.92, 1.0], hull(focH, rimH))
  // Medevac landing guidance — lidar ranging array + coloured marker lights
  // to guide an automated hopper to a precision landing at the hospital.
  const lidarMast = colorize([0.90, 0.80, 0.20, 1.0],
    translate([85, 0, Z_CROWN + 60],
      cylinder({ radius: 6, height: 120, segments: 8, center: [0,0,0] })))
  const lidarHead = colorize([0.20, 0.70, 0.90, 1.0],
    translate([85, 0, Z_CROWN + 128],
      sphere({ radius: 20, segments: 10 })))
  return union(mastH, dishH, lidarMast, lidarHead)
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
      hospitalInterior(),
      hospitalStairways(),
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

/** Starhospital — ladders connecting triage → ward → surgical → intensive care */
function hospitalStairways () {
  const cx = 3.2 * SCALE
  const cy = -1.8 * SCALE
  return union(
    ladderSection(ADAPTER_H,                ADAPTER_H + 2.0 * SCALE,  cx, cy),
    ladderSection(ADAPTER_H + 2.0 * SCALE,  ADAPTER_H + 5.1 * SCALE,  cx, cy),
    ladderSection(ADAPTER_H + 5.1 * SCALE,  ADAPTER_H + 12.8 * SCALE, cx, cy),
    ladderSection(ADAPTER_H + 12.8 * SCALE, ADAPTER_H + 16.2 * SCALE, cx, cy),
  )
}

module.exports = { main, getParameterDefinitions }
