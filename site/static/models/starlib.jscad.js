'use strict'
/**
 * starlib — shared parts library for Luna Base Alpha JSCAD models
 * Scale 1:10 — 1 real metre = 100 model units (same as every module model).
 * Coordinate convention: Z-up, module base ring resting on regolith at z = 0.
 *
 * Loaded via `require('starlib')` — served by the sandbox loaders in
 * JscadViewer, generate-stl.js, and generate-thumbnails.js.
 *
 * ── Auto-negating features ──────────────────────────────────────────────────
 * Shapes that must both ADD geometry (collar rings, hatch doors, floor slabs)
 * and NEGATE geometry (the opening cut through the pressure hull) are returned
 * as a *feature*: `{ add: [geom…], cut: [geom…] }`.  Compose them with
 * `applyFeatures(hullGeom, [feature…])`, which subtracts every `cut` from the
 * hull and returns `[cutHull, …allAdds]`.  A model can therefore drop a
 * Startube port onto any hull with two lines and the opening, collar, and
 * hatch all stay in register.
 *
 * ── Startube interface (fixed base-wide standard) ───────────────────────────
 * Derived from startube.jscad.js / startube.mdx:
 *   Tube outer radius           1.85 m     Collar ring outer radius  2.03 m
 *   Tube centreline height      2.65 m     Corridor floor (sill)     1.55 m
 *   Corridor clear section      2.4 × 2.2 m
 *   Module hatch clear opening  2.0 m wide × 2.1 m high, from the sill
 * Every pressurised module port must present this face at this height so any
 * Startube segment can auto-mate with any module.
 *
 * ── Utility floors ──────────────────────────────────────────────────────────
 * Every walking deck sits on a utility floor: ≥ 1 ft (0.305 m) of clear
 * service void between a lower containment skin and the walking plate, carrying
 * the four colour-coded service runs (same assignment as Startube pockets):
 *   chocolate  HV power     goldenrod  LV power + data
 *   steelblue  fresh water + thermal    seagreen  grey/waste water + air
 */

const jscad = require('@jscad/modeling')
const { union, subtract, intersect } = jscad.booleans
const { cylinder, cylinderElliptic, cuboid, sphere } = jscad.primitives
const { translate, rotate, rotateY, rotateZ } = jscad.transforms
const { colorize, colorNameToRgb } = jscad.colors
const { measureBoundingBox }       = jscad.measurements

// ---------------------------------------------------------------------------
// Scale and interface constants
// ---------------------------------------------------------------------------
const M = 100 // 1 real metre = 100 model units

/** Startube docking interface — fixed across the whole base. */
const TUBE = {
  OR:         1.85 * M,  // tube hull outer radius
  WALL:       0.08 * M,  // tube hull wall
  COLLAR_OR:  2.03 * M,  // docking collar ring outer radius
  COLLAR_LEN: 0.35 * M,  // how far a module port collar stands off the hull
  CENTER_Z:   2.65 * M,  // tube centreline height above regolith
  CORR_W:     2.40 * M,  // corridor clear width
  CORR_H:     2.20 * M,  // corridor clear height
  HATCH_W:    2.00 * M,  // module hatch clear opening width
  HATCH_H:    2.10 * M,  // module hatch clear opening height
  SILL_Z:     1.55 * M,  // hatch sill height (matches Startube corridor floor)
}

/** Utility floor build-up (total ≥ 1 ft service void). */
const FLOOR = {
  T:    0.42 * M,  // total floor thickness (walking surface to lower skin)
  VOID: 0.32 * M,  // clear service void (≥ 1 ft = 0.305 m)
  SKIN: 0.05 * M,  // upper walking plate and lower containment skin
}

/** Service-run colour assignment (matches Startube corner pockets). */
const SERVICE_COLORS = ['chocolate', 'goldenrod', 'steelblue', 'seagreen']

// ---------------------------------------------------------------------------
// Feature composition
// ---------------------------------------------------------------------------

/**
 * Apply auto-negating features to a hull solid.
 * Subtracts every feature's `cut` volumes from `hullGeom`, then returns
 * `[cutHull, …adds]` ready to spread into a mode's return array.
 */
function applyFeatures (hullGeom, features) {
  const cuts = []
  const adds = []
  for (const f of features) {
    if (!f) continue
    if (f.cut) cuts.push(...f.cut)
    if (f.add) adds.push(...f.add)
  }
  let body = cuts.length ? subtract(hullGeom, ...cuts) : hullGeom
  if (hullGeom.color && body !== hullGeom) body = colorize(hullGeom.color, body)
  return [body, ...adds]
}

/** Merge several features into one (handy for unioning port sets). */
function mergeFeatures (...features) {
  const out = { add: [], cut: [] }
  for (const f of features) {
    if (!f) continue
    if (f.add) out.add.push(...f.add)
    if (f.cut) out.cut.push(...f.cut)
  }
  return out
}

// ---------------------------------------------------------------------------
// Startube-compatible module port (auto-negating feature)
// ---------------------------------------------------------------------------

