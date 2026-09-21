/**
 * Starbay — primary airlock and EVA operations module (Starboost Stage 3)
 * OpenJSCAD V2 model, 1:10 scale (1 unit = 1 mm, model represents 1/10th of real size)
 *
 * Real-world dimensions (full scale):
 *   Body diameter:       ~9 m  (Starship-compatible)
 *   Body height:         ~16 m (dedicated airlock, shorter than habitat)
 *   Outer EVA hatch:      1.4 m wide × 2.0 m tall pressurised door (+X face)
 *   Habitat tunnel port:  2.8 m diameter Startube docking sleeve (−X face)
 *   Startube ports:       2 side ports (±Y) at Startube centreline height
 *   Solar panels:         Two small panels at upper body (~70% height)
 *   No portholes — utility/operations module; windows are a liability
 *
 * Interior zones (bottom → top):
 *   Outer airlock chamber (1–5 m):  Depressurisation/repressurisation space;
 *       HEPA pre-filter canisters, air-line quick-connects, venting manifold
 *   Suit-up bay (5–10 m):  Suit storage rail, 6 suit hangers + helmets,
 *       donning bench, glove/boot shelves, emergency O₂ panel
 *   Inner airlock (10–15 m): Decon spray nozzles, regolith boot-scraper mat,
 *       inner hatch to habitat tunnel
 *
 * Modes:
 *   exterior — Starbay on the lunar surface, roof cap in place
 *   interior — Y+ half removed to expose three-chamber floor plan
 *   descent  — nose lander attached for terminal landing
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
// Body dimensions (9 m diameter, 16 m tall — airlock, not habitat)
// ---------------------------------------------------------------------------
const BODY_RADIUS    = 4.5  * SCALE
const BODY_HEIGHT    = 16.0 * SCALE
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

// Outer EVA hatch (pressurised door on +X face)
const HATCH_W        = 1.4  * SCALE
const HATCH_H        = 2.0  * SCALE
const HATCH_DEPTH    = BODY_WALL + 0.02 * SCALE

// Habitat tunnel port (connects to Starwash — large round docking ring, −X face)
const HABITAT_PORT_R = 1.4  * SCALE
const HABITAT_PORT_D = 0.5  * SCALE

// Small solar panels (airlock lighting + lock motors)
const PANEL_W        = 0.5  * SCALE
const PANEL_L        = 3.0  * SCALE
const PANEL_H_SOL    = 2.5  * SCALE

// Nose lander (shared dimensions)
const ENG_R          = 0.38 * SCALE
const ENG_H          = 0.9  * SCALE
const ENG_RING_R     = NOSE_RADIUS * 0.55
const NUM_NOSE_ENG   = 3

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

function airlockShell () {
  const outer = cylinder({ radius: BODY_RADIUS, height: BODY_HEIGHT, segments: 32,
                            center: [0, 0, BODY_HEIGHT / 2 + ADAPTER_H] })
  const inner = cylinder({ radius: BODY_RADIUS - BODY_WALL, height: BODY_HEIGHT + 1, segments: 32,
                            center: [0, 0, BODY_HEIGHT / 2 + ADAPTER_H] })
  return colorize(colorNameToRgb('silver'), subtract(outer, inner))
}

function baseAdapter () {
  const outer = cylinder({ radius: ADAPTER_R_OUT, height: ADAPTER_H, segments: 32,
                            center: [0, 0, ADAPTER_H / 2] })
  const inner = cylinder({ radius: ADAPTER_R_IN,  height: ADAPTER_H + 1, segments: 32,
                            center: [0, 0, ADAPTER_H / 2] })
  return colorize(colorNameToRgb('dimgray'), subtract(outer, inner))
}

/** Outer EVA hatch recessed into +X face */
function evaHatch () {
  const z = ADAPTER_H + 2.5 * SCALE
  return colorize(colorNameToRgb('darkgray'),
    translate([BODY_RADIUS - HATCH_DEPTH / 2, 0, z + HATCH_H / 2],
      cuboid({ size: [HATCH_DEPTH, HATCH_W, HATCH_H] })
    )
  )
}

