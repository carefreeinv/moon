/**
 * Starschool — education module, Pinwheel LLO orbital
 * OpenJSCAD V2 model, 1:10 scale
 *
 * Not a surface lander. A Starship-diameter pressurised cylinder delivered
 * to LLO and docked to a Pinwheel radial port. Exterior features per the
 * module description:
 *   - Docking collar (Pinwheel radial port end): extended tunnel, flange
 *     ring, and capture guide petals — extended only when docked
 *   - Classroom band: large rectangular windows at mid-body
 *   - Library / maker-space porthole rows
 *   - Observation cupola at the free end (Earth/Moon viewing)
 *   - Radiator panels (no solar — power comes from the Pinwheel bus)
 *   - RCS quads near the docking end (visible in transit mode)
 *
 * Modes:
 *   docked  — on the outer rim of the full-gravity (120-unit) Pinwheel ring: long axis
 *             radial, docking end on the ring's outer face, floor end outermost,
 *             observation dome on the hub-facing end; collar extended
 *   transit — in transit to LLO; collar retracted, RCS quads shown
 */

const jscad = require('@jscad/modeling')
const { union, subtract }                     = jscad.booleans
const { cylinder, cuboid, sphere }            = jscad.primitives
const { translate, rotate, rotateX, rotateZ } = jscad.transforms
const { colorize, colorNameToRgb }            = jscad.colors
const { starexoRimFragment }                  = require('starlib')

const SCALE       = 100
const BODY_RADIUS = 4.5  * SCALE
const BODY_HEIGHT = 16.0 * SCALE
const BODY_WALL   = 0.15 * SCALE

// Docking hardware (top end, +Z)
const TUNNEL_R    = 1.5  * SCALE
const TUNNEL_H    = 1.6  * SCALE
const FLANGE_R    = 2.2  * SCALE
const FLANGE_H    = 0.4  * SCALE
const NUM_PETALS  = 4

// Cupola (bottom end, −Z)
const CUPOLA_R    = 1.8  * SCALE

// Radiators
const RAD_W       = 0.18 * SCALE
const RAD_L       = 3.5  * SCALE
const RAD_H       = 4.0  * SCALE

function hullShell () {
  const outer = cylinder({ radius: BODY_RADIUS, height: BODY_HEIGHT,
                            segments: 32, center: [0, 0, BODY_HEIGHT / 2] })
  const inner = cylinder({ radius: BODY_RADIUS - BODY_WALL, height: BODY_HEIGHT + 1,
                            segments: 32, center: [0, 0, BODY_HEIGHT / 2] })
  return colorize(colorNameToRgb('aliceblue'), subtract(outer, inner))
}

function endCap (z) {
  return colorize(colorNameToRgb('aliceblue'),
    cylinder({ radius: BODY_RADIUS, height: 0.3 * SCALE, segments: 32, center: [0, 0, z] })
  )
}

// ── Docking collar — Pinwheel radial port ───────────────────────────────────
function dockingFlange () {
  return colorize(colorNameToRgb('silver'),
    cylinder({ radius: FLANGE_R, height: FLANGE_H, segments: 32,
               center: [0, 0, BODY_HEIGHT + FLANGE_H / 2] })
  )
}

function dockingTunnel () {
  const z0 = BODY_HEIGHT + FLANGE_H
  const tube = subtract(
    cylinder({ radius: TUNNEL_R, height: TUNNEL_H, segments: 24,
               center: [0, 0, z0 + TUNNEL_H / 2] }),
    cylinder({ radius: TUNNEL_R - 0.12 * SCALE, height: TUNNEL_H + 1, segments: 24,
               center: [0, 0, z0 + TUNNEL_H / 2] })
  )
  const lip = cylinder({ radius: TUNNEL_R + 0.2 * SCALE, height: 0.18 * SCALE, segments: 24,
                          center: [0, 0, z0 + TUNNEL_H - 0.09 * SCALE] })
  return colorize(colorNameToRgb('lightsteelblue'), union(tube, lip))
}

// Capture guide petals around the tunnel mouth
function guidePetals () {
  const z0 = BODY_HEIGHT + FLANGE_H + TUNNEL_H
  return colorize(colorNameToRgb('orange'),
    union(...[...Array(NUM_PETALS)].map((_, i) =>
      rotateZ((i / NUM_PETALS) * Math.PI * 2 + Math.PI / NUM_PETALS,
        translate([TUNNEL_R + 0.1 * SCALE, 0, z0 + 0.25 * SCALE],
          rotate([0, -0.5, 0], cuboid({ size: [0.12 * SCALE, 0.7 * SCALE, 0.8 * SCALE] }))
        )
      )
    ))
  )
}

