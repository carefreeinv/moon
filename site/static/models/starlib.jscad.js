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
 *   Module hatch clear opening  2.0 m wide × 1.8 m high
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
const { union, subtract }          = jscad.booleans
const { cylinder, cuboid, sphere } = jscad.primitives
const { translate, rotate }        = jscad.transforms
const { colorize, colorNameToRgb } = jscad.colors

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
  HATCH_H:    1.80 * M,  // module hatch clear opening height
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
  const body = cuts.length ? subtract(hullGeom, ...cuts) : hullGeom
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
 *   opts.centerZ     override tube centreline height (default TUBE.CENTER_Z)
 *
 * Returns { add, cut }:
 *   add — collar ring, port face plate / hatch door, sill step plate
 *   cut — hatch opening punched through the hull wall (radial cuboid) plus
 *         collar bore, so an open hatch reads as a real doorway
 */
function startubePort (angleRad, bodyRadius, opts) {
  const o        = opts || {}
  const cz       = o.centerZ ?? TUBE.CENTER_Z
  const sillZ    = cz - TUBE.HATCH_H / 2 - 0.10 * M // sill sits just below opening
  const standoff = TUBE.COLLAR_LEN

  // Radial orientation helper: build parts with local axis = X (outward),
  // then rotate about Z to the port azimuth.
  const aim = (geom) => rotate([0, 0, angleRad], geom)

  // Collar ring — protrudes from the hull, matches Startube collar OD
  const ringOuter = cylinder({ radius: TUBE.COLLAR_OR, height: standoff, segments: 32 })
  const ringInner = cylinder({ radius: TUBE.OR - TUBE.WALL, height: standoff + 2, segments: 32 })
  const ring = aim(translate([bodyRadius + standoff / 2, 0, cz],
    rotate([0, Math.PI / 2, 0], subtract(ringOuter, ringInner))))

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
  const opening = aim(translate([bodyRadius + standoff / 2 - 0.4 * M, 0, cz],
    cuboid({ size: [cutDepth, TUBE.HATCH_W, TUBE.HATCH_H] })))
  const cut = [opening]

  if (o.hatchOpen) {
    // Open doorway: add a door frame and a sill step plate
    const frame = aim(translate([bodyRadius - 0.02 * M, 0, cz],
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
    const door = aim(translate([doorX, 0, cz],
      cuboid({ size: [0.14 * M, TUBE.HATCH_W + 0.20 * M, TUBE.HATCH_H + 0.20 * M] })))
    add.push(colorize(colorNameToRgb('darkslategray'), door))
    const view = aim(translate([doorX + 0.08 * M, 0, cz + 0.45 * M],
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

/** Human-scale figure (~1.8 m) standing on a floor — visual scale reference. */
function humanFigure (cx, cy, zFloor) {
  const body = colorize([0.80, 0.65, 0.55, 1.0],
    cylinder({ radius: 0.22 * M, height: 1.45 * M, segments: 8,
               center: [cx, cy, zFloor + 0.725 * M] }))
  const head = colorize([0.80, 0.65, 0.55, 1.0],
    sphere({ radius: 0.18 * M, segments: 8,
             center: [cx, cy, zFloor + 1.63 * M] }))
  return union(body, head)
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

/** Flat regolith ground disc under a module. */
function groundDisc (radius, opts) {
  const h = (opts?.height ?? 0.4) * M
  return colorize([0.56, 0.54, 0.50, 1.0],
    cylinder({ radius, height: h, segments: 36, center: [0, 0, -h / 2] }))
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
  utilityFloor,
  utilityFloorRect,
  humanFigure,
  ladder,
  cutawayMask,
  groundDisc,
}
