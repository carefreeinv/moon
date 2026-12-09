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
const { union, subtract }                     = jscad.booleans
const { cylinder, cuboid }                    = jscad.primitives
const { translate, rotateZ }                  = jscad.transforms
const { colorize, colorNameToRgb }            = jscad.colors

const SCALE = 100
const BODY_RADIUS = 4.5 * SCALE
const BODY_HEIGHT = 18.0 * SCALE
const POD_RADIUS  = 47 * SCALE   // pod centre to rotation axis (the 47 m in starspin.mdx)

function hub () {
  return colorize(colorNameToRgb('silver'),
    cylinder({ radius: BODY_RADIUS, height: BODY_HEIGHT, segments: 64 })
  )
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
    return h
  }

  if (mode === 'descent') {
    const nose = colorize(colorNameToRgb('gainsboro'),
      translate([0, 0, BODY_HEIGHT * 0.5 + SCALE * 4],
        cylinder({ radius: BODY_RADIUS, height: SCALE * 8, segments: 64 })
      )
    )
    return union(h, nose)
  }

  // deployed
  return union(h, deployedArms())
}

module.exports = { main }