/**
 * A Startube-compatible tunnel port on a vertical cylindrical hull.
 *
 *   angleRad    port azimuth around the module body (0 = +X)
 *   bodyRadius  module hull outer radius at the port
 *   opts.hatchOpen   true → leave the doorway clear (interior/cutaway modes);
 *                    false (default) → sealed hatch plate in the opening
 *   opts.groundZ     height of the regolith under the module (default 0)
 *
 * Returns { add, cut }:
 *   add — collar ring, port face plate / hatch door, sill step plate
 *   cut — hatch opening punched through the hull wall (radial cuboid) plus
 *         collar bore, so an open hatch reads as a real doorway
 */
function startubePort (angleRad, bodyRadius, opts) {
  const o        = opts || {}
  const groundZ  = o.groundZ ?? 0
  const cz       = groundZ + TUBE.CENTER_Z
  const sillZ    = groundZ + TUBE.SILL_Z
  const hatchZ   = sillZ + TUBE.HATCH_H / 2 // the opening starts at the sill
  const standoff = TUBE.COLLAR_LEN

  // Radial orientation helper: build parts with local axis = X (outward),
  // then rotate about Z to the port azimuth.
  const aim = (geom) => rotate([0, 0, angleRad], geom)

  // Collar ring — protrudes from the hull, matches Startube collar OD
  const saddle    = 0.55 * M // how far the ring reaches back to meet the curved hull
  const ringOuter = cylinder({ radius: TUBE.COLLAR_OR, height: standoff + saddle, segments: 32 })
  const ringInner = cylinder({ radius: TUBE.OR - TUBE.WALL, height: standoff + saddle + 2, segments: 32 })
  const ring = subtract(
    aim(translate([bodyRadius + (standoff - saddle) / 2, 0, cz],
      rotate([0, Math.PI / 2, 0], subtract(ringOuter, ringInner)))),
    cylinder({ radius: bodyRadius - 1, height: 3 * TUBE.COLLAR_OR, segments: 32, center: [0, 0, cz] }),
  )

  // Flange face plate — thin annulus on the outboard face of the collar
  const flange = aim(translate([bodyRadius + standoff + 0.03 * M, 0, cz],
    rotate([0, Math.PI / 2, 0],
      subtract(
        cylinder({ radius: TUBE.COLLAR_OR + 0.06 * M, height: 0.06 * M, segments: 32 }),
        cylinder({ radius: TUBE.OR - TUBE.WALL, height: 0.06 * M + 2, segments: 32 }),
      ))))

  const add = [
    colorize(colorNameToRgb('dimgray'), ring),
    colorize(colorNameToRgb('slategray'), flange),
  ]

  // Hatch opening — rectangular cut through the hull wall, spanning from
  // inside the pressure shell to beyond the collar face
  const cutDepth = TUBE.COLLAR_LEN + 1.2 * M // reaches well inside the hull wall
  const opening = aim(translate([bodyRadius + standoff / 2 - 0.4 * M, 0, hatchZ],
    cuboid({ size: [cutDepth, TUBE.HATCH_W, TUBE.HATCH_H] })))
  const cut = [opening]

  if (o.hatchOpen) {
    // Open doorway: add a door frame and a sill step plate
    const frame = aim(translate([bodyRadius - 0.02 * M, 0, hatchZ],
      subtract(
        cuboid({ size: [0.10 * M, TUBE.HATCH_W + 0.24 * M, TUBE.HATCH_H + 0.24 * M] }),
        cuboid({ size: [0.10 * M + 2, TUBE.HATCH_W, TUBE.HATCH_H] }),
      )))
    add.push(colorize(colorNameToRgb('darkslategray'), frame))
    const step = aim(translate([bodyRadius - 0.5 * M, 0, sillZ + 0.02 * M],
      cuboid({ size: [1.0 * M, TUBE.HATCH_W, 0.06 * M] })))
    add.push(colorize(colorNameToRgb('lightslategray'), step))
  } else {
    // Sealed pressure hatch — door plate with a round viewing port, sitting
    // in the opening flush with the collar face
    const doorX = bodyRadius + standoff - 0.10 * M
    const door = aim(translate([doorX, 0, hatchZ],
      cuboid({ size: [0.14 * M, TUBE.HATCH_W + 0.20 * M, TUBE.HATCH_H + 0.20 * M] })))
    add.push(colorize(colorNameToRgb('darkslategray'), door))
    const view = aim(translate([doorX + 0.08 * M, 0, hatchZ + 0.45 * M],
      rotate([0, Math.PI / 2, 0],
        cylinder({ radius: 0.16 * M, height: 0.04 * M, segments: 16 }))))
    add.push(colorize([0.5, 0.75, 1.0, 1.0], view))
  }

  return { add, cut }
}

/**
 * The standard delivery configuration: 2 sealed Startube ports on opposite
 * sides of the hull (spec: "2 × Startube-compatible tunnel ports, sealed on
 * delivery").  Returns one merged feature.
 */
function standardTubePorts (bodyRadius, opts) {
  const o = opts || {}
  const angles = o.angles ?? [0, Math.PI]
  return mergeFeatures(...angles.map(a => startubePort(a, bodyRadius, o)))
}