/** Proud frame around the EVA hatch */
function evaHatchFrame () {
  const z      = ADAPTER_H + 2.5 * SCALE
  const FRAME_T = 0.12 * SCALE
  const FRAME_D = 0.06 * SCALE
  return colorize(colorNameToRgb('steelblue'),
    translate([BODY_RADIUS, 0, z + HATCH_H / 2],
      cuboid({ size: [FRAME_D, HATCH_W + FRAME_T * 2, HATCH_H + FRAME_T * 2] })
    )
  )
}

/** Large habitat tunnel port on −X face → connects to Starwash */
function habitatPort () {
  const z  = ADAPTER_H + BODY_HEIGHT * 0.4
  const px = -(BODY_RADIUS + HABITAT_PORT_D / 2)
  return colorize(colorNameToRgb('darkgray'),
    translate([px, 0, z],
      rotate([0, Math.PI / 2, 0],
        cylinder({ radius: HABITAT_PORT_R, height: HABITAT_PORT_D, segments: 16, center: [0, 0, 0] })
      )
    )
  )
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
    translate([px, py, 2.65 * SCALE],
      rotate([0, Math.PI / 2, angleRad],
        cylinder({ radius: TUBE_PORT_R, height: TUBE_PORT_DEPTH, segments: 16, center: [0, 0, 0] })
      )
    )
  )
}

function tubePorts () {
  return union(tubePort(Math.PI / 2), tubePort(3 * Math.PI / 2))
}

function solarPanel (sign) {
  return colorize(colorNameToRgb('navy'),
    translate([sign * (BODY_RADIUS + PANEL_W / 2), 0,
               ADAPTER_H + BODY_HEIGHT * 0.7 + PANEL_H_SOL / 2],
      cuboid({ size: [PANEL_W, PANEL_L, PANEL_H_SOL] })
    )
  )
}

function solarPanels () { return union(solarPanel(1), solarPanel(-1)) }

/** Small pressure indicator panel on exterior next to hatch */
function airPressurePanel () {
  return colorize(colorNameToRgb('lightyellow'),
    translate([BODY_RADIUS + 0.03 * SCALE, 1.2 * SCALE, ADAPTER_H + 4.5 * SCALE],
      cuboid({ size: [0.05 * SCALE, 0.6 * SCALE, 0.4 * SCALE] })
    )
  )
}

