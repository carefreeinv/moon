/**
 * Starquiver — Long-cargo delivery module (quiver of structural tubes)
 * OpenJSCAD V2 model, 1:10 scale
 *
 * Starquiver is UNPRESSURISED — no habitat shell. The structural form is a
 * parallel bundle of quiver tubes (the cargo containers) held together by
 * horizontal frame rings at base, mid, and top. Cargo items (I-beams,
 * metal tube bundles, rebar, conduit) are loaded from the top on Earth
 * and extracted from the open ends after tipping horizontal.
 *
 * The top is OPEN — no dome. A pair of upper lateral outrigger legs near
 * the top frame ring provide structural support once the module tips
 * horizontal on landing, preventing rolling and keeping the open end clear.
 *
 * Modes:
 *   exterior  — Vertical stow (ascent/transit config): open frame + tube bundle
 *   interior  — Cargo loaded: tubes show inner cargo, one tube cap removed
 *   descent   — Horizontal post-landing: rotated 90° with skid rails
 */

const jscad = require('@jscad/modeling')
const { union, subtract }            = jscad.booleans
const { hull }                       = jscad.hulls
const { cylinder, cuboid }           = jscad.primitives
const { translate, rotate, rotateZ } = jscad.transforms
const { colorize, colorNameToRgb }   = jscad.colors

const SCALE = 100

// Overall envelope (same as other Starboost stages for Starship cargo bay fit)
const BUNDLE_H  = 18.0 * SCALE   // total tube length
const BASE_Z    = 0.8  * SCALE   // adapter/base plate height
const TOTAL_H   = BUNDLE_H + BASE_Z

// Tube bundle layout (three-ring hexagonal pack)
// Ring 0: centre tube
// Ring 1: 6 medium tubes on r_ring = 2.0 m
// Ring 2: 12 smaller tubes on r_ring = 3.7 m
const R_CTR   = 0.90 * SCALE   // center tube outer radius
const WALL_CTR= 0.08 * SCALE
const R_MED   = 0.55 * SCALE   // medium ring tube outer radius
const WALL_MED= 0.06 * SCALE
const RING_MED= 2.00 * SCALE   // medium ring placement radius

const R_SML   = 0.35 * SCALE   // small outer ring tube
const WALL_SML= 0.05 * SCALE
const RING_SML= 3.70 * SCALE   // small ring placement radius

// Frame ring outer / inner (the structural rings connecting tubes at intervals)
const FRAME_R_OUT= 4.25 * SCALE
const FRAME_R_IN = 3.90 * SCALE
const FRAME_H    = 0.50 * SCALE

// End cap thickness
const CAP_H      = 0.60 * SCALE

// Upper lateral legs (outrigger struts near the top — ground props when horizontal)
const LEG_R       = 0.10 * SCALE
const LEG_OUT_R   = FRAME_R_OUT + 2.20 * SCALE  // foot radial reach
const LEG_ATTACH_Z = BASE_Z + BUNDLE_H - 0.60 * SCALE  // just below top frame ring
const LEG_FOOT_Z   = LEG_ATTACH_Z - 1.80 * SCALE       // foot position (lower)

// Descent engine geometry (on the base end)
const ENG_R      = 0.38 * SCALE
const ENG_H      = 0.90 * SCALE
const ENG_RING_R = 2.20 * SCALE

// Startube-compatible port (for maintenance / cargo transfer crew access)
const TUBE_PORT_R     = 0.8 * SCALE
const TUBE_PORT_DEPTH = 0.4 * SCALE

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function col (name) { return colorize(colorNameToRgb(name)) }
function colRgb (r, g, b, a) { return colorize([r, g, b, a ?? 1.0]) }

// An open-ended quiver tube: hollow cylinder running the full bundle height
function quiverTube (cx, cy, rOut, wallT, tubeH, colorStr) {
  const outer = cylinder({ radius: rOut,        height: tubeH, segments: 14, center: [0, 0, tubeH / 2] })
  const inner = cylinder({ radius: rOut - wallT, height: tubeH + 2, segments: 14, center: [0, 0, tubeH / 2] })
  return colorize(colorNameToRgb(colorStr),
    translate([cx, cy, BASE_Z], subtract(outer, inner))
  )
}

