/**
 * Startheater — recreation and cultural module (Starboost Stage 3)
 * OpenJSCAD V2 model, 1:10 scale
 *
 * Exterior identical to Starhome family (9 m diameter, 18 m body).
 *
 * Key design feature: the intermediate deck is removed creating a two-level
 * open atrium — the only large unobstructed space in the base.
 *
 * Interior floor plan (interior mode):
 *   Audience floor (~2 m): 4 rows of benches facing the screen wall (-Y side)
 *   Stage platform (+Y side): raised floor with lighting rig above
 *   Screen wall (−Y end): full-wall curved LED display
 *   Mezzanine ring (at ~9 m): walkway + technical gallery around upper perimeter
 *   Upper zone (~14–17 m): AV technical room + storage
 *   Bar counter (+X side): Starcafe supply counter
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
  return union(
    tubePort(0), tubePort(Math.PI / 3), tubePort(2 * Math.PI / 3),
    tubePort(Math.PI), tubePort(4 * Math.PI / 3), tubePort(5 * Math.PI / 3)
  )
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
// Interior — Startheater floor plan (two-level open atrium)
// ---------------------------------------------------------------------------

function block (x, y, z, sx, sy, sz, col) {
  return colorize(colorNameToRgb(col),
    translate([x, y, z], cuboid({ size: [sx, sy, sz] }))
  )
}

// Large LED screen wall at the -Y end (back of cutaway view — visible)
function screenWall () {
  const zBase = ADAPTER_H + 2.0 * SCALE
  const parts = []
  // Main screen panel — wide, tall, slightly inset from hull wall
  parts.push(block(0, -4.0 * SCALE, zBase + 4.5 * SCALE, 7.5 * SCALE, 0.2 * SCALE, 8.0 * SCALE, 'royalblue'))
  // LED tile grid seams (decorative horizontal dividers)
  for (let row = 0; row < 6; row++) {
    parts.push(block(0, -3.9 * SCALE, zBase + 0.7 * SCALE + row * 1.3 * SCALE,
      7.5 * SCALE, 0.08 * SCALE, 0.06 * SCALE, 'midnightblue'))
  }
  // Subtle ambient glow rim around screen (thin lighter border)
  parts.push(block(0, -3.85 * SCALE, zBase + 4.5 * SCALE, 7.8 * SCALE, 0.1 * SCALE, 8.3 * SCALE, 'slateblue'))
  return union(...parts)
}

// Audience seating — 4 rows of benches facing the screen
function audienceBenches () {
  const zBase = ADAPTER_H + 2.0 * SCALE
  const parts = []
  for (let row = 0; row < 4; row++) {
    const ty = (-2.5 + row * 1.3) * SCALE    // rows from front (-Y) toward +Y
    const riseZ = row * 0.25 * SCALE           // raked floor: each row slightly higher
    const benchW = (5.5 - row * 0.3) * SCALE   // benches taper toward back
    parts.push(block(0, ty, zBase + 0.3 * SCALE + riseZ, benchW, 0.55 * SCALE, 0.3 * SCALE, 'saddlebrown'))
    // Seat backs (thin vertical slabs)
    parts.push(block(0, ty - 0.22 * SCALE, zBase + 0.6 * SCALE + riseZ, benchW, 0.06 * SCALE, 0.4 * SCALE, 'peru'))
  }
  return union(...parts)
}

// Raised performance stage at +Y end
function stage () {
  const zBase = ADAPTER_H + 2.0 * SCALE
  const parts = []
  // Stage platform
  parts.push(block(0, 3.2 * SCALE, zBase + 0.5 * SCALE, 6.5 * SCALE, 2.2 * SCALE, 1.0 * SCALE, 'sienna'))
  // Stage lighting rig — two crossing rails + 6 PAR fixtures
  parts.push(block(0, 3.2 * SCALE, zBase + 8.0 * SCALE, 6.0 * SCALE, 0.12 * SCALE, 0.12 * SCALE, 'darkgray'))
  parts.push(block(0, 3.2 * SCALE, zBase + 8.0 * SCALE, 0.12 * SCALE, 2.0 * SCALE, 0.12 * SCALE, 'darkgray'))
  const fixPositions = [[-2, 2.5], [0, 2.5], [2, 2.5], [-1.5, 3.8], [1.5, 3.8], [0, 4.0]]
  for (const [fx, fy] of fixPositions) {
    parts.push(colorize([1, 0.9, 0.4, 1],
      translate([fx * SCALE, fy * SCALE, zBase + 7.7 * SCALE],
        cylinder({ radius: 0.14 * SCALE, height: 0.3 * SCALE, segments: 8, center: [0, 0, 0] })
      )
    ))
  }
  // Acoustic baffle curtain (flat black panel)
  parts.push(block(0, 4.2 * SCALE, zBase + 4.0 * SCALE, 7.0 * SCALE, 0.15 * SCALE, 5.0 * SCALE, 'black'))
  return union(...parts)
}

// Mezzanine walkway — annular ring at ~9 m height
function mezzanine () {
  const zMez = ADAPTER_H + 9.0 * SCALE
  const ring = subtract(
    cylinder({ radius: 4.3 * SCALE, height: 0.2 * SCALE, segments: 48, center: [0, 0, zMez] }),
    cylinder({ radius: 2.5 * SCALE, height: 0.22 * SCALE, segments: 48, center: [0, 0, zMez] })
  )
  // Safety railing
  const railOuter = cylinder({ radius: 2.55 * SCALE, height: 1.0 * SCALE, segments: 48, center: [0, 0, zMez + 0.5 * SCALE] })
  const railInner = cylinder({ radius: 2.4 * SCALE,  height: 1.1 * SCALE, segments: 48, center: [0, 0, zMez + 0.5 * SCALE] })
  return union(
    colorize(colorNameToRgb('lightslategray'), ring),
    colorize(colorNameToRgb('silver'), subtract(railOuter, railInner))
  )
}

// AV technical room — upper zone
function avTechRoom () {
  const zFloor = ADAPTER_H + 14.0 * SCALE
  const parts  = []
  // Patch bay and mixing desk
  parts.push(block(0, -2.0 * SCALE, zFloor + 0.78 * SCALE, 4.0 * SCALE, 0.9 * SCALE, 0.1 * SCALE, 'darkslategray'))
  // Monitor array (3 screens)
  for (let m = 0; m < 3; m++) {
    parts.push(block((-1.2 + m * 1.2) * SCALE, -1.6 * SCALE, zFloor + 1.2 * SCALE,
      0.08 * SCALE, 0.55 * SCALE, 0.4 * SCALE, 'midnightblue'))
  }
  // Speaker stack (a), audio server rack
  parts.push(block(-3.5 * SCALE, -1.5 * SCALE, zFloor + 1.2 * SCALE, 0.6 * SCALE, 0.9 * SCALE, 2.0 * SCALE, 'black'))
  parts.push(block( 3.5 * SCALE, -1.5 * SCALE, zFloor + 1.2 * SCALE, 0.6 * SCALE, 0.9 * SCALE, 2.0 * SCALE, 'black'))
  return union(...parts)
}

// Bar and social counter (+X side of audience floor)
function barCounter () {
  const zFloor = ADAPTER_H + 2.0 * SCALE
  const parts  = []
  parts.push(block(3.5 * SCALE, -1.0 * SCALE, zFloor + 0.9 * SCALE / 2, 1.6 * SCALE, 2.0 * SCALE, 0.9 * SCALE, 'chocolate'))
  // Espresso machine on top
  parts.push(block(3.5 * SCALE, -1.0 * SCALE, zFloor + 0.95 * SCALE, 0.4 * SCALE, 0.35 * SCALE, 0.35 * SCALE, 'silver'))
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

function theaterInterior () {
  return union(screenWall(), audienceBenches(), stage(), mezzanine(), avTechRoom(), barCounter(),
    humanFigure(-3.0 * SCALE, 0.5 * SCALE, ADAPTER_H + 2.0 * SCALE),
    humanFigure(0.0 * SCALE, 0.5 * SCALE, ADAPTER_H + 2.0 * SCALE),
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
    captions: ['🌕 Exterior (surface)', '🎭 Interior cutaway', '🚀 Descent (nose on)'],
    initial:  'exterior',
    caption:  'Configuration',
  }]
}

function roofAccessories () {
  const Z_CROWN = 2155 // crown plate top (~21.55 m above ground)
  // External lighting mast — theatrical exterior lighting and projection
  // marker for outdoor screenings / events in suits on the regolith apron.
  const lightMast = colorize([0.80, 0.82, 0.86, 1.0],
    translate([0, 0, Z_CROWN + 160],
      cylinder({ radius: 8, height: 320, segments: 8, center: [0,0,0] })))
  // Three light fixtures on cross-arm at top
  const armH = colorize([0.72, 0.74, 0.78, 1.0],
    translate([0, 0, Z_CROWN + 322],
      cuboid({ size: [160, 10, 10] })))
  const lampA = colorize([1.00, 0.90, 0.60, 1.0],
    translate([-70, 0, Z_CROWN + 330],
      sphere({ radius: 14, segments: 10 })))
  const lampB = colorize([1.00, 0.90, 0.60, 1.0],
    translate([  0, 0, Z_CROWN + 335],
      sphere({ radius: 14, segments: 10 })))
  const lampC = colorize([1.00, 0.90, 0.60, 1.0],
    translate([ 70, 0, Z_CROWN + 330],
      sphere({ radius: 14, segments: 10 })))
  // Small comms stub for streaming the show feed off-base
  const stub = colorize([0.78, 0.80, 0.84, 1.0],
    translate([85, 0, Z_CROWN + 50],
      cylinder({ radius: 4, height: 100, segments: 6, center: [0,0,0] })))
  return union(lightMast, armH, lampA, lampB, lampC, stub)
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
      theaterInterior(),
      theaterStairways(),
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

/** Startheater — ladders connecting stage level → mezzanine → projection booth */
function theaterStairways () {
  const cx = 3.2 * SCALE
  const cy = -1.8 * SCALE
  return union(
    ladderSection(ADAPTER_H,               ADAPTER_H + 2.0 * SCALE,  cx, cy),
    ladderSection(ADAPTER_H + 2.0 * SCALE, ADAPTER_H + 9.0 * SCALE,  cx, cy),
    ladderSection(ADAPTER_H + 9.0 * SCALE, ADAPTER_H + 14.0 * SCALE, cx, cy),
  )
}

module.exports = { main, getParameterDefinitions }
