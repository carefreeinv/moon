'use strict'
/**
 * Startube — pressurised interconnect tunnel
 * SCALE: 100 — 1 real metre = 100 model units (1 unit = 1 cm modelled)
 *
 * Real-world dimensions:
 *   Outer diameter:        3.7 m  (Falcon 9 second-stage compatible)
 *   Inner clear corridor:  2.4 m wide × 2.2 m high (rectangular liner)
 *   Standard unit length:  12 m
 *   Telescoping collar:    0–3 m extension per end
 *   Service pockets:       4 corners of the liner (see below)
 *
 * Service pocket assignment (matches doc):
 *   Bottom-left  (BL): HV power bus                → chocolate / brown-orange
 *   Bottom-right (BR): LV power + data (fibre+Cu)  → goldenrod
 *   Top-left     (TL): Fresh water A+B, thermal     → steelblue
 *   Top-right    (TR): Grey water, urine, waste,
 *                      air recirculation            → seagreen
 *
 * The JSCAD model uses tube-local coordinates (tube axis = Z) for all
 * subcomponents, then rotates [π/2, 0, 0] to lay the tube horizontal
 * (axis → Y) for 'standard' and 'docking' modes.
 *
 * Modes:
 *   standard — 12 m unit lying horizontal on landing legs; pressure caps on
 *   docking  — near collar extended 2.5 m toward a module port stub
 *   section  — 2 m cross-section slice (upright); all 4 service runs visible
 */

const jscad = require('@jscad/modeling')
const { union, subtract }          = jscad.booleans
const { cylinder, cuboid }         = jscad.primitives
const { translate, rotate }        = jscad.transforms
const { colorize, colorNameToRgb } = jscad.colors
const { TUBE } = require('starlib') // the standard Startube docking interface every module port is built to

const S = 100 // 1 real metre = 100 model units

// ---------------------------------------------------------------------------
// Dimensions
// ---------------------------------------------------------------------------

// Outer hull
const TUBE_OR   = 1.85 * S  // outer radius → 3.7 m OD
const TUBE_WALL = 0.08 * S  // hull wall thickness → 8 cm
const TUBE_LEN  = 12.0 * S  // standard 12 m segment

// Tube centre height above ground (horizontal modes)
// Bottom of tube = TUBE_CZ − TUBE_OR; landing legs span this clearance.
// Startube is the one module that requires legs: the 3.7 m OD cylinder lying
// horizontal would dig into uneven regolith without support; legs give ~0.8 m
// clearance so the hull stays clear and weight is taken on four footpads.
const TUBE_CZ = TUBE_OR + 0.80 * S // tube centre 265 mm above ground (model = 2.65 m real)

// Inner rectangular liner (corridor cross-section)
// X = width direction (left–right)
// Y = height direction in tube-local frame (floor–ceiling once horizontal)
const LIN_W = 2.4 * S  // clear corridor width
const LIN_H = 2.2 * S  // clear corridor height
const LIN_T = 0.04 * S // liner panel thickness (~4 cm)

// Service pipeline bundles — one cylinder per corner pocket inside the hull
// Angle from tube axis to each corner: atan2(LIN_H/2, LIN_W/2)
const _BCA  = Math.atan2(LIN_H / 2, LIN_W / 2) // ≈ 42.5°
const BUN_R = 0.09 * S                           // bundle radius (~9 cm)
// Radial centre of each bundle: just inside the cylinder inner wall
const BUN_D = TUBE_OR - TUBE_WALL - BUN_R - 2   // ~165.5 mm
const BUN_CX = BUN_D * Math.cos(_BCA)            // X offset of bundle centre
const BUN_CY = BUN_D * Math.sin(_BCA)            // Y offset (tube-local)

// Docking collars — ring at each end of the tube body
const COL_OR   = TUBE_OR + 0.18 * S  // slightly wider than hull
const COL_WALL = 0.12 * S
const COL_LEN  = 0.60 * S            // axial thickness of collar ring

// Pressure caps (factory-installed; retracted after docking)
const CAP_T = 0.12 * S

// Mating face on each end — the same interface a module port presents
// (starlib TUBE): a flange 6 cm outside the collar, a rectangular hatch frame
// and door of the standard opening size, and four alignment pins on the
// diagonals, clear of the hatch frame and outside the hull bore.
const FLG_R  = TUBE.COLLAR_OR + 0.06 * S
const FLG_T  = 0.06 * S
const PIN_R  = 1.93 * S                  // pin circle radius (between bore 1.77 m and flange)
const PIN_D  = PIN_R * Math.SQRT1_2      // pin X/Y offset on the diagonals
const PIN_DR = 0.04 * S

// Telescoping extension sleeve (docking mode only)
const COL_EXT = 2.5 * S  // 2.5 m stroke shown