function tubeCap (cx, cy, rOut, colorStr) {
  return colorize(colorNameToRgb(colorStr),
    translate([cx, cy, BASE_Z + BUNDLE_H - CAP_H],
      cylinder({ radius: rOut, height: CAP_H, segments: 14, center: [0, 0, CAP_H / 2] })
    )
  )
}

// Cargo inside a tube — concentric cylinder of cargo material
function cargoCylinder (cx, cy, radius, hStart, hEnd, colorStr) {
  return colorize(colorNameToRgb(colorStr),
    translate([cx, cy, BASE_Z + hStart],
      cylinder({ radius, height: hEnd - hStart, segments: 12, center: [0, 0, (hEnd - hStart) / 2] })
    )
  )
}

// Cargo inside the centre tube — I-beam approximated as a + cross
function iBeam (cx, cy) {
  const h = BUNDLE_H - 0.5 * SCALE
  const fW = 0.60 * SCALE  // flange width (half)
  const fT = 0.10 * SCALE  // flange thickness
  const wT = 0.08 * SCALE  // web thickness
  const wH = 0.50 * SCALE  // web half-height
  return colorize(colorNameToRgb('silver'),
    translate([cx, cy, BASE_Z + 0.25 * SCALE], union(
      // top flange
      cuboid({ size: [fW * 2, fT, h], center: [0, wH, h / 2] }),
      // web
      cuboid({ size: [wT,    wH * 2, h], center: [0, 0, h / 2] }),
      // bottom flange
      cuboid({ size: [fW * 2, fT, h], center: [0, -wH, h / 2] }),
    ))
  )
}

// ---------------------------------------------------------------------------
// Shared structural elements
// ---------------------------------------------------------------------------
function frameRings () {
  return colorize(colorNameToRgb('dimgray'),
    union(...[0, 0.33, 0.66, 1.0].map(frac => {
      const z = BASE_Z + BUNDLE_H * frac + (frac === 0 ? 0 : -FRAME_H / 2)
      return subtract(
        cylinder({ radius: FRAME_R_OUT, height: FRAME_H, segments: 32, center: [0, 0, z + FRAME_H / 2] }),
        cylinder({ radius: FRAME_R_IN,  height: FRAME_H + 1, segments: 32, center: [0, 0, z + FRAME_H / 2] })
      )
    }))
  )
}

function baseDescentPlate () {
  return colorize(colorNameToRgb('dimgray'),
    subtract(
      cylinder({ radius: FRAME_R_OUT, height: BASE_Z, segments: 32, center: [0, 0, BASE_Z / 2] }),
      cylinder({ radius: 0.5 * SCALE,  height: BASE_Z + 1, segments: 16, center: [0, 0, BASE_Z / 2] })
    )
  )
}

/** One Startube-compatible port on the outer frame at ground level */
function tubePort (angleRad) {
  const px = (FRAME_R_OUT + TUBE_PORT_DEPTH / 2) * Math.cos(angleRad)
  const py = (FRAME_R_OUT + TUBE_PORT_DEPTH / 2) * Math.sin(angleRad)
  const pz = 2.65 * SCALE // Startube centreline (~2.65 m above ground)
  return colorize(colorNameToRgb('darkgray'),
    translate([px, py, pz],
      rotate([0, Math.PI / 2, angleRad],
        cylinder({ radius: TUBE_PORT_R, height: TUBE_PORT_DEPTH, segments: 16,
                   center: [0, 0, 0] })
      )
    )
  )
}

/** Two Startube ports for cargo transfer crew access */
function tubePorts () { return union(tubePort(0), tubePort(Math.PI)) }

