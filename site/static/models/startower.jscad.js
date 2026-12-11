/**
 * Startower — Gondola Tower Starship
 * OpenJSCAD V2 model, 1:10 scale (1 unit = 1 mm, model represents 1/10th of real size)
 *
 * Real-world dimensions (full scale):
 *   Mast height:        ~50 m
 *   Base ring diameter: ~9 m  (Starship-compatible circular base)
 *   Leg spread radius:  ~7 m  (tip of outrigger drill legs)
 *   Cross-brace levels: 4 evenly spaced up the mast
 *   Sheave housing:     ~1.5 m sphere at crown
 *
 * At 1:10 scale all dimensions are divided by 10, so units here are mm
 * but represent decimetres of the real structure.
 *
 * main() returns an array — compatible with both the embedded viewer and
 * openjscad.xyz (JSCAD v2 supports array returns from main).
 */

const jscad = require('@jscad/modeling')
const { union, subtract } = jscad.booleans
const { cylinder, cuboid, sphere } = jscad.primitives
const { translate, rotate, rotateZ } = jscad.transforms
const { colorize, colorNameToRgb } = jscad.colors

// ---------------------------------------------------------------------------
// Scale factor: all real-world metres × SCALE → model mm
// ---------------------------------------------------------------------------
const SCALE = 100 // 1:10  →  1 real metre = 100 model mm

// ---------------------------------------------------------------------------
// Key dimensions (model units = mm at 1:10)
// ---------------------------------------------------------------------------
const MAST_HEIGHT       = 50 * SCALE   // 5000 mm  (50 m real)
const MAST_RADIUS       =  0.25 * SCALE  // 25 mm   (0.25 m real outer radius)
const MAST_WALL         =  0.03 * SCALE  //  3 mm   (30 mm real wall thickness — thin tube)

const BASE_RING_RADIUS  =  4.5 * SCALE  // 450 mm  (4.5 m real — half of 9 m Starship dia)
const BASE_RING_HEIGHT  =  0.5 * SCALE  //  50 mm  (0.5 m real structural ring)
const BASE_RING_WALL    =  0.08 * SCALE  //  8 mm  (80 mm real)

const NUM_LEGS          = 6
const LEG_SPREAD_RADIUS =  7.0 * SCALE  // 700 mm  (7 m real tip radius)
const LEG_TUBE_RADIUS   =  0.15 * SCALE  // 15 mm  (0.15 m real)

const BRACE_LEVELS      = 4
const BRACE_TUBE_RADIUS =  0.08 * SCALE  //  8 mm  (80 mm real)

const SHEAVE_RADIUS     =  1.0 * SCALE  // 100 mm  (1.0 m real sheave housing)

const DESCENT_ENGINE_R  =  0.4 * SCALE  //  40 mm  (0.4 m real nozzle radius)
const DESCENT_ENGINE_H  =  1.0 * SCALE  // 100 mm  (1.0 m real bell height)
const NUM_ENGINES       = 3             // 3 descent engines equally spaced

const CABLE_RADIUS      = 0.035 * SCALE  //  3.5 mm model (35 mm real structural cable)
const BRACE_RING_R      = BASE_RING_RADIUS * 0.85  // matches braceLevelRing outer edge
const ADAPTER_HEIGHT    = 0.7  * SCALE  // payload adapter ring height (real: 0.7 m)
const TUBE_PORT_R       = 0.8  * SCALE  // Startube-compatible port radius
const TUBE_PORT_DEPTH   = 0.4  * SCALE

// ---------------------------------------------------------------------------
// UI Parameters — rendered as controls in openjscad.xyz
// ---------------------------------------------------------------------------

