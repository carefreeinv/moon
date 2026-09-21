/**
 * Staroffice — command, coordination, and professional workspace module (Starboost Stage 3)
 * OpenJSCAD V2 model, 1:10 scale
 *
 * Exterior identical to Starcafe / Starhome family:
 *   Body diameter:      ~9 m
 *   Habitat body height:~18 m
 *
 * Interior floor plan (viewed in 'interior' mode):
 *   Lower zone  (~3–8 m):  Mission Operations Centre — display wall + operator consoles
 *   Mid zone    (~8–13 m): Workroom — 8 workstations + collab table + whiteboards
 *   Upper zone  (~13–18 m): Communications and server bay — 4 server rack columns
 *
 * Modes:
 *   exterior — surface configuration; roof cap in place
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
const PANEL_H        = 3.0  * SCALE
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
  const inner = cylinder({ radius: ADAPTER_R_IN, height: ADAPTER_H + 1, segments: 32,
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
    translate([sign * (BODY_RADIUS + PANEL_W / 2), 0, ADAPTER_H + BODY_HEIGHT * 0.55 + PANEL_H / 2],
      cuboid({ size: [PANEL_W, PANEL_L, PANEL_H] })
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
// Nose lander (descent mode)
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
// Interior — Staroffice floor plan
// ---------------------------------------------------------------------------

function deckSlab (zHeight) {
  return colorize(colorNameToRgb('lightslategray'),
    cylinder({ radius: BODY_RADIUS - BODY_WALL - 0.02 * SCALE,
               height: 0.2 * SCALE, segments: 32, center: [0, 0, zHeight] })
  )
}

function block (x, y, z, sx, sy, sz, col) {
  return colorize(colorNameToRgb(col),
    translate([x, y, z], cuboid({ size: [sx, sy, sz] }))
  )
}

// Mission Operations Centre — lower zone (~3–7 m)
function moc () {
  const zFloor = ADAPTER_H + 3.0 * SCALE
  const parts  = []
  // Curved display wall: 6 tall thin panels arranged in slight arc facing -X wall
  for (let i = 0; i < 6; i++) {
    const spread = (i - 2.5) * 0.7 * SCALE
    const depth  = Math.abs(i - 2.5) * 0.08 * SCALE  // arc bow
    parts.push(block(-3.8*SCALE + depth, spread, zFloor + 1.5*SCALE,
      0.12*SCALE, 0.65*SCALE, 2.8*SCALE, 'royalblue'))
  }
  // 2 operator consoles (L-shaped: two cuboids each)
  for (let s of [-1, 1]) {
    // main desk surface
    parts.push(block(-2.8*SCALE, s * 1.2*SCALE, zFloor + 0.75*SCALE, 1.5*SCALE, 0.7*SCALE, 0.08*SCALE, 'darkslategray'))
    // side return
    parts.push(block(-2.2*SCALE, s * 1.6*SCALE, zFloor + 0.75*SCALE, 0.6*SCALE, 0.7*SCALE, 0.08*SCALE, 'darkslategray'))
    // monitor
    parts.push(block(-2.8*SCALE, s * 1.2*SCALE, zFloor + 1.2*SCALE, 0.08*SCALE, 0.6*SCALE, 0.4*SCALE, 'midnightblue'))
  }
  return union(...parts)
}

// Workroom — mid zone (~8–12 m)
function workroom () {
  const zFloor = ADAPTER_H + 8.0 * SCALE
  const parts  = []
  // 2 rows × 4 workstations
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      const tx = (-2.5 + col * 1.5) * SCALE
      const ty = (row === 0 ? -2.0 : 2.0) * SCALE
      // Desk top
      parts.push(block(tx, ty, zFloor + 0.78*SCALE, 1.2*SCALE, 0.7*SCALE, 0.06*SCALE, 'dimgray'))
      // Monitor
      parts.push(block(tx, ty, zFloor + 1.2*SCALE, 0.06*SCALE, 0.55*SCALE, 0.38*SCALE, 'slategray'))
    }
  }
  // Central collaboration table
  parts.push(block(0, 0, zFloor + 0.75*SCALE, 3.0*SCALE, 1.5*SCALE, 0.08*SCALE, 'saddlebrown'))
  // Two whiteboard wall panels (-X side)
  parts.push(block(-3.8*SCALE, -1.5*SCALE, zFloor + 1.5*SCALE, 0.08*SCALE, 1.8*SCALE, 1.5*SCALE, 'white'))
  parts.push(block(-3.8*SCALE,  1.5*SCALE, zFloor + 1.5*SCALE, 0.08*SCALE, 1.8*SCALE, 1.5*SCALE, 'white'))
  return union(...parts)
}

// Server and communications bay — upper zone (~13–17 m)
function serverBay () {
  const zFloor = ADAPTER_H + 13.0 * SCALE
  const parts  = []
  // 4 server rack columns 0.6 × 0.9 × 2.2 m
  for (let i = 0; i < 4; i++) {
    const tx = (-2.0 + i * 1.3) * SCALE
    const outer = translate([tx, 3.2*SCALE, zFloor + 1.1*SCALE],
      cuboid({ size: [0.6*SCALE, 0.9*SCALE, 2.2*SCALE] })
    )
    const inner = translate([tx, 3.2*SCALE, zFloor + 1.1*SCALE],
      cuboid({ size: [0.5*SCALE, 0.7*SCALE, 2.1*SCALE] })
    )
    parts.push(colorize(colorNameToRgb('black'), subtract(outer, inner)))
    // A few small indicator lights (decorative cylinders)
    parts.push(colorize([0, 1, 0, 1],
      translate([tx - 0.25*SCALE, 2.76*SCALE, zFloor + 1.9*SCALE],
        cylinder({ radius: 0.04*SCALE, height: 0.04*SCALE, segments: 6, center: [0, 0, 0] })
      )
    ))
  }
  // High-gain antenna feed electronics box
  parts.push(block(0, 3.5*SCALE, zFloor + 0.45*SCALE, 2.0*SCALE, 0.8*SCALE, 0.9*SCALE, 'darkgray'))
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

function officeInterior () {
  return union(
    deckSlab(ADAPTER_H + 3.0 * SCALE),
    deckSlab(ADAPTER_H + 8.0 * SCALE),
    deckSlab(ADAPTER_H + 13.0 * SCALE),
    moc(),
    workroom(),
    serverBay(),
    humanFigure(-2.0 * SCALE, -1.0 * SCALE, ADAPTER_H + 3.0 * SCALE),
    humanFigure(2.0 * SCALE, 1.5 * SCALE, ADAPTER_H + 3.0 * SCALE),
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

// ---------------------------------------------------------------------------
// Assembly
// ---------------------------------------------------------------------------

function exteriorParts () {
  return [
    habitatShell(),
    baseAdapter(),
    windows(),
    roofAccessories(),
    tubePorts(),
  ]
}

// ---------------------------------------------------------------------------
// Parameters
// ---------------------------------------------------------------------------
function getParameterDefinitions () {
  return [
    {
      name:     'mode',
      type:     'choice',
      values:   ['exterior', 'interior', 'descent'],
      captions: [
        '🌕 Exterior (surface)',
        '🖥️ Interior cutaway',
        '🚀 Descent (nose on)',
      ],
      initial:  'exterior',
      caption:  'Configuration',
    },
  ]
}

function roofAccessories () {
  const Z_CROWN = 2155 // crown plate top (~21.55 m above ground)
  // Primary relay dish — Staroffice is the communication hub for the base;
  // this dish handles Earth uplink, inter-base relay, and deep-space timing.
  const mastMain = colorize([0.72, 0.76, 0.80, 1.0],
    translate([0, 0, Z_CROWN + 220],
      cylinder({ radius: 13, height: 440, segments: 8, center: [0,0,0] })))
  const mainFoc  = translate([0, 0, Z_CROWN + 510],
    sphere({ radius: 22, segments: 12 }))
  const mainRim  = translate([0, 0, Z_CROWN + 420],
    cylinder({ radius: 100, height: 14, segments: 32, center: [0,0,0] }))
  const mainDish = colorize([0.88, 0.90, 0.93, 1.0], hull(mainFoc, mainRim))

  // Antenna farm — four short whip antennas for VHF/UHF local comms
  const whips = [0, 1, 2, 3].map(i => {
    const a = i * Math.PI / 2
    const wx = 85 * Math.cos(a)
    const wy = 85 * Math.sin(a)
    return colorize([0.78, 0.80, 0.84, 1.0],
      translate([wx, wy, Z_CROWN + 60],
        cylinder({ radius: 3, height: 180, segments: 6, center: [0,0,0] })))
  })
  return union(mastMain, mainDish, ...whips)
}

function main (params) {
  const mode = params?.mode ?? 'exterior'

  if (mode === 'exterior') {
    return [
      ...exteriorParts(),
      roofCap(),
      roofCrownPlate(),
      attachmentStubs(),
    ]
  }

  if (mode === 'interior') {
    const mask     = cutawayMask()
    const cutShell   = subtract(habitatShell(), mask)
    const cutAdapter = subtract(baseAdapter(), mask)
    return [
      colorize(colorNameToRgb('gainsboro'), cutShell),
      colorize(colorNameToRgb('dimgray'), cutAdapter),
      windows(),
      roofCap(),
      officeInterior(),
      officeStairways(),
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

/** Staroffice — ladders connecting records → workstations → command deck */
function officeStairways () {
  const cx = 3.2 * SCALE
  const cy = -1.8 * SCALE
  return union(
    ladderSection(ADAPTER_H,               ADAPTER_H + 3.0 * SCALE,  cx, cy),
    ladderSection(ADAPTER_H + 3.0 * SCALE, ADAPTER_H + 8.0 * SCALE,  cx, cy),
    ladderSection(ADAPTER_H + 8.0 * SCALE, ADAPTER_H + 13.0 * SCALE, cx, cy),
  )
}

module.exports = { main, getParameterDefinitions }