function descentEngines () {
  return colorize(colorNameToRgb('steelblue'),
    union(...[0, 1, 2].map(i => {
      const angle = (i / 3) * Math.PI * 2
      const cx = ENG_RING_R * Math.cos(angle)
      const cy = ENG_RING_R * Math.sin(angle)
      return translate([cx, cy, -ENG_H / 2],
        cylinder({ radius: ENG_R, height: ENG_H, segments: 12, center: [0, 0, 0] })
      )
    }))
  )
}

// ---------------------------------------------------------------------------
// Tube bundle — centre + inner ring + outer ring
// ---------------------------------------------------------------------------
function tubeBundleFramework () {
  const parts = []
  // Centre tube
  parts.push(quiverTube(0, 0, R_CTR, WALL_CTR, BUNDLE_H, 'lightgray'))
  // Inner ring (6 tubes, 60° apart)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    parts.push(quiverTube(RING_MED * Math.cos(a), RING_MED * Math.sin(a), R_MED, WALL_MED, BUNDLE_H, 'gainsboro'))
  }
  // Outer ring (12 tubes, 30° apart)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    parts.push(quiverTube(RING_SML * Math.cos(a), RING_SML * Math.sin(a), R_SML, WALL_SML, BUNDLE_H, 'silver'))
  }
  return union(...parts)
}

// End caps on all tubes (exterior mode: all capped; interior mode: one outer cap removed)
function tubeEndCaps (skipIndex) {
  const parts = []
  parts.push(tubeCap(0, 0, R_CTR, 'dimgray'))
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    parts.push(tubeCap(RING_MED * Math.cos(a), RING_MED * Math.sin(a), R_MED, 'darkgray'))
  }
  for (let i = 0; i < 12; i++) {
    if (i === skipIndex) continue  // skip one for interior (cargo extraction visible)
    const a = (i / 12) * Math.PI * 2
    parts.push(tubeCap(RING_SML * Math.cos(a), RING_SML * Math.sin(a), R_SML, 'gray'))
  }
  return union(...parts)
}

// ---------------------------------------------------------------------------
// Cargo items (interior mode)
// ---------------------------------------------------------------------------
function cargoItems () {
  const parts = []
  // Centre tube: I-beams
  parts.push(iBeam(0, 0))
  // Inner ring tubes: tube bundles (solid cylinders of cargo, e.g. steel pipe)
  for (let i = 0; i < 6; i++) {
    const a   = (i / 6) * Math.PI * 2
    const cx  = RING_MED * Math.cos(a)
    const cy  = RING_MED * Math.sin(a)
    const r   = R_MED - WALL_MED - 0.08 * SCALE
    parts.push(cargoCylinder(cx, cy, r, 0, BUNDLE_H - 0.6 * SCALE, 'darkgoldenrod'))
  }
  // Outer ring: smaller cylindrical stock (rebar bundles or conduit)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    const cx = RING_SML * Math.cos(a)
    const cy = RING_SML * Math.sin(a)
    const r  = R_SML - WALL_SML - 0.04 * SCALE
    const mat = (i % 3 === 0) ? 'steelblue' : (i % 3 === 1) ? 'burlywood' : 'darkgray'
    parts.push(cargoCylinder(cx, cy, r, 0, BUNDLE_H - 0.6 * SCALE, mat))
  }
  // One outer tube (index 0) partially extracted — cargo stick out of the top
  {
    const a = 0  // first outer tube, no rotation
    const cx = RING_SML
    const cy = 0
    const r  = R_SML - WALL_SML - 0.04 * SCALE
    // Extracted length sticking above bundle top
    parts.push(cargoCylinder(cx, cy, r, BUNDLE_H - 0.6 * SCALE, BUNDLE_H + 3.0 * SCALE, 'steelblue'))
  }
  return union(...parts)
}

