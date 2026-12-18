/**
 * Starspin — ground-based centrifuge sleeping habitat (Starboost Stage 3)
 * OpenJSCAD V2 model — placeholder stub
 *
 * Full model TBD. Currently renders:
 *   deployed — hub bolted to a ground foundation (ring slab, 12 anchor piles),
 *              four arms whose pods ride wheeled bogies on a circular ground track
 *   landed   — central hub with arms folded against hull
 *   descent  — nose attached for terminal landing
 */

const jscad = require('@jscad/modeling')
const { union } = jscad.booleans
const { cylinder, cuboid, cylinderElliptic }  = jscad.primitives
const { subtract }                            = jscad.booleans
const { translate, rotateZ }                  = jscad.transforms
const { colorize, colorNameToRgb }            = jscad.colors
const { seatStarnose, portedHull, portSteps } = require('starlib')

const SCALE = 100
const BODY_RADIUS = 4.5 * SCALE
const BODY_HEIGHT = 18.0 * SCALE
const POD_RADIUS  = 47 * SCALE   // pod centre to rotation axis (the 47 m in starspin.mdx)

const GROUND_Z = -BODY_HEIGHT / 2 // the model is drawn about its own centre
const PORTS = { angles: [Math.PI / 4], groundZ: GROUND_Z }

function hub () {
  return union(...portedHull(colorize(colorNameToRgb('silver'),
    cylinder({ radius: BODY_RADIUS, height: BODY_HEIGHT, segments: 64 })
  ), BODY_RADIUS, PORTS))
}

function arm () {
  return colorize(colorNameToRgb('dimgray'),
    translate([(BODY_RADIUS + POD_RADIUS) / 2, 0, -BODY_HEIGHT * 0.3],
      cuboid({ size: [POD_RADIUS - BODY_RADIUS, SCALE * 0.6, SCALE * 0.6] })
    )
  )
}

function pod () {
  return colorize(colorNameToRgb('lightsteelblue'),
    translate([POD_RADIUS, 0, -BODY_HEIGHT * 0.3],
      cylinder({ radius: SCALE * 2, height: SCALE * 4, segments: 32 })
    )
  )
}

// Ground anchoring. The hub stands on a ring foundation slab held by 12 piles
// driven into the regolith; the pods ride wheeled bogies on a circular track at
// the pod radius, so the arms are supported along their length and the load of
// the spinning mass goes into the ground, not the hub.
const POD_BOTTOM_Z = -BODY_HEIGHT * 0.3 - SCALE * 2 // pod centre - half its height
const SLAB_R   = BODY_RADIUS * 1.9
const PILES    = 12
const TRACK_W  = SCALE * 2.0
const TRACK_H  = SCALE * 0.3

function foundation () {
  const slab = subtract(
    cylinder({ radius: SLAB_R, height: SCALE * 0.8, segments: 64, center: [0, 0, GROUND_Z - SCALE * 0.1] }),
    cylinder({ radius: BODY_RADIUS * 0.98, height: SCALE * 2, segments: 64, center: [0, 0, GROUND_Z] })
  )
  const heads = []
  for (let i = 0; i < PILES; i++) {
    const a = (i + 0.5) * 2 * Math.PI / PILES
    heads.push(cylinder({ radius: SCALE * 0.25, height: SCALE * 0.35, segments: 16,
      center: [Math.cos(a) * BODY_RADIUS * 1.55, Math.sin(a) * BODY_RADIUS * 1.55, GROUND_Z + SCALE * 0.28] }))
  }
  return colorize(colorNameToRgb('dimgray'), union(slab, ...heads))
}

function groundTrack () {
  return colorize(colorNameToRgb('slategray'), subtract(
    cylinder({ radius: POD_RADIUS + TRACK_W / 2, height: TRACK_H, segments: 128, center: [0, 0, GROUND_Z + TRACK_H / 2] }),
    cylinder({ radius: POD_RADIUS - TRACK_W / 2, height: TRACK_H * 3, segments: 128, center: [0, 0, GROUND_Z] })
  ))
}

// A strut from the pod's underside down to a wheeled bogie on the track.
function podBogie () {
  const topZ = POD_BOTTOM_Z
  const botZ = GROUND_Z + TRACK_H
  const wheelR = SCALE * 0.4
  const strut = cylinder({ radius: SCALE * 0.2, height: topZ - botZ - wheelR, segments: 16,
    center: [POD_RADIUS, 0, (topZ + botZ + wheelR) / 2] })
  const axle = cuboid({ size: [SCALE * 1.2, SCALE * 1.6, SCALE * 0.3], center: [POD_RADIUS, 0, botZ + wheelR + SCALE * 0.15] })
  const wheels = [-1, 1].map((side) => cylinderElliptic({ startRadius: [wheelR, wheelR], endRadius: [wheelR, wheelR],
    height: SCALE * 0.3, segments: 24, center: [POD_RADIUS, side * SCALE * 0.7, botZ + wheelR] }))
  return colorize(colorNameToRgb('dimgray'), union(strut, axle, ...wheels))
}

function armAndPod (angleDeg) {
  const a = arm()
  const p = pod()
  return rotateZ(angleDeg * Math.PI / 180, union(a, p, podBogie()))
}

function deployedArms () {
  return union(
    armAndPod(0),
    armAndPod(90),
    armAndPod(180),
    armAndPod(270)
  )
}

function main (params) {
  const mode = (params && params.mode) || 'deployed'
  const h = hub()

  if (mode === 'landed') {
    return union(h, ...portSteps(BODY_RADIUS, PORTS))
  }

  if (mode === 'descent') {
    return seatStarnose(h, BODY_HEIGHT / 2)
  }

  // deployed
  return union(h, foundation(), groundTrack(), deployedArms(), ...portSteps(BODY_RADIUS, PORTS))
}

module.exports = { main }
