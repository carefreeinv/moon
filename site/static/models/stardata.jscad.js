/**
 * Stardata — IT and communications hub module (Starboost Stage 3)
 * OpenJSCAD V2 model, 1:10 scale
 *
 * Exterior: identical Starhome-family 9 m cylinder.
 * Few windows — thermal and radiation hardening priority over views.
 *
 * Interior floor plan (bottom → top):
 *   Ops console deck (~2–5 m):
 *     Curved ops console with 5-monitor arc
 *     NOC status wall (lit panel grid)
 *     Comms rack column (Earth uplink / inter-base laser relay)
 *   Compute cluster (~5–10 m):
 *     4 rows of 3 server towers (rad-hard CPUs + FPGA blades)
 *     Cold-plate heat exchanger pair (large horizontal cylinders)
 *     Power conditioning rack pair (battery + UPS cabinets)
 *   Storage array (~10–14 m):
 *     Dense NVMe shelf racks (2 columns × 4 shelves)
 *     Tape archive mechanical arm + cartridge wall
 *   Network core (~14–18 m):
 *     Central switching chassis (wide flat slab)
 *     Fibre patch panel wall
 *     Maintenance bench + workstation
 *
 * Modes: exterior · interior (cutaway) · descent
 */

const jscad = require('@jscad/modeling')
const { union, subtract }                     = jscad.booleans
const { hull }                                = jscad.hulls
const { cylinder, cuboid, sphere }            = jscad.primitives
const { translate, rotate, rotateZ }          = jscad.transforms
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
const WIN_R          = 0.18 * SCALE  // very small windows on IT module
const WIN_DEPTH      = BODY_WALL + 0.01 * SCALE
const PANEL_W        = 0.5  * SCALE
const PANEL_L        = 4.5  * SCALE
const PANEL_H_SOL    = 4.0  * SCALE  // extra panels — data centre power draw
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

function windows () {
  // Only 4 small utility windows, upper zone only
  const parts = []
  const z = ADAPTER_H + BODY_HEIGHT * 0.18
  for (let c = 0; c < 4; c++) {
    const angle = (c / 4) * Math.PI * 2
    parts.push(colorize([0.5, 0.75, 1.0, 1.0],
      translate([BODY_RADIUS * Math.cos(angle), BODY_RADIUS * Math.sin(angle), z],
        rotate([0, Math.PI / 2, angle],
          cylinder({ radius: WIN_R, height: WIN_DEPTH, segments: 12, center: [0, 0, 0] })
        )
      )
    ))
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

function solarPanels () {
  return union(...[-1, 1].map(sign =>
    colorize(colorNameToRgb('navy'),
      translate([sign * (BODY_RADIUS + PANEL_W / 2), 0, ADAPTER_H + BODY_HEIGHT * 0.5 + PANEL_H_SOL / 2],
        cuboid({ size: [PANEL_W, PANEL_L, PANEL_H_SOL] })
      )
    )
  ))
}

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
// Ops console deck (2–5 m)
// ---------------------------------------------------------------------------

function opsConsole () {
  const zFloor = ADAPTER_H + 2.0 * SCALE
  const parts  = []
  // Curved console arc (approximated as 5 cuboids arranged in an arc)
  for (let s = -2; s <= 2; s++) {
    const angle = (s / 6) * Math.PI
    const cx = Math.sin(angle) * 2.8 * SCALE
    const cy = (-2.8 + Math.cos(angle) * 0.8) * SCALE
    parts.push(block(cx, cy, zFloor + 0.75 * SCALE, 1.1 * SCALE, 0.55 * SCALE, 0.9 * SCALE, 'darkslategray'))
    // Monitor (thin slab angled back)
    parts.push(block(cx, cy - 0.22 * SCALE, zFloor + 1.1 * SCALE, 0.06 * SCALE, 0.75 * SCALE, 0.5 * SCALE, 'midnightblue'))
  }
  // NOC status wall (lit panel grid behind console, at -Y end)
  parts.push(block(0, -4.0 * SCALE, zFloor + 1.8 * SCALE, 7.5 * SCALE, 0.15 * SCALE, 2.5 * SCALE, 'darkslategray'))
  // Status indicator rows (green/amber LED tiles)
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 10; col++) {
      const ledCol = (row + col) % 5 === 0 ? [1, 0.6, 0, 1] : [0.1, 0.9, 0.2, 1]
      parts.push(colorize(ledCol,
        translate([(-4.5 + col * 1.0) * SCALE, -3.92 * SCALE, zFloor + (0.85 + row * 0.75) * SCALE],
          cuboid({ size: [0.7 * SCALE, 0.06 * SCALE, 0.45 * SCALE] })
        )
      ))
    }
  }
  // Comms rack column (Earth uplink / laser relay)
  parts.push(block(-4.0 * SCALE, -2.0 * SCALE, zFloor + 1.5 * SCALE, 0.7 * SCALE, 0.8 * SCALE, 3.0 * SCALE, 'black'))
  parts.push(block(-4.0 * SCALE, -1.62 * SCALE, zFloor + 1.5 * SCALE, 0.5 * SCALE, 0.06 * SCALE, 2.5 * SCALE, 'steelblue'))
  return union(...parts)
}

