/**
 * Starworkshop — fabrication and manufacturing module (Starboost Stage 3)
 * OpenJSCAD V2 model, 1:10 scale
 *
 * Exterior: identical Starhome-family 9 m cylinder.
 *
 * Interior floor plan (bottom → top):
 *   Metalworking zone (~2–7 m):
 *     Engine lathe (tailstock + headstock + bed)
 *     Vertical knee mill (column + table + arbor)
 *     Bench drill press
 *     Belt grinder
 *     Swarf partition wall
 *   Additive manufacturing zone (~7–11 m):
 *     3 × FDM printer boxes
 *     Resin MSLA printer
 *     Metal SLM printer (white box + laser safety shroud)
 *     Post-process bench + filament spool rack
 *   Welding & forming zone (~11–14 m):
 *     Welding extraction booth (box with top exhaust)
 *     Hydraulic press column
 *     Sheet-metal folder
 *   Electronics zone (~14–18 m):
 *     2 × ESD bench stations
 *     Oscilloscope + signal analyser
 *     Reflow oven
 *     PCB mill table
 *     Component storage cabinet wall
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

// ---------------------------------------------------------------------------
// Shared exterior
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
  for (let r = 0; r < 3; r++) {
    const z = ADAPTER_H + BODY_HEIGHT * (0.3 + r * 0.17)
    for (let c = 0; c < 6; c++) {
      const angle = (c / 6) * Math.PI * 2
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

function tubePorts () {
  return union(tubePort(0), tubePort(Math.PI / 2), tubePort(Math.PI), tubePort(3 * Math.PI / 2))
}

function solarPanels () {
  return union(...[-1, 1].map(sign =>
    colorize(colorNameToRgb('navy'),
      translate([sign * (BODY_RADIUS + PANEL_W / 2), 0, ADAPTER_H + BODY_HEIGHT * 0.55 + PANEL_H_SOL / 2],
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
// Zone A — Metalworking (2–7 m)
// ---------------------------------------------------------------------------

function metalworkingZone () {
  const zFloor = ADAPTER_H + 2.0 * SCALE
  const parts  = []

  // Engine lathe — bed + headstock + tailstock + chuck
  parts.push(block(-1.0 * SCALE, -2.5 * SCALE, zFloor + 0.45 * SCALE, 3.2 * SCALE, 0.6 * SCALE, 0.9 * SCALE, 'lightgray'))  // bed
  parts.push(block(-2.4 * SCALE, -2.5 * SCALE, zFloor + 0.95 * SCALE, 0.9 * SCALE, 0.55 * SCALE, 1.0 * SCALE, 'dimgray'))   // headstock
  parts.push(block( 0.4 * SCALE, -2.5 * SCALE, zFloor + 0.95 * SCALE, 0.7 * SCALE, 0.45 * SCALE, 0.7 * SCALE, 'silver'))   // tailstock
  parts.push(colorize(colorNameToRgb('darkred'),
    translate([-2.3 * SCALE, -2.5 * SCALE, zFloor + 1.5 * SCALE],
      cylinder({ radius: 0.22 * SCALE, height: 0.22 * SCALE, segments: 12, center: [0, 0, 0] })
    )
  ))  // chuck

  // Vertical knee mill — column + table + arbor
  parts.push(block(2.8 * SCALE, -2.0 * SCALE, zFloor + 1.2 * SCALE, 0.65 * SCALE, 0.65 * SCALE, 2.4 * SCALE, 'dimgray'))   // column
  parts.push(block(2.2 * SCALE, -1.8 * SCALE, zFloor + 0.85 * SCALE, 1.2 * SCALE, 0.9 * SCALE, 0.3 * SCALE, 'lightgray'))  // table
  parts.push(block(2.8 * SCALE, -2.0 * SCALE, zFloor + 2.65 * SCALE, 0.12 * SCALE, 0.12 * SCALE, 0.7 * SCALE, 'silver'))   // spindle
  parts.push(colorize(colorNameToRgb('goldenrod'),
    translate([2.8 * SCALE, -2.0 * SCALE, zFloor + 3.35 * SCALE],
      cylinder({ radius: 0.18 * SCALE, height: 0.3 * SCALE, segments: 8, center: [0, 0, 0] })
    )
  ))  // milling head

  // Bench drill press (compact column)
  parts.push(colorize(colorNameToRgb('steelblue'),
    translate([-3.5 * SCALE, -3.0 * SCALE, zFloor + 1.0 * SCALE],
      cylinder({ radius: 0.18 * SCALE, height: 2.0 * SCALE, segments: 8, center: [0, 0, 0] })
    )
  ))
  parts.push(block(-3.5 * SCALE, -3.0 * SCALE, zFloor + 0.65 * SCALE, 0.8 * SCALE, 0.8 * SCALE, 0.15 * SCALE, 'dimgray'))

  // Belt grinder (compact box + rotating drum hint)
  parts.push(block(0, -3.8 * SCALE, zFloor + 0.7 * SCALE, 0.8 * SCALE, 0.5 * SCALE, 1.2 * SCALE, 'darkslategray'))
  parts.push(colorize(colorNameToRgb('sienna'),
    translate([0, -3.75 * SCALE, zFloor + 1.9 * SCALE],
      cylinder({ radius: 0.22 * SCALE, height: 0.6 * SCALE, segments: 12, center: [0, 0, 0] })
    )
  ))

  // Partition wall (low swarf barrier — visible at front)
  parts.push(block(0, -1.25 * SCALE, zFloor + 1.25 * SCALE, 8.0 * SCALE, 0.1 * SCALE, 2.5 * SCALE, 'ivory'))

  return union(...parts)
}

// ---------------------------------------------------------------------------
// Zone B — Additive manufacturing (7–11 m)
// ---------------------------------------------------------------------------

function additiveMfgZone () {
  const zFloor = ADAPTER_H + 7.3 * SCALE
  const parts  = []

  // 3 FDM printers in a row
  for (let p = 0; p < 3; p++) {
    const px = (-2.8 + p * 2.8) * SCALE
    parts.push(block(px, -2.5 * SCALE, zFloor + 0.3 * SCALE, 0.9 * SCALE, 0.8 * SCALE, 0.6 * SCALE, 'whitesmoke'))
    // Print volume (subtle blue tint)
    parts.push(block(px, -2.5 * SCALE, zFloor + 0.65 * SCALE, 0.7 * SCALE, 0.6 * SCALE, 0.5 * SCALE, 'lightcyan'))
    // Filament spool on top
    parts.push(colorize([0.8, 0.5, 0.2, 1],
      translate([px, -2.15 * SCALE, zFloor + 0.95 * SCALE],
        cylinder({ radius: 0.22 * SCALE, height: 0.12 * SCALE, segments: 12, center: [0, 0, 0] })
      )
    ))
  }

  // Resin MSLA printer (squat black box with UV-orange lid)
  parts.push(block(3.2 * SCALE, -2.5 * SCALE, zFloor + 0.25 * SCALE, 0.7 * SCALE, 0.6 * SCALE, 0.5 * SCALE, 'black'))
  parts.push(block(3.2 * SCALE, -2.5 * SCALE, zFloor + 0.52 * SCALE, 0.72 * SCALE, 0.62 * SCALE, 0.08 * SCALE, 'orangered'))

  // Metal SLM printer (larger white box + laser safety amber shroud)
  parts.push(block(-3.2 * SCALE, -2.5 * SCALE, zFloor + 0.65 * SCALE, 1.2 * SCALE, 1.0 * SCALE, 1.3 * SCALE, 'whitesmoke'))
  parts.push(block(-3.2 * SCALE, -2.0 * SCALE, zFloor + 1.3 * SCALE, 1.1 * SCALE, 0.08 * SCALE, 1.2 * SCALE, 'darkgoldenrod'))

  // Post-process bench (deburring / washing)
  parts.push(block(0, -3.8 * SCALE, zFloor + 0.8 * SCALE, 3.5 * SCALE, 0.6 * SCALE, 0.9 * SCALE, 'gainsboro'))

  return union(...parts)
}

// ---------------------------------------------------------------------------
// Zone C — Welding & forming (11–14 m)
// ---------------------------------------------------------------------------

function weldingZone () {
  const zFloor = ADAPTER_H + 11.2 * SCALE
  const parts  = []

  // Welding extraction booth (box with gap top = simplified open-top box)
  const boothOuter = cuboid({ size: [2.5 * SCALE, 2.5 * SCALE, 2.4 * SCALE], center: [-1.0 * SCALE, -2.2 * SCALE, zFloor + 1.2 * SCALE] })
  const boothInner = cuboid({ size: [2.2 * SCALE, 2.2 * SCALE, 2.5 * SCALE], center: [-1.0 * SCALE, -2.2 * SCALE, zFloor + 1.3 * SCALE] })
  parts.push(colorize([0.4, 0.4, 0.4, 0.6], subtract(boothOuter, boothInner)))
  // Welding table inside booth
  parts.push(block(-1.0 * SCALE, -2.2 * SCALE, zFloor + 0.9 * SCALE, 1.5 * SCALE, 1.5 * SCALE, 0.12 * SCALE, 'darkslategray'))
  // Extraction duct on top
  parts.push(colorize(colorNameToRgb('silver'),
    translate([-1.0 * SCALE, -2.2 * SCALE, zFloor + 2.5 * SCALE],
      cylinder({ radius: 0.2 * SCALE, height: 0.4 * SCALE, segments: 8, center: [0, 0, 0] })
    )
  ))

  // Hydraulic press (vertical column + moving ram)
  parts.push(colorize(colorNameToRgb('steelblue'),
    translate([2.8 * SCALE, -2.5 * SCALE, zFloor + 1.2 * SCALE],
      cylinder({ radius: 0.22 * SCALE, height: 2.4 * SCALE, segments: 8, center: [0, 0, 0] })
    )
  ))
  parts.push(block(2.8 * SCALE, -2.5 * SCALE, zFloor + 0.07 * SCALE, 1.4 * SCALE, 1.0 * SCALE, 0.15 * SCALE, 'dimgray'))
  parts.push(block(2.8 * SCALE, -2.5 * SCALE, zFloor + 1.2 * SCALE, 0.95 * SCALE, 0.7 * SCALE, 0.3 * SCALE, 'silver'))

  // Sheet-metal folder (long bed + upper jaw)
  parts.push(block(-3.0 * SCALE, -2.5 * SCALE, zFloor + 0.75 * SCALE, 2.0 * SCALE, 0.7 * SCALE, 0.9 * SCALE, 'lightgray'))
  parts.push(block(-3.0 * SCALE, -2.15 * SCALE, zFloor + 1.0 * SCALE, 2.0 * SCALE, 0.06 * SCALE, 0.55 * SCALE, 'silver'))

  return union(...parts)
}

// ---------------------------------------------------------------------------
// Zone D — Electronics (14–18 m)
// ---------------------------------------------------------------------------

function electronicsZone () {
  const zFloor = ADAPTER_H + 14.2 * SCALE
  const parts  = []

  // 2 × ESD bench stations (yellow anti-static mat tone)
  for (const [bx, by] of [[-2.0, -2.5], [2.0, -2.5]]) {
    parts.push(block(bx * SCALE, by * SCALE, zFloor + 0.8 * SCALE, 2.5 * SCALE, 0.8 * SCALE, 0.1 * SCALE, 'darkkhaki'))
    parts.push(block(bx * SCALE, by * SCALE, zFloor + 0.38 * SCALE, 2.5 * SCALE, 0.8 * SCALE, 0.75 * SCALE, 'beige'))
    // Monitor on bench
    parts.push(block(bx * SCALE, (by - 0.3) * SCALE, zFloor + 1.2 * SCALE, 0.06 * SCALE, 0.9 * SCALE, 0.55 * SCALE, 'midnightblue'))
  }

  // Oscilloscope + signal analyser cluster (3 stacked units)
  for (let u = 0; u < 3; u++) {
    parts.push(block(-4.0 * SCALE, -2.5 * SCALE, zFloor + (0.25 + u * 0.32) * SCALE, 0.5 * SCALE, 0.9 * SCALE, 0.3 * SCALE, 'darkgray'))
  }

  // Reflow oven (box with conveyor hint)
  parts.push(block(3.8 * SCALE, -2.8 * SCALE, zFloor + 0.5 * SCALE, 0.8 * SCALE, 1.0 * SCALE, 0.7 * SCALE, 'sienna'))
  parts.push(block(3.8 * SCALE, -2.8 * SCALE, zFloor + 0.55 * SCALE, 1.0 * SCALE, 0.6 * SCALE, 0.1 * SCALE, 'silver'))

  // PCB mill table
  parts.push(block(0, -3.5 * SCALE, zFloor + 0.8 * SCALE, 2.0 * SCALE, 0.7 * SCALE, 0.9 * SCALE, 'gainsboro'))
  parts.push(block(0, -3.5 * SCALE, zFloor + 0.9 * SCALE, 1.4 * SCALE, 0.5 * SCALE, 0.6 * SCALE, 'lightblue'))

  // Component storage cabinet wall (3 tall cabinets with drawers)
  for (let c = 0; c < 3; c++) {
    const cx = (-2.0 + c * 2.0) * SCALE
    parts.push(block(cx, -3.9 * SCALE, zFloor + 1.7 * SCALE, 1.5 * SCALE, 0.45 * SCALE, 3.1 * SCALE, 'ivory'))
    for (let d = 0; d < 5; d++) {
      parts.push(block(cx, -3.69 * SCALE, zFloor + (0.4 + d * 0.55) * SCALE, 1.2 * SCALE, 0.06 * SCALE, 0.45 * SCALE, 'lightgray'))
      parts.push(colorize(colorNameToRgb('silver'),
        translate([cx, -3.66 * SCALE, zFloor + (0.62 + d * 0.55) * SCALE],
          cylinder({ radius: 0.06 * SCALE, height: 0.08 * SCALE, segments: 8, center: [0, 0, 0] })
        )
      ))
    }
  }

  return union(...parts)
}

function deckSlabs () {
  return union(...[7.0, 11.0, 14.0].map(h => {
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

function workshopInterior () {
  return union(deckSlabs(), metalworkingZone(), additiveMfgZone(), weldingZone(), electronicsZone(),
    humanFigure(-2.5 * SCALE, 0.0 * SCALE, ADAPTER_H + 2.0 * SCALE),
    humanFigure(1.5 * SCALE, -1.5 * SCALE, ADAPTER_H + 2.0 * SCALE),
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
    captions: ['🌕 Exterior (surface)', '🔧 Interior cutaway', '🚀 Descent (nose on)'],
    initial:  'exterior',
    caption:  'Configuration',
  }]
}

function roofAccessories () {
  const Z_CROWN = 2155 // crown plate top (~21.55 m above ground)
  // Crane/hoist mast — extends above the crown so the workshop can lift
  // heavy components onto the roof for external assembly, inspection, or
  // staging before transport.  Folding jib arm shown in upright position.
  const craneMast = colorize([0.55, 0.58, 0.62, 1.0],
    translate([-50, 0, Z_CROWN + 200],
      cylinder({ radius: 15, height: 400, segments: 8, center: [0,0,0] })))
  const jibArm = colorize([0.60, 0.63, 0.67, 1.0],
    translate([-50, 0, Z_CROWN + 402],
      rotate([0, Math.PI/4, 0],
        cylinder({ radius: 8, height: 250, segments: 8, center: [0,0,0] }))))
  const hookBlock = colorize([0.40, 0.42, 0.48, 1.0],
    translate([50, 0, Z_CROWN + 430],
      sphere({ radius: 18, segments: 10 })))

  // Work-light mast — floods the immediate roof area for night-shift
  // external maintenance operations.
  const lightMast = colorize([0.80, 0.82, 0.86, 1.0],
    translate([60, 0, Z_CROWN + 120],
      cylinder({ radius: 6, height: 240, segments: 8, center: [0,0,0] })))
  const lightHead = colorize([1.00, 0.92, 0.70, 1.0],
    translate([60, 0, Z_CROWN + 248],
      sphere({ radius: 20, segments: 10 })))
  return union(craneMast, jibArm, hookBlock, lightMast, lightHead)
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
      workshopInterior(),
      workshopStairways(),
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

/** Starworkshop — ladders connecting fab floor → upper shop → stores loft */
function workshopStairways () {
  const cx = 3.2 * SCALE
  const cy = -1.8 * SCALE
  return union(
    ladderSection(ADAPTER_H,                ADAPTER_H + 2.0 * SCALE,  cx, cy),
    ladderSection(ADAPTER_H + 2.0 * SCALE,  ADAPTER_H + 11.2 * SCALE, cx, cy),
    ladderSection(ADAPTER_H + 11.2 * SCALE, ADAPTER_H + 14.2 * SCALE, cx, cy),
  )
}

module.exports = { main, getParameterDefinitions }