function roofCap () {
  const zBase = ADAPTER_H + BODY_HEIGHT
  const diskH = 0.4 * SCALE
  return colorize(colorNameToRgb('silver'),
    hull(
      cylinder({ radius: BODY_RADIUS, height: diskH, segments: 32,
                 center: [0, 0, zBase + diskH / 2] }),
      cylinder({ radius: ROOF_FLAT_R, height: diskH, segments: 32,
                 center: [0, 0, zBase + ROOF_H - diskH / 2] })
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
      return translate(
        [STUB_RING_R * Math.cos(angle), STUB_RING_R * Math.sin(angle), zPlate + STUB_H / 2],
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
    cylinder({ radius: NOSE_RADIUS, height: NOSE_HEIGHT, segments: 32,
               center: [0, 0, zBase + NOSE_HEIGHT / 2] }),
    cylinder({ radius: NOSE_RADIUS - NOSE_WALL, height: NOSE_HEIGHT + 1, segments: 32,
               center: [0, 0, zBase + NOSE_HEIGHT / 2] })
  )
  const domeTop = zBase + NOSE_HEIGHT
  const dome = subtract(
    sphere({ radius: DOME_RADIUS, segments: 24, center: [0, 0, domeTop] }),
    cylinder({ radius: DOME_RADIUS + 1, height: DOME_RADIUS * 2 + 2, segments: 24,
               center: [0, 0, domeTop - (DOME_RADIUS + 1)] })
  )
  return colorize(colorNameToRgb('whitesmoke'), union(shell, dome))
}

function separationCollar (z) {
  return colorize(colorNameToRgb('orange'),
    subtract(
      cylinder({ radius: COLLAR_R_OUT, height: COLLAR_H, segments: 32,
                 center: [0, 0, z + COLLAR_H / 2] }),
      cylinder({ radius: COLLAR_R_IN,  height: COLLAR_H + 1, segments: 32,
                 center: [0, 0, z + COLLAR_H / 2] })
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
// Interior
// ---------------------------------------------------------------------------

function block (x, y, z, sx, sy, sz, col) {
  return colorize(colorNameToRgb(col),
    translate([x, y, z], cuboid({ size: [sx, sy, sz] }))
  )
}

/** Outer airlock chamber (0–5 m): depressurise / repressurise space */
function outerAirlockChamber () {
  const zFloor = ADAPTER_H
  const parts  = []
  // Floor slab
  parts.push(block(0, 0, zFloor + 0.05 * SCALE, 7.0 * SCALE, 7.0 * SCALE, 0.1 * SCALE, 'lightgray'))
  // HEPA pre-filter canisters (×2, floor level)
  for (const sx of [-1.5 * SCALE, 1.5 * SCALE]) {
    parts.push(colorize(colorNameToRgb('darkgray'),
      translate([sx, 3.0 * SCALE, zFloor + 0.75 * SCALE],
        cylinder({ radius: 0.35 * SCALE, height: 1.5 * SCALE, segments: 12, center: [0, 0, 0] })
      )
    ))
  }
  // Air-line quick-connects (4 along aft wall)
  for (let i = 0; i < 4; i++) {
    parts.push(block(-2.5 * SCALE, (-1.5 + i * 1.0) * SCALE, zFloor + 1.5 * SCALE,
      0.08 * SCALE, 0.25 * SCALE, 0.25 * SCALE, 'steelblue'))
  }
  // Venting manifold pipe along chamber ceiling
  parts.push(block(0, 0, zFloor + 4.7 * SCALE, 7.0 * SCALE, 0.15 * SCALE, 0.15 * SCALE, 'silver'))
  // Inner face of outer EVA hatch (dark panel)
  parts.push(block(-BODY_RADIUS * 0.72, 0, zFloor + 2.5 * SCALE,
    0.1 * SCALE, HATCH_W, HATCH_H, 'dimgray'))
  return union(...parts)
}

/** Suit-up bay (5–10 m): suit storage, donning bench, shelves */
function suitUpBay () {
  const zFloor = ADAPTER_H + 5.0 * SCALE
  const parts  = []
  // Horizontal suit rail
  parts.push(block(0, 0, zFloor + 2.2 * SCALE, 6.0 * SCALE, 0.08 * SCALE, 0.08 * SCALE, 'silver'))
  // 6 hanging suits (body + helmet)
  for (let i = 0; i < 6; i++) {
    const tx = (-2.5 + i * 1.0) * SCALE
    parts.push(block(tx, -0.5 * SCALE, zFloor + 1.0 * SCALE,
      0.55 * SCALE, 0.35 * SCALE, 2.0 * SCALE, 'whitesmoke'))
    parts.push(colorize(colorNameToRgb('white'),
      translate([tx, -0.5 * SCALE, zFloor + 2.25 * SCALE],
        sphere({ radius: 0.28 * SCALE, segments: 10 })
      )
    ))
  }
  // Donning bench
  parts.push(block(0, 2.5 * SCALE, zFloor + 0.45 * SCALE, 5.0 * SCALE, 0.5 * SCALE, 0.45 * SCALE, 'sandybrown'))
  // Glove/boot shelves (two tiers on aft wall)
  parts.push(block(0, 3.2 * SCALE, zFloor + 1.3 * SCALE, 5.5 * SCALE, 0.3 * SCALE, 0.6 * SCALE, 'lightgray'))
  parts.push(block(0, 3.2 * SCALE, zFloor + 2.1 * SCALE, 5.5 * SCALE, 0.3 * SCALE, 0.6 * SCALE, 'lightgray'))
  // Emergency O₂ panel on side wall
  parts.push(block(-3.5 * SCALE, -2.5 * SCALE, zFloor + 1.5 * SCALE,
    0.08 * SCALE, 1.0 * SCALE, 0.8 * SCALE, 'orange'))
  return union(...parts)
}

/** Inner airlock / transition chamber (10–15 m) */
function innerAirlockChamber () {
  const zFloor = ADAPTER_H + 10.0 * SCALE
  const parts  = []
  parts.push(block(0, 0, zFloor + 0.05 * SCALE, 7.0 * SCALE, 7.0 * SCALE, 0.1 * SCALE, 'lightgray'))
  // Decon spray nozzles in ceiling (2 × 2 grid)
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      parts.push(colorize(colorNameToRgb('silver'),
        translate([(-1.5 + i * 3.0) * SCALE, (-1.5 + j * 3.0) * SCALE, zFloor + 4.5 * SCALE],
          sphere({ radius: 0.1 * SCALE, segments: 8 })
        )
      ))
    }
  }
  // Regolith boot-scraper mat
  parts.push(block(-2.8 * SCALE, 0, zFloor + 0.08 * SCALE, 1.5 * SCALE, 3.5 * SCALE, 0.08 * SCALE, 'dimgray'))
  // Inner hatch panel (to habitat corridor)
  parts.push(block(BODY_RADIUS * 0.72, 0, zFloor + 2.5 * SCALE,
    0.1 * SCALE, HATCH_W, HATCH_H, 'gray'))
  return union(...parts)
}

function humanFigure (cx, cy, zFloor) {
  const body = colorize([0.80, 0.65, 0.55, 1.0],
    cylinder({ radius: 0.22 * SCALE, height: 1.45 * SCALE, segments: 8,
               center: [cx, cy, zFloor + 0.725 * SCALE] }))
  const head = colorize([0.80, 0.65, 0.55, 1.0],
    sphere({ radius: 0.18 * SCALE, segments: 8,
             center: [cx, cy, zFloor + 1.63 * SCALE] }))
  return union(body, head)
}

function airlockInterior () {
  return union(
    outerAirlockChamber(),
    suitUpBay(),
    innerAirlockChamber(),
    humanFigure(0, 0, ADAPTER_H + 5.5 * SCALE),
  )
}

function cutawayMask () {
  return cuboid({
    size:   [BODY_RADIUS * 2 + 2, BODY_RADIUS + 2, BODY_HEIGHT + ADAPTER_H * 2 + 4],
    center: [0, (BODY_RADIUS + 2) / 2 + 0.01, (BODY_HEIGHT + ADAPTER_H * 2) / 2],
  })
}

function exteriorParts () {
  return [
    airlockShell(), baseAdapter(),
    evaHatch(), evaHatchFrame(), habitatPort(),
    utilityPorts(), tubePorts(), solarPanels(), airPressurePanel(),
  ]
}

// ---------------------------------------------------------------------------
// Parameters
// ---------------------------------------------------------------------------
function getParameterDefinitions () {
  return [{
    name: 'mode', type: 'choice',
    values:   ['exterior', 'interior', 'descent'],
    captions: ['🌕 Exterior (surface)', '🚪 Interior cutaway', '🚀 Descent (nose on)'],
    initial:  'exterior',
    caption:  'Configuration',
  }]
}

function main (params) {
  const mode = params?.mode ?? 'exterior'

  if (mode === 'exterior') {
    return [...exteriorParts(), roofCap(), roofCrownPlate(), attachmentStubs()]
  }

  if (mode === 'interior') {
    const mask = cutawayMask()
    return [
      colorize(colorNameToRgb('silver'), subtract(airlockShell(), mask)),
      colorize(colorNameToRgb('dimgray'), subtract(baseAdapter(), mask)),
      evaHatch(), evaHatchFrame(), roofCap(),
      airlockInterior(),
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

module.exports = { main, getParameterDefinitions }
