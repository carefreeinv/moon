/**
 * Starcafe — galley and dining module (Starboost Stage 3)
 * OpenJSCAD V2 model, 1:10 scale (1 unit = 1 mm, model represents 1/10th of real size)
 *
 * Exterior is identical to all Starboost Stage 3 habitat modules:
 *   Body diameter:      ~9 m
 *   Habitat body height:~18 m
 *   Base adapter height: ~1 m
 *   Tube ports:          2 × Startube-compatible tunnel ports (starlib;
 *                        sealed hatches, openings cut through the hull,
 *                        tube centreline at 2.65 m per base standard)
 *
 * Interior floor plan (viewed in 'interior' mode via cutaway):
 *   Every deck sits on a starlib utility floor (≥1 ft service void).
 *   Deck 1 (entry, walking surface at 1.75 m — Startube hatch sill):
 *     Cold storage, pantry, fermentation cabinet
 *   Deck 2 (middle, ~8 m up):  Galley / kitchen prep area
 *   Deck 3 (upper, ~13 m up):  Open dining room, long table, beverage bar
 *
 * Modes:
 *   exterior — surface configuration; roof cap in place; nose absent
 *   interior — Y+ half removed to expose floor plan
 *   descent  — nose attached for terminal landing
 */

const jscad = require('@jscad/modeling')
const LIB = require('starlib')
const { union, subtract }                        = jscad.booleans
const { hull }                                   = jscad.hulls
const { cylinder, cuboid, sphere }               = jscad.primitives
const { translate, rotate, rotateX, rotateZ }    = jscad.transforms
const { colorize, colorNameToRgb }               = jscad.colors

// ---------------------------------------------------------------------------
// Scale
// ---------------------------------------------------------------------------
const SCALE = 100  // 1:10

// ---------------------------------------------------------------------------
// Shared hull dimensions (same for all 4 "sibling" modules)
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

const TUBE_PORT_R    = 0.8  * SCALE
const TUBE_PORT_DEPTH = 0.4 * SCALE

const PORT_R         = 0.35 * SCALE
const PORT_DEPTH     = 0.5  * SCALE

// Entry deck walking surface — level with the Startube hatch opening sill
const DECK1_Z        = 1.75 * SCALE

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

const GROUND_R       = BODY_RADIUS * 2.0
const GROUND_H       = 0.4  * SCALE

// ---------------------------------------------------------------------------
// Shared exterior geometry (shell, adapter, ports, panels, windows)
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
    translate([sign * (BODY_RADIUS + PANEL_W / 2), 0, ADAPTER_H + BODY_HEIGHT * 0.55 + PANEL_H / 2],
      cuboid({ size: [PANEL_W, PANEL_L, PANEL_H] })
    )
  )
}

function solarPanels () {
  return union(solarPanel(1), solarPanel(-1))
}

function roofCap () {
  const zBase = ADAPTER_H + BODY_HEIGHT
  const diskH = 0.4 * SCALE
  const bottom = cylinder({ radius: BODY_RADIUS, height: diskH, segments: 32,
                              center: [0, 0, zBase + diskH / 2] })
  const top    = cylinder({ radius: ROOF_FLAT_R, height: diskH, segments: 32,
                              center: [0, 0, zBase + ROOF_H - diskH / 2] })
  return colorize(colorNameToRgb('silver'), hull(bottom, top))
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
  const parts  = []
  for (let i = 0; i < NUM_STUBS; i++) {
    const angle = (i / NUM_STUBS) * Math.PI * 2
    parts.push(
      translate([STUB_RING_R * Math.cos(angle), STUB_RING_R * Math.sin(angle), zPlate + STUB_H / 2],
        cylinder({ radius: STUB_R, height: STUB_H, segments: 8, center: [0, 0, 0] })
      )
    )
  }
  return colorize(colorNameToRgb('orange'), union(...parts))
}

// ---------------------------------------------------------------------------
// Nose lander (descent mode)
// ---------------------------------------------------------------------------