/**
 * Platform and steps from the regolith up to an outside door, so that someone
 * can walk to it before (or without) a Startube being docked there.
 *
 *   angleRad     door azimuth around the module body
 *   bodyRadius   module hull outer radius
 *   opts.groundZ regolith height (default 0)
 *   opts.clear   how far the door's collar or frame stands off the hull
 */
function accessSteps (angleRad, bodyRadius, opts) {
  const groundZ = opts?.groundZ ?? 0
  const sillZ   = groundZ + TUBE.SILL_Z
  const x0      = bodyRadius + (opts?.clear ?? TUBE.COLLAR_LEN + 0.07 * M)
  const LANDING = 1.00 * M
  const RISE    = TUBE.SILL_Z / 5
  const TREAD   = 0.28 * M
  const WIDTH   = 2.00 * M

  const parts = [cuboid({ size: [LANDING, WIDTH, 0.08 * M],
                          center: [x0 + LANDING / 2, 0, sillZ - 0.04 * M] })]
  for (const side of [-1, 1]) {
    parts.push(cuboid({ size: [0.10 * M, 0.10 * M, TUBE.SILL_Z],
                        center: [x0 + LANDING - 0.05 * M, side * (WIDTH / 2 - 0.05 * M), groundZ + TUBE.SILL_Z / 2] }))
  }
  for (let i = 1; i <= 4; i++) {
    const height = TUBE.SILL_Z - i * RISE
    parts.push(cuboid({ size: [TREAD, WIDTH, height],
                        center: [x0 + LANDING + (i - 0.5) * TREAD, 0, groundZ + height / 2] }))
  }
  return parts.map(p => colorize(colorNameToRgb('lightslategray'), rotate([0, 0, angleRad], p)))
}

/**
 * Ladder from the regolith to a landing outside a high door.
 *
 *   angleRad  door azimuth
 *   innerR    radius where the landing meets the hull
 *   sillZ     height of the door sill, which is the landing's walking surface
 */
function accessLadder (angleRad, innerR, sillZ) {
  const LANDING = 1.20 * M
  const outerR  = innerR + LANDING
  const landing = cuboid({ size: [LANDING, 2.00 * M, 0.08 * M],
                           center: [innerR + LANDING / 2, 0, sillZ - 0.04 * M] })
  // the posts carry on above the sill, as a handhold for stepping off
  const rails = rotateZ(Math.PI / 2, ladder(0, sillZ + 1.00 * M, 0, -(outerR + 0.05 * M)))
  return [colorize(colorNameToRgb('lightslategray'), landing), rails]
    .map(p => rotateZ(angleRad, p))
}

/** The hull with a sealed standard port at each of `opts.angles`, ready to spread. */
function portedHull (hull, bodyRadius, opts) {
  return applyFeatures(hull, [standardTubePorts(bodyRadius, opts)])
}

/** Steps up to each of those ports. */
function portSteps (bodyRadius, opts) {
  return (opts?.angles ?? [0, Math.PI]).flatMap(a => accessSteps(a, bodyRadius, opts))
}

// ---------------------------------------------------------------------------
// Utility floor (1 ft service void under every walking deck)
// ---------------------------------------------------------------------------

/**
 * Circular utility floor for a cylindrical module deck.
 *
 *   zTop    height of the walking surface
 *   radius  deck radius (typically hull inner radius)
 *   opts.services  false → skip the coloured service runs (default true)
 *   opts.color     walking plate colour name (default 'lightslategray')
 *
 * Build-up (top → bottom): walking plate SKIN, service void VOID (shown as a
 * recessed dark band with four colour-coded service runs crossing it), lower
 * containment skin SKIN.  Total thickness FLOOR.T ≈ 0.42 m, void ≥ 1 ft.
 */
function utilityFloor (zTop, radius, opts) {
  const o = opts || {}
  const parts = []

  // Walking plate
  parts.push(colorize(colorNameToRgb(o.color ?? 'lightslategray'),
    cylinder({ radius, height: FLOOR.SKIN, segments: 32,
               center: [0, 0, zTop - FLOOR.SKIN / 2] })))

  // Service void band — slightly recessed so it reads as a dark gap
  const voidTop = zTop - FLOOR.SKIN
  parts.push(colorize([0.18, 0.19, 0.22, 1.0],
    cylinder({ radius: radius - 0.06 * M, height: FLOOR.VOID, segments: 32,
               center: [0, 0, voidTop - FLOOR.VOID / 2] })))

  // Lower containment skin
  parts.push(colorize(colorNameToRgb('gray'),
    cylinder({ radius, height: FLOOR.SKIN, segments: 32,
               center: [0, 0, voidTop - FLOOR.VOID - FLOOR.SKIN / 2] })))

  // Four colour-coded service runs crossing the void (visible in cutaway)
  if (o.services !== false) {
    const runR = 0.09 * M
    const runZ = voidTop - FLOOR.VOID / 2
    const off  = radius * 0.45
    const runs = [
      { c: SERVICE_COLORS[0], y: -off },      // HV power
      { c: SERVICE_COLORS[1], y: -off / 3 },  // LV + data
      { c: SERVICE_COLORS[2], y: +off / 3 },  // fresh water + thermal
      { c: SERVICE_COLORS[3], y: +off },      // grey/waste + air
    ]
    for (const r of runs) {
      const halfChord = Math.sqrt(Math.max(radius * radius - r.y * r.y, 0)) - 0.10 * M
      if (halfChord <= 0) continue
      parts.push(colorize(colorNameToRgb(r.c),
        translate([0, r.y, runZ],
          rotate([0, Math.PI / 2, 0],
            cylinder({ radius: runR, height: halfChord * 2, segments: 10 })))))
    }
  }

  return union(...parts)
}

