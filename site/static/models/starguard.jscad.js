/**
 * Starguard — base security and safety operations module (Starboost Stage 3)
 * OpenJSCAD V2 model, 1:10 scale (1 unit = 1 mm, model represents 1/10th of real size)
 *
 * Real-world dimensions (full scale):
 *   Body diameter:         ~9 m  (Starship-compatible)
 *   Body height:           ~16 m
 *   Sensor mast:           Tall central mast on roof (~6 m, 360° lidar pod at top)
 *   Perimeter lidar nodes: 4 × compact pods on hull equator
 *   Thermal camera domes:  2 × hemispherical domes on +X face
 *   Antenna array:         4 × UHF whip antennas on roof ring
 *   Emergency beacon:      Bright orange cylinder on +X face
 *   Startube ports:        2 × standard ports (±Y faces)
 *   Ops console window:    Wide rectangular port on +X face at mid-height
 *
 * Modes:
 *   exterior — full module on lunar surface, sensor suite visible
 *   interior — −Y half removed: ops console, display wall, sensor rack
 *   descent  — nose lander attached for terminal landing
 */

'use strict'

const jscad = require('@jscad/modeling')
const { union, subtract }                         = jscad.booleans
const { cylinder, cuboid, sphere, torus }         = jscad.primitives
const { translate, rotate, rotateX, rotateZ }     = jscad.transforms
const { colorize }                                = jscad.colors

// ---------------------------------------------------------------------------
// Scale — 1:10. 1 unit = 1 mm representing 1 cm of real world.
// ---------------------------------------------------------------------------
const SCALE = 100

// Body
const BODY_R  = 4.5  * SCALE
const BODY_H  = 16.0 * SCALE
const BODY_W  = 0.15 * SCALE

// Base adapter
const ADAPTER_H     = 0.8  * SCALE
const ADAPTER_R_OUT = BODY_R * 1.05
const ADAPTER_R_IN  = BODY_R * 0.3

// Startube ports (±Y)
const TUBE_PORT_R = 0.8  * SCALE
const TUBE_PORT_D = 0.4  * SCALE

// Ops console window (+X face)
const WIN_W   = 2.4 * SCALE
const WIN_H   = 1.2 * SCALE
const WIN_D   = BODY_W + 0.02 * SCALE

// Emergency beacon (+X, above window)
const BEACON_R = 0.25 * SCALE
const BEACON_H = 0.8  * SCALE

// Lidar perimeter nodes (4 × equatorial, cardinal faces)
const LIDAR_R = 0.22 * SCALE
const LIDAR_H = 0.30 * SCALE

// Thermal camera domes (+X face, flanking window)
const CAM_R   = 0.18 * SCALE

// Sensor mast on roof
const MAST_R  = 0.10 * SCALE
const MAST_H  = 6.0  * SCALE
const POD_R   = 0.55 * SCALE   // 360° lidar head pod
const POD_H   = 0.55 * SCALE

// UHF whip antennas (4 × around roof ring)
const WHIP_R  = 0.04 * SCALE
const WHIP_H  = 1.5  * SCALE
const WHIP_RING_R = BODY_R * 0.72

// Roof cap
const ROOF_R  = BODY_R
const ROOF_H  = 1.5  * SCALE

// Interior ops console
const CONS_W  = 3.5  * SCALE
const CONS_D  = 0.8  * SCALE
const CONS_H  = 1.0  * SCALE

// Interior sensor rack (+Y wall)
const RACK_W  = 4.0  * SCALE
const RACK_D  = 0.5  * SCALE
const RACK_H  = 5.0  * SCALE

// Nose lander
const NOSE_R  = 4.5  * SCALE
const NOSE_H  = 12.0 * SCALE
const ENG_R   = 0.38 * SCALE
const ENG_H   = 0.9  * SCALE

