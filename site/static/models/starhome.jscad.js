/**
 * Starhome — habitat module (Starboost Stage 3)
 * OpenJSCAD V2 model, 1:10 scale (1 unit = 1 mm, model represents 1/10th of real size)
 *
 * Real-world dimensions (full scale):
 *   Body diameter:      ~9 m  (Starship-compatible)
 *   Habitat body height:~20 m (upper pressurised volume)
 *   Nose lander height: ~12 m (detachable terminal-descent nose)
 *   Base adapter height: ~1 m
 *   Utility ports:       4 side ports at body base
 *   Tube ports:          2 × Startube-compatible tunnel ports (mid-body)
 *   Solar panels:        Two fold-out panels at ~55% body height
 *   Nose engines:        3 methalox bells (terminal descent, nose-mounted)
 *
 * Modes:
 *   surface  — Starhome on the lunar surface; nose detached and departed
 *   descent  — nose attached, full vehicle as delivered
 *   station  — space station spoke orientation (rotated 90°, nose becomes spoke hub)
 */

const jscad = require('@jscad/modeling')
const { union, subtract }                = jscad.booleans
const { hull }                           = jscad.hulls
const { cylinder, cuboid, sphere, torus } = jscad.primitives
const { translate, rotate, rotateX, rotateZ } = jscad.transforms
const { colorize, colorNameToRgb }            = jscad.colors

// ---------------------------------------------------------------------------
// Scale factor
// ---------------------------------------------------------------------------
const SCALE = 100  // 1:10 — 1 real metre = 100 model mm

// ---------------------------------------------------------------------------
// Key dimensions (model mm at 1:10)
// ---------------------------------------------------------------------------
const BODY_RADIUS      = 4.5  * SCALE  //  450 mm  (4.5 m real)
const BODY_HEIGHT      = 20.0 * SCALE  // 2000 mm  (20 m real)
const BODY_WALL        = 0.15 * SCALE  //   15 mm  structural shell thickness

const NOSE_RADIUS      = 4.5  * SCALE  //  450 mm  (same diameter as body)
const NOSE_HEIGHT      = 12.0 * SCALE  // 1200 mm  (12 m real)
const NOSE_WALL        = 0.12 * SCALE  //   12 mm

// Nose dome — hemisphere at top of nose section
const DOME_RADIUS      = 4.5  * SCALE

// Adapter ring at body base
const ADAPTER_H        = 0.8  * SCALE
const ADAPTER_R_OUT    = BODY_RADIUS * 1.05
const ADAPTER_R_IN     = BODY_RADIUS * 0.3

// Separation collar between nose and body
const COLLAR_H         = 0.6  * SCALE
const COLLAR_R_OUT     = BODY_RADIUS + 0.3 * SCALE
const COLLAR_R_IN      = BODY_RADIUS - 0.1 * SCALE

// Utility port (side connector) — 4 ports at base
const PORT_R           = 0.35 * SCALE
const PORT_DEPTH       = 0.5  * SCALE

// Startube tunnel ports — 2 ports at mid-body
const TUBE_PORT_R      = 0.8  * SCALE
const TUBE_PORT_DEPTH  = 0.4  * SCALE

// Windows — 3 rows of 6 portholes
const WIN_R            = 0.25 * SCALE
const WIN_DEPTH        = BODY_WALL + 0.01 * SCALE

// Solar panels on habitat body
const PANEL_W          = 0.5  * SCALE   // thickness (radial)
const PANEL_L          = 4.5  * SCALE   // span along Y
const PANEL_H          = 3.0  * SCALE   // height (Z)

// Nose engine bells (3 at base of nose)
const ENG_R            = 0.38 * SCALE
const ENG_H            = 0.9  * SCALE
const ENG_RING_R       = NOSE_RADIUS * 0.55
const NUM_NOSE_ENG     = 3

// Nose grid fins (4)
const NFIN_CHORD       = 1.8  * SCALE
const NFIN_H           = 3.5  * SCALE
const NFIN_T           = 0.1  * SCALE

// Sloped roof cap (surface mode — replaces the departed nose)
const ROOF_H           = 2.5  * SCALE   // height of sloped section (2.5 m real)
const ROOF_FLAT_R      = 1.2  * SCALE   // radius of flat crown plate (1.2 m real)
const STUB_R           = 0.10 * SCALE   // attachment stub bolt radius
const STUB_H           = 0.35 * SCALE   // stub height above crown plate
const STUB_RING_R      = ROOF_FLAT_R * 0.72  // ring radius for stubs
const NUM_STUBS        = 8              // nose had 8 attachment bolts

// Lunar surface disk
const GROUND_R         = BODY_RADIUS * 2.0
const GROUND_H         = 0.4  * SCALE


