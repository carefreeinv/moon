/**
 * Starspin — ground-based centrifuge sleeping habitat (Starboost Stage 3)
 * OpenJSCAD V2 model — placeholder stub
 *
 * Full model TBD. Currently renders:
 *   deployed — central hub cylinder with four arms extending radially
 *   landed   — central hub with arms folded against hull
 *   descent  — nose attached for terminal landing
 */

const jscad = require('@jscad/modeling')
const { union } = jscad.booleans
const { cylinder, cuboid }                    = jscad.primitives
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

function armAndPod (angleDeg) {
  const a = arm()
  const p = pod()
  return rotateZ(angleDeg * Math.PI / 180, union(a, p))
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
  return union(h, deployedArms(), ...portSteps(BODY_RADIUS, PORTS))
}

module.exports = { main }