/**
 * Rectangular utility floor (for non-cylindrical decks — corridors, garages).
 * zTop = walking surface height; sizeX/sizeY = plan dimensions, centred at cx,cy.
 */
function utilityFloorRect (zTop, sizeX, sizeY, cx, cy, opts) {
  const o = opts || {}
  const parts = []
  parts.push(colorize(colorNameToRgb(o.color ?? 'lightslategray'),
    translate([cx ?? 0, cy ?? 0, zTop - FLOOR.SKIN / 2],
      cuboid({ size: [sizeX, sizeY, FLOOR.SKIN] }))))
  const voidTop = zTop - FLOOR.SKIN
  parts.push(colorize([0.18, 0.19, 0.22, 1.0],
    translate([cx ?? 0, cy ?? 0, voidTop - FLOOR.VOID / 2],
      cuboid({ size: [sizeX - 0.12 * M, sizeY - 0.12 * M, FLOOR.VOID] }))))
  parts.push(colorize(colorNameToRgb('gray'),
    translate([cx ?? 0, cy ?? 0, voidTop - FLOOR.VOID - FLOOR.SKIN / 2],
      cuboid({ size: [sizeX, sizeY, FLOOR.SKIN] }))))
  if (o.services !== false) {
    const runR = 0.09 * M
    const runZ = voidTop - FLOOR.VOID / 2
    const offs = [-0.3, -0.1, 0.1, 0.3]
    offs.forEach((f, i) => {
      parts.push(colorize(colorNameToRgb(SERVICE_COLORS[i]),
        translate([cx ?? 0, (cy ?? 0) + sizeY * f, runZ],
          rotate([0, Math.PI / 2, 0],
            cylinder({ radius: runR, height: sizeX - 0.2 * M, segments: 10 })))))
    })
  }
  return union(...parts)
}

// ---------------------------------------------------------------------------
// Shared interior helpers
// ---------------------------------------------------------------------------

/**
 * Crew figure sizes: `shirtsleeve` indoors, `suited` for anyone in a pressure
 * suit. `radius` is the widest the figure reaches from its centre line.
 */
const FIGURE = {
  shirtsleeve: { height: 1.80 * M, bodyR: 0.22 * M, headR: 0.18 * M },
  suited:      { height: 2.00 * M, bodyR: 0.30 * M, headR: 0.22 * M },
}

/**
 * The one human-scale figure, standing on a floor at (cx, cy, zFloor).
 *   opts.suited  true → 2.0 m pressure-suited figure with a backpack
 */
function humanFigure (cx, cy, zFloor, opts) {
  const suited = Boolean(opts?.suited)
  const f = suited ? FIGURE.suited : FIGURE.shirtsleeve
  const colour = suited ? [0.94, 0.94, 0.92, 1.0] : [0.80, 0.65, 0.55, 1.0]
  const bodyH = f.height - 2 * f.headR
  const parts = [
    cylinder({ radius: f.bodyR, height: bodyH, segments: 8,
               center: [cx, cy, zFloor + bodyH / 2] }),
    sphere({ radius: f.headR, segments: 8,
             center: [cx, cy, zFloor + f.height - f.headR] }),
  ]
  if (suited) {
    parts.push(cuboid({ size: [0.40 * M, 0.18 * M, 0.60 * M],
                        center: [cx, cy - f.bodyR - 0.06 * M, zFloor + 1.20 * M] }))
  }
  return colorize(colour, union(...parts))
}

/**
 * A walking deck of a 9 m habitat, with its walking surface exactly at zTop,
 * so that whatever is placed at zTop stands on it. The centre is open.
 */
function crewDeck (zTop) {
  const t = 0.22 * M
  const center = [0, 0, zTop - t / 2]
  return colorize(colorNameToRgb('lightslategray'), subtract(
    cylinder({ radius: 4.35 * M, height: t, segments: 32, center }),
    cylinder({ radius: 0.50 * M, height: t + 2, segments: 16, center }),
  ))
}

/** Inter-deck ladder between two floor heights at plan position (cx, cy). */
function ladder (zBott, zTop, cx, cy) {
  const POST_R = 0.06 * M
  const RUNG_R = 0.03 * M
  const RUNG_W = 0.46 * M
  const GAP    = 0.30 * M
  const h = zTop - zBott
  const parts = []
  for (const s of [-1, +1]) {
    parts.push(colorize(colorNameToRgb('silver'),
      translate([cx + s * RUNG_W / 2, cy, (zBott + zTop) / 2],
        cylinder({ radius: POST_R, height: h, segments: 8 }))))
  }
  for (let z = zBott + 0.25 * M; z < zTop - 0.05 * M; z += GAP) {
    parts.push(colorize(colorNameToRgb('dimgray'),
      translate([cx, cy, z],
        rotate([0, Math.PI / 2, 0],
          cylinder({ radius: RUNG_R, height: RUNG_W, segments: 6 })))))
  }
  return union(...parts)
}