function getParameterDefinitions () {
  return [
    {
      name: 'mode',
      type: 'choice',
      values: ['moon', 'starboost'],
      captions: ['Moon Surface (deployed)', 'Starboost (launch config)'],
      initial: 'moon',
      caption: 'Configuration'
    },
    {
      name: 'drillsDeployed',
      type: 'checkbox',
      checked: true,
      caption: 'Drills Deployed'
    }
  ]
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Central mast — hollow tube */
function mast () {
  const outer = cylinder({ radius: MAST_RADIUS,            height: MAST_HEIGHT, segments: 16,
                            center: [0, 0, MAST_HEIGHT / 2] })
  const inner = cylinder({ radius: MAST_RADIUS - MAST_WALL, height: MAST_HEIGHT + 1, segments: 16,
                            center: [0, 0, MAST_HEIGHT / 2] })
  return colorize(colorNameToRgb('silver'), subtract(outer, inner))
}

/** Circular base ring (the lander skirt / Starship interface ring) */
function baseRing () {
  const outer = cylinder({ radius: BASE_RING_RADIUS,                 height: BASE_RING_HEIGHT, segments: 32,
                            center: [0, 0, BASE_RING_HEIGHT / 2] })
  const inner = cylinder({ radius: BASE_RING_RADIUS - BASE_RING_WALL, height: BASE_RING_HEIGHT + 1, segments: 32,
                            center: [0, 0, BASE_RING_HEIGHT / 2] })
  return colorize(colorNameToRgb('dimgray'), subtract(outer, inner))
}

/**
 * One drill anchor arm.
 *
 * STOWED (launch): arm folds inward toward mast, entirely inside the base ring
 * skirt — no protrusions outside the docking circle.
 *
 * DEPLOYED (post-landing): arm pivots outward and downward, tip drives to
 * LEG_SPREAD_RADIUS and angles down to auger into the regolith.
 *
 * angleRad: azimuth rotation around Z axis
 * deployed: false = stowed/launch, true = anchored in regolith
 */
function drillLeg (angleRad, deployed) {
  const HINGE_X = BASE_RING_RADIUS
  const HINGE_Z = BASE_RING_HEIGHT * 0.5

  let armGeom

  if (!deployed) {
    const TIP_X  = HINGE_X - BASE_RING_WALL * 1.2
    const HEAD_X = MAST_RADIUS + LEG_TUBE_RADIUS * 3
    const ARM_LEN = TIP_X - HEAD_X

    armGeom = translate(
      [(HEAD_X + TIP_X) / 2, 0, HINGE_Z],
      rotate([0, Math.PI / 2, 0],
        cylinder({ radius: LEG_TUBE_RADIUS, height: ARM_LEN, segments: 12, center: [0, 0, 0] })
      )
    )
  } else {
    const TIP_X = LEG_SPREAD_RADIUS
    const TIP_Z = -1.5 * SCALE

    const dx = TIP_X - HINGE_X
    const dz = TIP_Z - HINGE_Z
    const armLen = Math.sqrt(dx * dx + dz * dz)
    const tiltAngle = Math.atan2(dz, dx)

    armGeom = translate(
      [(HINGE_X + TIP_X) / 2, 0, (HINGE_Z + TIP_Z) / 2],
      rotate([0, -(Math.PI / 2 + tiltAngle), 0],
        cylinder({ radius: LEG_TUBE_RADIUS, height: armLen, segments: 12, center: [0, 0, 0] })
      )
    )
  }

  return rotateZ(angleRad,
    colorize(colorNameToRgb('silver'), armGeom)
  )
}

/** All 6 legs */
function allLegs (deployed) {
  const legs = []
  for (let i = 0; i < NUM_LEGS; i++) {
    legs.push(drillLeg((i / NUM_LEGS) * Math.PI * 2, deployed))
  }
  return colorize(colorNameToRgb('silver'), union(...legs))
}

/** Horizontal cross-brace ring at a given height */
function braceLevelRing (z) {
  const spokes = []
  const NUM_SPOKES = 6
  const spokeLength = BASE_RING_RADIUS * 0.85 - MAST_RADIUS
  for (let i = 0; i < NUM_SPOKES; i++) {
    const angle = (i / NUM_SPOKES) * Math.PI * 2
    const spoke = cylinder({
      radius: BRACE_TUBE_RADIUS,
      height: spokeLength,
      segments: 8,
      center: [0, 0, 0]
    })
    const horizontal = rotate([0, Math.PI / 2, angle], spoke)
    const midR = MAST_RADIUS + spokeLength / 2
    spokes.push(
      colorize(colorNameToRgb('gray'),
        translate([midR * Math.cos(angle), midR * Math.sin(angle), z], horizontal)
      )
    )
  }
  const ringOuter = cylinder({ radius: BASE_RING_RADIUS * 0.85,                  height: BRACE_TUBE_RADIUS * 2,     segments: 24, center: [0, 0, z] })
  const ringInner = cylinder({ radius: BASE_RING_RADIUS * 0.85 - BRACE_TUBE_RADIUS * 2, height: BRACE_TUBE_RADIUS * 2 + 1, segments: 24, center: [0, 0, z] })
  spokes.push(colorize(colorNameToRgb('gray'), subtract(ringOuter, ringInner)))
  return colorize(colorNameToRgb('gray'), union(...spokes))
}

/** All cross-brace levels */
function allBraces () {
  const braces = []
  for (let i = 1; i <= BRACE_LEVELS; i++) {
    const z = (i / (BRACE_LEVELS + 1)) * MAST_HEIGHT
    braces.push(braceLevelRing(z))
  }
  return colorize(colorNameToRgb('gray'), union(...braces))
}

/** Sheave housing at tower crown */
function sheaveHousing () {
  return colorize(
    colorNameToRgb('orange'),
    translate([0, 0, MAST_HEIGHT + SHEAVE_RADIUS],
      sphere({ radius: SHEAVE_RADIUS, segments: 16 })
    )
  )
}

/** Cable groove on sheave housing (decorative notch) */
function sheaveGroove () {
  const groove = cylinder({
    radius: SHEAVE_RADIUS + 1,
    height: SHEAVE_RADIUS * 0.25,
    segments: 24,
    center: [0, 0, MAST_HEIGHT + SHEAVE_RADIUS]
  })
  return colorize(colorNameToRgb('orange'), subtract(sheaveHousing(), colorize(colorNameToRgb('orange'), groove)))
}

/** Descent engine bells — 3 engines equally spaced around base */
function descentEngines () {
  const engines = []
  for (let i = 0; i < NUM_ENGINES; i++) {
    const angle = (i / NUM_ENGINES) * Math.PI * 2
    const x = BASE_RING_RADIUS * 0.6
    const engine = colorize(
      colorNameToRgb('steelblue'),
      translate([x, 0, -DESCENT_ENGINE_H / 2],
        cylinder({ radius: DESCENT_ENGINE_R, height: DESCENT_ENGINE_H, segments: 12, center: [0, 0, 0] })
      )
    )
    engines.push(rotateZ(angle, engine))
  }
  return colorize(colorNameToRgb('steelblue'), union(...engines))
}

/** Solar panel array (simplified flat panels) */
function solarPanels () {
  const PANEL_W = 2.0 * SCALE
  const PANEL_H = 4.0 * SCALE
  const p1 = colorize(
    colorNameToRgb('darkblue'),
    translate([MAST_RADIUS + PANEL_W / 2, 0, MAST_HEIGHT * 0.6],
      rotate([0, Math.PI / 2, 0],
        cylinder({ radius: PANEL_H / 2, height: PANEL_W, segments: 4, center: [0, 0, 0] })
      )
    )
  )
  const p2 = colorize(
    colorNameToRgb('darkblue'),
    translate([-(MAST_RADIUS + PANEL_W / 2), 0, MAST_HEIGHT * 0.6],
      rotate([0, Math.PI / 2, 0],
        cylinder({ radius: PANEL_H / 2, height: PANEL_W, segments: 4, center: [0, 0, 0] })
      )
    )
  )
  return colorize(colorNameToRgb('darkblue'), union(p1, p2))
}

/** One Startube-compatible port at base-ring level */
function tubePort (angleRad) {
  const px = (BASE_RING_RADIUS + TUBE_PORT_DEPTH / 2) * Math.cos(angleRad)
  const py = (BASE_RING_RADIUS + TUBE_PORT_DEPTH / 2) * Math.sin(angleRad)
  const pz = 2.65 * SCALE // Startube centreline (~2.65 m above regolith)
  return colorize(colorNameToRgb('darkgray'),
    translate([px, py, pz],
      rotate([0, Math.PI / 2, angleRad],
        cylinder({ radius: TUBE_PORT_R, height: TUBE_PORT_DEPTH, segments: 16,
                   center: [0, 0, 0] })
      )
    )
  )
}

/** Two Startube ports at 180° on the base ring */
function tubePorts () { return union(tubePort(0), tubePort(Math.PI)) }

// ---------------------------------------------------------------------------
// Base structure
// ---------------------------------------------------------------------------

/** Six radial gusset plates connecting mast base to inner base ring wall */
function baseGussets () {
  const parts = []
  const gW = (BASE_RING_RADIUS - MAST_RADIUS) * 0.9
  const gH = BASE_RING_HEIGHT * 3.5
  const gT = BRACE_TUBE_RADIUS * 1.8
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2
    const gusset = colorize(
      colorNameToRgb('dimgray'),
      translate([MAST_RADIUS + gW / 2, 0, gH / 2],
        cuboid({ size: [gW, gT, gH] })
      )
    )
    parts.push(rotateZ(angle, gusset))
  }
  return colorize(colorNameToRgb('dimgray'), union(...parts))
}