// ---------------------------------------------------------------------------
// Horizontal skid rails (descent mode)
// ---------------------------------------------------------------------------
function skidRails () {
  // After rotate([PI/2,0,0]), the bundle lies along -Y axis.  
  // Original top (z=TOTAL_H) is now at y=-TOTAL_H.
  // Original bundle radius r was in XY plane; now in XZ plane.
  // The "bottom" of the resting bundle is at Z = -FRAME_R_OUT.
  const RAIL_H = 0.25 * SCALE
  const RAIL_W = 0.50 * SCALE
  const RAIL_L = TOTAL_H + 2.0 * SCALE   // length along -Y
  const RAIL_Z = -(FRAME_R_OUT + RAIL_H / 2)
  return colorize(colorNameToRgb('dimgray'),
    union(
      translate([-2.0 * SCALE, -TOTAL_H / 2, RAIL_Z], cuboid({ size: [RAIL_W, RAIL_L, RAIL_H] })),
      translate([ 2.0 * SCALE, -TOTAL_H / 2, RAIL_Z], cuboid({ size: [RAIL_W, RAIL_L, RAIL_H] })),
    )
  )
}

// Upper lateral outrigger legs — one on each side (±X), angled outward and
// slightly downward from the top frame ring. After tip-over these contact the
// ground and prevent the bundle from rolling.
function upperLateralLegs () {
  const parts = []
  for (const side of [1, -1]) {
    const ax = side * FRAME_R_OUT, az = LEG_ATTACH_Z
    const fx = side * LEG_OUT_R,   fz = LEG_FOOT_Z
    const dx = fx - ax, dz = fz - az
    const len = Math.sqrt(dx * dx + dz * dz)
    // Rotate Z-aligned cylinder so it points from attach → foot in XZ plane
    const tilt = Math.atan2(dx, dz)
    parts.push(
      translate([(ax + fx) / 2, 0, (az + fz) / 2],
        rotate([0, tilt, 0],
          cylinder({ radius: LEG_R, height: len, segments: 8, center: [0, 0, 0] })
        )
      )
    )
    // Cross-brace foot pad running along Y axis (prevents roll after tip-over)
    parts.push(
      translate([fx, 0, fz],
        rotate([Math.PI / 2, 0, 0],
          cylinder({ radius: LEG_R * 0.85, height: 2.60 * SCALE, segments: 8, center: [0, 0, 0] })
        )
      )
    )
  }
  return colorize(colorNameToRgb('dimgray'), union(...parts))
}

// ---------------------------------------------------------------------------
// Modes
// ---------------------------------------------------------------------------
function main (params) {
  const mode = params?.mode ?? 'exterior'

  if (mode === 'exterior') {
    return [
      baseDescentPlate(),
      descentEngines(),
      frameRings(),
      tubeBundleFramework(),
      tubeEndCaps(),         // all tubes capped (top is open — no dome)
      upperLateralLegs(),
      tubePorts(),
    ]
  }

  if (mode === 'interior') {
    return [
      baseDescentPlate(),
      descentEngines(),
      frameRings(),
      tubeBundleFramework(),
      tubeEndCaps(0),        // outer tube #0 cap removed
      cargoItems(),
      upperLateralLegs(),
    ]
  }

  if (mode === 'descent') {
    // Rotate the whole vertical bundle 90° → now it lies horizontal along -Y
    const verticalBundle = union(
      baseDescentPlate(),
      descentEngines(),
      frameRings(),
      tubeBundleFramework(),
      tubeEndCaps(0),   // one end open for extraction
      cargoItems(),
      upperLateralLegs(),  // become ground-contact props once horizontal
    )
    return [
      translate([0, TOTAL_H, 0], rotate([Math.PI / 2, 0, 0], verticalBundle)),
      skidRails(),
    ]
  }

  return [baseDescentPlate(), frameRings(), tubeBundleFramework(), tubeEndCaps()]
}

function getParameterDefinitions () {
  return [{
    name: 'mode', type: 'choice',
    values:   ['exterior', 'interior', 'descent'],
    captions: ['📦 Vertical stow', '📦 Cargo loaded', '↔️ Horizontal / landed'],
    initial:  'exterior',
    caption:  'Configuration',
  }]
}

module.exports = { main, getParameterDefinitions }