// Colours
const C_BODY    = [0.76, 0.78, 0.80]   // brushed steel
const C_DARK    = [0.20, 0.22, 0.25]   // darkgray structural
const C_ORANGE  = [1.00, 0.40, 0.00]   // emergency beacon orange
const C_CYAN    = [0.00, 0.88, 0.88]   // lidar sensor
const C_WIN     = [0.45, 0.70, 0.90]   // blue glass panel
const C_SCREEN  = [0.05, 0.15, 0.35]   // display screen dark blue
const C_CONS    = [0.25, 0.27, 0.30]   // console body
const C_RACK    = [0.28, 0.30, 0.33]   // sensor rack
const C_ACCENT  = [0.10, 0.50, 0.90]   // steel-blue accent

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function c(col, geom) { return colorize(col, geom) }

function shell() {
  return subtract(
    cylinder({ radius: BODY_R, height: BODY_H, segments: 64 }),
    cylinder({ radius: BODY_R - BODY_W, height: BODY_H - 0.02 * SCALE, segments: 64 }),
  )
}

function adapter() {
  return subtract(
    cylinder({ radius: ADAPTER_R_OUT, height: ADAPTER_H, segments: 64 }),
    cylinder({ radius: ADAPTER_R_IN,  height: ADAPTER_H + 0.01 * SCALE, segments: 64 }),
  )
}

function tubePort(ySign) {
  return translate(
    [0, ySign * BODY_R, 0],
    rotate([Math.PI / 2, 0, 0],
      cylinder({ radius: TUBE_PORT_R, height: TUBE_PORT_D, segments: 32 }),
    ),
  )
}

function roofCap() {
  return translate(
    [0, 0, BODY_H / 2],
    cylinder({ radius: ROOF_R, height: ROOF_H, segments: 64 }),
  )
}

function sensorMast() {
  const mast = translate(
    [0, 0, BODY_H / 2 + ROOF_H + MAST_H / 2],
    cylinder({ radius: MAST_R, height: MAST_H, segments: 16 }),
  )
  const pod = translate(
    [0, 0, BODY_H / 2 + ROOF_H + MAST_H],
    cylinder({ radius: POD_R, height: POD_H, segments: 32 }),
  )
  const ring = translate(
    [0, 0, BODY_H / 2 + ROOF_H + MAST_H + POD_H * 0.5],
    rotate([Math.PI / 2, 0, 0],
      torus({ innerRadius: POD_R * 0.1, outerRadius: POD_R * 1.05, segments: 32, tubeSections: 16 }),
    ),
  )
  return [
    c(C_DARK, mast),
    c(C_CYAN, pod),
    c(C_DARK, ring),
  ]
}

function whipAntennas() {
  return [0, 1, 2, 3].map(i => {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4
    const x = WHIP_RING_R * Math.cos(angle)
    const y = WHIP_RING_R * Math.sin(angle)
    return c(C_DARK,
      translate([x, y, BODY_H / 2 + ROOF_H + WHIP_H / 2],
        cylinder({ radius: WHIP_R, height: WHIP_H, segments: 8 }),
      ),
    )
  })
}

function lidarNodes() {
  // 4 nodes at cardinal hull equator positions
  const Z = 0  // mid-body equator
  return [
    { angle: 0,              xSign:  1, ySign:  0 },
    { angle: Math.PI / 2,    xSign:  0, ySign:  1 },
    { angle: Math.PI,        xSign: -1, ySign:  0 },
    { angle: 3 * Math.PI / 2,xSign:  0, ySign: -1 },
  ].map(({ angle, xSign, ySign }) => {
    const ox = xSign * (BODY_R + LIDAR_H / 2)
    const oy = ySign * (BODY_R + LIDAR_H / 2)
    return c(C_CYAN,
      translate([ox, oy, Z],
        rotate([Math.PI / 2, 0, angle],
          cylinder({ radius: LIDAR_R, height: LIDAR_H, segments: 24 }),
        ),
      ),
    )
  })
}

function thermalCameras() {
  // Two hemispherical domes flanking the window on +X face
  const Z_CAM = 1.5 * SCALE
  const SIDE_Y = WIN_W * 0.45
  return [-SIDE_Y, SIDE_Y].map(yOff =>
    c(C_CYAN,
      translate([BODY_R + CAM_R * 0.4, yOff, Z_CAM],
        sphere({ radius: CAM_R, segments: 20 }),
      ),
    ),
  )
}

