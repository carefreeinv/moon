/**
 * Stargarden — hydroponic food-production module (Starboost Stage 3)
 * OpenJSCAD V2 model, 1:10 scale
 *
 * Unique structural feature: double-wall water-jacket construction.
 * The hull encloses a 40 cm annular water channel (radiation shielding +
 * thermal mass + emergency water reserve), then the inner grow cylinder
 * houses 4 stacked hydroponic tiers.
 *
 * Exterior mode:
 *   Upper 70 % of hull rendered in ETFE-panel sky-blue (transparent in life)
 *   Lower 30 % remains standard structural gainsboro
 *   Grow-light glow visible as cyan bloom through upper panels
 *
 * Interior mode (cutaway):
 *   Cross-section exposes the three concentric layers:
 *     Outer hull shell → water jacket ring (blue, ~40 cm) → grow volume
 *   Four grow tiers (annular disk floors with LED strip rows + plant rows)
 *   Base utility deck: nutrient mixing tanks + pump manifolds
 *
 * Modes:
 *   exterior — surface view with ETFE upper panels
 *   interior — cutaway showing cross-section and grow tiers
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
const JACKET_WALL    = 0.40 * SCALE          // water jacket thickness
const GROW_R         = (BODY_RADIUS - BODY_WALL - JACKET_WALL) // ~3.95 m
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
// Structural helpers
// ---------------------------------------------------------------------------

function baseAdapter () {
  const outer = cylinder({ radius: ADAPTER_R_OUT, height: ADAPTER_H, segments: 32, center: [0, 0, ADAPTER_H / 2] })
  const inner = cylinder({ radius: ADAPTER_R_IN,  height: ADAPTER_H + 1, segments: 32, center: [0, 0, ADAPTER_H / 2] })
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
  for (let r = 0; r < 2; r++) {
    const z = ADAPTER_H + BODY_HEIGHT * (0.55 + r * 0.15)
    for (let c = 0; c < 8; c++) {
      const angle = (c / 8) * Math.PI * 2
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
    translate([sign * (BODY_RADIUS + PANEL_W / 2), 0, ADAPTER_H + BODY_HEIGHT * 0.7 + PANEL_H_SOL / 2],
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
// Interior — grow tiers
// ---------------------------------------------------------------------------

function block (x, y, z, sx, sy, sz, col) {
  return colorize(colorNameToRgb(col),
    translate([x, y, z], cuboid({ size: [sx, sy, sz] }))
  )
}

// Water jacket ring — annular wall visible in cutaway cross-section
function waterJacketRing () {
  const parts = []
  const zBot  = ADAPTER_H
  const zTop  = ADAPTER_H + BODY_HEIGHT
  // Full annular jacket ring (outer=hull inner face, inner=grow zone outer face)
  const jacketOuter = cylinder({ radius: BODY_RADIUS - BODY_WALL,           height: BODY_HEIGHT, segments: 48, center: [0, 0, (zBot + zTop) / 2] })
  const jacketInner = cylinder({ radius: BODY_RADIUS - BODY_WALL - JACKET_WALL, height: BODY_HEIGHT + 1, segments: 48, center: [0, 0, (zBot + zTop) / 2] })
  return colorize([0.2, 0.55, 0.9, 1.0], subtract(jacketOuter, jacketInner))
}

// Inner grow cylinder skin (thin shell)
function growCylinderShell () {
  const zBot = ADAPTER_H
  const zTop = ADAPTER_H + BODY_HEIGHT
  const sh = subtract(
    cylinder({ radius: GROW_R, height: BODY_HEIGHT, segments: 48, center: [0, 0, (zBot + zTop) / 2] }),
    cylinder({ radius: GROW_R - BODY_WALL, height: BODY_HEIGHT + 1, segments: 48, center: [0, 0, (zBot + zTop) / 2] })
  )
  return colorize(colorNameToRgb('lightgray'), sh)
}

// One grow tier: annular floor disk + LED strips + 6 plant row channels
function growTier (zFloor, tierIndex) {
  const colors = ['olivedrab', 'forestgreen', 'mediumseagreen', 'limegreen']
  const col = colors[tierIndex % colors.length]
  const parts = []
  // Tier floor disk
  const disk = subtract(
    cylinder({ radius: GROW_R, height: 0.12 * SCALE, segments: 48, center: [0, 0, zFloor] }),
    cylinder({ radius: 0.6 * SCALE, height: 0.13 * SCALE, segments: 24, center: [0, 0, zFloor] })
  )
  parts.push(colorize(colorNameToRgb('dimgray'), disk))
  // LED grow-light ring just above the tier
  const ledRing = subtract(
    cylinder({ radius: GROW_R - 0.3 * SCALE, height: 0.05 * SCALE, segments: 48, center: [0, 0, zFloor + 0.4 * SCALE] }),
    cylinder({ radius: 0.8 * SCALE, height: 0.06 * SCALE, segments: 24, center: [0, 0, zFloor + 0.4 * SCALE] })
  )
  parts.push(colorize([0.9, 0.3, 1.0, 1.0], ledRing))  // purple LED spectrum
  // Plant channel rows (evenly spaced around the annulus, visible at -Y side)
  for (let c = 0; c < 6; c++) {
    const ang = (c / 6) * Math.PI * 2
    const cr  = GROW_R * 0.72
    const cx  = cr * Math.cos(ang)
    const cy  = cr * Math.sin(ang)
    if (cy <= 0.2 * SCALE) {  // only draw channels on visible (-Y and near 0) side
      parts.push(colorize(colorNameToRgb(col),
        translate([cx, cy, zFloor + 0.2 * SCALE],
          cuboid({ size: [0.25 * SCALE, 2.2 * SCALE, 0.18 * SCALE] })
        )
      ))
    }
  }
  return union(...parts)
}

function growTiers () {
  const parts = []
  for (let t = 0; t < 4; t++) {
    const z = ADAPTER_H + (3.0 + t * 3.8) * SCALE
    parts.push(growTier(z, t))
  }
  return union(...parts)
}

// Base utility deck — pump manifolds, nutrient mixing tanks
function utilityDeck () {
  const zFloor = ADAPTER_H + 1.5 * SCALE
  const parts  = []
  // Two large nutrient mixing tanks (cylindrical)
  for (const sign of [-1, 1]) {
    parts.push(colorize([0.5, 0.7, 0.9, 1.0],
      translate([sign * 2.0 * SCALE, -2.5 * SCALE, zFloor + 1.0 * SCALE],
        cylinder({ radius: 0.7 * SCALE, height: 2.0 * SCALE, segments: 16, center: [0, 0, 0] })
      )
    ))
  }
  // Pump manifold row
  parts.push(block(0, -3.2 * SCALE, zFloor + 0.4 * SCALE, 5.0 * SCALE, 0.5 * SCALE, 0.8 * SCALE, 'steelblue'))
  // Control console
  parts.push(block(0, -2.8 * SCALE, zFloor + 1.0 * SCALE, 2.5 * SCALE, 0.25 * SCALE, 0.8 * SCALE, 'lightslategray'))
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

function gardenInterior () {
  return union(waterJacketRing(), growCylinderShell(), growTiers(), utilityDeck(),
    humanFigure(-2.5 * SCALE, 0.0 * SCALE, ADAPTER_H + 1.5 * SCALE),
    humanFigure(2.5 * SCALE, 0.0 * SCALE, ADAPTER_H + 1.5 * SCALE),
  )
}

// ---------------------------------------------------------------------------
// Stargarden exterior hull (special: split lower/upper colour for ETFE panels)
// ---------------------------------------------------------------------------

function gardenExteriorHull () {
  const bodyZ = ADAPTER_H + BODY_HEIGHT / 2
  // Split height: lower 30 % structural, upper 70 % ETFE
  const splitZ = ADAPTER_H + BODY_HEIGHT * 0.30

  // Lower structural portion
  const lowerOuter = cylinder({ radius: BODY_RADIUS, height: BODY_HEIGHT * 0.30, segments: 32,
                                  center: [0, 0, ADAPTER_H + BODY_HEIGHT * 0.15] })
  const lowerInner = cylinder({ radius: BODY_RADIUS - BODY_WALL, height: BODY_HEIGHT * 0.30 + 1, segments: 32,
                                  center: [0, 0, ADAPTER_H + BODY_HEIGHT * 0.15] })
  const lowerShell = colorize(colorNameToRgb('gainsboro'), subtract(lowerOuter, lowerInner))

  // Upper ETFE panel portion (semi-transparent sky blue)
  const upperOuter = cylinder({ radius: BODY_RADIUS, height: BODY_HEIGHT * 0.70, segments: 32,
                                  center: [0, 0, splitZ + BODY_HEIGHT * 0.35] })
  const upperInner = cylinder({ radius: BODY_RADIUS - BODY_WALL, height: BODY_HEIGHT * 0.70 + 1, segments: 32,
                                  center: [0, 0, splitZ + BODY_HEIGHT * 0.35] })
  const upperShell = colorize([0.55, 0.85, 0.98, 0.85], subtract(upperOuter, upperInner))

  // Interior visible LED glow ring — visible through ETFE
  const glowRing = subtract(
    cylinder({ radius: BODY_RADIUS - BODY_WALL - JACKET_WALL + 0.2 * SCALE, height: BODY_HEIGHT * 0.65, segments: 32,
               center: [0, 0, splitZ + BODY_HEIGHT * 0.325] }),
    cylinder({ radius: BODY_RADIUS - BODY_WALL - JACKET_WALL - 0.2 * SCALE, height: BODY_HEIGHT * 0.65 + 1, segments: 32,
               center: [0, 0, splitZ + BODY_HEIGHT * 0.325] })
  )
  const glow = colorize([0.5, 1.0, 0.4, 0.4], glowRing)

  return union(lowerShell, upperShell, glow)
}

function cutawayMask () {
  return cuboid({
    size:   [BODY_RADIUS * 2 + 2, BODY_RADIUS + 2, BODY_HEIGHT + ADAPTER_H * 2 + 4],
    center: [0, (BODY_RADIUS + 2) / 2 + 0.01, (BODY_HEIGHT + ADAPTER_H * 2) / 2],
  })
}

function sharedNonHullParts () {
  return [baseAdapter(), windows(), roofAccessories(), tubePorts()]
}

// ---------------------------------------------------------------------------
// Parameters
// ---------------------------------------------------------------------------

function getParameterDefinitions () {
  return [{
    name: 'mode', type: 'choice',
    values:   ['exterior', 'interior', 'descent'],
    captions: ['🌕 Exterior (ETFE panels)', '🌿 Interior / grow tiers', '🚀 Descent (nose on)'],
    initial:  'exterior',
    caption:  'Configuration',
  }]
}

function roofAccessories () {
  const Z_CROWN = 2155 // crown plate top (~21.55 m above ground)
  // Full-spectrum solar concentrator — two parabolic mirrors that track the
  // sun and pipe concentrated light via fibre bundle into the grow decks.
  const concMastA = colorize([0.78, 0.82, 0.86, 1.0],
    translate([-60, 0, Z_CROWN + 120],
      cylinder({ radius: 9, height: 240, segments: 8, center: [0,0,0] })))
  const concFocA  = translate([-60, 0, Z_CROWN + 295],
    sphere({ radius: 14, segments: 10 }))
  const concRimA  = translate([-60, 0, Z_CROWN + 240],
    cylinder({ radius: 70, height: 10, segments: 20, center: [0,0,0] }))
  const concA     = colorize([0.90, 0.92, 0.88, 1.0], hull(concFocA, concRimA))

  const concMastB = colorize([0.78, 0.82, 0.86, 1.0],
    translate([ 60, 0, Z_CROWN + 120],
      cylinder({ radius: 9, height: 240, segments: 8, center: [0,0,0] })))
  const concFocB  = translate([ 60, 0, Z_CROWN + 295],
    sphere({ radius: 14, segments: 10 }))
  const concRimB  = translate([ 60, 0, Z_CROWN + 240],
    cylinder({ radius: 70, height: 10, segments: 20, center: [0,0,0] }))
  const concB     = colorize([0.90, 0.92, 0.88, 1.0], hull(concFocB, concRimB))

  // Weather / atmospheric station mast
  const wxMast = colorize([0.80, 0.82, 0.84, 1.0],
    translate([0, 0, Z_CROWN + 180],
      cylinder({ radius: 5, height: 360, segments: 8, center: [0,0,0] })))
  const wxHead = colorize([0.35, 0.60, 0.40, 1.0],
    translate([0, 0, Z_CROWN + 365],
      sphere({ radius: 22, segments: 12 })))
  return union(concMastA, concA, concMastB, concB, wxMast, wxHead)
}

function main (params) {
  const mode = params?.mode ?? 'exterior'

  if (mode === 'exterior') {
    return [gardenExteriorHull(), ...sharedNonHullParts(), roofCap(), roofCrownPlate(), attachmentStubs()]
  }

  if (mode === 'interior') {
    const mask = cutawayMask()
    return [
      colorize([0.55, 0.85, 0.98, 0.85], subtract(gardenExteriorHull(), mask)),
      colorize(colorNameToRgb('dimgray'), subtract(baseAdapter(), mask)),
      windows(), roofCap(),
      gardenInterior(),
      gardenStairways(),
    ]
  }

  if (mode === 'descent') {
    const noseBase = ADAPTER_H + BODY_HEIGHT
    return [
      gardenExteriorHull(), ...sharedNonHullParts(),
      noseLanderBody(noseBase),
      separationCollar(noseBase),
      noseEngines(noseBase),
      noseGridFins(noseBase),
    ]
  }
  return [gardenExteriorHull(), ...sharedNonHullParts()]
}

// ---------------------------------------------------------------------------
// Inter-level ladders (crew access between growing tiers in lunar gravity)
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

/** Stargarden — maintenance ladder spanning all four grow tiers */
function gardenStairways () {
  const cx = 3.5 * SCALE
  const cy = -1.8 * SCALE
  return union(
    ladderSection(ADAPTER_H,               ADAPTER_H + 3.0 * SCALE,  cx, cy),
    ladderSection(ADAPTER_H + 3.0 * SCALE, ADAPTER_H + 6.8 * SCALE,  cx, cy),
    ladderSection(ADAPTER_H + 6.8 * SCALE, ADAPTER_H + 10.6 * SCALE, cx, cy),
    ladderSection(ADAPTER_H + 10.6 * SCALE, ADAPTER_H + 14.4 * SCALE, cx, cy),
  )
}

module.exports = { main, getParameterDefinitions }
