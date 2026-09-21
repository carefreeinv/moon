/**
 * Starcare — Barbershop, dental bay and personal care module (Starboost Stage 3)
 * OpenJSCAD V2 model, 1:10 scale
 *
 * Exterior: identical Starhome-family 9 m cylinder.
 *
 * Interior floor plan (bottom → top):
 *   Barbershop deck (~2–7 m):
 *     3 full barber stations (chair + footrest + headrest + vacuum shroud collar)
 *     Mirror wall panel (backlit slab)
 *     Styling tool storage rail
 *     Waiting area bench + side table
 *   Dental bay (~7–12 m):
 *     3 dental chairs (reclined, padded)
 *     Overhead lamp arm + X-ray unit on articulated post
 *     Instrument tray beside each chair
 *     Supply cabinet + autoclave steriliser
 *   Hygiene / nail zone (~12–17 m):
 *     2 nail stations (low table + lamp + ventilation hood)
 *     Skincare / massage table pair
 *     Supply shelving wall (consumable racks)
 *     Autoclave steriliser cylindrical vessel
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
const WIN_R          = 0.30 * SCALE
const WIN_DEPTH      = BODY_WALL + 0.01 * SCALE
const PANEL_W        = 0.5  * SCALE
const PANEL_L        = 4.0  * SCALE
const PANEL_H_SOL    = 3.5  * SCALE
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
// Exterior shell helpers
// ---------------------------------------------------------------------------

function habitatShell () {
  const outer = cylinder({ radius: BODY_RADIUS, height: BODY_HEIGHT,
                            segments: 32, center: [0, 0, BODY_HEIGHT / 2 + ADAPTER_H] })
  const inner = cylinder({ radius: BODY_RADIUS - BODY_WALL, height: BODY_HEIGHT + 1,
                            segments: 32, center: [0, 0, BODY_HEIGHT / 2 + ADAPTER_H] })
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
  const zOffsets = [0.2, 0.4, 0.6]
  for (const a of angles) {
    for (const zo of zOffsets) {
      const z = ADAPTER_H + BODY_HEIGHT * zo
      parts.push(colorize([0.8, 0.95, 1.0, 1.0],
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
// Barbershop deck (2–7 m)
// ---------------------------------------------------------------------------

function barberChair (cx, cy, zFloor) {
  const parts = []
  // Seat base + cushion
  parts.push(block(cx, cy, zFloor + 0.6 * SCALE, 0.65 * SCALE, 0.7 * SCALE, 0.55 * SCALE, 'dimgray'))
  parts.push(block(cx, cy, zFloor + 0.88 * SCALE, 0.55 * SCALE, 0.6 * SCALE, 0.15 * SCALE, 'ivory'))
  // Angled back (slightly tilted — approximate with raised block)
  parts.push(block(cx, cy - 0.3 * SCALE, zFloor + 1.25 * SCALE, 0.55 * SCALE, 0.14 * SCALE, 0.80 * SCALE, 'dimgray'))
  // Headrest cylinder
  parts.push(colorize(colorNameToRgb('ivory'),
    translate([cx, (cy - 0.3) * 1, zFloor + 1.7 * SCALE],
      cylinder({ radius: 0.14 * SCALE, height: 0.22 * SCALE, segments: 12, center: [0, 0, 0] })
    )
  ))
  // Footrest
  parts.push(block(cx, cy + 0.52 * SCALE, zFloor + 0.32 * SCALE, 0.5 * SCALE, 0.30 * SCALE, 0.12 * SCALE, 'darkgray'))
  // Vacuum shroud collar (torus approximated as thin ring cylinder)
  parts.push(
    subtract(
      colorize(colorNameToRgb('steelblue'),
        translate([cx, cy - 0.3 * SCALE, zFloor + 1.7 * SCALE],
          cylinder({ radius: 0.28 * SCALE, height: 0.07 * SCALE, segments: 16, center: [0, 0, 0] })
        )
      ),
      colorize(colorNameToRgb('steelblue'),
        translate([cx, cy - 0.3 * SCALE, zFloor + 1.7 * SCALE],
          cylinder({ radius: 0.15 * SCALE, height: 0.08 * SCALE, segments: 16, center: [0, 0, 0] })
        )
      )
    )
  )
  return union(...parts)
}

function barberDeck () {
  const zFloor = ADAPTER_H + 2.2 * SCALE
  const parts  = []
  // 3 barber chairs across X axis
  for (let i = 0; i < 3; i++) {
    const cx = (-2.2 + i * 2.2) * SCALE
    parts.push(barberChair(cx, -1.5 * SCALE, zFloor))
  }
  // Mirror wall (large backlit slab at -Y)
  parts.push(block(0, -3.8 * SCALE, zFloor + 1.4 * SCALE, 7.5 * SCALE, 0.10 * SCALE, 1.8 * SCALE, 'gainsboro'))
  // Backlight strip behind mirror
  parts.push(colorize([0.9, 0.9, 1.0, 1],
    translate([0, -3.72 * SCALE, zFloor + 1.4 * SCALE],
      cuboid({ size: [7.0 * SCALE, 0.04 * SCALE, 1.6 * SCALE] })
    )
  ))
  // Styling tool shelf above mirror
  parts.push(block(0, -3.9 * SCALE, zFloor + 2.5 * SCALE, 6.0 * SCALE, 0.25 * SCALE, 0.25 * SCALE, 'lightgray'))
  // Waiting bench
  parts.push(block(3.2 * SCALE, -2.5 * SCALE, zFloor + 0.4 * SCALE, 1.4 * SCALE, 1.6 * SCALE, 0.4 * SCALE, 'dimgray'))
  parts.push(block(3.2 * SCALE, -2.5 * SCALE, zFloor + 0.62 * SCALE, 1.2 * SCALE, 1.4 * SCALE, 0.1 * SCALE, 'ivory'))
  return union(...parts)
}

// ---------------------------------------------------------------------------
// Dental bay (7–12 m)
// ---------------------------------------------------------------------------

function dentalChair (cx, cy, zFloor) {
  const parts = []
  // Reclined seat (gentle backward tilt approx — flat + raised back)
  parts.push(block(cx, cy, zFloor + 0.55 * SCALE, 0.55 * SCALE, 0.9 * SCALE, 0.1 * SCALE, 'lightgray'))
  // Back support (sloped — approximate)
  parts.push(block(cx, cy - 0.4 * SCALE, zFloor + 0.95 * SCALE, 0.5 * SCALE, 0.12 * SCALE, 0.85 * SCALE, 'lightgray'))
  // Padding
  parts.push(block(cx, cy - 0.4 * SCALE, zFloor + 0.96 * SCALE, 0.45 * SCALE, 0.08 * SCALE, 0.75 * SCALE, 'white'))
  // Headrest
  parts.push(colorize(colorNameToRgb('white'),
    translate([cx, (cy - 0.4) * 1, zFloor + 1.4 * SCALE],
      cylinder({ radius: 0.12 * SCALE, height: 0.18 * SCALE, segments: 12, center: [0, 0, 0] })
    )
  ))
  // Overhead arm post
  parts.push(colorize(colorNameToRgb('silver'),
    translate([cx + 0.5 * SCALE, cy - 0.4 * SCALE, zFloor + 0.8 * SCALE],
      cylinder({ radius: 0.04 * SCALE, height: 1.2 * SCALE, segments: 8, center: [0, 0, 0] })
    )
  ))
  // Lamp arm horizontal
  parts.push(block(cx + 0.2 * SCALE, cy - 0.4 * SCALE, zFloor + 2.06 * SCALE, 0.65 * SCALE, 0.05 * SCALE, 0.05 * SCALE, 'silver'))
  // Lamp head (small disc)
  parts.push(colorize([1, 1, 0.85, 1],
    translate([cx - 0.06 * SCALE, cy - 0.4 * SCALE, zFloor + 2.06 * SCALE],
      cylinder({ radius: 0.14 * SCALE, height: 0.04 * SCALE, segments: 12, center: [0, 0, 0] })
    )
  ))
  // X-ray unit (small dark box on arm)
  parts.push(block(cx + 0.5 * SCALE, cy - 0.2 * SCALE, zFloor + 1.7 * SCALE, 0.15 * SCALE, 0.15 * SCALE, 0.28 * SCALE, 'black'))
  // Instrument tray (small table beside chair)
  parts.push(block(cx - 0.6 * SCALE, cy, zFloor + 0.85 * SCALE, 0.4 * SCALE, 0.55 * SCALE, 0.06 * SCALE, 'lightgray'))
  return union(...parts)
}

function dentalBay () {
  const zFloor = ADAPTER_H + 7.3 * SCALE
  const parts  = []
  for (let i = 0; i < 3; i++) {
    const cx = (-2.2 + i * 2.2) * SCALE
    parts.push(dentalChair(cx, -1.8 * SCALE, zFloor))
  }
  // Supply cabinet wall
  parts.push(block(0, -3.9 * SCALE, zFloor + 1.5 * SCALE, 7.0 * SCALE, 0.4 * SCALE, 2.5 * SCALE, 'lightgray'))
  // Cabinet doors (grid lines)
  for (let d = 0; d < 6; d++) {
    parts.push(block((-2.8 + d * 1.1) * SCALE, -3.71 * SCALE, zFloor + 1.5 * SCALE, 0.95 * SCALE, 0.04 * SCALE, 2.0 * SCALE, 'gainsboro'))
  }
  // Autoclave steriliser (cylindrical vessel)
  parts.push(colorize(colorNameToRgb('silver'),
    translate([3.5 * SCALE, -2.8 * SCALE, zFloor + 0.95 * SCALE],
      cylinder({ radius: 0.55 * SCALE, height: 1.1 * SCALE, segments: 16, center: [0, 0, 0] })
    )
  ))
  // Autoclave door ring
  parts.push(
    subtract(
      colorize(colorNameToRgb('steelblue'),
        translate([3.5 * SCALE, -2.27 * SCALE, zFloor + 0.95 * SCALE],
          cylinder({ radius: 0.5 * SCALE, height: 0.08 * SCALE, segments: 16, center: [0, 0, 0] })
        )
      ),
      colorize(colorNameToRgb('steelblue'),
        translate([3.5 * SCALE, -2.27 * SCALE, zFloor + 0.95 * SCALE],
          cylinder({ radius: 0.35 * SCALE, height: 0.09 * SCALE, segments: 16, center: [0, 0, 0] })
        )
      )
    )
  )
  return union(...parts)
}

// ---------------------------------------------------------------------------
// Nail / hygiene zone (12–17 m)
// ---------------------------------------------------------------------------

function nailStation (cx, cy, zFloor) {
  const parts = []
  // Low table
  parts.push(block(cx, cy, zFloor + 0.38 * SCALE, 0.8 * SCALE, 0.5 * SCALE, 0.06 * SCALE, 'white'))
  // Lamp arm
  parts.push(block(cx + 0.22 * SCALE, cy, zFloor + 0.8 * SCALE, 0.04 * SCALE, 0.04 * SCALE, 0.88 * SCALE, 'silver'))
  parts.push(colorize([1, 0.95, 0.7, 1],
    translate([cx + 0.22 * SCALE, cy, zFloor + 1.25 * SCALE],
      cylinder({ radius: 0.10 * SCALE, height: 0.04 * SCALE, segments: 10, center: [0, 0, 0] })
    )
  ))
  // Ventilation hood (box above)
  parts.push(block(cx, cy, zFloor + 1.45 * SCALE, 0.75 * SCALE, 0.45 * SCALE, 0.25 * SCALE, 'lightgray'))
  return union(...parts)
}

function hygieneZone () {
  const zFloor = ADAPTER_H + 12.3 * SCALE
  const parts  = []
  // 2 nail stations
  parts.push(nailStation(-2.5 * SCALE, -1.4 * SCALE, zFloor))
  parts.push(nailStation( 0.5 * SCALE, -1.4 * SCALE, zFloor))
  // Massage / skincare tables (2 flat slabs with raised head end)
  for (const mx of [-3.0, 3.0]) {
    parts.push(block(mx * SCALE, -2.5 * SCALE, zFloor + 0.55 * SCALE, 0.6 * SCALE, 1.8 * SCALE, 0.1 * SCALE, 'lightgray'))
    parts.push(block(mx * SCALE, -1.65 * SCALE, zFloor + 0.7 * SCALE, 0.55 * SCALE, 0.22 * SCALE, 0.2 * SCALE, 'white'))
  }
  // Supply shelving wall
  parts.push(block(0, -3.9 * SCALE, zFloor + 1.5 * SCALE, 7.0 * SCALE, 0.25 * SCALE, 3.5 * SCALE, 'gainsboro'))
  for (let shelf = 0; shelf < 4; shelf++) {
    parts.push(block(0, -3.78 * SCALE, zFloor + (0.4 + shelf * 0.8) * SCALE, 6.5 * SCALE, 0.08 * SCALE, 0.08 * SCALE, 'lightgray'))
  }
  // Top autoclave / steriliser unit
  parts.push(colorize(colorNameToRgb('silver'),
    translate([3.5 * SCALE, -2.5 * SCALE, zFloor + 1.2 * SCALE],
      cylinder({ radius: 0.48 * SCALE, height: 1.0 * SCALE, segments: 16, center: [0, 0, 0] })
    )
  ))
  return union(...parts)
}

function deckSlabs () {
  return union(...[7.0, 12.0].map(h => {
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

function careInterior () {
  return union(deckSlabs(), barberDeck(), dentalBay(), hygieneZone(),
    humanFigure(-2.0 * SCALE, -1.5 * SCALE, ADAPTER_H + 2.2 * SCALE),
    humanFigure(2.0 * SCALE, 0.5 * SCALE, ADAPTER_H + 2.2 * SCALE),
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
    captions: ['🌕 Exterior (surface)', '✂️ Interior cutaway', '🚀 Descent (nose on)'],
    initial:  'exterior',
    caption:  'Configuration',
  }]
}

function roofAccessories () {
  const Z_CROWN = 2155 // crown plate top (~21.55 m above ground)
  // Medical communications dish — high-bandwidth direct link for
  // teleconsultation, real-time vital-signs telemetry, and medevac comms.
  const dishMast = colorize([0.78, 0.80, 0.84, 1.0],
    translate([0, 0, Z_CROWN + 150],
      cylinder({ radius: 10, height: 300, segments: 8, center: [0,0,0] })))
  // Shallow parabolic dish: hull of small sphere (focus point) + wide disc
  const dishFocus = translate([0, 0, Z_CROWN + 310],
    sphere({ radius: 15, segments: 12 }))
  const dishRim   = translate([0, 0, Z_CROWN + 250],
    cylinder({ radius: 80, height: 10, segments: 24, center: [0,0,0] }))
  const dish = colorize([0.85, 0.88, 0.90, 1.0], hull(dishFocus, dishRim))
  // Emergency beacon strobe — high-intensity xenon lamp + omni antenna
  const beaconPole = colorize([0.90, 0.80, 0.20, 1.0],
    translate([90, 0, Z_CROWN + 50],
      cylinder({ radius: 7, height: 100, segments: 8, center: [0,0,0] })))
  const beaconLamp = colorize([1.00, 0.95, 0.50, 1.0],
    translate([90, 0, Z_CROWN + 105],
      sphere({ radius: 18, segments: 12 })))
  return union(dishMast, dish, beaconPole, beaconLamp)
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
      careInterior(),
      careStairways(),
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

/** Starcare — ladders connecting lower care → mid care → upper care */
function careStairways () {
  const cx = 3.2 * SCALE
  const cy = -1.8 * SCALE
  return union(
    ladderSection(ADAPTER_H,                ADAPTER_H + 2.2 * SCALE, cx, cy),
    ladderSection(ADAPTER_H + 2.2 * SCALE,  ADAPTER_H + 7.3 * SCALE, cx, cy),
    ladderSection(ADAPTER_H + 7.3 * SCALE,  ADAPTER_H + 12.3 * SCALE, cx, cy),
  )
}

module.exports = { main, getParameterDefinitions }
