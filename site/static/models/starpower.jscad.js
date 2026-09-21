/**
 * Starpower — deployable hub-and-spokes solar array with centre-mast laser
 * OpenJSCAD V2 model, 1:10 scale (1 unit = 1 mm, model represents 1/10th of real size)
 *
 * Real-world dimensions (full scale):
 *   Hub body diameter:    ~9 m  (Starship-compatible base)
 *   Hub body height:      ~5 m  (short — not a habitat; mostly structure and bus)
 *   Solar spokes:         6 × radial arms, ~20 m long, folded for transit
 *   Panel coverage:       ~2 m wide PV panels tiled along each spoke's full length
 *   Laser mast height:    ~15 m (raised after landing from hub roof)
 *   Laser aperture:       ~1.5 m diameter optical head at mast top
 *   Guy wires:            3 × cable stays from mast mid-point to hub rim
 *
 * Modes:
 *   deployed — full array extended radially, mast raised, guy wires taut
 *   stowed   — spokes folded vertically against hub body for Starship transit;
 *               mast horizontal along hub side
 */

const jscad = require('@jscad/modeling')
const { union, subtract }              = jscad.booleans
const { hull }                         = jscad.hulls
const { cylinder, cuboid, sphere }     = jscad.primitives
const { translate, rotate, rotateZ }   = jscad.transforms
const { colorize, colorNameToRgb }     = jscad.colors

// ---------------------------------------------------------------------------
// Scale
// ---------------------------------------------------------------------------
const SCALE = 100

// ---------------------------------------------------------------------------
// Hub body
// ---------------------------------------------------------------------------
const HUB_R         = 4.5  * SCALE
const HUB_H         = 5.0  * SCALE
const HUB_WALL      = 0.15 * SCALE
const ADAPTER_H     = 0.8  * SCALE
const ADAPTER_R_OUT = HUB_R * 1.05
const ADAPTER_R_IN  = HUB_R * 0.3
const PORT_R        = 0.35 * SCALE
const PORT_DEPTH    = 0.5  * SCALE

// ---------------------------------------------------------------------------
// Laser mast
// ---------------------------------------------------------------------------
const MAST_H        = 15.0 * SCALE
const MAST_R        = 0.30 * SCALE
const MAST_WALL     = 0.04 * SCALE
const APERTURE_R    = 0.75 * SCALE
const APERTURE_H    = 0.50 * SCALE

// ---------------------------------------------------------------------------
// Spokes and solar panels
// ---------------------------------------------------------------------------
const NUM_SPOKES    = 6
const SPOKE_L       = 20.0 * SCALE  // full spoke length (hub-edge to tip)
const SPOKE_R       = 0.15 * SCALE  // spoke tube radius
const PANEL_W       = 2.0  * SCALE  // panel width (transverse to spoke)
const PANEL_T       = 0.08 * SCALE  // panel thickness
const PANEL_SEGS    = 5             // number of panel tile sections per spoke

// ---------------------------------------------------------------------------
// Descent engines (hub underside)
// ---------------------------------------------------------------------------
const ENG_R         = 0.38 * SCALE
const ENG_H         = 0.9  * SCALE
const ENG_RING_R    = HUB_R * 0.55
const NUM_ENGINES   = 3

// ---------------------------------------------------------------------------
// Hub shell and adapter
// ---------------------------------------------------------------------------

function hubShell () {
  const outer = cylinder({ radius: HUB_R, height: HUB_H, segments: 32,
                            center: [0, 0, HUB_H / 2 + ADAPTER_H] })
  const inner = cylinder({ radius: HUB_R - HUB_WALL, height: HUB_H + 1, segments: 32,
                            center: [0, 0, HUB_H / 2 + ADAPTER_H] })
  return colorize(colorNameToRgb('dimgray'), subtract(outer, inner))
}

