/**
 * Starevac — emergency evacuation module (Starboost Stage 3)
 * OpenJSCAD V2 model, 1:10 scale (1 unit = 1 mm, model represents 1/10th of real size)
 *
 * Real-world dimensions (full scale):
 *   Dragon capsule:     ~3.7 m base diameter, ~3.2 m tall (truncated cone)
 *   Nose cone:          ~1.5 m tall (pointy tip for atmospheric re-entry)
 *   Heat shield:        ~3.9 m diameter × 0.25 m thick AVCOAT ablative disk
 *   SuperDraco thrusters: 4 × abort engine clusters on capsule shoulder
 *   Dragon windows:     4 × portholes on upper shoulder
 *   Service & Propulsion Module (SPM): ~4.0 m dia × 3.5 m tall
 *   SPM engines:        4 × methalox bells; sized for worst-case trans-Earth injection
 *   SPM solar panels:   2 × fold-out panels for standby power
 *   Interstage:         0.5 m orange collar connecting SPM to capsule
 *   Launch mount:       9 m base ring (Starboost adapter) + 4 m cradle tower
 *
 * Modes:
 *   standby — vehicle on cradle mount at lunar surface, ready for immediate launch
 *   launch  — ascending; mount gone, engine plumes visible
 */

const jscad = require('@jscad/modeling')
const { union, subtract }            = jscad.booleans
const { hull }                       = jscad.hulls
const { cylinder, cuboid, sphere }   = jscad.primitives
const { translate, rotate, rotateZ } = jscad.transforms
const { colorize, colorNameToRgb }   = jscad.colors
const { accessLadder } = require('starlib')

// ---------------------------------------------------------------------------
// Scale
// ---------------------------------------------------------------------------
const SCALE = 100

// ---------------------------------------------------------------------------
// Dragon capsule dimensions
// ---------------------------------------------------------------------------
const CAPS_BASE_R   = 1.85 * SCALE   // capsule base radius (3.7 m diameter)
const CAPS_TOP_R    = 0.95 * SCALE   // top of truncated cone
const CAPS_H        = 3.2  * SCALE   // main cone height
const NOSE_CONE_TIP = 0.2  * SCALE   // nose tip radius
const NOSE_CONE_H   = 1.5  * SCALE   // nose cone height
const HEAT_SHIELD_R = CAPS_BASE_R + 0.1 * SCALE  // slightly wider than capsule
const HEAT_SHIELD_H = 0.25 * SCALE
const WIN_R         = 0.20 * SCALE   // window radius

// ---------------------------------------------------------------------------
// Service & Propulsion Module (SPM)
// ---------------------------------------------------------------------------
const SPM_R         = 2.0  * SCALE   // 4.0 m diameter
const SPM_H         = 3.5  * SCALE
const SPM_WALL      = 0.10 * SCALE
const SPM_ENG_R     = 0.35 * SCALE   // engine bell radius
const SPM_ENG_H     = 0.9  * SCALE
const SPM_ENG_RING  = SPM_R * 0.7
const SPM_NUM_ENG   = 4
const SPM_PANEL_W   = 0.4  * SCALE
const SPM_PANEL_L   = 3.5  * SCALE
const SPM_PANEL_H   = 1.5  * SCALE

// Interstage collar (orange ring connecting SPM top to capsule base)
const INTER_H       = 0.5  * SCALE
const INTER_R_OUT   = SPM_R + 0.05 * SCALE
const INTER_R_IN    = SPM_R - 0.15 * SCALE

// ---------------------------------------------------------------------------
// Launch mount (cradle)
// ---------------------------------------------------------------------------
const MOUNT_BASE_R  = 4.5  * SCALE   // Starship-compatible base ring
const MOUNT_BASE_H  = 0.8  * SCALE
const MOUNT_H       = 4.0  * SCALE   // cradle tower height
const MOUNT_LEG_R   = 0.2  * SCALE
const NUM_LEGS      = 4