/**
 * Cutaway mask removing the +Y half of a module (interior modes).
 * radius = hull outer radius; zTop = total height to clear above z=0.
 */
function cutawayMask (radius, zTop) {
  return cuboid({
    size:   [radius * 2 + 2, radius + 2, zTop + 4],
    center: [0, (radius + 2) / 2 + 0.01, zTop / 2],
  })
}

/**
 * Keep only the part of each solid that is inside a cylinder about the vertical
 * axis, so equipment built inside a hull cannot stand out through its wall. Pass
 * the inside radius of the wall. Solids already inside are returned as they are.
 *
 * @returns {Array} the trimmed solids, in order
 */
// Remove the +Y half of hull fittings (portholes, hatches) for a cutaway view.
// A half-space: fittings stand proud of the hull, past a hull-sized mask.
function cutFittings (solid) {
  const kept = subtract(solid, cuboid({ size: [200 * M, 100 * M, 2000 * M], center: [0, 50 * M + 0.01, 0] }))
  if (solid.color) kept.color = solid.color
  return kept
}

function trimToHull (radius, ...solids) {
  let bound = null
  return solids.flat(Infinity).filter(Boolean).map(solid => {
    const [lo, hi] = measureBoundingBox(solid)
    const reach = Math.hypot(Math.max(Math.abs(lo[0]), Math.abs(hi[0])), Math.max(Math.abs(lo[1]), Math.abs(hi[1])))
    let kept = solid
    if (reach > radius) {
      bound = bound ?? cylinder({ radius, height: 1000 * M, segments: 96, center: [0, 0, 0] })
      kept = intersect(solid, bound)
      if (solid.color) kept.color = solid.color
    }
    kept.insideRadius = radius // lets a test check what was trimmed
    return kept
  })
}

/** Flat regolith ground disc under a module. */
function groundDisc (radius, opts) {
  const h = (opts?.height ?? 0.4) * M
  return colorize([0.56, 0.54, 0.50, 1.0],
    cylinder({ radius, height: h, segments: 36, center: [0, 0, -h / 2] }))
}

// ---------------------------------------------------------------------------
// Starnose descent stage (Apollo-style escape tower) — see starnose.jscad.js
// Built around z = 0 as the interface plane: the skirt reaches below it to wrap
// the module's crown; the cap and everything else sit above.
// ---------------------------------------------------------------------------

const NOSE_BODY_R     = 4.50 * M   // matches habitat diameter
const NOSE_BODY_WALL  = 0.10 * M
const NOSE_SKIRT_H    = 0.80 * M
const NOSE_SKIRT_R    = NOSE_BODY_R + 0.15 * M

const NOSE_CAP_H      = 1.60 * M   // low conical cap
const NOSE_CAP_TOP_R  = 1.60 * M

const NOSE_TRUSS_TOP_Z = 4.60 * M
const NOSE_TRUSS_TOP_R = 0.55 * M
const NOSE_STRUT_R     = 0.09 * M

const NOSE_POLE_R      = 0.55 * M  // motor casing
const NOSE_POLE_TOP_Z  = 9.00 * M
const NOSE_TIP_H       = 1.20 * M
const NOSE_PROBE_H     = 0.90 * M

const NOSE_NUM_THRUSTERS = 8
const NOSE_THRUSTER_Z    = 7.60 * M
const NOSE_THRUSTER_OFF  = 0.80 * M  // throat distance from the axis
const NOSE_THRUSTER_CANT = Math.PI / 6   // outward from straight down
const NOSE_NOZZLE_L      = 1.10 * M
const NOSE_NOZZLE_R      = 0.36 * M
const NOSE_THROAT_R      = 0.16 * M

const NOSE_HULL_COLOUR  = [0.82, 0.86, 0.90, 1.0]
const NOSE_FRAME_COLOUR = [0.50, 0.55, 0.60, 1.0]
const NOSE_DARK_COLOUR  = [0.30, 0.33, 0.38, 1.0]

/** Round tube between two points. */
function strut (a, b, radius) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]
  const length = Math.sqrt(dx * dx + dy * dy + dz * dz)
  return translate(
    [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
    rotate([0, Math.atan2(Math.sqrt(dx * dx + dy * dy), dz), Math.atan2(dy, dx)],
      cylinder({ radius, height: length, segments: 8 })),
  )
}

/** Point at radius r, azimuth angle, height z. */
const polar = (r, angle, z) => [r * Math.cos(angle), r * Math.sin(angle), z]

function noseSkirt () {
  const outer = cylinder({ radius: NOSE_SKIRT_R, height: NOSE_SKIRT_H, segments: 48, center: [0, 0, -NOSE_SKIRT_H / 2] })
  const inner = cylinder({ radius: NOSE_BODY_R - NOSE_BODY_WALL * 2, height: NOSE_SKIRT_H + 1, segments: 48, center: [0, 0, -NOSE_SKIRT_H / 2] })
  return colorize([0.76, 0.80, 0.85, 1.0], subtract(outer, inner))
}