// ── Windows ──────────────────────────────────────────────────────────────────
// Classroom band — large rectangular windows so students see the lunar system
function classroomWindows () {
  const parts = []
  const z = BODY_HEIGHT * 0.55
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    parts.push(translate(
      [BODY_RADIUS * Math.cos(a), BODY_RADIUS * Math.sin(a), z],
      rotateZ(a, cuboid({ size: [0.1 * SCALE, 1.4 * SCALE, 1.0 * SCALE] }))
    ))
  }
  return colorize([0.5, 0.75, 1.0, 1.0], union(...parts))
}

// Porthole rows — library (upper) and maker/craft space (lower)
function portholeRow (z, count) {
  const parts = []
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.PI / count
    parts.push(translate(
      [BODY_RADIUS * Math.cos(a), BODY_RADIUS * Math.sin(a), z],
      rotate([0, Math.PI / 2, a],
        cylinder({ radius: 0.25 * SCALE, height: 0.16 * SCALE, segments: 16, center: [0, 0, 0] })
      )
    ))
  }
  return colorize([0.5, 0.75, 1.0, 1.0], union(...parts))
}

// ── Observation cupola — free end (−Z) ──────────────────────────────────────
function cupola () {
  const dome = subtract(
    sphere({ radius: CUPOLA_R, segments: 24, center: [0, 0, 0] }),
    cylinder({ radius: CUPOLA_R + 1, height: CUPOLA_R * 2 + 2, segments: 24,
               center: [0, 0, CUPOLA_R + 1] })
  )
  const glass = colorize([0.55, 0.8, 1.0, 1.0], dome)
  const frame = colorize(colorNameToRgb('silver'),
    cylinder({ radius: CUPOLA_R + 0.15 * SCALE, height: 0.25 * SCALE, segments: 24,
               center: [0, 0, -0.125 * SCALE] })
  )
  return union(glass, frame)
}

// Docked on the rim the dome is on the hub-facing end, set into the hull just
// below the docking flange and looking sideways along the ring (-Y).
function rimDome () {
  return translate([0, -BODY_RADIUS, BODY_HEIGHT - 2.5 * SCALE], rotateX(-Math.PI / 2, cupola()))
}

// ── Radiator panels — reject classroom/lab heat to space ────────────────────
function radiators () {
  return colorize(colorNameToRgb('white'),
    union(
      translate([ BODY_RADIUS + RAD_W / 2, 0, BODY_HEIGHT * 0.30],
        cuboid({ size: [RAD_W, RAD_L, RAD_H] })),
      translate([-(BODY_RADIUS + RAD_W / 2), 0, BODY_HEIGHT * 0.30],
        cuboid({ size: [RAD_W, RAD_L, RAD_H] }))
    )
  )
}

// ── RCS quads — attitude control during transit ─────────────────────────────
function rcsQuads () {
  const parts = []
  const z = BODY_HEIGHT * 0.92
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4
    const px = (BODY_RADIUS + 0.25 * SCALE) * Math.cos(a)
    const py = (BODY_RADIUS + 0.25 * SCALE) * Math.sin(a)
    parts.push(translate([px, py, z],
      rotateZ(a, cuboid({ size: [0.5 * SCALE, 0.5 * SCALE, 0.5 * SCALE] }))))
  }
  return colorize(colorNameToRgb('dimgray'), union(...parts))
}

function main (params) {
  const mode = (params && params.mode) || 'docked'

  const parts = [
    hullShell(),
    endCap(0.15 * SCALE),
    endCap(BODY_HEIGHT - 0.15 * SCALE),
    classroomWindows(),
    portholeRow(BODY_HEIGHT * 0.78, 6),  // library / media room
    portholeRow(BODY_HEIGHT * 0.28, 6),  // maker and craft space
    radiators(),
    dockingFlange(),
  ]

  if (mode === 'docked') {
    // on the rim: tunnel into the ring's outer face (+Z), floor end (-Z) outermost
    parts.push(rimDome(), dockingTunnel(),
      ...starexoRimFragment(BODY_HEIGHT + FLANGE_H + TUNNEL_H))
  } else {
    // transit — collar retracted, RCS active, dome on the free end
    parts.push(cupola(), rcsQuads(), guidePetals())
  }

  return union(...parts)
}

module.exports = { main }