function noseLanderBody (zBase) {
  const bodyOuter = cylinder({ radius: NOSE_RADIUS, height: NOSE_HEIGHT,
                                segments: 32, center: [0, 0, zBase + NOSE_HEIGHT / 2] })
  const bodyInner = cylinder({ radius: NOSE_RADIUS - NOSE_WALL, height: NOSE_HEIGHT + 1,
                                segments: 32, center: [0, 0, zBase + NOSE_HEIGHT / 2] })
  const domeTop = zBase + NOSE_HEIGHT
  const domeFull = sphere({ radius: DOME_RADIUS, segments: 24, center: [0, 0, domeTop] })
  const domeClip = cylinder({ radius: DOME_RADIUS + 1, height: DOME_RADIUS * 2 + 2,
                               segments: 24, center: [0, 0, domeTop - (DOME_RADIUS + 1)] })
  return colorize(colorNameToRgb('whitesmoke'),
    union(subtract(bodyOuter, bodyInner), subtract(domeFull, domeClip))
  )
}

function separationCollar (z) {
  const outer = cylinder({ radius: COLLAR_R_OUT, height: COLLAR_H, segments: 32,
                            center: [0, 0, z + COLLAR_H / 2] })
  const inner = cylinder({ radius: COLLAR_R_IN,  height: COLLAR_H + 1, segments: 32,
                            center: [0, 0, z + COLLAR_H / 2] })
  return colorize(colorNameToRgb('orange'), subtract(outer, inner))
}

function noseEngine (offsetX, angleRad, zBase) {
  return colorize(colorNameToRgb('steelblue'),
    rotateZ(angleRad,
      translate([offsetX, 0, zBase - ENG_H / 2],
        cylinder({ radius: ENG_R, height: ENG_H, segments: 12, center: [0, 0, 0] })
      )
    )
  )
}

function noseEngines (zBase) {
  return union(...[0, 1, 2].map(i => noseEngine(ENG_RING_R, (i / NUM_NOSE_ENG) * Math.PI * 2, zBase)))
}

function noseGridFin (angleRad, zBase) {
  return colorize(colorNameToRgb('slategray'),
    rotateZ(angleRad,
      translate([NOSE_RADIUS + NFIN_CHORD / 2, 0, zBase + NFIN_H / 2],
        cuboid({ size: [NFIN_CHORD, NFIN_T, NFIN_H] })
      )
    )
  )
}

function noseGridFins (zBase) {
  return union(...[0, 1, 2, 3].map(i => noseGridFin((i / 4) * Math.PI * 2, zBase)))
}

// ---------------------------------------------------------------------------
// Interior — Starcafe floor plan
// ---------------------------------------------------------------------------

// Thin horizontal deck slab
function deckSlab (zHeight) {
  return colorize(colorNameToRgb('lightslategray'),
    cylinder({ radius: BODY_RADIUS - BODY_WALL - 0.02 * SCALE,
               height: 0.2 * SCALE, segments: 32,
               center: [0, 0, zHeight] })
  )
}

// Compact block helper
function block (x, y, z, sx, sy, sz, col) {
  return colorize(colorNameToRgb(col),
    translate([x, y, z], cuboid({ size: [sx, sy, sz] }))
  )
}

// Galley kitchen zone (mid deck, centered toward -X wall)
function galleyKitchen () {
  const zDeck = ADAPTER_H + 8.0 * SCALE
  const parts = []
  // Cooking island — 3 m × 1.2 m × 0.9 m, front-centre
  parts.push(block(-0.5*SCALE, 0, zDeck + 0.45*SCALE, 3.0*SCALE, 1.2*SCALE, 0.9*SCALE, 'saddlebrown'))
  // Prep counter — along -X wall
  parts.push(block(-3.5*SCALE, 0.5*SCALE, zDeck + 0.45*SCALE, 1.0*SCALE, 4.0*SCALE, 0.9*SCALE, 'peru'))
  // Wall-mounted overhead storage above counter
  parts.push(block(-3.7*SCALE, 0.5*SCALE, zDeck + 1.8*SCALE, 0.5*SCALE, 3.5*SCALE, 0.6*SCALE, 'burlywood'))
  // Induction surface slab on island top
  parts.push(block(-0.5*SCALE, 0, zDeck + 0.91*SCALE, 1.8*SCALE, 0.9*SCALE, 0.05*SCALE, 'dimgray'))
  return union(...parts)
}

