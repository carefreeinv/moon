/**
 * Stardozer — wheeled lunar bulldozer (Starboost Stage 3)
 * OpenJSCAD V2 model, 1:10 scale (1 unit = 1 mm, model represents 1/10th of real size)
 *
 * Real-world dimensions (full scale):
 *   Bulldozer body:   ~8 m long × 4 m wide × 2.5 m chassis height
 *   Cab:              ~2.5 m long, pressurised, front-mounted; front + side windows
 *   Blade:            ~5.5 m wide × 2.5 m tall; stowed tilted back during transit
 *   Wheels:           6 × (3 per side), ~1.6 m radius, ~0.8 m wide low-profile
 *   Power pack:       rear-mounted electric motor + LFP battery stack
 *   Shipping ring:    ~9 m diameter × 4 m tall cylindrical Starship adapter
 *   Descent engines:  3 × methalox on shipping ring top ring
 *
 * The bulldozer lands on its wheels. At touchdown the shipping ring detaches
 * and falls away; the dozer drives off immediately.
 *
 * Modes:
 *   surface — dozer on regolith, blade deployed forward; shipping ring discarded
 *   transit — shipping ring attached above; blade stowed flat against chassis top
 */

const jscad = require('@jscad/modeling')
const { union, subtract }            = jscad.booleans
const { hull }                       = jscad.hulls
const { cylinder, cuboid, sphere }   = jscad.primitives
const { translate, rotate, rotateZ } = jscad.transforms
const { colorize, colorNameToRgb }   = jscad.colors

// ---------------------------------------------------------------------------
// Scale
// ---------------------------------------------------------------------------
const SCALE = 100

// ---------------------------------------------------------------------------
// Bulldozer chassis
// ---------------------------------------------------------------------------
const BODY_L    = 8.0  * SCALE   // body length (fore–aft)
const BODY_W    = 4.0  * SCALE   // body width
const BODY_H    = 2.5  * SCALE   // chassis box height (below cab)
const CHASSIS_Z = 1.7  * SCALE   // bottom of chassis sill above ground

// Wheels
const WHEEL_R   = 1.6  * SCALE   // 1.6 m radius
const WHEEL_W   = 0.8  * SCALE   // 0.8 m wide
const AXLE_OFFX = BODY_W / 2 + WHEEL_W / 2 + 0.1 * SCALE  // lateral offset to wheel centre
const AXLE_Z    = WHEEL_R                                   // wheel centre height above ground

// Pressurised cab (forward end)
const CAB_L     = 2.5  * SCALE
const CAB_W     = BODY_W - 0.4 * SCALE
const CAB_H     = 2.0  * SCALE
const CAB_X     = BODY_L / 2 - CAB_L / 2 - 0.3 * SCALE   // X offset of cab centre

// Windows
const WIN_W     = 1.6  * SCALE
const WIN_H     = 1.0  * SCALE

// Bulldozer blade
const BLADE_W   = 5.5  * SCALE
const BLADE_H   = 2.5  * SCALE
const BLADE_T   = 0.25 * SCALE
const BLADE_X   = BODY_L / 2 + BLADE_T / 2 + 0.1 * SCALE  // blade face position

// Shipping ring (Starship adapter)
const RING_R    = 4.5  * SCALE
const RING_H    = 4.0  * SCALE
const RING_WALL = 0.2  * SCALE
const RING_Z    = CHASSIS_Z + BODY_H + 0.5 * SCALE  // bottom of ring above ground

// Descent engines on shipping ring
const ENG_R     = 0.38 * SCALE
const ENG_H     = 0.9  * SCALE
const ENG_RING  = RING_R * 0.55
const NUM_ENG   = 3

// ---------------------------------------------------------------------------
// Chassis, body, cab
// ---------------------------------------------------------------------------

function chassis () {
  return colorize(colorNameToRgb('dimgray'),
    translate([0, 0, CHASSIS_Z + BODY_H / 2],
      cuboid({ size: [BODY_L, BODY_W, BODY_H] })
    )
  )
}

function cab () {
  const parts = []
  // Main cab shell
  parts.push(colorize(colorNameToRgb('slategray'),
    translate([CAB_X, 0, CHASSIS_Z + BODY_H + CAB_H / 2],
      cuboid({ size: [CAB_L, CAB_W, CAB_H] })
    )
  ))
  // Front window
  parts.push(colorize([0.3, 0.5, 0.8, 0.8],
    translate([CAB_X + CAB_L / 2 + 0.01, 0, CHASSIS_Z + BODY_H + CAB_H * 0.55],
      cuboid({ size: [0.05 * SCALE, WIN_W, WIN_H] })
    )
  ))
  // Side windows (both sides)
  for (const sy of [-1, 1]) {
    parts.push(colorize([0.3, 0.5, 0.8, 0.8],
      translate([CAB_X, sy * (CAB_W / 2 + 0.01), CHASSIS_Z + BODY_H + CAB_H * 0.55],
        cuboid({ size: [1.2 * SCALE, 0.05 * SCALE, WIN_H] })
      )
    ))
  }
  return union(...parts)
}

function powerPack () {
  return colorize(colorNameToRgb('darkslategray'),
    translate([-BODY_L / 2 + 1.5 * SCALE, 0, CHASSIS_Z + BODY_H + 1.0 * SCALE],
      cuboid({ size: [2.5 * SCALE, BODY_W - 0.3 * SCALE, 2.0 * SCALE] })
    )
  )
}

// ---------------------------------------------------------------------------
// Wheels and side panels
// ---------------------------------------------------------------------------