// Landing legs (built in world/horizontal frame; tube is rotated separately)
const LEG_XS = TUBE_OR * 0.80
// Height from ground to the tube hull surface at X = ±LEG_XS
const LEG_H  = TUBE_CZ - Math.sqrt(TUBE_OR * TUBE_OR - LEG_XS * LEG_XS)
const LEG_R  = 0.055 * S
const LEG_Y1 = +TUBE_LEN * 0.28  // front pair Y position
const LEG_Y2 = -TUBE_LEN * 0.28  // rear pair Y position
const PAD_R  = 0.22 * S
const PAD_H  = 0.04 * S

// Ground plane half-width / half-depth
const GND_H  = 0.25 * S
const GND_HX = TUBE_LEN / 2 + COL_OR + COL_EXT + 3.0 * S
const GND_HY = TUBE_OR * 4.5

// Section mode slice length
const SEC_LEN = 2.0 * S

// ---------------------------------------------------------------------------
// Sub-components (tube axis = Z, centred at origin, unless noted)
// ---------------------------------------------------------------------------

/** Hollow cylindrical hull of the given axial length */
function tubeHull (length) {
  const outer = cylinder({ radius: TUBE_OR,             height: length, segments: 40 })
  const bore  = cylinder({ radius: TUBE_OR - TUBE_WALL, height: length + 2, segments: 40 })
  return colorize(colorNameToRgb('gainsboro'), subtract(outer, bore))
}

/**
 * Rectangular inner liner — four flat panels along the tube axis.
 * Tube axis = Z; the rectangular cross-section sits in the XY plane.
 *   Floor / ceiling: panels at Y = ±(LIN_H/2 − LIN_T/2), full X width
 *   Side walls:      panels at X = ±(LIN_W/2 − LIN_T/2), full Y height
 */
function linerPanels (length) {
  return colorize([0.78, 0.80, 0.84, 1.0], union(
    // floor (−Y, becomes the TRUE floor when tube is horizontal after Rx 90°)
    translate([0, -(LIN_H / 2 - LIN_T / 2), 0],
      cuboid({ size: [LIN_W, LIN_T, length] })),
    // ceiling (+Y)
    translate([0, +(LIN_H / 2 - LIN_T / 2), 0],
      cuboid({ size: [LIN_W, LIN_T, length] })),
    // left wall (−X)
    translate([-(LIN_W / 2 - LIN_T / 2), 0, 0],
      cuboid({ size: [LIN_T, LIN_H, length] })),
    // right wall (+X)
    translate([+(LIN_W / 2 - LIN_T / 2), 0, 0],
      cuboid({ size: [LIN_T, LIN_H, length] })),
  ))
}

/**
 * Service pipeline bundles — four coloured cylinders in the corner pockets.
 *
 * Corner map (tube-local XY → horizontal-mode position after Rx 90°):
 *   (−X, −Y): floor/left  → HV power         chocolate / brown-orange
 *   (+X, −Y): floor/right → LV+data           goldenrod
 *   (−X, +Y): ceil/left   → fresh water       steelblue
 *   (+X, +Y): ceil/right  → grey water+waste  seagreen
 *
 * `collarOffset`: when > 0, bundles are shortened so they don't protrude
 * into the collar rings (pass COL_LEN for standard/docking assembly).
 */
function serviceBundles (length, collarOffset) {
  const off = collarOffset ?? 0
  const len = length - off * 2
  const mk = (x, y, color) =>
    colorize(colorNameToRgb(color),
      translate([x, y, 0], cylinder({ radius: BUN_R, height: len, segments: 10 })))
  return union(
    mk(-BUN_CX, -BUN_CY, 'chocolate'),   // BL: HV power
    mk(+BUN_CX, -BUN_CY, 'goldenrod'),   // BR: LV + data
    mk(-BUN_CX, +BUN_CY, 'steelblue'),   // TL: fresh water + thermal
    mk(+BUN_CX, +BUN_CY, 'seagreen'),    // TR: grey/waste water + air
  )
}

/** Docking collar ring centred axially at zCentre */
function endCollar (zCentre) {
  const outer = cylinder({ radius: COL_OR,              height: COL_LEN, segments: 36 })
  const inner = cylinder({ radius: TUBE_OR - TUBE_WALL, height: COL_LEN + 2, segments: 36 })
  return colorize(colorNameToRgb('dimgray'),
    translate([0, 0, zCentre], subtract(outer, inner)))
}

/**
 * Sealed pressure cap at axial position zFace, with the standard mating face
 * on its outer side (dir = +1 for the +Z end, −1 for the −Z end): flange,
 * rectangular hatch frame, door with viewing port, and four alignment pins.
 */