// Dining zone (upper deck)
function diningArea () {
  const zDeck = ADAPTER_H + 13.0 * SCALE
  const tableZ = zDeck + 0.75 * SCALE / 2
  const parts = []
  // Long dining table 4 m × 1.0 m × 0.75 m
  parts.push(block(0, 0, tableZ, 4.0*SCALE, 1.0*SCALE, 0.75*SCALE, 'sienna'))
  // 12 stools (6 per side) — simple disk cylinders
  for (let i = 0; i < 6; i++) {
    const tx = (-2.5 + i) * SCALE
    parts.push(colorize(colorNameToRgb('tan'),
      translate([tx,  0.9*SCALE, zDeck + 0.45*SCALE],
        cylinder({ radius: 0.22*SCALE, height: 0.45*SCALE, segments: 12, center: [0, 0, 0] })
      )
    ))
    parts.push(colorize(colorNameToRgb('tan'),
      translate([tx, -0.9*SCALE, zDeck + 0.45*SCALE],
        cylinder({ radius: 0.22*SCALE, height: 0.45*SCALE, segments: 12, center: [0, 0, 0] })
      )
    ))
  }
  // Two small round tables (4-seater)
  parts.push(colorize(colorNameToRgb('sienna'),
    translate([-3.0*SCALE, -2.5*SCALE, tableZ],
      cylinder({ radius: 0.7*SCALE, height: 0.08*SCALE, segments: 16, center: [0, 0, 0] })
    )
  ))
  parts.push(colorize(colorNameToRgb('sienna'),
    translate([ 3.0*SCALE, -2.5*SCALE, tableZ],
      cylinder({ radius: 0.7*SCALE, height: 0.08*SCALE, segments: 16, center: [0, 0, 0] })
    )
  ))
  return union(...parts)
}

// Cold storage and pantry (lower deck, aft quarter)
function coldStorageAndPantry () {
  const zDeck = ADAPTER_H + 3.0 * SCALE
  const parts = []
  // Walk-in cold room — opaque insulated box  ~3 m × 2.5 m × 2.2 m
  const coldOuter = translate([-2.0*SCALE, -1.5*SCALE, zDeck + 1.1*SCALE],
    cuboid({ size: [3.0*SCALE, 2.5*SCALE, 2.2*SCALE] })
  )
  const coldInner = translate([-2.0*SCALE, -1.5*SCALE, zDeck + 1.1*SCALE],
    cuboid({ size: [2.7*SCALE, 2.2*SCALE, 2.0*SCALE] })
  )
  parts.push(colorize(colorNameToRgb('lightblue'), subtract(coldOuter, coldInner)))
  // Fermentation cabinet  0.8 m × 0.6 m × 1.6 m (tall)
  parts.push(block(2.5*SCALE, -2.5*SCALE, zDeck + 0.8*SCALE, 0.8*SCALE, 0.6*SCALE, 1.6*SCALE, 'olivedrab'))
  // Dry goods shelving (open rack)
  for (let shelf = 0; shelf < 4; shelf++) {
    parts.push(block(2.5*SCALE, 1.2*SCALE, zDeck + 0.3*SCALE + shelf * 0.55*SCALE,
      0.3*SCALE, 3.0*SCALE, 0.12*SCALE, 'wheat'))
  }
  return union(...parts)
}