// ---------------------------------------------------------------------------
// Habitat body
// ---------------------------------------------------------------------------

/** Outer pressurised shell (hollow cylinder) */
function habitatShell () {
  const outer = cylinder({ radius: BODY_RADIUS, height: BODY_HEIGHT,
                            segments: 32, center: [0, 0, BODY_HEIGHT / 2 + ADAPTER_H] })
  const inner = cylinder({ radius: BODY_RADIUS - BODY_WALL, height: BODY_HEIGHT + 1,
                            segments: 32, center: [0, 0, BODY_HEIGHT / 2 + ADAPTER_H] })
  return colorize(colorNameToRgb('gainsboro'), subtract(outer, inner))
}

/** Base payload adapter ring */
function baseAdapter () {
  const outer = cylinder({ radius: ADAPTER_R_OUT, height: ADAPTER_H, segments: 32,
                            center: [0, 0, ADAPTER_H / 2] })
  const inner = cylinder({ radius: ADAPTER_R_IN,  height: ADAPTER_H + 1, segments: 32,
                            center: [0, 0, ADAPTER_H / 2] })
  return colorize(colorNameToRgb('dimgray'), subtract(outer, inner))
}

/** One porthole window cutout (decorative disk) */
function porthole (x, y, z, angleRad) {
  const disk = translate([x, y, z],
    rotate([0, Math.PI / 2, angleRad],
      cylinder({ radius: WIN_R, height: WIN_DEPTH, segments: 16,
                 center: [0, 0, 0] })
    )
  )
  return colorize([0.5, 0.75, 1.0, 1.0], disk)
}

/** All porthole windows — 3 rows of 6, on the +X half of the body */
function windows () {
  const parts = []
  const rows  = 3
  const cols  = 6
  for (let r = 0; r < rows; r++) {
    const z = ADAPTER_H + BODY_HEIGHT * (0.35 + r * 0.18)
    for (let c = 0; c < cols; c++) {
      const angle = (c / cols) * Math.PI * 2
      const x = BODY_RADIUS * Math.cos(angle)
      const y = BODY_RADIUS * Math.sin(angle)
      parts.push(porthole(x, y, z, angle))
    }
  }
  return union(...parts)
}

/** One utility side port — squat cylinder protruding from body base */
function utilityPort (angleRad) {
  const px = (BODY_RADIUS + PORT_DEPTH / 2) * Math.cos(angleRad)
  const py = (BODY_RADIUS + PORT_DEPTH / 2) * Math.sin(angleRad)
  const pz = ADAPTER_H + PORT_R * 2
  return colorize(colorNameToRgb('steelblue'),
    translate([px, py, pz],
      rotate([0, Math.PI / 2, angleRad],
        cylinder({ radius: PORT_R, height: PORT_DEPTH, segments: 12, center: [0, 0, 0] })
      )
    )
  )
}

/** Four utility ports at body base */
function utilityPorts () {
  const parts = []
  for (let i = 0; i < 4; i++) {
    parts.push(utilityPort((i / 4) * Math.PI * 2))
  }
  return union(...parts)
}

/** One Startube-compatible tunnel port at mid-body */
function tubePort (angleRad) {
  const px = (BODY_RADIUS + TUBE_PORT_DEPTH / 2) * Math.cos(angleRad)
  const py = (BODY_RADIUS + TUBE_PORT_DEPTH / 2) * Math.sin(angleRad)
  const pz = 2.65 * SCALE // Startube centreline (1.85+0.80 m above regolith)
  return colorize(colorNameToRgb('darkgray'),
    translate([px, py, pz],
      rotate([0, Math.PI / 2, angleRad],
        cylinder({ radius: TUBE_PORT_R, height: TUBE_PORT_DEPTH, segments: 16,
                   center: [0, 0, 0] })
      )
    )
  )
}

/** Two Startube ports at 180° from each other */
function tubePorts () {
  return union(tubePort(0), tubePort(Math.PI))
}

/** Solar panel (one side) */
function solarPanel (side) {
  // panel extends along Y, offset from body in X
  const sign = side > 0 ? 1 : -1
  const px = sign * (BODY_RADIUS + PANEL_W / 2)
  const pz = ADAPTER_H + BODY_HEIGHT * 0.55 + PANEL_H / 2
  return colorize(colorNameToRgb('navy'),
    translate([px, 0, pz],
      cuboid({ size: [PANEL_W, PANEL_L, PANEL_H] })
    )
  )
}

/** Both solar panels */
function solarPanels () {
  return colorize(colorNameToRgb('navy'), union(solarPanel(1), solarPanel(-1)))
}