function noseCap () {
  return colorize(NOSE_HULL_COLOUR, cylinderElliptic({
    height: NOSE_CAP_H, startRadius: [NOSE_BODY_R, NOSE_BODY_R], endRadius: [NOSE_CAP_TOP_R, NOSE_CAP_TOP_R],
    segments: 48, center: [0, 0, NOSE_CAP_H / 2],
  }))
}

/** Four-legged lattice from the cap up to the motor, cross-braced. */
function noseTower () {
  const corners = [0, 1, 2, 3].map(i => Math.PI / 4 + i * Math.PI / 2)
  const baseR = NOSE_CAP_TOP_R - NOSE_STRUT_R * 2
  const midZ = (NOSE_CAP_H + NOSE_TRUSS_TOP_Z) / 2
  const midR = (baseR + NOSE_TRUSS_TOP_R) / 2
  const parts = []
  corners.forEach((a, i) => {
    const b = corners[(i + 1) % 4]
    parts.push(
      strut(polar(baseR, a, NOSE_CAP_H), polar(NOSE_TRUSS_TOP_R, a, NOSE_TRUSS_TOP_Z), NOSE_STRUT_R),
      strut(polar(baseR, a, NOSE_CAP_H), polar(midR, b, midZ), NOSE_STRUT_R * 0.6),
      strut(polar(midR, a, midZ), polar(NOSE_TRUSS_TOP_R, b, NOSE_TRUSS_TOP_Z), NOSE_STRUT_R * 0.6),
      strut(polar(midR, a, midZ), polar(midR, b, midZ), NOSE_STRUT_R * 0.6),
    )
  })
  return parts.map(p => colorize(NOSE_FRAME_COLOUR, p))
}

/** Motor casing, pointed tip and probe. */
function nosePole () {
  const casing = cylinder({ radius: NOSE_POLE_R, height: NOSE_POLE_TOP_Z - NOSE_TRUSS_TOP_Z, segments: 24,
                            center: [0, 0, (NOSE_TRUSS_TOP_Z + NOSE_POLE_TOP_Z) / 2] })
  const tip = cylinderElliptic({ height: NOSE_TIP_H, startRadius: [NOSE_POLE_R, NOSE_POLE_R], endRadius: [NOSE_STRUT_R, NOSE_STRUT_R],
                                 segments: 24, center: [0, 0, NOSE_POLE_TOP_Z + NOSE_TIP_H / 2] })
  const probe = cylinder({ radius: NOSE_STRUT_R * 0.7, height: NOSE_PROBE_H, segments: 8,
                           center: [0, 0, NOSE_POLE_TOP_Z + NOSE_TIP_H + NOSE_PROBE_H / 2] })
  const collar = cylinder({ radius: NOSE_THRUSTER_OFF, height: 0.5 * M, segments: 24,
                            center: [0, 0, NOSE_THRUSTER_Z + 0.2 * M] })
  return [
    colorize(NOSE_HULL_COLOUR, casing), colorize(NOSE_HULL_COLOUR, tip),
    colorize(NOSE_DARK_COLOUR, collar), colorize(NOSE_DARK_COLOUR, probe),
  ]
}

/** One nozzle, canted so it fires down and away from the axis. */
function noseThruster (angle) {
  const bell = cylinderElliptic({
    height: NOSE_NOZZLE_L, startRadius: [NOSE_NOZZLE_R, NOSE_NOZZLE_R], endRadius: [NOSE_THROAT_R, NOSE_THROAT_R],
    segments: 16, center: [0, 0, -NOSE_NOZZLE_L / 2],
  })
  return rotateZ(angle, translate([NOSE_THRUSTER_OFF, 0, NOSE_THRUSTER_Z], rotate([0, -NOSE_THRUSTER_CANT, 0], bell)))
}

function noseThrusters () {
  const parts = []
  for (let i = 0; i < NOSE_NUM_THRUSTERS; i++) parts.push(noseThruster((i / NOSE_NUM_THRUSTERS) * Math.PI * 2))
  return parts.map(p => colorize(NOSE_DARK_COLOUR, p))
}

/**
 * The whole stage, seated on a 9 m module whose top is at zTop.
 * Returns an array of coloured parts.
 */
function starnoseStage (zTop = 0) {
  return [noseSkirt(), noseCap(), noseTower(), nosePole(), noseThrusters()]
    .flat()
    .map(g => translate([0, 0, zTop], g))
}

/**
 * A module in flight under its Starnose. roofTop is the highest point of the
 * module's own roof; equipment above it is stowed (cut away). roofH is the
 * height of a sloped roof: the stage drops over it just far enough for the
 * cap to cover the cone (0 for a flat roof).
 * moduleParts may be one geometry or any nesting of arrays.
 */