// ---------------------------------------------------------------------------
// Derived Z offsets (ground = 0)
// ---------------------------------------------------------------------------
const Z_SPM_BOT   = MOUNT_BASE_H + MOUNT_H   // bottom of SPM
const Z_SPM_TOP   = Z_SPM_BOT + SPM_H
const Z_INTER_BOT = Z_SPM_TOP
const Z_INTER_TOP = Z_INTER_BOT + INTER_H
const Z_CAPS_BOT  = Z_INTER_TOP
const Z_CAPS_TOP  = Z_CAPS_BOT + CAPS_H
const Z_NOSE_BOT  = Z_CAPS_TOP

// ---------------------------------------------------------------------------
// Dragon capsule geometry
// ---------------------------------------------------------------------------

/** Truncated-cone hull — the classic Dragon silhouette */
function capsuleBody () {
  const baseDisk = translate([0, 0, Z_CAPS_BOT],
    cylinder({ radius: CAPS_BASE_R, height: 0.05 * SCALE, segments: 32, center: [0, 0, 0] })
  )
  const topDisk  = translate([0, 0, Z_CAPS_TOP],
    cylinder({ radius: CAPS_TOP_R, height: 0.05 * SCALE, segments: 32, center: [0, 0, 0] })
  )
  return colorize(colorNameToRgb('whitesmoke'), hull(baseDisk, topDisk))
}

function capsuleNoseCone () {
  const baseDisk = translate([0, 0, Z_NOSE_BOT],
    cylinder({ radius: CAPS_TOP_R, height: 0.05 * SCALE, segments: 32, center: [0, 0, 0] })
  )
  const tip = translate([0, 0, Z_NOSE_BOT + NOSE_CONE_H],
    cylinder({ radius: NOSE_CONE_TIP, height: 0.05 * SCALE, segments: 16, center: [0, 0, 0] })
  )
  return colorize(colorNameToRgb('gainsboro'), hull(baseDisk, tip))
}

function heatShield () {
  return colorize([0.15, 0.12, 0.10, 1.0],
    cylinder({ radius: HEAT_SHIELD_R, height: HEAT_SHIELD_H, segments: 32,
               center: [0, 0, Z_CAPS_BOT - HEAT_SHIELD_H / 2] })
  )
}

function capsuleWindow (angleRad) {
  const z  = Z_CAPS_BOT + CAPS_H * 0.65
  const r  = CAPS_TOP_R + 0.05 * SCALE
  const px = r * Math.cos(angleRad)
  const py = r * Math.sin(angleRad)
  return colorize([0.3, 0.5, 0.85, 0.9],
    translate([px, py, z],
      sphere({ radius: WIN_R, segments: 10 })
    )
  )
}

function capsuleWindows () {
  return union(...[0, 1, 2, 3].map(i => capsuleWindow((i / 4) * Math.PI * 2)))
}

/** SuperDraco abort thruster pods (4 × shoulder-mounted) */
function abortEngine (angleRad) {
  const z  = Z_CAPS_BOT + CAPS_H * 0.3
  const r  = CAPS_BASE_R * 0.82
  const px = r * Math.cos(angleRad)
  const py = r * Math.sin(angleRad)
  return colorize(colorNameToRgb('steelblue'),
    translate([px, py, z],
      cylinder({ radius: 0.15 * SCALE, height: 0.5 * SCALE, segments: 8, center: [0, 0, 0] })
    )
  )
}

function abortEngines () {
  return union(...[0, 1, 2, 3].map(i => abortEngine((i / 4) * Math.PI * 2)))
}

/** Drogue chute canister on upper shoulder */
function drogueChuteCanister () {
  return colorize(colorNameToRgb('gray'),
    translate([0, CAPS_TOP_R * 0.7, Z_CAPS_TOP - 0.3 * SCALE],
      cylinder({ radius: 0.25 * SCALE, height: 0.6 * SCALE, segments: 12, center: [0, 0, 0] })
    )
  )
}

