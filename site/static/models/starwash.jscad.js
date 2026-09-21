/**
 * Starwash — Laundry, EVA decontamination, and personnel decon module
 * OpenJSCAD V2 model, 1:10 scale
 *
 * Interior floor plan (bottom → top):
 *   Laundry deck (2–7 m):
 *     6 ultrasonic washing machines (2 rows × 3) with round drum doors
 *     4 heated-air dryers beside a textile repair bench
 *     Grey-water collection manifold visible at floor
 *   EVA decon bay (7–13 m):
 *     Double-door airlock partition (two adjacent sliding doors)
 *     Vacuum beating station (hanging suit rack + nozzle heads)
 *     Wet wash frame (suit-shaped fixture with spray bar array)
 *     Suit inspection panel (backlit slab) + tool rack
 *   Personnel showers + anteroom (13–18 m):
 *     2 enclosed shower cubicles (transparent blue walls + floor tray)
 *     Anteroom bench + backlit mirror wall
 *     Respirator rack (wall-mount)
 *     Medical textile autoclave (cylinder)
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
const WIN_R          = 0.28 * SCALE
const WIN_DEPTH      = BODY_WALL + 0.01 * SCALE
const PANEL_W        = 0.5  * SCALE
const PANEL_L        = 4.5  * SCALE
const PANEL_H_SOL    = 4.0  * SCALE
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
  const outer = cylinder({ radius: BODY_RADIUS,            height: BODY_HEIGHT, segments: 32, center: [0, 0, BODY_HEIGHT / 2 + ADAPTER_H] })
  const inner = cylinder({ radius: BODY_RADIUS - BODY_WALL, height: BODY_HEIGHT + 1, segments: 32, center: [0, 0, BODY_HEIGHT / 2 + ADAPTER_H] })
  return colorize(colorNameToRgb('whitesmoke'), subtract(outer, inner))
}

function baseAdapter () {
  const outer = cylinder({ radius: ADAPTER_R_OUT, height: ADAPTER_H, segments: 32, center: [0, 0, ADAPTER_H / 2] })
  const inner = cylinder({ radius: ADAPTER_R_IN,  height: ADAPTER_H + 1, segments: 32, center: [0, 0, ADAPTER_H / 2] })
  return colorize(colorNameToRgb('dimgray'), subtract(outer, inner))
}

function windows () {
  const parts = []
  const angles   = [0, Math.PI / 2, Math.PI, Math.PI * 3 / 2]
  const zOffsets = [0.18, 0.40, 0.63]
  for (const a of angles) {
    for (const zo of zOffsets) {
      const z = ADAPTER_H + BODY_HEIGHT * zo
      parts.push(colorize([0.75, 0.92, 1.0, 1.0],
        translate([BODY_RADIUS * Math.cos(a), BODY_RADIUS * Math.sin(a), z],
          rotate([0, Math.PI / 2, a],
            cylinder({ radius: WIN_R, height: WIN_DEPTH, segments: 12, center: [0, 0, 0] })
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

function utilityPorts () { return union(...[0, 1, 2, 3].map(i => utilityPort((i / 4) * Math.PI * 2))) }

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
// Laundry deck (2–7 m)
// ---------------------------------------------------------------------------
function washingMachine (cx, cy, zFloor) {
  const parts = []
  // Cabinet body
  parts.push(block(cx, cy, zFloor + 0.6 * SCALE, 0.65 * SCALE, 0.65 * SCALE, 1.1 * SCALE, 'white'))
  // Drum door (round, contrasting)
  parts.push(colorize([0.55, 0.75, 0.95, 1],
    translate([cx, cy - 0.33 * SCALE, zFloor + 0.6 * SCALE],
      rotate([Math.PI / 2, 0, 0],
        cylinder({ radius: 0.22 * SCALE, height: 0.04 * SCALE, segments: 16, center: [0, 0, 0] })
      )
    )
  ))
  // Control panel strip at top
  parts.push(colorize([0.15, 0.15, 0.15, 1],
    translate([cx, cy, zFloor + 1.22 * SCALE],
      cuboid({ size: [0.65 * SCALE, 0.65 * SCALE, 0.08 * SCALE] })
    )
  ))
  return union(...parts)
}

function dryer (cx, cy, zFloor) {
  const parts = []
  parts.push(block(cx, cy, zFloor + 0.6 * SCALE, 0.65 * SCALE, 0.65 * SCALE, 1.1 * SCALE, 'whitesmoke'))
  parts.push(colorize([0.8, 0.45, 0.15, 1],
    translate([cx, cy - 0.33 * SCALE, zFloor + 0.6 * SCALE],
      rotate([Math.PI / 2, 0, 0],
        cylinder({ radius: 0.22 * SCALE, height: 0.04 * SCALE, segments: 16, center: [0, 0, 0] })
      )
    )
  ))
  return union(...parts)
}

function laundryDeck () {
  const zFloor = ADAPTER_H + 2.2 * SCALE
  const parts  = []
  // 6 washers: 2 rows × 3
  const wx = [-2.2, 0, 2.2]
  for (const cx of wx) {
    parts.push(washingMachine(cx * SCALE, -1.4 * SCALE, zFloor))
    parts.push(washingMachine(cx * SCALE, -2.6 * SCALE, zFloor))
  }
  // 4 dryers along +X wall (2 high × 2)
  parts.push(dryer( 3.2 * SCALE, -1.2 * SCALE, zFloor))
  parts.push(dryer( 3.2 * SCALE, -2.4 * SCALE, zFloor))
  parts.push(dryer( 3.2 * SCALE, -1.2 * SCALE, zFloor + 1.3 * SCALE))
  parts.push(dryer( 3.2 * SCALE, -2.4 * SCALE, zFloor + 1.3 * SCALE))
  // Textile repair bench
  parts.push(block(-3.2 * SCALE, -2.0 * SCALE, zFloor + 0.55 * SCALE, 1.2 * SCALE, 1.4 * SCALE, 0.8 * SCALE, 'lightgray'))
  // Sewing machine on bench
  parts.push(block(-3.2 * SCALE, -1.5 * SCALE, zFloor + 1.07 * SCALE, 0.4 * SCALE, 0.4 * SCALE, 0.35 * SCALE, 'black'))
  // Grey-water manifold at floor
  parts.push(colorize(colorNameToRgb('steelblue'),
    translate([0, -3.8 * SCALE, zFloor + 0.14 * SCALE],
      cuboid({ size: [7.5 * SCALE, 0.15 * SCALE, 0.12 * SCALE] })
    )
  ))
  return union(...parts)
}

// ---------------------------------------------------------------------------
// EVA decon bay (7–13 m)
// ---------------------------------------------------------------------------
function evaDeconBay () {
  const zFloor = ADAPTER_H + 7.3 * SCALE
  const parts  = []
  // Partition wall with two door frames
  parts.push(block(0, -3.4 * SCALE, zFloor + 1.5 * SCALE, 8.0 * SCALE, 0.15 * SCALE, 2.5 * SCALE, 'gainsboro'))
  // Two sliding door panels (subtract openings)
  parts.push(colorize([0.65, 0.70, 0.75, 0.7],
    translate([-1.5 * SCALE, -3.4 * SCALE, zFloor + 1.1 * SCALE],
      cuboid({ size: [1.2 * SCALE, 0.1 * SCALE, 2.2 * SCALE] })
    )
  ))
  parts.push(colorize([0.65, 0.70, 0.75, 0.7],
    translate([1.5 * SCALE, -3.4 * SCALE, zFloor + 1.1 * SCALE],
      cuboid({ size: [1.2 * SCALE, 0.1 * SCALE, 2.2 * SCALE] })
    )
  ))
  // Suit hanging rack (3 vertical posts + cross-bar)
  const suitRackZ = zFloor + 2.8 * SCALE
  for (const px of [-1.5, 0, 1.5]) {
    parts.push(colorize(colorNameToRgb('silver'),
      translate([px * SCALE, -2.5 * SCALE, zFloor + 1.5 * SCALE],
        cylinder({ radius: 0.05 * SCALE, height: 3.0 * SCALE, segments: 8, center: [0, 0, 0] })
      )
    ))
    // Suit silhouette (simple T-shape: torso + shoulders)
    parts.push(block(px * SCALE, -2.5 * SCALE, suitRackZ, 0.55 * SCALE, 0.2 * SCALE, 1.3 * SCALE, 'lightgray'))
    parts.push(block(px * SCALE, -2.5 * SCALE, suitRackZ + 0.5 * SCALE, 0.9 * SCALE, 0.18 * SCALE, 0.3 * SCALE, 'lightgray'))
  }
  // Vacuum nozzle heads on posts (dark cylinders pointing away from suits)
  for (const px of [-1.5, 0, 1.5]) {
    parts.push(colorize(colorNameToRgb('black'),
      translate([px * SCALE, -1.9 * SCALE, suitRackZ + 0.2 * SCALE],
        rotate([Math.PI / 2, 0, 0],
          cylinder({ radius: 0.08 * SCALE, height: 0.4 * SCALE, segments: 8, center: [0, 0, 0] })
        )
      )
    ))
  }
  // Wet wash frame (suit-shaped upright fixture)
  parts.push(block(-3.5 * SCALE, -1.5 * SCALE, zFloor + 1.8 * SCALE, 0.9 * SCALE, 0.15 * SCALE, 2.5 * SCALE, 'silver'))
  parts.push(block(-3.5 * SCALE, -1.5 * SCALE, zFloor + 3.0 * SCALE, 1.5 * SCALE, 0.12 * SCALE, 0.4 * SCALE, 'silver'))
  // Spray bar array (thin horizontal bars)
  for (let h = 0; h < 4; h++) {
    parts.push(block(-3.5 * SCALE, -1.22 * SCALE, zFloor + (1.1 + h * 0.55) * SCALE, 0.7 * SCALE, 0.04 * SCALE, 0.06 * SCALE, 'steelblue'))
  }
  // Suit inspection panel (backlit)
  parts.push(block(3.5 * SCALE, -1.5 * SCALE, zFloor + 2.0 * SCALE, 0.08 * SCALE, 1.8 * SCALE, 3.0 * SCALE, 'lightgoldenrodyellow'))
  // Tool rack
  parts.push(block(3.5 * SCALE, -3.6 * SCALE, zFloor + 2.0 * SCALE, 0.4 * SCALE, 0.5 * SCALE, 2.5 * SCALE, 'darkgray'))
  return union(...parts)
}

// ---------------------------------------------------------------------------
// Personnel showers + anteroom (13–18 m)
// ---------------------------------------------------------------------------
function showerZone () {
  const zFloor = ADAPTER_H + 13.3 * SCALE
  const parts  = []
  // 2 shower cubicles (transparent blue walls + floor tray)
  for (const cx of [-2.0, 2.0]) {
    // 3 glass walls
    parts.push(colorize([0.4, 0.7, 1.0, 0.35],
      translate([cx * SCALE, -1.8 * SCALE, zFloor + 1.15 * SCALE],
        cuboid({ size: [1.2 * SCALE, 1.4 * SCALE, 2.3 * SCALE] })
      )
    ))
    // Floor tray
    parts.push(block(cx * SCALE, -1.8 * SCALE, zFloor + 0.09 * SCALE, 1.1 * SCALE, 1.3 * SCALE, 0.12 * SCALE, 'gainsboro'))
    // Shower head
    parts.push(colorize(colorNameToRgb('silver'),
      translate([cx * SCALE, -1.3 * SCALE, zFloor + 2.4 * SCALE],
        cylinder({ radius: 0.12 * SCALE, height: 0.06 * SCALE, segments: 12, center: [0, 0, 0] })
      )
    ))
  }
  // Anteroom bench + backlit mirror wall
  parts.push(block(0, -3.8 * SCALE, zFloor + 0.4 * SCALE, 4.5 * SCALE, 0.55 * SCALE, 0.45 * SCALE, 'dimgray'))
  parts.push(block(0, -3.65 * SCALE, zFloor + 0.65 * SCALE, 4.5 * SCALE, 0.06 * SCALE, 0.35 * SCALE, 'ivory'))
  // Mirror wall
  parts.push(block(0, -3.92 * SCALE, zFloor + 1.5 * SCALE, 5.0 * SCALE, 0.08 * SCALE, 2.0 * SCALE, 'gainsboro'))
  parts.push(colorize([0.85, 0.9, 1.0, 1],
    translate([0, -3.88 * SCALE, zFloor + 1.5 * SCALE],
      cuboid({ size: [4.5 * SCALE, 0.04 * SCALE, 1.8 * SCALE] })
    )
  ))
  // Respirator rack (wall-mounted dark box + mask shapes)
  parts.push(block(3.8 * SCALE, -3.2 * SCALE, zFloor + 1.5 * SCALE, 0.15 * SCALE, 1.5 * SCALE, 2.0 * SCALE, 'darkgray'))
  for (let m = 0; m < 3; m++) {
    parts.push(colorize([0.15, 0.15, 0.15, 1],
      translate([3.73 * SCALE, (-2.6 + m * 0.5) * SCALE, zFloor + 1.4 * SCALE],
        cuboid({ size: [0.06 * SCALE, 0.3 * SCALE, 0.4 * SCALE] })
      )
    ))
  }
  // Medical autoclave
  parts.push(colorize(colorNameToRgb('silver'),
    translate([-3.5 * SCALE, -2.5 * SCALE, zFloor + 0.9 * SCALE],
      cylinder({ radius: 0.48 * SCALE, height: 1.0 * SCALE, segments: 16, center: [0, 0, 0] })
    )
  ))
  parts.push(colorize(colorNameToRgb('steelblue'),
    subtract(
      translate([-3.5 * SCALE, -2.04 * SCALE, zFloor + 0.9 * SCALE],
        cylinder({ radius: 0.44 * SCALE, height: 0.07 * SCALE, segments: 16, center: [0, 0, 0] })
      ),
      translate([-3.5 * SCALE, -2.04 * SCALE, zFloor + 0.9 * SCALE],
        cylinder({ radius: 0.30 * SCALE, height: 0.08 * SCALE, segments: 16, center: [0, 0, 0] })
      )
    )
  ))
  return union(...parts)
}

function deckSlabs () {
  return union(...[7.0, 13.0].map(h => {
    const z = ADAPTER_H + h * SCALE
    return colorize(colorNameToRgb('lightgray'),
      subtract(
        cylinder({ radius: BODY_RADIUS - BODY_WALL, height: 0.22 * SCALE, segments: 32, center: [0, 0, z] }),
        cylinder({ radius: 0.35 * SCALE, height: 0.23 * SCALE, segments: 16, center: [0, 0, z] })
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

function washInterior () {
  return union(deckSlabs(), laundryDeck(), evaDeconBay(), showerZone(),
    humanFigure(-2.0 * SCALE, -1.5 * SCALE, ADAPTER_H + 2.2 * SCALE),
    humanFigure(2.0 * SCALE, 1.0 * SCALE, ADAPTER_H + 2.2 * SCALE),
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
// Parameters + main
// ---------------------------------------------------------------------------
function getParameterDefinitions () {
  return [{
    name: 'mode', type: 'choice',
    values:   ['exterior', 'interior', 'descent'],
    captions: ['🌕 Exterior', '🧺 Interior cutaway', '🚀 Descent (nose on)'],
    initial:  'exterior',
    caption:  'Configuration',
  }]
}

function roofAccessories () {
  const Z_CROWN = 2155 // crown plate top (~21.55 m above ground)
  // Heat exchanger fin array — laundry produces substantial waste heat from
  // hot water, dryers, and water recovery distillation; the largest thermal
  // radiator assembly on a domestic module.
  const fins = [0, 1, 2, 3].map(i => {
    const a = i * Math.PI / 2
    return colorize([0.45, 0.50, 0.60, 1.0],
      rotateZ(a,
        translate([0, -80, Z_CROWN + 250],
          cuboid({ size: [8, 12, 500] }))))
  })
  // Water-vapour recovery vent — laundry exhaust stream processed for
  // water reclaim; residual vapour exits through a condenser stack.
  const vaporVent = colorize([0.80, 0.84, 0.88, 1.0],
    translate([0, 0, Z_CROWN + 90],
      cylinder({ radius: 20, height: 180, segments: 10, center: [0,0,0] })))
  const vaporCap  = colorize([0.65, 0.70, 0.76, 1.0],
    translate([0, 0, Z_CROWN + 185],
      cylinder({ radiusBottom: 30, radiusTop: 18, height: 25, segments: 12, center: [0,0,0] })))
  return union(...fins, vaporVent, vaporCap)
}

function main (params) {
  const mode = params?.mode ?? 'exterior'

  if (mode === 'exterior') {
    return [...exteriorParts(), roofCap(), roofCrownPlate(), attachmentStubs()]
  }

  if (mode === 'interior') {
    const mask = cutawayMask()
    return [
      colorize(colorNameToRgb('whitesmoke'), subtract(habitatShell(), mask)),
      colorize(colorNameToRgb('dimgray'),    subtract(baseAdapter(), mask)),
      windows(), roofCap(),
      washInterior(),
      washStairways(),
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

/** Starwash — ladders connecting laundry → processing → utility upper */
function washStairways () {
  const cx = 3.2 * SCALE
  const cy = -1.8 * SCALE
  return union(
    ladderSection(ADAPTER_H,                ADAPTER_H + 2.2 * SCALE,  cx, cy),
    ladderSection(ADAPTER_H + 2.2 * SCALE,  ADAPTER_H + 7.3 * SCALE,  cx, cy),
    ladderSection(ADAPTER_H + 7.3 * SCALE,  ADAPTER_H + 13.3 * SCALE, cx, cy),
  )
}

module.exports = { main, getParameterDefinitions }