function seatStarnose (moduleParts, roofTop, roofH = 0) {
  const zTop = roofTop
  const seat = roofTop - Math.min(roofH, NOSE_CAP_H)
  const reach = 60 * M
  const footprint = cylinder({ radius: NOSE_SKIRT_R + 1, height: reach, segments: 48,
                               center: [0, 0, zTop + reach / 2] })
  const stowed = [moduleParts].flat(Infinity).flatMap((geom) => {
    const [[,, zMin], [,, zMax]] = measureBoundingBox(geom)
    if (zMax <= zTop + 1) return [geom]
    if (zMin >= zTop - 1) return []
    const cut = subtract(geom, footprint)
    return [geom.color ? colorize(geom.color, cut) : cut]
  })
  return [...stowed, ...starnoseStage(seat)]
}

// ---------------------------------------------------------------------------
// Starexo — the hexagonal lateral docking frame
// ---------------------------------------------------------------------------
// Any module may wear one. All six faces are identical, so a framed unit docks
// flat to flat with any other framed unit, and hexagons tile with no gap.
// Flats face the neighbours at 0°, 60° … 300°; corners point at 30°, 90° ….

const STAREXO = {
  APOTHEM:  5.2 * M,   // centre to face plane
  SPACING: 10.4 * M,   // centre to centre of two docked units
  BAND:     0.2 * M,   // frame band thickness, inward from the face plane
  LEVEL_H:  0.5 * M,   // frame band height
  LEVELS:   3,         // evenly spaced latch levels
  POST_R:   0.12 * M,  // corner post radius
  SPOKE_R:  0.10 * M,  // end spoke radius (hull to corner post, top and bottom)
  HULL_R:   4.5 * M,   // default hull radius the end spokes start from
  PORT_Z:  10.5 * M,   // lateral port centre height (clear of the latch levels)
}

/** Hexagonal prism with flats at 0°, 60° …, centred on the axis. */
function hexPrism (apothem, height, z) {
  return rotateZ(Math.PI / 6, cylinder({
    radius: apothem / Math.cos(Math.PI / 6), height, segments: 6, center: [0, 0, z] }))
}

/**
 * The optional pressurised lateral port of one face: the Startube face (TUBE)
 * as a sleeve from the hull to the face plane, so two docked ports meet end to
 * end in a sealed vestibule of Startube diameter.
 *
 *   faceAngle   azimuth of the face normal (0 = +X)
 *   hullRadius  outer radius of the module hull under the frame
 *   z           height of the port centre
 *
 * Returns { add, cut } like startubePort: `add` is the sleeve, `cut` the hatch
 * opening for a module with a pressure hull to subtract.
 */
function starexoPort (faceAngle, hullRadius, z = STAREXO.PORT_Z) {
  const start = hullRadius - 0.7 * M          // reaches back to meet the curved hull
  const length = STAREXO.APOTHEM - start
  const aim = (geom) => rotateZ(faceAngle, geom)
  const tube = subtract(
    cylinder({ radius: TUBE.COLLAR_OR, height: length, segments: 32 }),
    cylinder({ radius: TUBE.OR - TUBE.WALL, height: length + 2, segments: 32 }))
  const sleeve = subtract(
    translate([start + length / 2, 0, z], rotate([0, Math.PI / 2, 0], tube)),
    cylinder({ radius: hullRadius - 1, height: 3 * TUBE.COLLAR_OR, segments: 32, center: [0, 0, z] }))
  const opening = translate([hullRadius - 0.3 * M, 0, z],
    cuboid({ size: [0.9 * M, TUBE.HATCH_W, TUBE.HATCH_H] }))
  return {
    add: [colorize(colorNameToRgb('dimgray'), aim(sleeve))],
    cut: [aim(opening)],
  }
}

/**
 * Starexo frame around a vertical cylindrical module: three hexagonal latch
 * bands, six corner posts, and a hexagonal band with six spokes to the hull at
 * the top and the bottom, flat faces at the apothem. With opts.ports it
 * adds the lateral port on every face.
 *
 *   opts.hullRadius  module hull outer radius (ports, end spokes; default 4.5 m)
 *   opts.height      frame height
 *   opts.ports       true → the pressurised lateral port on all six faces
 *   opts.portZ       port centre height
 *
 * Returns { add, cut }: `add` the frame (and ports), `cut` the hatch openings.
 */
