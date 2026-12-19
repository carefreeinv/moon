/**
 * Pinwheel LLO Station
 * OpenJSCAD V2 model, 1:100 scale (1 unit = 1 cm)
 *
 * A hexagonal ring of 12 Starboost-X units in Low Lunar Orbit, docked face to
 * face on their Starexo frames around an empty centre cell.
 * Six radial booms extend outward from the six corner units, each capped with a
 * Starhome habitat.
 * The ice catch apparatus (cone net + water cushion tank) is mounted at the hub.
 *
 * Mode: station — full orbital station (ring + habitats + catch apparatus)
 * Mode: catch   — close-up of the ice catch apparatus with an incoming ice block
 * Mode: rim     — the full-gravity configuration: a 120-unit ring (RIM_K = 20, corner
 *                 radius 208 m) at 2 RPM with Starschool- and Starhome-sized modules
 *                 on the outer faces of its corner units, long axis radial, floor end
 *                 outermost, dome toward the hub. Units are drawn simplified so the
 *                 whole ring stays light.
 */

const jscad = require('@jscad/modeling')
const { union }                                         = jscad.booleans
const { cylinder, cuboid, sphere }                      = jscad.primitives
const { translate, rotateX, rotateY, rotateZ }          = jscad.transforms
const { colorize, colorNameToRgb }                      = jscad.colors
const { STAREXO, starexoFrame, starexoRingCells, starexoLiteUnit } = require('starlib')

const SCALE    = 100

// Ring geometry: ring k of a honeycomb of Starexo units is 6k units
const RING_K   = 2             // 2 → 12 units
const UNIT_R   = 4.5 * SCALE   // 4.5 m radius  (9 m diameter Starboost-X)
const UNIT_H   = 28.0 * SCALE  // 28 m body, as starboost.jscad.js
const RING_R   = RING_K * STAREXO.SPACING   // corner units, 20.8 m from the axis
const FACE_R   = RING_R + STAREXO.APOTHEM   // free outer face of a corner unit
const N_BOOMS  = 6             // one per corner unit

// Radial booms + habitats
const BOOM_LEN = 25.0 * SCALE
const HAB_R    = 4.5 * SCALE
const HAB_H    = 18.0 * SCALE

// ── one Starboost-X unit placed in the ring ──────────────────────────────────
function ringUnit (x, y) {
  return colorize(colorNameToRgb('slategrey'),
    translate([x, y, 0],
      cylinder({ radius: UNIT_R, height: UNIT_H, segments: 16 })
    )
  )
}

// ── the unit's Starexo frame, which carries the load to its neighbours ───────
function ringFrame (x, y) {
  // starexoFrame stands on z = 0; the unit is drawn about its own centre, so lower
  // the frame by half its height to wrap the whole body, end to end.
  return starexoFrame({ height: UNIT_H }).add.map((g) => translate([x, y, -UNIT_H / 2], g))
}

// ── radial boom + Starhome habitat at its tip ────────────────────────────────
function radialHabitat (angle) {
  const parts = []

  // boom — cylinder oriented radially outward from the corner unit's free face
  const boomCx = (FACE_R + BOOM_LEN / 2) * Math.cos(angle)
  const boomCy = (FACE_R + BOOM_LEN / 2) * Math.sin(angle)
  parts.push(
    colorize(colorNameToRgb('grey'),
      translate([boomCx, boomCy, 0],
        rotateZ(angle, rotateY(Math.PI / 2,
          cylinder({ radius: SCALE * 0.5, height: BOOM_LEN, segments: 8 })
        ))
      )
    )
  )

  // Starhome module at the boom tip, also radially oriented
  const habCx = (FACE_R + BOOM_LEN + HAB_H / 2) * Math.cos(angle)
  const habCy = (FACE_R + BOOM_LEN + HAB_H / 2) * Math.sin(angle)
  parts.push(
    colorize(colorNameToRgb('lightblue'),
      translate([habCx, habCy, 0],
        rotateZ(angle, rotateY(Math.PI / 2,
          cylinder({ radius: HAB_R, height: HAB_H, segments: 32 })
        ))
      )
    )
  )

  // solar panel above the habitat (flat dark-blue rectangle)
  const panCx = (FACE_R + BOOM_LEN + HAB_H * 0.5) * Math.cos(angle)
  const panCy = (FACE_R + BOOM_LEN + HAB_H * 0.5) * Math.sin(angle)
  parts.push(
    colorize(colorNameToRgb('midnightblue'),
      translate([panCx, panCy, SCALE * 9],
        cuboid({ size: [SCALE * 1, SCALE * 18, SCALE * 7] })
      )
    )
  )

  return parts
}