function opsWindow() {
  return c(C_WIN,
    translate([BODY_R - WIN_D / 2, 0, 1.5 * SCALE],
      cuboid({ size: [WIN_D, WIN_W, WIN_H] }),
    ),
  )
}

function emergencyBeacon() {
  const Z_B = BODY_H * 0.40
  return c(C_ORANGE,
    translate([BODY_R + BEACON_R * 0.2, 0, Z_B],
      cylinder({ radius: BEACON_R, height: BEACON_H, segments: 20 }),
    ),
  )
}

// ---------------------------------------------------------------------------
// Interior: ops console + display wall + sensor rack
// ---------------------------------------------------------------------------
function interior() {
  const Z_FLOOR_1 = -BODY_H / 2 + 0.5 * SCALE

  // Ops console (angled horseshoe desk shape approximated as cuboid)
  const console_ = c(C_CONS,
    translate([0, -BODY_R * 0.45, Z_FLOOR_1 + CONS_H / 2],
      cuboid({ size: [CONS_W, CONS_D, CONS_H] }),
    ),
  )

  // Display wall (dark screens behind console)
  const displayWall = c(C_SCREEN,
    translate([0, -BODY_R * 0.30, Z_FLOOR_1 + CONS_H + 0.8 * SCALE],
      cuboid({ size: [CONS_W * 0.9, 0.15 * SCALE, 2.0 * SCALE] }),
    ),
  )

  // Chair (simple cylinder seat)
  const chair = c(C_DARK,
    translate([0, -BODY_R * 0.55, Z_FLOOR_1 + 0.4 * SCALE],
      cylinder({ radius: 0.35 * SCALE, height: 0.40 * SCALE, segments: 20 }),
    ),
  )

  // Sensor rack on +Y wall
  const rack = c(C_RACK,
    translate([0, BODY_R * 0.70, Z_FLOOR_1 + RACK_H / 2],
      cuboid({ size: [RACK_W, RACK_D, RACK_H] }),
    ),
  )

  // Rack LED strips (3 rows of small blue cuboids)
  const leds = [0, 1, 2].map(row =>
    c([0.0, 0.5, 1.0],
      translate([0, BODY_R * 0.65, Z_FLOOR_1 + 0.8 * SCALE + row * 1.5 * SCALE],
        cuboid({ size: [RACK_W * 0.85, 0.08 * SCALE, 0.12 * SCALE] }),
      ),
    ),
  )

  // Emergency panel (bright orange strip on +X wall)
  const emPanel = c(C_ORANGE,
    translate([BODY_R * 0.75, 0, Z_FLOOR_1 + 3.0 * SCALE],
      cuboid({ size: [0.12 * SCALE, 1.8 * SCALE, 0.8 * SCALE] }),
    ),
  )

  return [console_, displayWall, chair, rack, ...leds, emPanel]
}

// ---------------------------------------------------------------------------
// Nose lander (descent mode)
// ---------------------------------------------------------------------------
function noseLander() {
  const noseCone = translate(
    [0, 0, BODY_H / 2 + ROOF_H + NOSE_H / 2],
    cylinder({ radiusBottom: NOSE_R, radiusTop: 0.2 * SCALE, height: NOSE_H, segments: 64 }),
  )
  const engPositions = [
    [ENG_R * 6, 0], [-ENG_R * 6, 0], [0, ENG_R * 6], [0, -ENG_R * 6],
  ]
  const engines = engPositions.map(([ex, ey]) =>
    translate(
      [ex, ey, BODY_H / 2 + ROOF_H + ENG_H / 2],
      cylinder({ radius: ENG_R, height: ENG_H, segments: 20 }),
    ),
  )
  return [
    c(C_BODY, noseCone),
    ...engines.map(e => c(C_DARK, e)),
  ]
}