function starexoFrame (opts) {
  const o = opts || {}
  const A = STAREXO.APOTHEM
  const height = o.height
  const posts = []
  const postRadius = (A - 1.5 * STAREXO.POST_R) / Math.cos(Math.PI / 6)
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 6 + (i * Math.PI) / 3
    posts.push(translate([postRadius * Math.cos(a), postRadius * Math.sin(a), height / 2],
      cylinder({ radius: STAREXO.POST_R, height, segments: 8 })))
  }
  const bands = []
  for (let k = 1; k <= STAREXO.LEVELS; k++) {
    const z = (k / (STAREXO.LEVELS + 1)) * height
    bands.push(subtract(
      hexPrism(A, STAREXO.LEVEL_H, z),
      hexPrism(A - STAREXO.BAND, STAREXO.LEVEL_H + 1, z)))
  }
  // The ends. A hexagonal band closes the frame at the bottom and at the top, and
  // six open spokes run from the hull to the corner posts at each of those
  // heights, so the frame is carried by the module and not just standing round it.
  // The spokes start at the hull wall and run outward, so a top docking opening
  // stays clear.
  const hullR = o.hullRadius ?? STAREXO.HULL_R
  const ends = []
  for (const z of [STAREXO.LEVEL_H / 2, height - STAREXO.LEVEL_H / 2]) {
    ends.push(subtract(hexPrism(A, STAREXO.LEVEL_H, z), hexPrism(A - STAREXO.BAND, STAREXO.LEVEL_H + 1, z)))
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 6 + (i * Math.PI) / 3
      ends.push(strut(polar(hullR - STAREXO.POST_R, a, z), polar(postRadius, a, z), STAREXO.SPOKE_R))
    }
  }
  const add = [colorize(colorNameToRgb('lightgray'), union(...posts, ...bands, ...ends))]
  const cut = []
  if (o.ports) {
    for (let i = 0; i < 6; i++) {
      const port = starexoPort((i * Math.PI) / 3, o.hullRadius, o.portZ)
      add.push(...port.add)
      cut.push(...port.cut)
    }
  }
  return { add, cut }
}

/**
 * Centres of the units in ring k of a honeycomb of Starexo units around one
 * unit at the origin (k = 1 → 6 units, k = 2 → 12 …, 6k in all), in model mm.
 * Ring k's corner units sit at k × SPACING along 0°, 60° …; the rest lie
 * between them on the six sides of the hexagon.
 */
function starexoRingCells (k) {
  const cells = []
  const dir = (n) => [Math.cos((n * Math.PI) / 3), Math.sin((n * Math.PI) / 3)]
  for (let side = 0; side < 6; side++) {
    const [cx, cy] = dir(side)
    const [sx, sy] = dir(side + 2)
    for (let j = 0; j < k; j++) {
      cells.push([STAREXO.SPACING * (k * cx + j * sx), STAREXO.SPACING * (k * cy + j * sy)])
    }
  }
  return cells
}

/**
 * One Starexo unit drawn cheaply for a large ring: the hull and three solid
 * hexagonal plates (both ends and the middle) in place of the full frame, so a
 * ring of a hundred units stays light to build and to draw. Centred on z = 0.
 */
function starexoLiteUnit (x, y, height) {
  const A = STAREXO.APOTHEM
  const hull = colorize(colorNameToRgb('slategrey'),
    translate([x, y, 0], cylinder({ radius: STAREXO.HULL_R, height, segments: 12 })))
  const plates = [-height / 2 + STAREXO.LEVEL_H / 2, 0, height / 2 - STAREXO.LEVEL_H / 2].map((z) =>
    colorize(colorNameToRgb('lightgray'), translate([x, y, 0], hexPrism(A, STAREXO.LEVEL_H, z))))
  return [hull, ...plates]
}

/**
 * A short run of a large rotating ring, seen from one module attached to it.
 * It is the corner unit of the ring plus `reach` neighbours along each of the
 * two sides that meet there, drawn in the module's own frame: the module's
 * long axis is Z, the ring's free outer face lies in the plane z = attachZ
 * with the ring on the +Z side, the outward (floor) direction is -Z and the
 * spin axis is X. Ring units stand `height` long along the spin axis.
 *
 *   attachZ   z of the ring face the module's docking end meets
 *   k         ring size (corner unit at k × SPACING from the axis); 20 → 120 units
 *   reach     neighbours drawn on each side of the corner unit
 *   height    unit length along the spin axis
 *
 * Returns an array of coloured solids.
 */
function starexoRimFragment (attachZ, opts) {
  const o = opts || {}
  const k = o.k ?? 20
  const reach = o.reach ?? 3
  const height = o.height ?? 28 * M
  const cells = starexoRingCells(k)
  // starexoRingCells lists side 0 from the corner at 0° inward, then side 5 ends next to it
  const corner = cells[0]
  const near = cells.filter(([cx, cy]) => Math.hypot(cx - corner[0], cy - corner[1]) <= reach * STAREXO.SPACING + 1)
  // ring frame: x outward, z spin axis → module frame: -Z outward, X spin axis
  const place = (g) => translate([0, 0, attachZ + STAREXO.APOTHEM], rotateY(Math.PI / 2, translate([-corner[0], 0, 0], g)))
  return near.flatMap(([cx, cy]) => starexoLiteUnit(cx, cy, height)).map(place)
}

module.exports = {
  M,
  TUBE,
  FLOOR,
  SERVICE_COLORS,
  applyFeatures,
  mergeFeatures,
  startubePort,
  standardTubePorts,
  accessSteps,
  accessLadder,
  portedHull,
  portSteps,
  trimToHull,
  cutFittings,
  utilityFloor,
  utilityFloorRect,
  FIGURE,
  humanFigure,
  crewDeck,
  ladder,
  cutawayMask,
  groundDisc,
  starnoseStage,
  seatStarnose,
  STAREXO,
  starexoPort,
  starexoFrame,
  starexoRingCells,
  starexoLiteUnit,
  starexoRimFragment,
  strut,
}
