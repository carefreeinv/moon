/**
 * Starwater — water quality, filtration and distribution management module
 * OpenJSCAD V2 model, 1:10 scale (1 unit = 1 mm, model represents 1/10th of real size)
 *
 * Real-world dimensions (full scale):
 *   Body diameter:      ~9 m  (Starship-compatible)
 *   Body height:        ~18 m (same hull family as Starhome)
 *   Insulation wall:    slightly thicker — insulated water pipes on exterior
 *   Water pipe ports:   2 × large-bore (1.1 m dia) on +X face at base
 *   Condensate drain:   1 × small port on −X face at base
 *   Startube ports:     2 × side ports (±Y)
 *   Utility ports:      4 × base ports
 *   Roof accessories:   Quality sensor mast (3 m), 2 × vent stacks
 *   No portholes — utility / ISRU module; interior is fully automated
 *
 * Interior floor plan (bottom → top):
 *   Lower zone  (1–6 m):  Coarse sediment filter column + activated carbon column
 *   Mid zone    (6–12 m): Reverse-osmosis unit + UV lamp bank + 2 buffer tanks
 *   Upper zone  (12–17 m): Quality monitoring lab — instruments, sample archive,
 *                           control screen, work bench
 *
 * Modes:
 *   exterior — on lunar surface; sensor masts deployed on roof
 *   interior — Y+ half removed to expose three-zone floor plan
 *   descent  — nose lander attached for terminal landing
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
const BODY_WALL      = 0.18 * SCALE   // thicker — insulated pipe bundle on exterior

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

// Water pipe ports (large bore — water in/out on +X face)
const PIPE_R         = 0.55 * SCALE
const PIPE_DEPTH     = 0.6  * SCALE

// Nose lander
const ENG_R          = 0.38 * SCALE
const ENG_H          = 0.9  * SCALE
const ENG_RING_R     = NOSE_RADIUS * 0.55
const NUM_NOSE_ENG   = 3

const ROOF_H         = 2.5  * SCALE
const ROOF_FLAT_R    = 1.2  * SCALE
const STUB_R         = 0.10 * SCALE
const STUB_H         = 0.35 * SCALE
const STUB_RING_R    = ROOF_FLAT_R * 0.72
const NUM_STUBS      = 8

const NFIN_CHORD     = 1.8  * SCALE
const NFIN_H         = 3.5  * SCALE
const NFIN_T         = 0.1  * SCALE

// Small solar panels (auxiliary power; main power from Starpower)
const PANEL_W        = 0.5  * SCALE
const PANEL_L        = 4.0  * SCALE
const PANEL_H_SOL    = 3.5  * SCALE

// ---------------------------------------------------------------------------
// Exterior
// ---------------------------------------------------------------------------

function waterShell () {
  const outer = cylinder({ radius: BODY_RADIUS, height: BODY_HEIGHT, segments: 32,
                            center: [0, 0, BODY_HEIGHT / 2 + ADAPTER_H] })
  const inner = cylinder({ radius: BODY_RADIUS - BODY_WALL, height: BODY_HEIGHT + 1, segments: 32,
                            center: [0, 0, BODY_HEIGHT / 2 + ADAPTER_H] })
  return colorize(colorNameToRgb('lightsteelblue'), subtract(outer, inner))
}

function baseAdapter () {
  const outer = cylinder({ radius: ADAPTER_R_OUT, height: ADAPTER_H, segments: 32,
                            center: [0, 0, ADAPTER_H / 2] })
  const inner = cylinder({ radius: ADAPTER_R_IN,  height: ADAPTER_H + 1, segments: 32,
                            center: [0, 0, ADAPTER_H / 2] })
  return colorize(colorNameToRgb('dimgray'), subtract(outer, inner))
}

/** Large-bore water pipe port on +X face at base */
function waterPipePort (offsetY) {
  const z  = ADAPTER_H + 1.5 * SCALE
  const px = BODY_RADIUS + PIPE_DEPTH / 2
  return colorize(colorNameToRgb('steelblue'),
    translate([px, offsetY, z],
      rotate([0, Math.PI / 2, 0],
        cylinder({ radius: PIPE_R, height: PIPE_DEPTH, segments: 16, center: [0, 0, 0] })
      )
    )
  )
}

function waterPipePorts () {
  return union(waterPipePort(-0.9 * SCALE), waterPipePort(0.9 * SCALE))
}