function pressCap (zFace, dir) {
  const d = dir ?? 1
  const outer = zFace + d * CAP_T / 2 // outer face of the cap disc
  const at = (z, geom) => translate([0, 0, outer + d * z], geom)
  const frame = subtract(
    cuboid({ size: [TUBE.HATCH_W + 0.24 * S, TUBE.HATCH_H + 0.24 * S, 0.12 * S] }),
    cuboid({ size: [TUBE.HATCH_W, TUBE.HATCH_H, 0.12 * S + 2] }))
  const pins = []
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + i * Math.PI / 2
    pins.push(translate([PIN_R * Math.cos(a), PIN_R * Math.sin(a), outer + d * (FLG_T + 0.05 * S)],
      cylinder({ radius: PIN_DR, height: 0.10 * S, segments: 8 })))
  }
  return union(
    colorize(colorNameToRgb('darkslategray'),
      translate([0, 0, zFace], cylinder({ radius: COL_OR, height: CAP_T, segments: 36 }))),
    colorize(colorNameToRgb('slategray'),
      at(FLG_T / 2, cylinder({ radius: FLG_R, height: FLG_T, segments: 36 }))),
    colorize(colorNameToRgb('dimgray'), at(0.06 * S, frame)),
    colorize([0.45, 0.50, 0.55, 1.0],
      at(0.04 * S, cuboid({ size: [TUBE.HATCH_W, TUBE.HATCH_H, 0.08 * S] }))),
    colorize([0.5, 0.75, 1.0, 1.0],
      at(0.09 * S, translate([0, 0.45 * S, 0], cylinder({ radius: 0.16 * S, height: 0.02 * S, segments: 16 })))),
    colorize(colorNameToRgb('orange'), union(...pins)),
  )
}

/**
 * Telescoping extension sleeve — the inner sleeve that rides inside the
 * collar ring and extends toward the module port.  zCentre = axial centre
 * of the sleeve; the floating interface plate is at the far (module-facing) end.
 */
function extCollarSleeve (zCentre) {
  const slOR = TUBE_OR + 0.04 * S   // sits just inside the collar ring OD
  const slW  = 0.07 * S
  const outer = cylinder({ radius: slOR,       height: COL_EXT, segments: 36 })
  const bore  = cylinder({ radius: slOR - slW, height: COL_EXT + 2, segments: 36 })
  // Floating interface plate at the far (negative-Z) end of the sleeve
  const fpR   = COL_OR + 0.06 * S
  const fpT   = 0.08 * S
  const plate = translate([0, 0, -(COL_EXT - fpT) / 2],
    cylinder({ radius: fpR, height: fpT, segments: 36 }))
  return colorize(colorNameToRgb('lightsteelblue'),
    translate([0, 0, zCentre], union(subtract(outer, bore), plate)))
}

/**
 * Alignment pins on the extended collar face — 4 pins at cardinal points
 * on a ring, protruding in the −Z direction (toward the module port).
 * zFace = Z of the floating plate outer face.
 */
function alignPins (zFace) {
  const ringR  = PIN_R
  const pinLen = 0.26 * S
  const parts  = []
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i / 4) * Math.PI * 2
    parts.push(colorize(colorNameToRgb('orange'),
      translate(
        [ringR * Math.cos(a), ringR * Math.sin(a), zFace - pinLen / 2],
        cylinder({ radius: PIN_DR, height: pinLen, segments: 8 }),
      )))
  }
  return union(...parts)
}

/**
 * Module-port stub — a round wall section with a protruding docking collar
 * ring, representing the target port face the telescope collar mates with.
 * zCentre = axial position of the wall plate centre.
 */
function modulePortStub (zCentre) {
  // Wall plate
  const plate = colorize(colorNameToRgb('slategray'),
    translate([0, 0, zCentre],
      cylinder({ radius: COL_OR * 2.2, height: 0.28 * S, segments: 40 })))
  // Port collar ring protruding toward the tube
  const ringOuter = cylinder({ radius: TUBE.COLLAR_OR, height: TUBE.COLLAR_LEN, segments: 36 })
  const ringInner = cylinder({ radius: TUBE_OR - TUBE_WALL, height: TUBE.COLLAR_LEN + 2, segments: 36 })
  const ringZ = zCentre + 0.16 * S
  const portRing  = colorize(colorNameToRgb('steelblue'),
    translate([0, 0, ringZ], subtract(ringOuter, ringInner)))
  // Flange on the collar end, with blind holes for the four alignment pins
  const flangeZ = ringZ + TUBE.COLLAR_LEN / 2 - FLG_T / 2
  const holes = []
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + i * Math.PI / 2
    // opens at the flange face and stops at its back, so it also cuts the ring beneath it
    holes.push(translate([PIN_R * Math.cos(a), PIN_R * Math.sin(a), flangeZ + 1],
      cylinder({ radius: PIN_DR + 1, height: FLG_T + 2, segments: 8 })))
  }
  const flange = colorize(colorNameToRgb('slategray'),
    translate([0, 0, flangeZ], subtract(
      cylinder({ radius: FLG_R, height: FLG_T, segments: 36 }),
      cylinder({ radius: TUBE_OR - TUBE_WALL, height: FLG_T + 2, segments: 36 }))))
  return union(plate, subtract(union(portRing, flange), ...holes))
}