// ---------------------------------------------------------------------------
// Service and Propulsion Module
// ---------------------------------------------------------------------------

function spmShell () {
  const outer = cylinder({ radius: SPM_R, height: SPM_H, segments: 32,
                            center: [0, 0, Z_SPM_BOT + SPM_H / 2] })
  const inner = cylinder({ radius: SPM_R - SPM_WALL, height: SPM_H + 1, segments: 32,
                            center: [0, 0, Z_SPM_BOT + SPM_H / 2] })
  return colorize(colorNameToRgb('silver'), subtract(outer, inner))
}

function spmEngines () {
  const zBell = Z_SPM_BOT - SPM_ENG_H / 2
  return colorize(colorNameToRgb('steelblue'),
    union(...[0, 1, 2, 3].map(i =>
      rotateZ((i / SPM_NUM_ENG) * Math.PI * 2,
        translate([SPM_ENG_RING, 0, zBell],
          cylinder({ radius: SPM_ENG_R, height: SPM_ENG_H, segments: 12, center: [0, 0, 0] })
        )
      )
    ))
  )
}

function spmSolarPanel (sign) {
  return colorize(colorNameToRgb('navy'),
    translate([sign * (SPM_R + SPM_PANEL_W / 2), 0, Z_SPM_BOT + SPM_H * 0.5],
      cuboid({ size: [SPM_PANEL_W, SPM_PANEL_L, SPM_PANEL_H] })
    )
  )
}

function spmSolarPanels () { return union(spmSolarPanel(1), spmSolarPanel(-1)) }

function interstage () {
  const outer = cylinder({ radius: INTER_R_OUT, height: INTER_H, segments: 32,
                            center: [0, 0, Z_INTER_BOT + INTER_H / 2] })
  const inner = cylinder({ radius: INTER_R_IN,  height: INTER_H + 1, segments: 32,
                            center: [0, 0, Z_INTER_BOT + INTER_H / 2] })
  return colorize(colorNameToRgb('orange'), subtract(outer, inner))
}

// ---------------------------------------------------------------------------
// Launch mount / cradle
// ---------------------------------------------------------------------------

function mountBase () {
  const outer = cylinder({ radius: MOUNT_BASE_R, height: MOUNT_BASE_H, segments: 32,
                            center: [0, 0, MOUNT_BASE_H / 2] })
  const inner = cylinder({ radius: MOUNT_BASE_R * 0.3, height: MOUNT_BASE_H + 1, segments: 32,
                            center: [0, 0, MOUNT_BASE_H / 2] })
  return colorize(colorNameToRgb('dimgray'), subtract(outer, inner))
}

function mountLeg (angleRad) {
  const r  = SPM_R * 0.9
  const px = r * Math.cos(angleRad)
  const py = r * Math.sin(angleRad)
  return colorize(colorNameToRgb('gray'),
    translate([px, py, MOUNT_BASE_H + MOUNT_H / 2],
      cylinder({ radius: MOUNT_LEG_R, height: MOUNT_H, segments: 8, center: [0, 0, 0] })
    )
  )
}

/** Horizontal ring brace at mid-height of cradle legs */
function mountBraceRing () {
  const z = MOUNT_BASE_H + MOUNT_H * 0.5
  return colorize(colorNameToRgb('gray'),
    subtract(
      cylinder({ radius: SPM_R * 0.95, height: 0.15 * SCALE, segments: 32, center: [0, 0, z] }),
      cylinder({ radius: SPM_R * 0.75, height: 0.2  * SCALE, segments: 32, center: [0, 0, z] })
    )
  )
}