// Beverage bar counter (upper deck)
function beverageBar () {
  const zDeck = ADAPTER_H + 13.0 * SCALE
  const parts = []
  // Bar counter  2 m × 0.6 m × 0.9 m
  parts.push(block(3.0*SCALE, 1.8*SCALE, zDeck + 0.45*SCALE, 2.0*SCALE, 0.6*SCALE, 0.9*SCALE, 'chocolate'))
  // Espresso machine (small box on top)
  parts.push(block(3.2*SCALE, 1.8*SCALE, zDeck + 0.95*SCALE, 0.4*SCALE, 0.35*SCALE, 0.35*SCALE, 'silver'))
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

function cafeInterior () {
  return union(
    deckSlab(ADAPTER_H + 3.0 * SCALE),
    deckSlab(ADAPTER_H + 8.0 * SCALE),
    deckSlab(ADAPTER_H + 13.0 * SCALE),
    galleyKitchen(),
    diningArea(),
    coldStorageAndPantry(),
    beverageBar(),
    humanFigure(-2.5 * SCALE, 0.0 * SCALE, ADAPTER_H + 3.0 * SCALE),
    humanFigure(1.5 * SCALE, 2.0 * SCALE, ADAPTER_H + 3.0 * SCALE),
  )
}

// ---------------------------------------------------------------------------
// Cutaway half-shield (removes +Y half of shell to expose interior)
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
        '🍽️ Interior cutaway',
        '🚀 Descent (nose on)',
      ],
      initial:  'exterior',
      caption:  'Configuration',
    },
  ]
}

function roofAccessories () {
  const Z_CROWN = 2155 // crown plate top (~21.55 m above ground)
  // CO2 atmospheric sensor mast — monitors CO2 levels outside for ISRU
  // feed-forward (also serves as meteorological station).
  const sensorMast = colorize([0.80, 0.82, 0.85, 1.0],
    translate([0, 0, Z_CROWN + 200],
      cylinder({ radius: 6, height: 400, segments: 8, center: [0,0,0] })))
  const sensorHead = colorize([0.30, 0.55, 0.70, 1.0],
    translate([0, 0, Z_CROWN + 402],
      sphere({ radius: 25, segments: 12 })))
  // Cross-arm instrument cluster (anemometer, radiation meter, etc.)
  const armH = colorize([0.72, 0.74, 0.78, 1.0],
    translate([0, 0, Z_CROWN + 380],
      cylinder({ radius: 4, height: 120, segments: 6, center: [0,0,0] })))
  const armV = colorize([0.72, 0.74, 0.78, 1.0],
    rotate([0, Math.PI/2, 0],
      translate([0, 0, Z_CROWN + 380],
        cylinder({ radius: 4, height: 120, segments: 6, center: [0,0,0] }))))
  // Solar thermal collector panel — concentrates sunlight to supplement
  // cooking / food-processing heat load.
  const solarTherm = colorize([0.20, 0.22, 0.28, 1.0],
    translate([-70, 40, Z_CROWN + 180],
      cuboid({ size: [6, 160, 320] })))
  return union(sensorMast, sensorHead, armH, armV, solarTherm)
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
    // Subtract the +Y half to expose interior
    const mask = cutawayMask()
    const cutShell = subtract(habitatShell(), mask)
    const cutAdapter = subtract(baseAdapter(), mask)
    return [
      colorize(colorNameToRgb('gainsboro'), cutShell),
      colorize(colorNameToRgb('dimgray'), cutAdapter),
      windows(),
      roofCap(),
      cafeInterior(),
      cafeStairways(),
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

/** Starcafe — ladders connecting cold-store → galley → dining */
function cafeStairways () {
  const cx = 3.2 * SCALE
  const cy = -1.8 * SCALE
  return union(
    ladderSection(ADAPTER_H,               ADAPTER_H + 3.0 * SCALE, cx, cy),
    ladderSection(ADAPTER_H + 3.0 * SCALE, ADAPTER_H + 8.0 * SCALE, cx, cy),
    ladderSection(ADAPTER_H + 8.0 * SCALE, ADAPTER_H + 13.0 * SCALE, cx, cy),
  )
}

module.exports = { main, getParameterDefinitions }