// ---------------------------------------------------------------------------
// Nose lander
// ---------------------------------------------------------------------------

/** The nose lander body — hollow cylinder + dome cap */
function noseLanderBody (zBase) {
  const bodyOuter = cylinder({ radius: NOSE_RADIUS, height: NOSE_HEIGHT,
                                segments: 32, center: [0, 0, zBase + NOSE_HEIGHT / 2] })
  const bodyInner = cylinder({ radius: NOSE_RADIUS - NOSE_WALL, height: NOSE_HEIGHT + 1,
                                segments: 32, center: [0, 0, zBase + NOSE_HEIGHT / 2] })
  const shell = subtract(bodyOuter, bodyInner)

  const domeTop = zBase + NOSE_HEIGHT
  const domeFull = sphere({ radius: DOME_RADIUS, segments: 24,
                             center: [0, 0, domeTop] })
  const domeClip = cylinder({ radius: DOME_RADIUS + 1, height: DOME_RADIUS * 2 + 2,
                               segments: 24,
                               center: [0, 0, domeTop - (DOME_RADIUS + 1)] })
  const dome = subtract(domeFull, domeClip)

  return colorize(colorNameToRgb('whitesmoke'), union(shell, dome))
}

/** Separation collar between nose and habitat body */
function separationCollar (z) {
  const outer = cylinder({ radius: COLLAR_R_OUT, height: COLLAR_H, segments: 32,
                            center: [0, 0, z + COLLAR_H / 2] })
  const inner = cylinder({ radius: COLLAR_R_IN,  height: COLLAR_H + 1, segments: 32,
                            center: [0, 0, z + COLLAR_H / 2] })
  return colorize(colorNameToRgb('orange'), subtract(outer, inner))
}

/** One nose engine bell */
function noseEngine (offsetX, angleRad, zBase) {
  const bell = translate([offsetX, 0, zBase - ENG_H / 2],
    cylinder({ radius: ENG_R, height: ENG_H, segments: 12, center: [0, 0, 0] })
  )
  return colorize(colorNameToRgb('steelblue'), rotateZ(angleRad, bell))
}

/** Three nose descent engines */
function noseEngines (zBase) {
  const parts = []
  for (let i = 0; i < NUM_NOSE_ENG; i++) {
    parts.push(noseEngine(ENG_RING_R, (i / NUM_NOSE_ENG) * Math.PI * 2, zBase))
  }
  return colorize(colorNameToRgb('steelblue'), union(...parts))
}

/** One nose grid fin */
function noseGridFin (angleRad, zBase) {
  const fin = translate([NOSE_RADIUS + NFIN_CHORD / 2, 0, zBase + NFIN_H / 2],
    cuboid({ size: [NFIN_CHORD, NFIN_T, NFIN_H] })
  )
  return colorize(colorNameToRgb('slategray'), rotateZ(angleRad, fin))
}

/** Four nose grid fins */
function noseGridFins (zBase) {
  const parts = []
  for (let i = 0; i < 4; i++) {
    parts.push(noseGridFin((i / 4) * Math.PI * 2, zBase))
  }
  return union(...parts)
}

// ---------------------------------------------------------------------------
// Surface-mode roof (shown only when nose is absent)
// ---------------------------------------------------------------------------

/**
 * Sloped roof frustum — sits on top of the habitat cylinder after nose
 * detachment.  Built as the convex hull of two thin disks (different radii)
 * which gives a truncated cone in JSCAD v2.
 */
function roofCap () {
  const zBase  = ADAPTER_H + BODY_HEIGHT
  const diskH  = 0.4 * SCALE   // disk thickness (for hull to be non-degenerate)
  const bottom = cylinder({ radius: BODY_RADIUS, height: diskH, segments: 32,
                             center: [0, 0, zBase + diskH / 2] })
  const top    = cylinder({ radius: ROOF_FLAT_R, height: diskH, segments: 32,
                             center: [0, 0, zBase + ROOF_H - diskH / 2] })
  return colorize(colorNameToRgb('silver'), hull(bottom, top))
}

/** Flat structural crown plate at the apex of the roof */
function roofCrownPlate () {
  const z = ADAPTER_H + BODY_HEIGHT + ROOF_H
  return colorize(colorNameToRgb('dimgray'),
    cylinder({ radius: ROOF_FLAT_R, height: 0.25 * SCALE, segments: 24,
               center: [0, 0, z + 0.125 * SCALE] })
  )
}

/**
 * Attachment stub bolts — short cylinders in a ring on the crown plate,
 * showing where the nose collar was once bolted.  Coloured orange to draw
 * the eye to the "missing nose" interface.
 */
