/**
 * Starbano — sanitation and waste processing module (Starboost Stage 3)
 * OpenJSCAD V2 model, 1:10 scale
 *
 * Exterior: identical Starhome-family 9 m cylinder.
 *
 * Interior floor plan (bottom → top):
 *   Sanitation deck (~2–7 m):
 *     6 toilet cubicles — split front/rear collectors (urine + faecal)
 *     3 shower enclosures with vacuum water-recovery drains
 *     Changing/suit hook alcove
 *   Processing deck (~7–13 m):
 *     Pyrolysis reactor tower (sealed cylindrical vessel, ~3 m tall)
 *     Syngas fuel cell unit (compact cube)
 *     Urine distillation column
 *     Liquid-waste plumbing manifold wall
 *   Product store (~13–18 m):
 *     Char output bins (3 drums)
 *     Activated-carbon hopper
 *     Biochar bagging station
 *     Product analysis console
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
const WIN_R          = 0.20 * SCALE  // smaller windows — not a scenic module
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

function windows () {
  const parts = []
  for (let r = 0; r < 2; r++) {
    const z = ADAPTER_H + BODY_HEIGHT * (0.55 + r * 0.15)
    for (let c = 0; c < 4; c++) {
      const angle = (c / 4) * Math.PI * 2
      const px = BODY_RADIUS * Math.cos(angle)
      const py = BODY_RADIUS * Math.sin(angle)
      parts.push(colorize([0.5, 0.75, 1.0, 1.0],
        translate([px, py, z],
          rotate([0, Math.PI / 2, angle],
            cylinder({ radius: WIN_R, height: WIN_DEPTH, segments: 16, center: [0, 0, 0] })
          )
        )
      ))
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

function solarPanels () {
  const parts = []
  for (const sign of [-1, 1]) {
    parts.push(colorize(colorNameToRgb('navy'),
      translate([sign * (BODY_RADIUS + PANEL_W / 2), 0, ADAPTER_H + BODY_HEIGHT * 0.65 + PANEL_H_SOL / 2],
        cuboid({ size: [PANEL_W, PANEL_L, PANEL_H_SOL] })
      )
    ))
  }
  return union(...parts)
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
// Interior — sanitation deck (2–7 m)
// ---------------------------------------------------------------------------

function toiletCubicles () {
  const zFloor = ADAPTER_H + 2.0 * SCALE
  const parts  = []
  // 6 cubicles in a 3×2 grid (3 on each side of aisle, facing -Y so visible in cutaway)
  for (let row = 0; row < 3; row++) {
    for (const side of [-1, 1]) {
      const cx = side * 1.8 * SCALE
      const cy = (-3.2 + row * 1.0) * SCALE
      // Cubicle partition walls (simplified as outer box minus inner volume)
      const outerCubicle = cuboid({ size: [1.2 * SCALE, 0.9 * SCALE, 2.1 * SCALE],
                                     center: [cx, cy, zFloor + 1.05 * SCALE] })
      const innerCubicle = cuboid({ size: [1.0 * SCALE, 0.7 * SCALE, 2.15 * SCALE],
                                     center: [cx, cy, zFloor + 1.1 * SCALE] })
      parts.push(colorize(colorNameToRgb('whitesmoke'), subtract(outerCubicle, innerCubicle)))
      // Toilet unit inside (seat body)
      parts.push(block(cx, cy + 0.15 * SCALE, zFloor + 0.38 * SCALE, 0.45 * SCALE, 0.55 * SCALE, 0.75 * SCALE, 'ivory'))
      // Urine collector funnel (front, slightly raised)
      parts.push(colorize([0.8, 0.8, 0.8, 1],
        translate([cx, cy - 0.22 * SCALE, zFloor + 0.45 * SCALE],
          cylinder({ radius: 0.12 * SCALE, height: 0.3 * SCALE, segments: 10, center: [0, 0, 0] })
        )
      ))
    }
  }
  return union(...parts)
}

function showerEnclosures () {
  const zFloor = ADAPTER_H + 2.0 * SCALE
  const parts  = []
  for (let s = 0; s < 3; s++) {
    const cx = 0
    const cy = (-3.5 + s * 1.2) * SCALE
    // Shower stall outer frame (lighter-coloured glass-like walls)
    const outer = cuboid({ size: [1.1 * SCALE, 1.1 * SCALE, 2.3 * SCALE], center: [cx, cy, zFloor + 1.15 * SCALE] })
    const inner = cuboid({ size: [0.9 * SCALE, 0.9 * SCALE, 2.35 * SCALE], center: [cx, cy, zFloor + 1.18 * SCALE] })
    parts.push(colorize([0.6, 0.8, 1.0, 0.45], subtract(outer, inner)))
    // Floor tray
    parts.push(block(cx, cy, zFloor + 0.06 * SCALE, 0.9 * SCALE, 0.9 * SCALE, 0.12 * SCALE, 'lightgray'))
    // Shower head (small cylinder on wall stub)
    parts.push(colorize(colorNameToRgb('silver'),
      translate([cx, cy - 0.44 * SCALE, zFloor + 2.0 * SCALE],
        cylinder({ radius: 0.08 * SCALE, height: 0.15 * SCALE, segments: 8, center: [0, 0, 0] })
      )
    ))
  }
  return union(...parts)
}

// ---------------------------------------------------------------------------
// Interior — processing deck (7–13 m)
// ---------------------------------------------------------------------------

function pyrolysisReactor () {
  const zFloor = ADAPTER_H + 7.5 * SCALE
  const parts  = []
  // Main reactor vessel (tall cylinder)
  parts.push(colorize([0.35, 0.35, 0.38, 1.0],
    translate([-1.5 * SCALE, -2.8 * SCALE, zFloor + 2.0 * SCALE],
      cylinder({ radius: 0.9 * SCALE, height: 4.0 * SCALE, segments: 24, center: [0, 0, 0] })
    )
  ))
  // Feed hopper on top (inverted cone approximation with hull)
  parts.push(colorize(colorNameToRgb('slategray'),
    hull(
      cylinder({ radius: 0.9 * SCALE, height: 0.1 * SCALE, segments: 24,
                 center: [-1.5 * SCALE, -2.8 * SCALE, zFloor + 4.05 * SCALE] }),
      cylinder({ radius: 0.4 * SCALE, height: 0.1 * SCALE, segments: 24,
                 center: [-1.5 * SCALE, -2.8 * SCALE, zFloor + 4.8 * SCALE] })
    )
  ))
  // Insulation band (widened outer ring around mid-section)
  parts.push(colorize(colorNameToRgb('darkgoldenrod'),
    subtract(
      cylinder({ radius: 1.05 * SCALE, height: 1.5 * SCALE, segments: 24, center: [-1.5 * SCALE, -2.8 * SCALE, zFloor + 1.5 * SCALE] }),
      cylinder({ radius: 0.91 * SCALE, height: 1.55 * SCALE, segments: 24, center: [-1.5 * SCALE, -2.8 * SCALE, zFloor + 1.5 * SCALE] })
    )
  ))
  // Output char collection pipe (descending stub)
  parts.push(colorize(colorNameToRgb('black'),
    translate([-1.5 * SCALE, -2.8 * SCALE, zFloor + 0.25 * SCALE],
      cylinder({ radius: 0.15 * SCALE, height: 0.5 * SCALE, segments: 8, center: [0, 0, 0] })
    )
  ))
  return union(...parts)
}

function processingSuite () {
  const zFloor = ADAPTER_H + 7.5 * SCALE
  const parts  = []
  // Syngas fuel cell unit (compact cube, next to reactor)
  parts.push(block(1.5 * SCALE, -2.5 * SCALE, zFloor + 0.75 * SCALE, 1.2 * SCALE, 1.0 * SCALE, 1.5 * SCALE, 'dimgray'))
  parts.push(block(1.5 * SCALE, -2.0 * SCALE, zFloor + 1.55 * SCALE, 1.0 * SCALE, 0.8 * SCALE, 0.3 * SCALE, 'midnightblue'))
  // Urine distillation column (tall narrow cylinder)
  parts.push(colorize([0.6, 0.7, 0.9, 1.0],
    translate([3.0 * SCALE, -2.8 * SCALE, zFloor + 2.2 * SCALE],
      cylinder({ radius: 0.3 * SCALE, height: 4.4 * SCALE, segments: 12, center: [0, 0, 0] })
    )
  ))
  // Liquid-waste plumbing manifold wall (slab with pipe stubs)
  parts.push(block(0, -3.8 * SCALE, zFloor + 2.0 * SCALE, 5.5 * SCALE, 0.18 * SCALE, 3.5 * SCALE, 'lightgray'))
  for (let p = 0; p < 5; p++) {
    parts.push(colorize(colorNameToRgb('steelblue'),
      translate([(-2.5 + p * 1.25) * SCALE, -3.72 * SCALE, zFloor + 0.8 * SCALE],
        cylinder({ radius: 0.08 * SCALE, height: 0.55 * SCALE, segments: 8, center: [0, 0, 0] })
      )
    ))
  }
  return union(...parts)
}

// ---------------------------------------------------------------------------
// Interior — product store (13–18 m)
// ---------------------------------------------------------------------------

function productStore () {
  const zFloor = ADAPTER_H + 13.3 * SCALE
  const parts  = []
  // 3 char output drums
  for (let d = 0; d < 3; d++) {
    const dx = (-2.0 + d * 2.0) * SCALE
    parts.push(colorize(colorNameToRgb('black'),
      translate([dx, -3.0 * SCALE, zFloor + 0.55 * SCALE],
        cylinder({ radius: 0.4 * SCALE, height: 1.1 * SCALE, segments: 16, center: [0, 0, 0] })
      )
    ))
    // Lid ring
    parts.push(colorize(colorNameToRgb('silver'),
      translate([dx, -3.0 * SCALE, zFloor + 1.11 * SCALE],
        cylinder({ radius: 0.42 * SCALE, height: 0.08 * SCALE, segments: 16, center: [0, 0, 0] })
      )
    ))
  }
  // Activated-carbon hopper (tall inverted-cone bin)
  parts.push(colorize(colorNameToRgb('darkslategray'),
    hull(
      cylinder({ radius: 0.8 * SCALE, height: 0.1 * SCALE, segments: 16, center: [3.0 * SCALE, -2.0 * SCALE, zFloor + 2.0 * SCALE] }),
      cylinder({ radius: 0.3 * SCALE, height: 0.1 * SCALE, segments: 16, center: [3.0 * SCALE, -2.0 * SCALE, zFloor + 0.15 * SCALE] })
    )
  ))
  // Biochar bagging station (table + roll dispenser)
  parts.push(block(0, -2.5 * SCALE, zFloor + 0.8 * SCALE, 2.5 * SCALE, 0.7 * SCALE, 0.9 * SCALE, 'beige'))
  parts.push(colorize(colorNameToRgb('burlywood'),
    translate([1.0 * SCALE, -2.15 * SCALE, zFloor + 1.0 * SCALE],
      cylinder({ radius: 0.18 * SCALE, height: 0.6 * SCALE, segments: 12, center: [0, 0, 0] })
    )
  ))
  // Analysis console
  parts.push(block(-3.0 * SCALE, -2.5 * SCALE, zFloor + 0.8 * SCALE, 1.5 * SCALE, 0.25 * SCALE, 0.8 * SCALE, 'darkslategray'))
  parts.push(block(-3.0 * SCALE, -2.38 * SCALE, zFloor + 1.0 * SCALE, 1.2 * SCALE, 0.06 * SCALE, 0.55 * SCALE, 'midnightblue'))
  return union(...parts)
}

// Deck slabs separating the three zones
function deckSlabs () {
  return union(...[7.0, 13.0].map(h => {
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

function banoInterior () {
  return union(deckSlabs(), toiletCubicles(), showerEnclosures(), pyrolysisReactor(), processingSuite(), productStore(),
    humanFigure(-1.5 * SCALE, -2.0 * SCALE, ADAPTER_H + 2.0 * SCALE),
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
    captions: ['🌕 Exterior (surface)', '🚽 Interior cutaway', '🚀 Descent (nose on)'],
    initial:  'exterior',
    caption:  'Configuration',
  }]
}

function roofAccessories () {
  const Z_CROWN = 2155 // crown plate top (~21.55 m above ground)
  // Waste-gas vent stack — tall stainless pipe for off-gassing from
  // pyrolysis reactor; biogas (CO2/CH4) fed to fuel cell or vented safely.
  const ventMast = colorize([0.78, 0.80, 0.84, 1.0],
    translate([80, 0, Z_CROWN + 150],
      cylinder({ radius: 8, height: 300, segments: 8, center: [0,0,0] })))
  // Diffuser cap at pipe top — spreads vent plume horizontally
  const ventCap = colorize([0.65, 0.68, 0.72, 1.0],
    translate([80, 0, Z_CROWN + 302],
      cylinder({ radiusBottom: 25, radiusTop: 8, height: 25, segments: 12, center: [0,0,0] })))
  // Thermal radiator panel for waste-heat rejection (process heat from reactor)
  // Thin vertical panel, offset to one side of crown.
  const radPanel = colorize([0.45, 0.50, 0.60, 1.0],
    translate([-60, 0, Z_CROWN + 200],
      cuboid({ size: [8, 180, 400] })))
  return union(ventMast, ventCap, radPanel)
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
      banoInterior(),
      banoStairways(),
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

/** Starbano — ladders connecting sanitation → processing → control */
function banoStairways () {
  const cx = 3.2 * SCALE
  const cy = -1.8 * SCALE
  return union(
    ladderSection(ADAPTER_H,               ADAPTER_H + 2.0 * SCALE, cx, cy),
    ladderSection(ADAPTER_H + 2.0 * SCALE, ADAPTER_H + 7.5 * SCALE, cx, cy),
    ladderSection(ADAPTER_H + 7.5 * SCALE, ADAPTER_H + 13.3 * SCALE, cx, cy),
  )
}

module.exports = { main, getParameterDefinitions }