function wheel (fx, sy) {
  return colorize(colorNameToRgb('black'),
    translate([fx, sy * AXLE_OFFX, AXLE_Z],
      rotate([Math.PI / 2, 0, 0],
        cylinder({ radius: WHEEL_R, height: WHEEL_W, segments: 32, center: [0, 0, 0] })
      )
    )
  )
}

function wheels () {
  const parts = []
  for (const sy of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const fx = (-2.5 + i * 2.5) * SCALE
      parts.push(wheel(fx, sy))
    }
  }
  return union(...parts)
}

function sidePanels () {
  return colorize(colorNameToRgb('gray'),
    union(
      translate([0,  BODY_W / 2 + 0.05 * SCALE, CHASSIS_Z + 0.5 * SCALE],
        cuboid({ size: [BODY_L - 0.5 * SCALE, 0.1 * SCALE, BODY_H - 0.5 * SCALE] })
      ),
      translate([0, -BODY_W / 2 - 0.05 * SCALE, CHASSIS_Z + 0.5 * SCALE],
        cuboid({ size: [BODY_L - 0.5 * SCALE, 0.1 * SCALE, BODY_H - 0.5 * SCALE] })
      )
    )
  )
}

// ---------------------------------------------------------------------------
// Blade and push arms
// ---------------------------------------------------------------------------

function blade (deployed) {
  if (deployed) {
    return colorize(colorNameToRgb('goldenrod'),
      translate([BLADE_X, 0, CHASSIS_Z + BLADE_H / 2],
        cuboid({ size: [BLADE_T, BLADE_W, BLADE_H] })
      )
    )
  }
  // Stowed: laid flat on top of chassis
  return colorize(colorNameToRgb('goldenrod'),
    translate([BODY_L / 2 - BLADE_H / 2 - 0.1 * SCALE, 0, CHASSIS_Z + BODY_H + BLADE_T / 2 + 0.05 * SCALE],
      cuboid({ size: [BLADE_H, BLADE_W, BLADE_T] })
    )
  )
}

function bladeArms (deployed) {
  const parts = []
  for (const sy of [-1.5 * SCALE, 1.5 * SCALE]) {
    const hx = BODY_L / 2 - 0.5 * SCALE
    const hz = CHASSIS_Z + BODY_H * 0.5
    let tx, tz
    if (deployed) {
      tx = BLADE_X
      tz = CHASSIS_Z + BLADE_H * 0.4
    } else {
      tx = BODY_L / 2 - 0.5 * SCALE
      tz = CHASSIS_Z + BODY_H + 0.5 * SCALE
    }
    const dx  = tx - hx
    const dz  = tz - hz
    const len = Math.sqrt(dx * dx + dz * dz)
    const ang = Math.atan2(dz, dx)
    parts.push(colorize(colorNameToRgb('darkgray'),
      translate([(hx + tx) / 2, sy, (hz + tz) / 2],
        rotate([0, -ang, 0],
          cylinder({ radius: 0.12 * SCALE, height: len, segments: 8, center: [0, 0, 0] })
        )
      )
    ))
  }
  return union(...parts)
}

// ---------------------------------------------------------------------------
// Ground disk (surface mode)
// ---------------------------------------------------------------------------

function groundDisk () {
  return colorize([0.76, 0.74, 0.70, 1.0],
    cylinder({ radius: RING_R * 2.5, height: 0.3 * SCALE, segments: 48,
               center: [0, 0, 0.15 * SCALE] })
  )
}

// ---------------------------------------------------------------------------
// Shipping ring and transit engines
// ---------------------------------------------------------------------------

function shippingRing () {
  const outer = cylinder({ radius: RING_R,            height: RING_H, segments: 32,
                            center: [0, 0, RING_Z + RING_H / 2] })
  const inner = cylinder({ radius: RING_R - RING_WALL, height: RING_H + 1, segments: 32,
                            center: [0, 0, RING_Z + RING_H / 2] })
  return colorize(colorNameToRgb('whitesmoke'), subtract(outer, inner))
}

function ringFlange () {
  return colorize(colorNameToRgb('orange'),
    subtract(
      cylinder({ radius: RING_R + 0.2 * SCALE, height: 0.4 * SCALE, segments: 32,
                 center: [0, 0, RING_Z + 0.2 * SCALE] }),
      cylinder({ radius: RING_R - 0.1 * SCALE, height: 0.5 * SCALE, segments: 32,
                 center: [0, 0, RING_Z + 0.25 * SCALE] })
    )
  )
}

function shippingRingEngines () {
  const zTop = RING_Z + RING_H
  return colorize(colorNameToRgb('steelblue'),
    union(...[0, 1, 2].map(i =>
      rotateZ((i / NUM_ENG) * Math.PI * 2,
        translate([ENG_RING, 0, zTop + ENG_H / 2],
          cylinder({ radius: ENG_R, height: ENG_H, segments: 12, center: [0, 0, 0] })
        )
      )
    ))
  )
}

// ---------------------------------------------------------------------------
// Parameters
// ---------------------------------------------------------------------------
function getParameterDefinitions () {
  return [{
    name: 'mode', type: 'choice',
    values:   ['surface', 'transit'],
    captions: ['🌕 Surface (blade deployed)', '🚀 Transit (shipping ring on)'],
    initial:  'surface',
    caption:  'Configuration',
  }]
}

function main (params) {
  const mode      = params?.mode ?? 'surface'
  const dozerParts = [chassis(), wheels(), sidePanels(), cab(), powerPack()]

  if (mode === 'surface') {
    return [...dozerParts, blade(true), bladeArms(true), groundDisk()]
  }

  if (mode === 'transit') {
    return [...dozerParts, blade(false), bladeArms(false),
            shippingRing(), ringFlange(), shippingRingEngines()]
  }

  return dozerParts
}

module.exports = { main, getParameterDefinitions }