/** Condensate return drain on −X face at base */
function condensateDrain () {
  const z  = ADAPTER_H + 0.5 * SCALE
  const px = -(BODY_RADIUS + PORT_DEPTH / 2)
  return colorize(colorNameToRgb('teal'),
    translate([px, 0, z],
      rotate([0, Math.PI / 2, 0],
        cylinder({ radius: 0.25 * SCALE, height: PORT_DEPTH, segments: 8, center: [0, 0, 0] })
      )
    )
  )
}

function tubePort (angleRad) {
  const px = (BODY_RADIUS + TUBE_PORT_DEPTH / 2) * Math.cos(angleRad)
  const py = (BODY_RADIUS + TUBE_PORT_DEPTH / 2) * Math.sin(angleRad)
  return colorize(colorNameToRgb('darkgray'),
    translate([px, py, 2.65 * SCALE],
      rotate([0, Math.PI / 2, angleRad],
        cylinder({ radius: TUBE_PORT_R, height: TUBE_PORT_DEPTH, segments: 16, center: [0, 0, 0] })
      )
    )
  )
}

function tubePorts () {
  return union(tubePort(Math.PI / 2), tubePort(3 * Math.PI / 2))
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

function solarPanel (sign) {
  return colorize(colorNameToRgb('navy'),
    translate([sign * (BODY_RADIUS + PANEL_W / 2),
               0, ADAPTER_H + BODY_HEIGHT * 0.65 + PANEL_H_SOL / 2],
      cuboid({ size: [PANEL_W, PANEL_L, PANEL_H_SOL] })
    )
  )
}

function solarPanels () { return union(solarPanel(1), solarPanel(-1)) }

function roofCap () {
  const zBase = ADAPTER_H + BODY_HEIGHT
  const diskH = 0.4 * SCALE
  return colorize(colorNameToRgb('lightsteelblue'),
    hull(
      cylinder({ radius: BODY_RADIUS, height: diskH, segments: 32,
                 center: [0, 0, zBase + diskH / 2] }),
      cylinder({ radius: ROOF_FLAT_R, height: diskH, segments: 32,
                 center: [0, 0, zBase + ROOF_H - diskH / 2] })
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
      return translate(
        [STUB_RING_R * Math.cos(angle), STUB_RING_R * Math.sin(angle), zPlate + STUB_H / 2],
        cylinder({ radius: STUB_R, height: STUB_H, segments: 8, center: [0, 0, 0] })
      )
    }))
  )
}

/** Roof accessories: water quality sensor mast + two vent stacks */
function sensorMasts () {
  const Z_CROWN = ADAPTER_H + BODY_HEIGHT + ROOF_H + 0.25 * SCALE
  const parts   = []
  // Main quality analyser mast
  parts.push(colorize(colorNameToRgb('silver'),
    translate([0, 0, Z_CROWN + 1.5 * SCALE],
      cylinder({ radius: 0.1 * SCALE, height: 3.0 * SCALE, segments: 8, center: [0, 0, 0] })
    )
  ))
  parts.push(colorize(colorNameToRgb('teal'),
    translate([0, 0, Z_CROWN + 3.1 * SCALE],
      sphere({ radius: 0.35 * SCALE, segments: 12 })
    )
  ))
  // Vent stack A (filter backwash exhaust)
  parts.push(colorize(colorNameToRgb('gray'),
    translate([-0.8 * SCALE, 0, Z_CROWN + 0.75 * SCALE],
      cylinder({ radius: 0.18 * SCALE, height: 1.5 * SCALE, segments: 10, center: [0, 0, 0] })
    )
  ))
  parts.push(colorize(colorNameToRgb('dimgray'),
    translate([-0.8 * SCALE, 0, Z_CROWN + 1.55 * SCALE],
      cylinder({ radiusBottom: 0.28 * SCALE, radiusTop: 0.18 * SCALE,
                 height: 0.2 * SCALE, segments: 10, center: [0, 0, 0] })
    )
  ))
  // Vent stack B (UV lamp cooling exhaust)
  parts.push(colorize(colorNameToRgb('gray'),
    translate([0.8 * SCALE, 0, Z_CROWN + 0.75 * SCALE],
      cylinder({ radius: 0.18 * SCALE, height: 1.5 * SCALE, segments: 10, center: [0, 0, 0] })
    )
  ))
  parts.push(colorize(colorNameToRgb('dimgray'),
    translate([0.8 * SCALE, 0, Z_CROWN + 1.55 * SCALE],
      cylinder({ radiusBottom: 0.28 * SCALE, radiusTop: 0.18 * SCALE,
                 height: 0.2 * SCALE, segments: 10, center: [0, 0, 0] })
    )
  ))
  return union(...parts)
}