// ── ice catch apparatus ───────────────────────────────────────────────────────
// Cone net opening upward (+Z) to catch incoming ice blocks
// Mounted at the hub centre, offset to one face of the ring
function catchApparatus (zOffset) {
  const parts = []
  const z = zOffset || 0

  // cone net funnel — large end open toward incoming trajectory
  parts.push(
    colorize(colorNameToRgb('wheat'),
      translate([0, 0, z],
        cylinder({ radius1: SCALE * 6, radius2: SCALE * 2, height: SCALE * 12, segments: 24 })
      )
    )
  )

  // short neck tube connecting funnel to tank
  parts.push(
    colorize(colorNameToRgb('lightgrey'),
      translate([0, 0, z + SCALE * 8],
        cylinder({ radius: SCALE * 2.5, height: SCALE * 5, segments: 16 })
      )
    )
  )

  // water cushion tank (pressurised, steelblue)
  parts.push(
    colorize(colorNameToRgb('steelblue'),
      translate([0, 0, z + SCALE * 15],
        cylinder({ radius: SCALE * 4, height: SCALE * 10, segments: 24 })
      )
    )
  )

  // four mounting struts from centre hub to ring (very thin bars)
  for (let i = 0; i < 4; i++) {
    const a   = (i / 4) * Math.PI * 2
    const sx  = (RING_R * 0.35) * Math.cos(a)
    const sy  = (RING_R * 0.35) * Math.sin(a)
    parts.push(
      colorize(colorNameToRgb('dimgrey'),
        translate([sx, sy, z + SCALE * 8],
          cylinder({ radius: SCALE * 0.3, height: SCALE * 16, segments: 6 })
        )
      )
    )
  }

  return parts
}

// ── full station ──────────────────────────────────────────────────────────────
function station () {
  const parts = []

  // ring units, then their Starexo frames (docked face to face, so no bars)
  const cells = starexoRingCells(RING_K)
  for (const [x, y] of cells) parts.push(ringUnit(x, y))
  for (const [x, y] of cells) parts.push(...ringFrame(x, y))

  // six radial booms + habitats, one per corner unit (0°, 60° … 300°)
  for (let i = 0; i < N_BOOMS; i++) {
    parts.push(...radialHabitat((i / N_BOOMS) * Math.PI * 2))
  }

  // catch apparatus at the hub, above the ring plane
  parts.push(...catchApparatus(UNIT_H * 0.45))

  return parts
}

// ── catch close-up ────────────────────────────────────────────────────────────
function catchCloseup () {
  const parts = []

  // catch apparatus centred at origin
  parts.push(...catchApparatus(-SCALE * 6))

  // incoming ice block (1 m × 1 m × 1 m, lightcyan) approaching from below
  parts.push(
    colorize(colorNameToRgb('lightcyan'),
      translate([0, 0, -SCALE * 15],
        cuboid({ size: [SCALE * 1, SCALE * 1, SCALE * 1] })
      )
    )
  )

  // aluminium sled underneath the ice block (already separated at this point —
  // the sled stays on the track; show it slightly behind the block)
  parts.push(
    colorize(colorNameToRgb('silver'),
      translate([0, 0, -SCALE * 16.5],
        cuboid({ size: [SCALE * 1.2, SCALE * 1.2, SCALE * 0.1] })
      )
    )
  )

  return parts
}

// ── full-gravity configuration: modules on the outer rim ─────────────────────
const RIM_K    = 20                       // 120 units, corner radius 208 m
const RIM_RPM  = 2                        // comfort limit
const OMEGA    = (RIM_RPM * 2 * Math.PI) / 60
const RIM_CORNER_R = RIM_K * STAREXO.SPACING
const RIM_FACE_R   = RIM_CORNER_R + STAREXO.APOTHEM
const RIM_MODULES = [                     // lengths in model units, one per corner unit
  { name: 'Starschool', len: 16 * SCALE, color: 'aliceblue' },
  { name: 'Starhome',   len: 18 * SCALE, color: 'lightblue' },
]

/** g at a radius (model units) from the axis at the rim's spin rate. */
function gAt (r) { return (OMEGA * OMEGA * (r / SCALE)) / 9.80665 }

/** The rim modules: radii of the attached (inner) and floor (outer) ends, per corner unit. */
function rimModules () {
  return [...Array(6)].map((_, i) => {
    const m = RIM_MODULES[i % 2]
    return { ...m, angle: (i / 6) * Math.PI * 2, innerR: RIM_FACE_R, floorR: RIM_FACE_R + m.len }
  })
}

function rimModule (m) {
  const along = (r, g) => translate([r * Math.cos(m.angle), r * Math.sin(m.angle), 0], rotateZ(m.angle, g))
  const body = colorize(colorNameToRgb(m.color),
    along((m.innerR + m.floorR) / 2, rotateY(Math.PI / 2, cylinder({ radius: HAB_R, height: m.len, segments: 16 }))))
  // observation dome on the hub-facing end, beside the docking collar
  const dome = colorize([0.55, 0.8, 1.0, 1.0],
    along(m.innerR + HAB_R * 0.4, translate([0, 0, HAB_R * 0.9], sphere({ radius: HAB_R * 0.4, segments: 12 }))))
  return [body, dome]
}

function rim () {
  const parts = []
  for (const [x, y] of starexoRingCells(RIM_K)) parts.push(...starexoLiteUnit(x, y, UNIT_H))
  for (const m of rimModules()) parts.push(...rimModule(m))
  return parts
}

function main ({ mode = 'station' }) {
  if (mode === 'catch') return catchCloseup()
  if (mode === 'rim') return rim()
  return station()
}

module.exports = { main, rimModules, gAt, RIM_K, RIM_RPM }