/**
 * Payload adapter ring — sits at the very base of the tower.
 * Starboost mode: bolts onto the Starboost top docking ring.
 * Moon mode: primary load-spread contact with the regolith.
 */
function payloadAdapter () {
  const H       = ADAPTER_HEIGHT
  const R_outer = BASE_RING_RADIUS * 1.05
  const R_inner = BASE_RING_RADIUS * 0.28
  const outer   = cylinder({ radius: R_outer, height: H, segments: 32, center: [0, 0, -H / 2] })
  const inner   = cylinder({ radius: R_inner, height: H + 1, segments: 32, center: [0, 0, -H / 2] })
  return colorize(colorNameToRgb('slategray'), subtract(outer, inner))
}

/** Top ~15 m of Starboost body, visible below the adapter in launch config */
function starboostBody () {
  const BODY_H = 15 * SCALE
  const R      = BASE_RING_RADIUS * 1.05
  const zCtr   = -(ADAPTER_HEIGHT + BODY_H / 2)
  return colorize(
    [0.66, 0.68, 0.71, 1.0], // Starboost's bare stainless
    cylinder({ radius: R, height: BODY_H, segments: 32, center: [0, 0, zCtr] })
  )
}

/** Lunar regolith surface disk — only shown in Moon mode */
function moonSurface () {
  const R = LEG_SPREAD_RADIUS * 2.8
  const H = 0.4 * SCALE
  return colorize(
    [0.76, 0.74, 0.70, 1.0],
    cylinder({ radius: R, height: H, segments: 48, center: [0, 0, -(H / 2)] })
  )
}

