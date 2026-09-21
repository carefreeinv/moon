/**
 * Starstudio — broadcast and video production module (Starboost Stage 3)
 * OpenJSCAD V2 model, 1:10 scale
 *
 * Exterior identical to Starcafe / Starhome family (9 m diameter, 18 m body).
 *
 * Interior floor plan (viewed in 'interior' mode):
 *   Lower zone  (~3–8 m):  Broadcast studio — lighting grid, anchor desk, SET backdrop
 *   Mid zone    (~8–13 m): Control room — glass partition, production desk, monitors
 *   Upper zone  (~13–17 m): 2 × recording suites separated by partition wall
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
  return union(tubePort(0), tubePort(Math.PI))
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
// Interior — Starstudio floor plan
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

// Broadcast studio — lower zone (~3–7.5 m)
function broadcastStudio () {
  const zFloor = ADAPTER_H + 3.0 * SCALE
  const parts  = []

  // Ceiling lighting rig — two crossing beam rails
  parts.push(block(0, 0, zFloor + 4.5*SCALE, 7.0*SCALE, 0.15*SCALE, 0.15*SCALE, 'darkgray'))
  parts.push(block(0, 0, zFloor + 4.5*SCALE, 0.15*SCALE, 5.5*SCALE, 0.15*SCALE, 'darkgray'))
  // 6 LED fixture cylinders hanging from crossing rails
  const fixturePositions = [[-2,0],[0,0],[2,0],[0,-1.5],[0,1.5],[-1,1]]
  for (const [fx, fy] of fixturePositions) {
    parts.push(colorize([1, 0.95, 0.7, 1],
      translate([fx*SCALE, fy*SCALE, zFloor + 4.2*SCALE],
        cylinder({ radius: 0.15*SCALE, height: 0.3*SCALE, segments: 8, center: [0, 0, 0] })
      )
    ))
  }

  // Anchor news desk (front-centre of studio)
  parts.push(block(-1.5*SCALE, 0, zFloor + 0.75*SCALE, 3.0*SCALE, 1.0*SCALE, 0.08*SCALE, 'saddlebrown'))
  // Two anchor chairs
  for (const cx of [-0.6, 0.6]) {
    parts.push(colorize(colorNameToRgb('black'),
      translate([cx*SCALE, -0.3*SCALE, zFloor + 0.45*SCALE],
        cylinder({ radius: 0.3*SCALE, height: 0.9*SCALE, segments: 8, center: [0, 0, 0] })
      )
    ))
  }

  // Backdrop flat panel (Moon News set) — large LED wall behind desk
  parts.push(block(-1.5*SCALE, 3.2*SCALE, zFloor + 1.6*SCALE, 4.0*SCALE, 0.12*SCALE, 2.8*SCALE, 'royalblue'))

  // 3 camera rails on opposite side (fixed-mount stubs)
  for (const [cx, cz] of [[-2, 1.2], [0, 1.2], [2, 1.2]]) {
    parts.push(block(cx*SCALE, -3.5*SCALE, zFloor + cz*SCALE, 0.1*SCALE, 0.5*SCALE, 0.1*SCALE, 'black'))
  }

  return union(...parts)
}

// Control room — mid zone (~8–12 m); separated by glass partition
function controlRoom () {
  const zFloor = ADAPTER_H + 8.0 * SCALE
  const parts  = []

  // Glass partition between studio and control room (very thin flat slab)
  parts.push(block(0, 0.5*SCALE, zFloor - 0.5*SCALE, 7.0*SCALE, 0.08*SCALE, 4.5*SCALE, 'lightcyan'))

  // Curved production desk (approximated by hull of 2 cuboids)
  const deskFront = translate([0, -1.2*SCALE, zFloor + 0.78*SCALE],
    cuboid({ size: [5.5*SCALE, 0.08*SCALE, 0.08*SCALE] })
  )
  const deskBack = translate([0, 0.2*SCALE, zFloor + 0.78*SCALE],
    cuboid({ size: [4.5*SCALE, 0.08*SCALE, 0.08*SCALE] })
  )
  parts.push(colorize(colorNameToRgb('dimgray'), hull(deskFront, deskBack)))

  // 6 monitor slabs on production desk
  for (let m = 0; m < 6; m++) {
    const mx = (-2.5 + m) * SCALE
    parts.push(block(mx, -0.5*SCALE, zFloor + 1.2*SCALE, 0.06*SCALE, 0.5*SCALE, 0.4*SCALE, 'midnightblue'))
  }

  // Director's chair (centre)
  parts.push(colorize(colorNameToRgb('black'),
    translate([0, -0.8*SCALE, zFloor + 0.45*SCALE],
      cylinder({ radius: 0.28*SCALE, height: 0.9*SCALE, segments: 8, center: [0, 0, 0] })
    )
  ))

  // Archive storage unit (aft)
  parts.push(block(0, 3.5*SCALE, zFloor + 1.0*SCALE, 3.0*SCALE, 0.8*SCALE, 2.0*SCALE, 'slategray'))

  return union(...parts)
}

// Two recording suites — upper zone (~13–17 m)
function recordingSuites () {
  const zFloor = ADAPTER_H + 13.0 * SCALE
  const parts  = []

  // Centre partition wall dividing the two suites
  parts.push(block(0, 0, zFloor + 2.0*SCALE, 0.15*SCALE, 7.0*SCALE, 4.0*SCALE, 'lightgray'))

  // Suite A (−X side)
  parts.push(block(-2.5*SCALE, 1.5*SCALE, zFloor + 0.78*SCALE, 1.2*SCALE, 0.7*SCALE, 0.06*SCALE, 'dimgray')) // desk
  parts.push(block(-2.5*SCALE, 1.5*SCALE, zFloor + 1.2*SCALE, 0.06*SCALE, 0.55*SCALE, 0.38*SCALE, 'slategray')) // monitor
  parts.push(colorize(colorNameToRgb('black'), // camera on stand
    translate([-2.5*SCALE, -1.0*SCALE, zFloor + 1.2*SCALE],
      cylinder({ radius: 0.1*SCALE, height: 1.0*SCALE, segments: 6, center: [0, 0, 0] })
    )
  ))
  parts.push(block(-2.5*SCALE, -1.0*SCALE, zFloor + 1.75*SCALE, 0.3*SCALE, 0.2*SCALE, 0.18*SCALE, 'darkgray')) // camera head

  // Suite B (+X side) — mirror of A
  parts.push(block(2.5*SCALE, 1.5*SCALE, zFloor + 0.78*SCALE, 1.2*SCALE, 0.7*SCALE, 0.06*SCALE, 'dimgray'))
  parts.push(block(2.5*SCALE, 1.5*SCALE, zFloor + 1.2*SCALE, 0.06*SCALE, 0.55*SCALE, 0.38*SCALE, 'slategray'))
  parts.push(colorize(colorNameToRgb('black'),
    translate([2.5*SCALE, -1.0*SCALE, zFloor + 1.2*SCALE],
      cylinder({ radius: 0.1*SCALE, height: 1.0*SCALE, segments: 6, center: [0, 0, 0] })
    )
  ))
  parts.push(block(2.5*SCALE, -1.0*SCALE, zFloor + 1.75*SCALE, 0.3*SCALE, 0.2*SCALE, 0.18*SCALE, 'darkgray'))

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

function studioInterior () {
  return union(
    deckSlab(ADAPTER_H + 3.0 * SCALE),
    deckSlab(ADAPTER_H + 8.0 * SCALE),
    deckSlab(ADAPTER_H + 13.0 * SCALE),
    broadcastStudio(),
    controlRoom(),
    recordingSuites(),
    humanFigure(-2.5 * SCALE, -1.0 * SCALE, ADAPTER_H + 3.0 * SCALE),
    humanFigure(1.0 * SCALE, 1.5 * SCALE, ADAPTER_H + 3.0 * SCALE),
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
        '🎬 Interior cutaway',
        '🚀 Descent (nose on)',
      ],
      initial:  'exterior',
      caption:  'Configuration',
    },
  ]
}

function roofAccessories () {
  const Z_CROWN = 2155 // crown plate top (~21.55 m above ground)
  // Observation crown ring — a low ring of viewports mounted around the
  // exterior of the crown plate, giving the studio unobstructed sky views
  // for artists, photographers, and virtual-reality capture.
  const crownRing = colorize([0.40, 0.44, 0.55, 1.0],
    subtract(
      cylinder({ radius: 130, height: 80, segments: 32, center: [0, 0, Z_CROWN + 40] }),
      cylinder({ radius: 90,  height: 90, segments: 32, center: [0, 0, Z_CROWN + 40] })
    ))
  // Broadcast relay dish — media production needs real-time uplink for
  // live transmissions, VR stream uploads, and Earth-side distribution.
  const castMast = colorize([0.78, 0.80, 0.84, 1.0],
    translate([0, 0, Z_CROWN + 130],
      cylinder({ radius: 9, height: 260, segments: 8, center: [0,0,0] })))
  const castFoc  = translate([0, 0, Z_CROWN + 330],
    sphere({ radius: 16, segments: 10 }))
  const castRim  = translate([0, 0, Z_CROWN + 270],
    cylinder({ radius: 75, height: 10, segments: 24, center: [0,0,0] }))
  const castDish = colorize([0.88, 0.90, 0.92, 1.0], hull(castFoc, castRim))
  return union(crownRing, castMast, castDish)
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
    const mask = cutawayMask()
    return [
      colorize(colorNameToRgb('gainsboro'), subtract(habitatShell(), mask)),
      colorize(colorNameToRgb('dimgray'),   subtract(baseAdapter(), mask)),
      windows(),
      roofCap(),
      studioInterior(),
      studioStairways(),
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

/** Starstudio — ladders connecting recording → mixing → broadcast */
function studioStairways () {
  const cx = 3.2 * SCALE
  const cy = -1.8 * SCALE
  return union(
    ladderSection(ADAPTER_H,               ADAPTER_H + 3.0 * SCALE,  cx, cy),
    ladderSection(ADAPTER_H + 3.0 * SCALE, ADAPTER_H + 8.0 * SCALE,  cx, cy),
    ladderSection(ADAPTER_H + 8.0 * SCALE, ADAPTER_H + 13.0 * SCALE, cx, cy),
  )
}

module.exports = { main, getParameterDefinitions }
