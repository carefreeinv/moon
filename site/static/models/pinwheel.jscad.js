/**
 * Pinwheel LLO Station
 * OpenJSCAD V2 model, 1:100 scale (1 unit = 1 cm)
 *
 * A ring of 12 Starboost-X units in Low Lunar Orbit.
 * Four radial booms extend outward, each capped with a Starhome habitat.
 * The ice catch apparatus (cone net + water cushion tank) is mounted at the hub.
 *
 * Mode: station — full orbital station (ring + habitats + catch apparatus)
 * Mode: catch   — close-up of the ice catch apparatus with an incoming ice block
 */

const jscad = require('@jscad/modeling')
const { union }                                         = jscad.booleans
const { cylinder, cuboid }                              = jscad.primitives
const { translate, rotateX, rotateY, rotateZ }          = jscad.transforms
const { colorize, colorNameToRgb }                      = jscad.colors

const SCALE    = 100

// Ring geometry
const N_UNITS  = 12
const UNIT_R   = 4.5 * SCALE   // 4.5 m radius  (9 m diameter Starboost-X)
const UNIT_H   = 28.0 * SCALE  // 28 m body, as starboost.jscad.js
const RING_R   = 17.2 * SCALE  // ring radius — 12 units at 9 m diameter spacing

// Radial booms + habitats
const BOOM_LEN = 25.0 * SCALE
const HAB_R    = 4.5 * SCALE
const HAB_H    = 18.0 * SCALE

// ── one Starboost-X unit placed in the ring ──────────────────────────────────
function ringUnit (angle) {
  const x = RING_R * Math.cos(angle)
  const y = RING_R * Math.sin(angle)
  return colorize(colorNameToRgb('slategrey'),
    translate([x, y, 0],
      cylinder({ radius: UNIT_R, height: UNIT_H, segments: 16 })
    )
  )
}

// ── structural bar connecting two adjacent ring units ────────────────────────
function connectBar (a1, a2) {
  const x1 = RING_R * Math.cos(a1); const y1 = RING_R * Math.sin(a1)
  const x2 = RING_R * Math.cos(a2); const y2 = RING_R * Math.sin(a2)
  const mx  = (x1 + x2) / 2;       const my  = (y1 + y2) / 2
  const len = Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1))
  const ang = Math.atan2(y2 - y1, x2 - x1)
  return colorize(colorNameToRgb('darkslategrey'),
    translate([mx, my, UNIT_H * 0.42],
      rotateZ(ang,
        cuboid({ size: [len, SCALE * 1.2, SCALE * 1.2] })
      )
    )
  )
}

// ── radial boom + Starhome habitat at its tip ────────────────────────────────
function radialHabitat (angle) {
  const parts = []

  // boom — cylinder oriented radially outward at the given angle
  const boomCx = (RING_R + BOOM_LEN / 2) * Math.cos(angle)
  const boomCy = (RING_R + BOOM_LEN / 2) * Math.sin(angle)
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
  const habCx = (RING_R + BOOM_LEN + HAB_H / 2) * Math.cos(angle)
  const habCy = (RING_R + BOOM_LEN + HAB_H / 2) * Math.sin(angle)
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
  const panCx = (RING_R + BOOM_LEN + HAB_H * 0.5) * Math.cos(angle)
  const panCy = (RING_R + BOOM_LEN + HAB_H * 0.5) * Math.sin(angle)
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

  // ring units
  for (let i = 0; i < N_UNITS; i++) {
    parts.push(ringUnit((i / N_UNITS) * Math.PI * 2))
  }

  // structural connecting bars (at upper end of ring)
  for (let i = 0; i < N_UNITS; i++) {
    const a1 = (i / N_UNITS) * Math.PI * 2
    const a2 = ((i + 1) / N_UNITS) * Math.PI * 2
    parts.push(connectBar(a1, a2))
  }

  // four radial booms + habitats at 0°, 90°, 180°, 270°
  for (let i = 0; i < 4; i++) {
    parts.push(...radialHabitat((i / 4) * Math.PI * 2))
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

function main ({ mode = 'station' }) {
  if (mode === 'catch') return catchCloseup()
  return station()
}

module.exports = { main }
