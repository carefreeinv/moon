/**
 * Starlab — geological and life-sciences laboratory module (Starboost Stage 3)
 * OpenJSCAD V2 model, 1:10 scale
 *
 * Exterior identical to Starhome family (9 m diameter, 18 m body).
 *
 * Interior floor plan (bottom → top):
 *   Main lab bench level (~2–7 m): 6 benches in two rows of 3 (L-shaped ends),
 *                                  fume hood alcoves, gas manifold rack
 *   Clean room (~7–10 m): positive-pressure double-wall box with airlock foyer,
 *                         optical bench table inside
 *   Sample archive (~10–13 m): core-tube rack columns (cylindrical sample tubes),
 *                              data-logging terminal wall
 *   Instrumentation (~13–17 m): SEM column (cylinder + sphere head),
 *                               XRF cabinet, powder diffractometer gantry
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
// Shared exterior geometry (identical boilerplate)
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
    const z = ADAPTER_H + BODY_HEIGHT * (0.25 + r * 0.16)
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

function tubePorts () { return union(tubePort(0), tubePort(Math.PI)) }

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
// Interior — lab floor plan
// ---------------------------------------------------------------------------

function block (x, y, z, sx, sy, sz, col) {
  return colorize(colorNameToRgb(col),
    translate([x, y, z], cuboid({ size: [sx, sy, sz] }))
  )
}

// Deck slabs — 3 levels
function deckSlabs () {
  const heights = [7.0, 10.0, 13.0]
  return union(...heights.map(h => {
    const z = ADAPTER_H + h * SCALE
    const slab = subtract(
      cylinder({ radius: BODY_RADIUS - BODY_WALL, height: 0.2 * SCALE, segments: 32, center: [0, 0, z] }),
      cylinder({ radius: 0.5 * SCALE,             height: 0.22 * SCALE, segments: 16, center: [0, 0, z] })
    )
    return colorize(colorNameToRgb('lightgray'), slab)
  }))
}

// Main lab benches — 6 units in two rows of 3
function labBenches () {
  const zFloor = ADAPTER_H + 2.0 * SCALE
  const parts  = []
  // Row A: along -Y side, 3 benches
  const rowAY = -2.0 * SCALE
  for (let i = 0; i < 3; i++) {
    const bx = (-2.8 + i * 2.8) * SCALE
    // Surface slab
    parts.push(block(bx, rowAY, zFloor + 0.9 * SCALE, 2.2 * SCALE, 0.7 * SCALE, 0.09 * SCALE, 'lightgray'))
    // Cabinet below
    parts.push(block(bx, rowAY, zFloor + 0.43 * SCALE, 2.2 * SCALE, 0.7 * SCALE, 0.85 * SCALE, 'ivory'))
    // Equipment on bench
    const equip = i === 0 ? 'petrographic unit' : i === 1 ? 'mixer' : 'digital balance'
    parts.push(block(bx + 0.6 * SCALE, rowAY, zFloor + 0.99 * SCALE, 0.6 * SCALE, 0.5 * SCALE, 0.45 * SCALE, 'steelblue'))
  }
  // Row B: along +X side, 3 benches (partially visible through cutaway at y≤0)
  for (let i = 0; i < 3; i++) {
    const by = (-3.5 + i * 1.6) * SCALE
    parts.push(block(-3.5 * SCALE, by, zFloor + 0.9 * SCALE, 0.7 * SCALE, 1.4 * SCALE, 0.09 * SCALE, 'lightgray'))
    parts.push(block(-3.5 * SCALE, by, zFloor + 0.43 * SCALE, 0.7 * SCALE, 1.4 * SCALE, 0.85 * SCALE, 'ivory'))
  }
  // Fume hood alcove (-Y end)
  parts.push(block(0, -3.9 * SCALE, zFloor + 1.2 * SCALE, 2.5 * SCALE, 0.3 * SCALE, 2.0 * SCALE, 'whitesmoke'))
  parts.push(block(0, -3.75 * SCALE, zFloor + 0.9 * SCALE, 2.4 * SCALE, 0.0 * SCALE, 0.09 * SCALE, 'lightgray'))
  // Gas manifold rack (wall-mounted)
  parts.push(block(3.8 * SCALE, -1.5 * SCALE, zFloor + 1.5 * SCALE, 0.15 * SCALE, 2.5 * SCALE, 2.0 * SCALE, 'silver'))
  for (let v = 0; v < 5; v++) {
    parts.push(colorize(colorNameToRgb('tomato'),
      translate([3.75 * SCALE, (-2.5 + v * 0.5) * SCALE, zFloor + 0.8 * SCALE],
        cylinder({ radius: 0.08 * SCALE, height: 0.5 * SCALE, segments: 6, center: [0, 0, 0] })
      )
    ))
  }
  return union(...parts)
}

// Clean room — positive pressure double-wall box ~7–10 m
function cleanRoom () {
  const zFloor = ADAPTER_H + 7.3 * SCALE
  const parts  = []
  const ow = 3.0 * SCALE, od = 3.5 * SCALE, oh = 2.8 * SCALE
  const iw = 2.6 * SCALE, id = 3.1 * SCALE
  // Double wall (outer box minus inner box — visible as hollow frame in cutaway)
  const outerBox = cuboid({ size: [ow, od, oh], center: [-0.5 * SCALE, -2.5 * SCALE, zFloor + oh / 2] })
  const innerBox = cuboid({ size: [iw, id, oh + 0.1 * SCALE], center: [-0.5 * SCALE, -2.5 * SCALE, zFloor + oh / 2] })
  parts.push(colorize([0.85, 0.92, 1.0, 0.55], subtract(outerBox, innerBox)))
  // Airlock foyer partition (thin slab)
  parts.push(block(-0.5 * SCALE, -1.35 * SCALE, zFloor + 1.4 * SCALE, iw, 0.1 * SCALE, oh, 'lightblue'))
  // Optical bench table inside clean room
  parts.push(block(-0.5 * SCALE, -2.8 * SCALE, zFloor + 0.8 * SCALE, 2.0 * SCALE, 2.0 * SCALE, 0.15 * SCALE, 'whitesmoke'))
  // HEPA filter unit above
  parts.push(block(-0.5 * SCALE, -2.5 * SCALE, zFloor + 2.65 * SCALE, 2.2 * SCALE, 2.8 * SCALE, 0.2 * SCALE, 'gainsboro'))
  return union(...parts)
}

// Sample archive — core tube rack columns
function sampleArchive () {
  const zFloor = ADAPTER_H + 10.3 * SCALE
  const parts  = []
  // 3 rack columns, each with 5 core tubes
  for (let col = 0; col < 3; col++) {
    const rx = (-2.5 + col * 2.5) * SCALE
    // Rack frame
    parts.push(block(rx, -3.0 * SCALE, zFloor + 1.2 * SCALE, 0.15 * SCALE, 0.15 * SCALE, 2.4 * SCALE, 'silver'))
    parts.push(block(rx, -2.0 * SCALE, zFloor + 1.2 * SCALE, 0.15 * SCALE, 0.15 * SCALE, 2.4 * SCALE, 'silver'))
    // Core tubes (horizontal cylinders in the rack)
    for (let t = 0; t < 5; t++) {
      const cz = zFloor + (0.35 + t * 0.45) * SCALE
      parts.push(colorize(colorNameToRgb('peru'),
        translate([rx, -2.5 * SCALE, cz],
          rotate([Math.PI / 2, 0, 0],
            cylinder({ radius: 0.08 * SCALE, height: 1.1 * SCALE, segments: 8, center: [0, 0, 0] })
          )
        )
      ))
    }
  }
  // Data-logging terminal wall
  parts.push(block(3.5 * SCALE, -2.5 * SCALE, zFloor + 1.2 * SCALE, 0.15 * SCALE, 3.0 * SCALE, 2.0 * SCALE, 'darkslategray'))
  parts.push(block(3.5 * SCALE, -2.5 * SCALE, zFloor + 1.5 * SCALE, 0.08 * SCALE, 2.5 * SCALE, 1.2 * SCALE, 'midnightblue'))
  return union(...parts)
}

// Instrument zone — SEM, XRF, diffractometer
function instrumentZone () {
  const zFloor = ADAPTER_H + 13.3 * SCALE
  const parts  = []
  // SEM: column (cylinder) + rounded head (sphere)
  parts.push(colorize([0.4, 0.4, 0.45, 1.0],
    translate([-2.0 * SCALE, -2.5 * SCALE, zFloor + 1.3 * SCALE],
      cylinder({ radius: 0.35 * SCALE, height: 2.6 * SCALE, segments: 16, center: [0, 0, 0] })
    )
  ))
  parts.push(colorize([0.5, 0.5, 0.55, 1.0],
    translate([-2.0 * SCALE, -2.5 * SCALE, zFloor + 2.8 * SCALE],
      sphere({ radius: 0.55 * SCALE, segments: 16, center: [0, 0, 0] })
    )
  ))
  // SEM sample stage platform
  parts.push(block(-2.0 * SCALE, -2.5 * SCALE, zFloor + 0.15 * SCALE, 0.8 * SCALE, 0.8 * SCALE, 0.3 * SCALE, 'dimgray'))
  // XRF cabinet
  parts.push(block(2.0 * SCALE, -2.5 * SCALE, zFloor + 0.75 * SCALE, 0.9 * SCALE, 0.8 * SCALE, 1.5 * SCALE, 'lightgray'))
  parts.push(block(2.0 * SCALE, -2.12 * SCALE, zFloor + 1.1 * SCALE, 0.75 * SCALE, 0.06 * SCALE, 0.5 * SCALE, 'midnightblue'))
  // Powder diffractometer gantry (two vertical posts + crossbeam)
  for (const gx of [-1.2, 1.2]) {
    parts.push(colorize(colorNameToRgb('silver'),
      translate([gx * SCALE, -3.5 * SCALE, zFloor + 1.2 * SCALE],
        cylinder({ radius: 0.12 * SCALE, height: 2.5 * SCALE, segments: 8, center: [0, 0, 0] })
      )
    ))
  }
  parts.push(block(0, -3.5 * SCALE, zFloor + 2.45 * SCALE, 2.5 * SCALE, 0.12 * SCALE, 0.12 * SCALE, 'silver'))
  // Detector arm (angled cuboid approximation)
  parts.push(block(-0.5 * SCALE, -3.5 * SCALE, zFloor + 2.1 * SCALE, 1.0 * SCALE, 0.1 * SCALE, 0.1 * SCALE, 'tomato'))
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

function labInterior () {
  return union(deckSlabs(), labBenches(), cleanRoom(), sampleArchive(), instrumentZone(),
    humanFigure(-1.5 * SCALE, -2.0 * SCALE, ADAPTER_H + 2.0 * SCALE),
    humanFigure(2.5 * SCALE, 0.5 * SCALE, ADAPTER_H + 2.0 * SCALE),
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
    captions: ['🌕 Exterior (surface)', '🔬 Interior cutaway', '🚀 Descent (nose on)'],
    initial:  'exterior',
    caption:  'Configuration',
  }]
}

function roofAccessories () {
  const Z_CROWN = 2155 // crown plate top (~21.55 m above ground)
  // Optical telescope — for geological survey mapping, transient event
  // monitoring, and navigation star tracking.  Tube pivots on a single axis.
  const scopeTube = colorize([0.30, 0.32, 0.38, 1.0],
    translate([-40, 0, Z_CROWN + 250],
      cylinder({ radius: 18, height: 400, segments: 14, center: [0,0,0] })))
  const scopeFront = colorize([0.20, 0.22, 0.30, 1.0],
    translate([-40, 0, Z_CROWN + 455],
      cylinder({ radius: 20, height: 20, segments: 14, center: [0,0,0] })))
  const scopeMount = colorize([0.55, 0.58, 0.62, 1.0],
    translate([-40, 0, Z_CROWN + 55],
      cylinder({ radius: 28, height: 40, segments: 12, center: [0,0,0] })))

  // Spectrometer arm — extends radially from crown for unobstructed FOV.
  const specArm = colorize([0.65, 0.68, 0.72, 1.0],
    translate([40, 40, Z_CROWN + 80],
      cylinder({ radius: 10, height: 180, segments: 8, center: [0,0,0] })))
  const specHead = colorize([0.20, 0.40, 0.65, 1.0],
    translate([40, 40, Z_CROWN + 178],
      sphere({ radius: 22, segments: 12 })))

  // Weather / radiation station mast
  const wxMast = colorize([0.78, 0.80, 0.84, 1.0],
    translate([0, -80, Z_CROWN + 160],
      cylinder({ radius: 5, height: 320, segments: 8, center: [0,0,0] })))
  const wxHead = colorize([0.80, 0.35, 0.20, 1.0],
    translate([0, -80, Z_CROWN + 325],
      sphere({ radius: 18, segments: 10 })))
  return union(scopeTube, scopeFront, scopeMount, specArm, specHead, wxMast, wxHead)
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
      labInterior(),
      labStairways(),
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

/** Starlab — ladders connecting sample prep → chemistry → biology → clean room */
function labStairways () {
  const cx = 3.2 * SCALE
  const cy = -1.8 * SCALE
  return union(
    ladderSection(ADAPTER_H,                ADAPTER_H + 2.0 * SCALE,  cx, cy),
    ladderSection(ADAPTER_H + 2.0 * SCALE,  ADAPTER_H + 7.3 * SCALE,  cx, cy),
    ladderSection(ADAPTER_H + 7.3 * SCALE,  ADAPTER_H + 10.3 * SCALE, cx, cy),
    ladderSection(ADAPTER_H + 10.3 * SCALE, ADAPTER_H + 13.3 * SCALE, cx, cy),
  )
}

module.exports = { main, getParameterDefinitions }