// ---------------------------------------------------------------------------
// Compute cluster (5–10 m)
// ---------------------------------------------------------------------------

function computeCluster () {
  const zFloor = ADAPTER_H + 5.3 * SCALE
  const parts  = []
  // 4 rows × 3 servers (rad-hard tower look)
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      const rx = (-2.2 + col * 2.2) * SCALE
      const ry = (-3.5 + row * 0.8) * SCALE
      parts.push(block(rx, ry, zFloor + 1.0 * SCALE, 0.55 * SCALE, 0.3 * SCALE, 2.0 * SCALE, 'black'))
      // Indicator light strip
      parts.push(colorize([0, 0.9, 0.2, 1],
        translate([rx, (ry + 0.16) * 1, zFloor + 1.15 * SCALE],
          cuboid({ size: [0.4 * SCALE, 0.02 * SCALE, 0.1 * SCALE] })
        )
      ))
    }
  }
  // Cold-plate heat exchanger pair (large horizontal cylinders, running side-side)
  for (const cx of [-2.5, 2.5]) {
    parts.push(colorize([0.5, 0.6, 0.75, 1.0],
      translate([cx * SCALE, -1.5 * SCALE, zFloor + 2.2 * SCALE],
        rotate([Math.PI / 2, 0, 0],
          cylinder({ radius: 0.55 * SCALE, height: 2.8 * SCALE, segments: 16, center: [0, 0, 0] })
        )
      )
    ))
  }
  // Power conditioning / UPS cabinets
  parts.push(block(0, -3.6 * SCALE, zFloor + 1.2 * SCALE, 3.5 * SCALE, 0.6 * SCALE, 2.4 * SCALE, 'dimgray'))
  parts.push(block(0, -3.32 * SCALE, zFloor + 1.2 * SCALE, 3.0 * SCALE, 0.06 * SCALE, 2.0 * SCALE, 'black'))
  return union(...parts)
}

// ---------------------------------------------------------------------------
// Storage array (10–14 m)
// ---------------------------------------------------------------------------

function storageArray () {
  const zFloor = ADAPTER_H + 10.3 * SCALE
  const parts  = []
  // NVMe shelf racks (2 columns × 4 shelves each)
  for (const cx of [-2.0, 2.0]) {
    for (let shelf = 0; shelf < 4; shelf++) {
      parts.push(block(cx * SCALE, -2.8 * SCALE, zFloor + (0.22 + shelf * 0.8) * SCALE, 1.6 * SCALE, 0.7 * SCALE, 0.18 * SCALE, 'black'))
      // Drive slab fills (blue, smaller)
      parts.push(block(cx * SCALE, -2.8 * SCALE, zFloor + (0.3 + shelf * 0.8) * SCALE, 1.4 * SCALE, 0.55 * SCALE, 0.55 * SCALE, 'midnightblue'))
    }
  }
  // Tape archive — cartridge wall (grid of tape slots)
  parts.push(block(0, -3.9 * SCALE, zFloor + 1.8 * SCALE, 5.5 * SCALE, 0.35 * SCALE, 3.0 * SCALE, 'darkgray'))
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 8; col++) {
      parts.push(colorize([0.3, 0.3, 0.3, 1],
        translate([(-3.0 + col * 0.85) * SCALE, -3.73 * SCALE, zFloor + (0.5 + row * 0.65) * SCALE],
          cuboid({ size: [0.7 * SCALE, 0.06 * SCALE, 0.55 * SCALE] })
        )
      ))
    }
  }
  // Robotic tape arm (thin column + horizontal gripper)
  parts.push(colorize(colorNameToRgb('goldenrod'),
    translate([3.5 * SCALE, -3.5 * SCALE, zFloor + 1.5 * SCALE],
      cylinder({ radius: 0.08 * SCALE, height: 3.0 * SCALE, segments: 8, center: [0, 0, 0] })
    )
  ))
  parts.push(block(2.5 * SCALE, -3.5 * SCALE, zFloor + 3.05 * SCALE, 2.0 * SCALE, 0.08 * SCALE, 0.08 * SCALE, 'goldenrod'))
  return union(...parts)
}

// ---------------------------------------------------------------------------
// Network core (14–18 m)
// ---------------------------------------------------------------------------

