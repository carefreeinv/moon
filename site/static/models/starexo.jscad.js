/**
 * Starexo — hexagonal lateral docking frame, shown on a plain 9 m module hull
 * OpenJSCAD V2 model, 1:10 scale (1 unit = 1 mm, model represents 1/10th of real size)
 *
 * The frame itself is built in starlib (starexoFrame), so any module model can
 * wear the same one. Here it stands on a generic crewed module: 9 m hull,
 * 28 m tall, with the optional pressurised lateral port on all six faces.
 *
 * Modes:
 *   frame — one module in its Starexo frame
 *   pair  — two modules docked flat to flat, ports joined end to end
 *   ring  — six modules in a hexagonal ring round one empty cell
 */

const jscad = require('@jscad/modeling')
const { cylinder }             = jscad.primitives
const { translate }            = jscad.transforms
const { colorize }             = jscad.colors
const { STAREXO, starexoFrame, starexoRingCells } = require('starlib')

const HULL_RADIUS = 450   // 4.5 m, Starship diameter
const HEIGHT      = 2800  // 28 m
const HULL_COLOUR = [0.66, 0.68, 0.71, 1.0]

/** One generic module, in its frame, with all six lateral ports. */
function framedModule () {
  const hull = colorize(HULL_COLOUR,
    cylinder({ radius: HULL_RADIUS, height: HEIGHT, segments: 32, center: [0, 0, HEIGHT / 2] }))
  const frame = starexoFrame({ hullRadius: HULL_RADIUS, height: HEIGHT, ports: true })
  return [hull, ...frame.add]
}

function placed (cells) {
  return cells.flatMap(([x, y]) => framedModule().map((g) => translate([x, y, 0], g)))
}

function getParameterDefinitions () {
  return [
    {
      name: 'mode',
      type: 'choice',
      values: ['frame', 'pair', 'ring'],
      captions: ['One module in its frame', 'Two modules docked', 'Hexagonal ring of six'],
      initial: 'frame',
      caption: 'Configuration',
    },
  ]
}

function main (params) {
  const mode = params?.mode ?? 'frame'
  if (mode === 'pair') return placed([[0, 0], [STAREXO.SPACING, 0]])
  if (mode === 'ring') return placed(starexoRingCells(1))
  return framedModule()
}

module.exports = { main, getParameterDefinitions }