// ---------------------------------------------------------------------------
// Interior
// ---------------------------------------------------------------------------

function block (x, y, z, sx, sy, sz, col) {
  return colorize(colorNameToRgb(col),
    translate([x, y, z], cuboid({ size: [sx, sy, sz] }))
  )
}

/** Coarse sediment filter column (lower zone, 1–6 m) */
function coarseFilterColumn () {
  const zFloor = ADAPTER_H + 1.0 * SCALE
  return colorize(colorNameToRgb('peru'),
    translate([1.2 * SCALE, -2.0 * SCALE, zFloor + 2.5 * SCALE],
      cylinder({ radius: 1.0 * SCALE, height: 5.0 * SCALE, segments: 16, center: [0, 0, 0] })
    )
  )
}

/** Activated carbon block filter column */
function carbonFilterColumn () {
  const zFloor = ADAPTER_H + 1.0 * SCALE
  return colorize(colorNameToRgb('saddlebrown'),
    translate([-1.2 * SCALE, -2.0 * SCALE, zFloor + 2.25 * SCALE],
      cylinder({ radius: 0.9 * SCALE, height: 4.5 * SCALE, segments: 16, center: [0, 0, 0] })
    )
  )
}

/** Feed pipe header connecting filter inputs */
function pipeHeader () {
  return colorize(colorNameToRgb('steelblue'),
    translate([0, -2.0 * SCALE, ADAPTER_H + 1.0 * SCALE + 5.2 * SCALE],
      cuboid({ size: [3.5 * SCALE, 0.2 * SCALE, 0.2 * SCALE] })
    )
  )
}

/** Reverse osmosis unit (mid zone, 6–9 m) */
function roUnit () {
  return colorize(colorNameToRgb('lightgray'),
    translate([0, -1.5 * SCALE, ADAPTER_H + 7.5 * SCALE],
      cuboid({ size: [3.5 * SCALE, 2.0 * SCALE, 3.0 * SCALE] })
    )
  )
}

/** UV sterilisation lamp bank (mid zone) */
function uvLamps () {
  const zFloor = ADAPTER_H + 7.0 * SCALE
  const parts  = []
  for (let i = 0; i < 3; i++) {
    parts.push(colorize([0.8, 0.9, 1.0, 1.0],
      translate([(-1.0 + i * 1.0) * SCALE, 1.5 * SCALE, zFloor + 2.0 * SCALE],
        cylinder({ radius: 0.12 * SCALE, height: 2.4 * SCALE, segments: 8, center: [0, 0, 0] })
      )
    ))
  }
  return union(...parts)
}

/** Two cylindrical buffer tanks (mid zone) */
function bufferTanks () {
  const zFloor = ADAPTER_H + 7.5 * SCALE
  return colorize(colorNameToRgb('lightblue'),
    union(
      translate([ 2.5 * SCALE, 0, zFloor + 1.5 * SCALE],
        cylinder({ radius: 1.2 * SCALE, height: 3.0 * SCALE, segments: 16, center: [0, 0, 0] })
      ),
      translate([-2.5 * SCALE, 0, zFloor + 1.5 * SCALE],
        cylinder({ radius: 1.2 * SCALE, height: 3.0 * SCALE, segments: 16, center: [0, 0, 0] })
      )
    )
  )
}

/** Quality monitoring lab (upper zone, 12–17 m) */
function qualityLab () {
  const zFloor = ADAPTER_H + 13.0 * SCALE
  const parts  = []
  // Work bench
  parts.push(block(0, -2.5 * SCALE, zFloor + 0.85 * SCALE,
    5.0 * SCALE, 0.6 * SCALE, 0.85 * SCALE, 'burlywood'))
  // Analysis instruments: spectrometer, turbidimeter, pH meter
  parts.push(block(-1.5 * SCALE, -2.5 * SCALE, zFloor + 1.2 * SCALE,
    0.8 * SCALE, 0.55 * SCALE, 0.35 * SCALE, 'darkgray'))
  parts.push(block( 0.2 * SCALE, -2.5 * SCALE, zFloor + 1.2 * SCALE,
    0.6 * SCALE, 0.55 * SCALE, 0.35 * SCALE, 'dimgray'))
  parts.push(block( 1.5 * SCALE, -2.5 * SCALE, zFloor + 1.2 * SCALE,
    0.4 * SCALE, 0.55 * SCALE, 0.55 * SCALE, 'black'))
  // Control / display screen panel
  parts.push(block(0, 2.5 * SCALE, zFloor + 1.5 * SCALE,
    4.0 * SCALE, 0.08 * SCALE, 2.0 * SCALE, 'black'))
  // Sample archive shelf (labelled vials)
  parts.push(block(3.0 * SCALE, 0, zFloor + 1.5 * SCALE,
    0.2 * SCALE, 4.0 * SCALE, 2.0 * SCALE, 'lightgray'))
  return union(...parts)
}