function networkCore () {
  const zFloor = ADAPTER_H + 14.3 * SCALE
  const parts  = []
  // Central switching chassis (wide flat slab with port indicators)
  parts.push(block(0, -2.5 * SCALE, zFloor + 0.65 * SCALE, 5.5 * SCALE, 0.9 * SCALE, 0.5 * SCALE, 'black'))
  for (let p = 0; p < 12; p++) {
    parts.push(colorize([0, 0.8, 1.0, 1],
      translate([(-2.8 + p * 0.5) * SCALE, -2.06 * SCALE, zFloor + 0.65 * SCALE],
        cuboid({ size: [0.28 * SCALE, 0.04 * SCALE, 0.15 * SCALE] })
      )
    ))
  }
  // Fibre patch panel wall
  parts.push(block(0, -3.9 * SCALE, zFloor + 1.5 * SCALE, 6.0 * SCALE, 0.2 * SCALE, 2.5 * SCALE, 'darkslategray'))
  parts.push(block(0, -3.72 * SCALE, zFloor + 1.5 * SCALE, 5.5 * SCALE, 0.06 * SCALE, 2.0 * SCALE, [0.8, 0.5, 0.0, 1]))
  // Maintenance bench + workstation
  parts.push(block(0, -1.5 * SCALE, zFloor + 0.75 * SCALE, 3.0 * SCALE, 0.75 * SCALE, 0.9 * SCALE, 'lightgray'))
  parts.push(block(-0.5 * SCALE, -1.14 * SCALE, zFloor + 1.2 * SCALE, 0.06 * SCALE, 0.8 * SCALE, 0.5 * SCALE, 'midnightblue'))
  return union(...parts)
}

function deckSlabs () {
  return union(...[5.0, 10.0, 14.0].map(h => {
    const z = ADAPTER_H + h * SCALE
    return colorize(colorNameToRgb('lightgray'),
      subtract(
        cylinder({ radius: BODY_RADIUS - BODY_WALL, height: 0.22 * SCALE, segments: 32, center: [0, 0, z] }),
        cylinder({ radius: 0.5 * SCALE, height: 0.23 * SCALE, segments: 16, center: [0, 0, z] })
      )
    )
  }))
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

function dataInterior () {
  return union(deckSlabs(), opsConsole(), computeCluster(), storageArray(), networkCore(),
    humanFigure(-2.0 * SCALE, -1.0 * SCALE, ADAPTER_H + 2.0 * SCALE),
    humanFigure(2.0 * SCALE, -1.0 * SCALE, ADAPTER_H + 2.0 * SCALE),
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
    captions: ['🌕 Exterior (surface)', '🖥️ Interior cutaway', '🚀 Descent (nose on)'],
    initial:  'exterior',
    caption:  'Configuration',
  }]
}

function roofAccessories () {
  const Z_CROWN = 2155 // crown plate top (~21.55 m above ground)
  // High-gain parabolic dish — primary uplink for bulk data transfer
  // (scientific telemetry, video, base-to-Earth backhaul).
  // Largest dish on the base; Stardata is the comms hub.
  const mastMain = colorize([0.72, 0.76, 0.80, 1.0],
    translate([0, 0, Z_CROWN + 200],
      cylinder({ radius: 12, height: 400, segments: 8, center: [0,0,0] })))
  const mainFocus = translate([0, 0, Z_CROWN + 470],
    sphere({ radius: 20, segments: 12 }))
  const mainRim   = translate([0, 0, Z_CROWN + 380],
    cylinder({ radius: 110, height: 12, segments: 32, center: [0,0,0] }))
  const mainDish  = colorize([0.88, 0.90, 0.92, 1.0], hull(mainFocus, mainRim))
  // Server heat-rejection radiator array — four slim panels at 90° intervals
  // (data centers produce the most waste heat of any module on the base).
  const radPanels = [0, 1, 2, 3].map(i => {
    const a = i * Math.PI / 2
    return colorize([0.40, 0.45, 0.55, 1.0],
      rotateZ(a,
        translate([0, -85, Z_CROWN + 250],
          cuboid({ size: [8, 12, 500] }))))
  })
  return union(mastMain, mainDish, ...radPanels)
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
      dataInterior(),
      dataStairways(),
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

/** Stardata — ladders connecting server lower → mid-low → mid-high → control */
function dataStairways () {
  const cx = 3.2 * SCALE
  const cy = -1.8 * SCALE
  return union(
    ladderSection(ADAPTER_H,                ADAPTER_H + 2.0 * SCALE,  cx, cy),
    ladderSection(ADAPTER_H + 2.0 * SCALE,  ADAPTER_H + 5.3 * SCALE,  cx, cy),
    ladderSection(ADAPTER_H + 5.3 * SCALE,  ADAPTER_H + 10.3 * SCALE, cx, cy),
    ladderSection(ADAPTER_H + 10.3 * SCALE, ADAPTER_H + 14.3 * SCALE, cx, cy),
  )
}

module.exports = { main, getParameterDefinitions }