function baseAdapter () {
  const outer = cylinder({ radius: ADAPTER_R_OUT, height: ADAPTER_H, segments: 32,
                            center: [0, 0, ADAPTER_H / 2] })
  const inner = cylinder({ radius: ADAPTER_R_IN,  height: ADAPTER_H + 1, segments: 32,
                            center: [0, 0, ADAPTER_H / 2] })
  return colorize(colorNameToRgb('slategray'), subtract(outer, inner))
}

function hubTopPlate () {
  const z = ADAPTER_H + HUB_H
  return colorize(colorNameToRgb('slategray'),
    cylinder({ radius: HUB_R, height: 0.3 * SCALE, segments: 32,
               center: [0, 0, z + 0.15 * SCALE] })
  )
}

function utilityPort (angleRad) {
  const px = (HUB_R + PORT_DEPTH / 2) * Math.cos(angleRad)
  const py = (HUB_R + PORT_DEPTH / 2) * Math.sin(angleRad)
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

// ---------------------------------------------------------------------------
// Laser mast (deployed)
// ---------------------------------------------------------------------------

function laserMast () {
  const zBase = ADAPTER_H + HUB_H + 0.3 * SCALE
  const outer = cylinder({ radius: MAST_R, height: MAST_H, segments: 16,
                            center: [0, 0, zBase + MAST_H / 2] })
  const inner = cylinder({ radius: MAST_R - MAST_WALL, height: MAST_H + 1, segments: 16,
                            center: [0, 0, zBase + MAST_H / 2] })
  return colorize(colorNameToRgb('silver'), subtract(outer, inner))
}

function laserAperture () {
  const z = ADAPTER_H + HUB_H + 0.3 * SCALE + MAST_H
  return colorize(colorNameToRgb('cyan'),
    cylinder({ radius: APERTURE_R, height: APERTURE_H, segments: 24,
               center: [0, 0, z + APERTURE_H / 2] })
  )
}

function laserShroud () {
  const z = ADAPTER_H + HUB_H + 0.3 * SCALE + MAST_H
  return colorize(colorNameToRgb('dimgray'),
    subtract(
      cylinder({ radius: APERTURE_R + 0.2 * SCALE, height: APERTURE_H + 0.1 * SCALE, segments: 24,
                 center: [0, 0, z + (APERTURE_H + 0.05 * SCALE) / 2] }),
      cylinder({ radius: APERTURE_R, height: APERTURE_H + 0.2 * SCALE, segments: 24,
                 center: [0, 0, z + (APERTURE_H + 0.1 * SCALE) / 2] })
    )
  )
}

// ---------------------------------------------------------------------------
// Radial spokes and solar panels
// ---------------------------------------------------------------------------

function spokeTube (angleRad) {
  const zHub = ADAPTER_H + HUB_H * 0.5
  const dist = HUB_R + SPOKE_L / 2
  const px   = dist * Math.cos(angleRad)
  const py   = dist * Math.sin(angleRad)
  return colorize(colorNameToRgb('gray'),
    translate([px, py, zHub],
      rotate([0, Math.PI / 2, angleRad],
        cylinder({ radius: SPOKE_R, height: SPOKE_L, segments: 8, center: [0, 0, 0] })
      )
    )
  )
}

function spokePanels (angleRad) {
  const zHub  = ADAPTER_H + HUB_H * 0.5
  const parts = []
  for (let seg = 0; seg < PANEL_SEGS; seg++) {
    const frac  = 0.18 + seg * 0.16
    const dist  = HUB_R + SPOKE_L * frac
    const px    = dist * Math.cos(angleRad)
    const py    = dist * Math.sin(angleRad)
    const panelL = SPOKE_L * 0.14
    parts.push(colorize(colorNameToRgb('navy'),
      translate([px, py, zHub + PANEL_T / 2 + SPOKE_R],
        rotate([0, 0, angleRad],
          cuboid({ size: [panelL, PANEL_W, PANEL_T] })
        )
      )
    ))
  }
  return union(...parts)
}

function allSpokes (deployed) {
  const parts = []
  for (let i = 0; i < NUM_SPOKES; i++) {
    const angle = (i / NUM_SPOKES) * Math.PI * 2
    if (deployed) {
      parts.push(spokeTube(angle))
      parts.push(spokePanels(angle))
    } else {
      // Stowed: folded vertically against hub body
      const tx = (HUB_R - SPOKE_R * 2) * Math.cos(angle)
      const ty = (HUB_R - SPOKE_R * 2) * Math.sin(angle)
      parts.push(colorize(colorNameToRgb('gray'),
        translate([tx, ty, ADAPTER_H + SPOKE_L / 2],
          cylinder({ radius: SPOKE_R, height: SPOKE_L, segments: 8, center: [0, 0, 0] })
        )
      ))
    }
  }
  return union(...parts)
}

// ---------------------------------------------------------------------------
// Guy wires (3 cables from mast mid-point to hub rim, deployed only)
// ---------------------------------------------------------------------------

function guyWire (angleRad) {
  const zMastMid = ADAPTER_H + HUB_H + 0.3 * SCALE + MAST_H * 0.6
  const zHubRim  = ADAPTER_H + HUB_H
  const hx = HUB_R * 0.85 * Math.cos(angleRad)
  const hy = HUB_R * 0.85 * Math.sin(angleRad)
  const dx = hx
  const dy = hy
  const dz = zHubRim - zMastMid
  const len = Math.sqrt(dx * dx + dy * dy + dz * dz)
  const midX = hx / 2
  const midY = hy / 2
  const midZ = (zMastMid + zHubRim) / 2
  const tiltY = Math.atan2(-Math.sqrt(dx * dx + dy * dy), dz)
  return colorize(colorNameToRgb('darkgray'),
    translate([midX, midY, midZ],
      rotate([0, tiltY, angleRad],
        cylinder({ radius: 0.025 * SCALE, height: len, segments: 4, center: [0, 0, 0] })
      )
    )
  )
}

function guyWires () {
  return union(...[0, 1, 2].map(i => guyWire((i / 3) * Math.PI * 2)))
}

// ---------------------------------------------------------------------------
// Descent engines (hub underside)
// ---------------------------------------------------------------------------

function descentEngines () {
  return colorize(colorNameToRgb('steelblue'),
    union(...[0, 1, 2].map(i =>
      rotateZ((i / NUM_ENGINES) * Math.PI * 2,
        translate([ENG_RING_R, 0, -ENG_H / 2],
          cylinder({ radius: ENG_R, height: ENG_H, segments: 12, center: [0, 0, 0] })
        )
      )
    ))
  )
}

// Stowed mast: folded horizontal along hub side
function mastStowed () {
  return colorize(colorNameToRgb('silver'),
    translate([0, HUB_R - MAST_R * 2, ADAPTER_H + HUB_H / 2],
      rotate([Math.PI / 2, 0, 0],
        cylinder({ radius: MAST_R, height: MAST_H * 0.7, segments: 16, center: [0, 0, 0] })
      )
    )
  )
}

// ---------------------------------------------------------------------------
// Parameters
// ---------------------------------------------------------------------------
function getParameterDefinitions () {
  return [{
    name: 'mode', type: 'choice',
    values:   ['deployed', 'stowed'],
    captions: ['☀️ Deployed (array extended)', '🚀 Stowed (transit)'],
    initial:  'deployed',
    caption:  'Configuration',
  }]
}

function main (params) {
  const mode     = params?.mode ?? 'deployed'
  const deployed = mode === 'deployed'
  const base     = [hubShell(), baseAdapter(), hubTopPlate(), utilityPorts(), allSpokes(deployed)]

  if (deployed) {
    return [...base, laserMast(), laserAperture(), laserShroud(), guyWires()]
  }

  // Stowed config: engines visible below, mast horizontal
  return [...base, descentEngines(), mastStowed()]
}

module.exports = { main, getParameterDefinitions }