function humanFigure (cx, cy, zFloor) {
  const body = colorize([0.80, 0.65, 0.55, 1.0],
    cylinder({ radius: 0.22 * SCALE, height: 1.45 * SCALE, segments: 8,
               center: [cx, cy, zFloor + 0.725 * SCALE] }))
  const head = colorize([0.80, 0.65, 0.55, 1.0],
    sphere({ radius: 0.18 * SCALE, segments: 8,
             center: [cx, cy, zFloor + 1.63 * SCALE] }))
  return union(body, head)
}

function waterInterior () {
  return union(
    coarseFilterColumn(), carbonFilterColumn(), pipeHeader(),
    roUnit(), uvLamps(), bufferTanks(),
    qualityLab(),
    humanFigure(0, 1.5 * SCALE, ADAPTER_H + 13.0 * SCALE),
  )
}

// ---------------------------------------------------------------------------
// Nose lander
// ---------------------------------------------------------------------------

function noseLanderBody (zBase) {
  const shell = subtract(
    cylinder({ radius: NOSE_RADIUS, height: NOSE_HEIGHT, segments: 32,
               center: [0, 0, zBase + NOSE_HEIGHT / 2] }),
    cylinder({ radius: NOSE_RADIUS - NOSE_WALL, height: NOSE_HEIGHT + 1, segments: 32,
               center: [0, 0, zBase + NOSE_HEIGHT / 2] })
  )
  const domeTop = zBase + NOSE_HEIGHT
  const dome = subtract(
    sphere({ radius: DOME_RADIUS, segments: 24, center: [0, 0, domeTop] }),
    cylinder({ radius: DOME_RADIUS + 1, height: DOME_RADIUS * 2 + 2, segments: 24,
               center: [0, 0, domeTop - (DOME_RADIUS + 1)] })
  )
  return colorize(colorNameToRgb('whitesmoke'), union(shell, dome))
}

function separationCollar (z) {
  return colorize(colorNameToRgb('orange'),
    subtract(
      cylinder({ radius: COLLAR_R_OUT, height: COLLAR_H, segments: 32,
                 center: [0, 0, z + COLLAR_H / 2] }),
      cylinder({ radius: COLLAR_R_IN,  height: COLLAR_H + 1, segments: 32,
                 center: [0, 0, z + COLLAR_H / 2] })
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
// Cutaway mask (removes +Y half)
// ---------------------------------------------------------------------------
function cutawayMask () {
  return cuboid({
    size:   [BODY_RADIUS * 2 + 2, BODY_RADIUS + 2, BODY_HEIGHT + ADAPTER_H * 2 + 4],
    center: [0, (BODY_RADIUS + 2) / 2 + 0.01, (BODY_HEIGHT + ADAPTER_H * 2) / 2],
  })
}

function exteriorParts () {
  return [
    waterShell(), baseAdapter(),
    waterPipePorts(), condensateDrain(),
    utilityPorts(), tubePorts(), solarPanels(),
  ]
}

// ---------------------------------------------------------------------------
// Parameters
// ---------------------------------------------------------------------------
function getParameterDefinitions () {
  return [{
    name: 'mode', type: 'choice',
    values:   ['exterior', 'interior', 'descent'],
    captions: ['🌕 Exterior (surface)', '💧 Interior cutaway', '🚀 Descent (nose on)'],
    initial:  'exterior',
    caption:  'Configuration',
  }]
}

function main (params) {
  const mode = params?.mode ?? 'exterior'

  if (mode === 'exterior') {
    return [...exteriorParts(), roofCap(), roofCrownPlate(), sensorMasts(), attachmentStubs()]
  }

  if (mode === 'interior') {
    const mask = cutawayMask()
    return [
      colorize(colorNameToRgb('lightsteelblue'), subtract(waterShell(), mask)),
      colorize(colorNameToRgb('dimgray'),         subtract(baseAdapter(), mask)),
      waterPipePorts(), tubePorts(), roofCap(), sensorMasts(),
      waterInterior(),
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

module.exports = { main, getParameterDefinitions }