function attachmentStubs () {
  const zPlate = ADAPTER_H + BODY_HEIGHT + ROOF_H + 0.25 * SCALE
  const parts  = []
  for (let i = 0; i < NUM_STUBS; i++) {
    const angle = (i / NUM_STUBS) * Math.PI * 2
    const x = STUB_RING_R * Math.cos(angle)
    const y = STUB_RING_R * Math.sin(angle)
    parts.push(
      translate([x, y, zPlate + STUB_H / 2],
        cylinder({ radius: STUB_R, height: STUB_H, segments: 8, center: [0, 0, 0] })
      )
    )
  }
  return colorize(colorNameToRgb('orange'), union(...parts))
}

// ---------------------------------------------------------------------------
// Lunar surface
// ---------------------------------------------------------------------------
function moonSurface () {
  return colorize([0.76, 0.74, 0.70, 1.0],
    cylinder({ radius: GROUND_R, height: GROUND_H, segments: 48,
               center: [0, 0, -(GROUND_H / 2)] })
  )
}

// ---------------------------------------------------------------------------
// Assembly helpers
// ---------------------------------------------------------------------------

/** Habitat body parts (shared by all modes) */
function habitatParts () {
  return [
    habitatShell(),
    baseAdapter(),
    windows(),
    roofAccessories(),
    tubePorts(),
  ]
}

// ---------------------------------------------------------------------------
// UI Parameters
// ---------------------------------------------------------------------------
function getParameterDefinitions () {
  return [
    {
      name: 'mode',
      type: 'choice',
      values: ['surface', 'descent', 'station'],
      captions: [
        '🌕 Surface (nose detached)',
        '🚀 Descent (nose attached)',
        '🛸 Station (spoke orientation)',
      ],
      initial: 'surface',
      caption: 'Configuration',
    },
  ]
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------
function roofAccessories () {
  const Z_CROWN = 2155 // crown plate top (~21.55 m above ground)
  // General habitat comms mast — crew personal communications,
  // base-internal announcements, and residential Wi-Fi relay node.
  const commsMast = colorize([0.80, 0.82, 0.86, 1.0],
    translate([0, 0, Z_CROWN + 120],
      cylinder({ radius: 7, height: 240, segments: 8, center: [0,0,0] })))
  const commsHead = colorize([0.30, 0.50, 0.80, 1.0],
    translate([0, 0, Z_CROWN + 248],
      sphere({ radius: 20, segments: 12 })))
  // Cross-dipole VHF antenna for EVA suit comms (short-range)
  const dipoleH = colorize([0.75, 0.78, 0.82, 1.0],
    translate([0, 0, Z_CROWN + 230],
      cuboid({ size: [120, 6, 6] })))
  const dipoleV = colorize([0.75, 0.78, 0.82, 1.0],
    translate([0, 0, Z_CROWN + 230],
      cuboid({ size: [6, 120, 6] })))
  // Meteorite impact sensor disc — thin ring around crown to detect micro-impacts
  const impactRing = colorize([0.35, 0.38, 0.45, 1.0],
    subtract(
      cylinder({ radius: 140, height: 15, segments: 32, center: [0, 0, Z_CROWN + 10] }),
      cylinder({ radius: 100, height: 20, segments: 32, center: [0, 0, Z_CROWN + 10] })
    ))
  return union(commsMast, commsHead, dipoleH, dipoleV, impactRing)
}

function main (params) {
  const mode = params?.mode ?? 'surface'

  if (mode === 'surface') {
    return [
      ...habitatParts(),
      roofCap(),
      roofCrownPlate(),
      attachmentStubs(),
      ...(params?.noGround ? [] : [moonSurface()]),
    ]
  }

  if (mode === 'descent') {
    const noseBase = ADAPTER_H + BODY_HEIGHT
    return [
      ...habitatParts(),
      noseLanderBody(noseBase),
      separationCollar(noseBase),
      noseEngines(noseBase),
      noseGridFins(noseBase * 0.05 + noseBase),
    ]
  }

  // station — rotate 90° so the nose (now a spoke interface) points sideways
  if (mode === 'station') {
    const noseBase = ADAPTER_H + BODY_HEIGHT
    const allParts = [
      ...habitatParts(),
      noseLanderBody(noseBase),
      separationCollar(noseBase),
    ]
    // Re-center along Z first, then pitch 90° so the long axis is horizontal
    const totalH = ADAPTER_H + BODY_HEIGHT + NOSE_HEIGHT + DOME_RADIUS
    return allParts.map(g =>
      rotateX(Math.PI / 2,
        translate([0, 0, -(totalH / 2)], g)
      )
    )
  }

  return habitatParts()
}

module.exports = { main, getParameterDefinitions }