// ---------------------------------------------------------------------------
// Ground disc
// ---------------------------------------------------------------------------
function groundDisc() {
  return c([0.14, 0.13, 0.12],
    translate([0, 0, -BODY_H / 2 - ADAPTER_H - 0.02 * SCALE],
      cylinder({ radius: BODY_R * 3.2, height: 0.04 * SCALE, segments: 64 }),
    ),
  )
}

// ---------------------------------------------------------------------------
// getParameterDefinitions
// ---------------------------------------------------------------------------
function getParameterDefinitions() {
  return [
    {
      name: 'mode', type: 'choice', initial: 'exterior',
      values:  ['exterior', 'interior', 'descent'],
      captions: ['Exterior', 'Interior', 'Descent'],
    },
  ]
}

// ---------------------------------------------------------------------------
// main
// ---------------------------------------------------------------------------
function main(params = {}) {
  const mode = (params.mode ?? 'exterior').toLowerCase()
  const showGround = !params.noGround

  // Base Z offset: body centred, base at −BODY_H/2, adapter below that
  const Z_BASE = BODY_H / 2

  const parts = []

  if (mode === 'exterior' || mode === 'descent') {
    // Body shell
    parts.push(c(C_BODY,
      translate([0, 0, Z_BASE], shell()),
    ))
    // Base adapter
    parts.push(c(C_DARK,
      translate([0, 0, 0], adapter()),
    ))
    // Tube ports
    parts.push(c(C_DARK,
      translate([0, 0, Z_BASE - 2.0 * SCALE], tubePort(+1)),
    ))
    parts.push(c(C_DARK,
      translate([0, 0, Z_BASE - 2.0 * SCALE], tubePort(-1)),
    ))
    // Roof cap
    parts.push(c(C_BODY,
      translate([0, 0, Z_BASE], roofCap()),
    ))
    // Sensor mast
    sensorMast().forEach(g => parts.push(
      translate([0, 0, Z_BASE], g),
    ))
    // UHF antennas
    whipAntennas().forEach(g => parts.push(
      translate([0, 0, Z_BASE], g),
    ))
    // Lidar perimeter nodes
    lidarNodes().forEach(g => parts.push(
      translate([0, 0, Z_BASE], g),
    ))
    // Thermal cameras
    thermalCameras().forEach(g => parts.push(
      translate([0, 0, Z_BASE], g),
    ))
    // Ops window
    parts.push(translate([0, 0, Z_BASE], opsWindow()))
    // Emergency beacon
    parts.push(translate([0, 0, Z_BASE], emergencyBeacon()))

    if (mode === 'descent') {
      noseLander().forEach(g => parts.push(
        translate([0, 0, Z_BASE], g),
      ))
    }
    if (showGround) parts.push(groundDisc())
  }

  if (mode === 'interior') {
    // Cutaway: remove −Y half (show +Y interior)
    const cutBox = cuboid({
      size: [BODY_R * 2.2, BODY_R * 1.1, BODY_H + ROOF_H + 1.0 * SCALE],
    })
    const shellCut = subtract(
      translate([0, 0, Z_BASE], shell()),
      translate([0, -BODY_R * 0.55, Z_BASE], cutBox),
    )
    parts.push(c(C_BODY, shellCut))
    parts.push(c(C_DARK,
      translate([0, 0, 0], adapter()),
    ))
    // Interior floor
    parts.push(c(C_DARK,
      translate([0, 0, 0.5 * SCALE],
        cylinder({ radius: BODY_R - BODY_W, height: 0.12 * SCALE, segments: 64 }),
      ),
    ))
    // Interior contents
    interior().forEach(g => parts.push(
      translate([0, 0, Z_BASE], g),
    ))
    // Roof cap
    parts.push(c(C_BODY,
      translate([0, 0, Z_BASE], roofCap()),
    ))
    // Sensor mast (visible above)
    sensorMast().forEach(g => parts.push(
      translate([0, 0, Z_BASE], g),
    ))
    if (showGround) parts.push(groundDisc())
  }

  return parts
}

module.exports = { main, getParameterDefinitions }