/** Top ring of cradle supporting the SPM base */
function mountTopRing () {
  const z = MOUNT_BASE_H + MOUNT_H
  return colorize(colorNameToRgb('slategray'),
    subtract(
      cylinder({ radius: SPM_R * 1.0, height: 0.3 * SCALE, segments: 32,
                 center: [0, 0, z + 0.15 * SCALE] }),
      cylinder({ radius: SPM_R * 0.5, height: 0.4 * SCALE, segments: 32,
                 center: [0, 0, z + 0.2  * SCALE] })
    )
  )
}

function launchMount () {
  const legs = union(...[0, 1, 2, 3].map(i => mountLeg((i / 4) * Math.PI * 2)))
  return union(mountBase(), legs, mountBraceRing(), mountTopRing())
}

/** Lunar surface disk (standby mode) */
function groundDisk () {
  return colorize([0.76, 0.74, 0.70, 1.0],
    cylinder({ radius: MOUNT_BASE_R * 2.2, height: 0.3 * SCALE, segments: 48,
               center: [0, 0, 0.15 * SCALE] })
  )
}

/** Engine plume cones (decorative, launch mode only) */
function enginePlume (angleRad) {
  const zBell   = Z_SPM_BOT - SPM_ENG_H
  const plumeH  = 4.0 * SCALE
  const px = SPM_ENG_RING * Math.cos(angleRad)
  const py = SPM_ENG_RING * Math.sin(angleRad)
  const baseDisk = translate([px, py, zBell - 0.05 * SCALE],
    cylinder({ radius: SPM_ENG_R * 0.9, height: 0.1 * SCALE, segments: 12, center: [0, 0, 0] })
  )
  const tipDisk  = translate([px, py, zBell - plumeH],
    cylinder({ radius: 0.05 * SCALE, height: 0.1 * SCALE, segments: 8, center: [0, 0, 0] })
  )
  return colorize([1.0, 0.65, 0.2, 0.6], hull(baseDisk, tipDisk))
}

function enginePlumes () {
  return union(...[0, 1, 2, 3].map(i => enginePlume((i / SPM_NUM_ENG) * Math.PI * 2)))
}

// ---------------------------------------------------------------------------
// Vehicle assembly
// ---------------------------------------------------------------------------

// Side hatch, between the windows and abort engines. It is the Dragon's own
// hatch, which a crew member climbs through; the standard port does not fit.
const HATCH_AZIMUTH = Math.PI / 4
const HATCH_SILL_Z  = Z_CAPS_BOT + 0.5 * SCALE

function capsuleHatch () {
  return colorize(colorNameToRgb('dimgray'), rotateZ(HATCH_AZIMUTH,
    translate([1.55 * SCALE, 0, HATCH_SILL_Z + 0.6 * SCALE],
      cuboid({ size: [0.30 * SCALE, 1.0 * SCALE, 1.2 * SCALE] }))))
}

function vehicleAssembly () {
  return [
    capsuleBody(), capsuleNoseCone(), heatShield(),
    capsuleWindows(), abortEngines(), drogueChuteCanister(),
    spmShell(), spmEngines(), spmSolarPanels(),
    interstage(), capsuleHatch(),
  ]
}

// ---------------------------------------------------------------------------
// Parameters
// ---------------------------------------------------------------------------
function getParameterDefinitions () {
  return [{
    name: 'mode', type: 'choice',
    values:   ['standby', 'launch'],
    captions: ['🛸 Standby (on cradle)', '🚀 Launch (ascending)'],
    initial:  'standby',
    caption:  'Configuration',
  }]
}

function main (params) {
  const mode = params?.mode ?? 'standby'

  if (mode === 'standby') {
    return [...vehicleAssembly(), launchMount(), groundDisk(),
      ...accessLadder(HATCH_AZIMUTH, 1.75 * SCALE, HATCH_SILL_Z)]
  }

  if (mode === 'launch') {
    return [...vehicleAssembly(), enginePlumes()]
  }

  return vehicleAssembly()
}

module.exports = { main, getParameterDefinitions }