// ---------------------------------------------------------------------------
// Cable geometry
// ---------------------------------------------------------------------------

function braceLevelZ (i) {
  if (i === 0) return BASE_RING_HEIGHT
  return (i / (BRACE_LEVELS + 1)) * MAST_HEIGHT
}

/** Thin cylinder tube stretching between two 3-D points */
function tubeBetween (p1, p2, radius) {
  const dx = p2[0] - p1[0], dy = p2[1] - p1[1], dz = p2[2] - p1[2]
  const len = Math.sqrt(dx * dx + dy * dy + dz * dz)
  if (len < 0.001) return null
  const polar   = Math.atan2(Math.sqrt(dx * dx + dy * dy), dz)
  const azimuth = Math.atan2(dy, dx)
  return translate(
    [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, (p1[2] + p2[2]) / 2],
    rotate([0, polar, azimuth],
      cylinder({ radius, height: len, segments: 6, center: [0, 0, 0] })
    )
  )
}

/**
 * Diagonal cage cables between consecutive brace levels.
 * Alternating helix direction creates a triangulated Schwedler-dome lattice.
 */
function diagonalCages () {
  const parts = []
  const NUM_AZ = 6
  for (let span = 0; span < BRACE_LEVELS; span++) {
    const zLo   = braceLevelZ(span)
    const zHi   = braceLevelZ(span + 1)
    const twist = (span % 2 === 0) ? Math.PI / 6 : -Math.PI / 6
    for (let k = 0; k < NUM_AZ; k++) {
      const aLo = (k / NUM_AZ) * Math.PI * 2
      const aHi = aLo + twist
      const p1  = [BRACE_RING_R * Math.cos(aLo), BRACE_RING_R * Math.sin(aLo), zLo]
      const p2  = [BRACE_RING_R * Math.cos(aHi), BRACE_RING_R * Math.sin(aHi), zHi]
      const tube = tubeBetween(p1, p2, CABLE_RADIUS)
      if (tube) parts.push(colorize(colorNameToRgb('lightgray'), tube))
    }
  }
  return colorize(colorNameToRgb('lightgray'), union(...parts))
}

// ---------------------------------------------------------------------------
// Main entry point
// ---------------------------------------------------------------------------
function main (params) {
  const onMoon   = !params || params.mode !== 'starboost'
  const deployed = onMoon && (params ? params.drillsDeployed : true)

  // Return an array — JSCAD v2 supports this, and it preserves per-part colours
  // in the embedded viewer without a top-level boolean union pass.
  return [
    mast(),
    baseRing(),
    baseGussets(),
    payloadAdapter(),
    allLegs(deployed),
    allBraces(),
    diagonalCages(),
    sheaveGroove(),
    descentEngines(),
    solarPanels(),
    tubePorts(),
    ...(onMoon ? (params?.noGround ? [] : [moonSurface()]) : [starboostBody()]),
  ]
}

// In the launch configuration the only hull is the Starboost's: label nothing.
function labelHull (params) {
  return params && params.mode === 'starboost' ? null : undefined
}

module.exports = { main, getParameterDefinitions, labelHull }