// ---------------------------------------------------------------------------
// Complete tube assembly (tube-local frame, no caps)
// ---------------------------------------------------------------------------
function tubeAssembly () {
  const halfL = TUBE_LEN / 2
  return union(
    tubeHull(TUBE_LEN),
    linerPanels(TUBE_LEN),
    serviceBundles(TUBE_LEN, COL_LEN),
    endCollar(+(halfL + COL_LEN / 2)),
    endCollar(-(halfL + COL_LEN / 2)),
  )
}

// ---------------------------------------------------------------------------
// World-frame helpers (for the two horizontal modes)
// ---------------------------------------------------------------------------

/**
 * Lift and rotate a tube-local assembly to its horizontal world position.
 * rotate([π/2, 0, 0]) maps tube-local Z → world −Y, tube-local Y → world Z,
 * so the corridor lies along the world Y axis with correct floor/ceiling.
 */
function toHorizontal (assy) {
  return translate([0, 0, TUBE_CZ], rotate([Math.PI / 2, 0, 0], assy))
}

/** 4 vertical landing legs in world frame */
function landingLegs () {
  const parts = []
  for (const yPos of [LEG_Y1, LEG_Y2]) {
    for (const xPos of [+LEG_XS, -LEG_XS]) {
      parts.push(
        colorize(colorNameToRgb('darkgray'),
          translate([xPos, yPos, LEG_H / 2],
            cylinder({ radius: LEG_R, height: LEG_H, segments: 8 }))),
        colorize(colorNameToRgb('darkgray'),
          translate([xPos, yPos, PAD_H / 2],
            cylinder({ radius: PAD_R, height: PAD_H, segments: 16 }))),
      )
    }
  }
  return union(...parts)
}

/** Flat lunar ground plane */
function groundPlane (xHalf) {
  return colorize([0.56, 0.54, 0.50, 1.0],
    translate([0, 0, -GND_H / 2],
      cuboid({ size: [xHalf * 2, GND_HY * 2, GND_H] })))
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------
function main (params) {
  const mode = params?.mode ?? 'standard'

  // ── Standard: sealed tube on its landing legs ───────────────────────────
  if (mode === 'standard') {
    const halfL  = TUBE_LEN / 2
    const capPos = halfL + COL_LEN + CAP_T / 2   // far end cap axial pos
    const capNeg = -(halfL + COL_LEN + CAP_T / 2) // near end cap axial pos
    const assy   = union(tubeAssembly(), pressCap(capPos, +1), pressCap(capNeg, -1))
    return union(
      toHorizontal(assy),
      landingLegs(),
      ...(params?.noGround ? [] : [groundPlane(TUBE_LEN / 2 + COL_LEN + CAP_T + 1.5 * S)]),
    )
  }

  // ── Docking: near collar extended 2.5 m toward a module port ────────────
  if (mode === 'docking') {
    const halfL = TUBE_LEN / 2
    // Near end (−Z in tube-local → +world-Y after rotation):
    //   collar ring spans from −(halfL)  to −(halfL + COL_LEN) = −660
    //   sleeve centre: −(halfL + COL_LEN + COL_EXT/2) = −785
    //   sleeve far face (module side): −(halfL + COL_LEN + COL_EXT) = −910
    const slvCtr  = -(halfL + COL_LEN + COL_EXT / 2)   // −785
    const faceZ   = -(halfL + COL_LEN + COL_EXT)        // −910
    const stubCtr = faceZ - 0.62 * S                    // module stub just beyond the sleeve face

    const assy = union(
      tubeAssembly(),
      pressCap(+(halfL + COL_LEN + CAP_T / 2), +1),  // far end still sealed
      // No cap on near end — pressure cap retracted as part of auto-mate
      extCollarSleeve(slvCtr),
      alignPins(faceZ),                           // pins protrude toward module
      modulePortStub(stubCtr),
    )
    return union(toHorizontal(assy), landingLegs(), ...(params?.noGround ? [] : [groundPlane(GND_HX)]))
  }

  // ── Section: 2 m cross-section slice — all four service pockets shown ───
  if (mode === 'section') {
    // Build a short slice centred at the origin (no rotation, tube axis = Z),
    // showing the cylindrical hull, rectangular liner, and all 4 corner bundles.
    // No collar offset on bundles for this short slice.
    return union(
      tubeHull(SEC_LEN),
      linerPanels(SEC_LEN),
      serviceBundles(SEC_LEN, 0),
    )
  }

  return tubeAssembly()
}

module.exports = { main }
