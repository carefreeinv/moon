/**
 * Starvault — Commercial lunar data center campus (Phase 3)
 * OpenJSCAD V2 model, 1:100 scale
 *
 * Campus layout (mode: campus):
 *   Three 9 m vault cylinders lying on their sides in a row, each buried under a
 *   regolith mound (end hatches show), all standing on a ground slab
 *   Two large flat radiator panel arrays extending to each side (silver)
 *   Solar array: vertical mast + rectangular dark-blue panel
 *   Fixed comms dish: shallow cylinder facing south (Earth direction)
 *
 * Descent (mode: descent):
 *   Single upright vault cylinder under Starnose, as for other modules
 *
 * Modes: campus · descent
 */

const jscad = require('@jscad/modeling')
const { union }                               = jscad.booleans
const { cylinder, cuboid, ellipsoid }         = jscad.primitives
const { translate, rotateX, rotateY }         = jscad.transforms
const { colorize, colorNameToRgb }            = jscad.colors
const { seatStarnose } = require('starlib')

const SCALE        = 100
const VAULT_R      = 4.5 * SCALE   // 9 m diameter vault
const VAULT_H      = 14.0 * SCALE
const SPACING      = 14 * SCALE    // centre-to-centre vault spacing

// ── individual vault cylinder ────────────────────────────────────────────────
function vault (color) {
  return colorize(colorNameToRgb(color),
    cylinder({ radius: VAULT_R, height: VAULT_H, segments: 48 })
  )
}

// ── campus vault: lies on its side, buried under a regolith mound ────────────
// The cylinder axis runs along X. Only the end hatches and the mound crest
// show above the ground plane; the mound is a half-ellipsoid on the ground.
const MOUND_PAD = 2.0 * SCALE
function buriedVault (color) {
  const body = colorize(colorNameToRgb(color),
    rotateY(Math.PI / 2, cylinder({ radius: VAULT_R, height: VAULT_H, segments: 48 })))
  const mound = colorize(colorNameToRgb('tan'),
    ellipsoid({ radius: [VAULT_H / 2 - 1.5 * SCALE, VAULT_R + MOUND_PAD, VAULT_R + MOUND_PAD],
                segments: 32 }))
  // end hatches: a darker door disc on each end face
  const hatch = sign => colorize(colorNameToRgb('dimgrey'),
    translate([sign * (VAULT_H / 2 + 0.1 * SCALE), 0, 0],
      rotateY(Math.PI / 2, cylinder({ radius: 1.6 * SCALE, height: 0.3 * SCALE, segments: 24 }))))
  return translate([0, 0, VAULT_R * 0.35], union(body, mound, hatch(-1), hatch(1)))
}

// ── lunar ground slab the campus stands on ───────────────────────────────────
function ground () {
  return colorize(colorNameToRgb('darkgrey'),
    translate([0, 0, -0.5 * SCALE], cuboid({ size: [70 * SCALE, 84 * SCALE, 1.0 * SCALE] })))
}

// ── radiator panel — large flat silver rectangle ─────────────────────────────
function radiatorPanel (width, depth) {
  return colorize(colorNameToRgb('white'),
    translate([0, 0, 1.5 * SCALE], cuboid({ size: [width, depth, SCALE * 0.25] }))
  )
}

// ── solar array: mast + panel ────────────────────────────────────────────────
function solarArray () {
  const mast = colorize(colorNameToRgb('dimgrey'),
    translate([0, 0, SCALE * 4.5], cylinder({ radius: SCALE * 0.25, height: SCALE * 9, segments: 8 }))
  )
  const panel = colorize(colorNameToRgb('midnightblue'),
    translate([0, 0, SCALE * 9],
      cuboid({ size: [SCALE * 12, SCALE * 4, SCALE * 0.25] })
    )
  )
  return union(mast, panel)
}

// ── comms dish on a short mast, tilted toward Earth (S horizon) ──────────────
function commsDish () {
  const dish = colorize(colorNameToRgb('lightgrey'),
    translate([0, 0, 5 * SCALE],
      rotateX(Math.PI * 0.45, cylinder({ radius: SCALE * 3, height: SCALE * 0.5, segments: 32 }))))
  const arm = colorize(colorNameToRgb('dimgrey'),
    translate([0, 0, 2.5 * SCALE], cylinder({ radius: SCALE * 0.2, height: SCALE * 5, segments: 8 })))
  return union(dish, arm)
}

function main (params) {
  const mode = (params && params.mode) || 'campus'

  // ── descent: single vault under Starnose ────────────────────────────────────
  if (mode === 'descent') {
    const body = vault('slategrey')
    return seatStarnose(body, VAULT_H / 2)   // the ground berm is not flown
  }

  // ── campus: three buried vaults in a row along Y + radiators + solar + dish ─
  const vaults = [-SPACING, 0, SPACING].map((y, i) =>
    translate([0, y, 0], buriedVault(i === 2 ? 'darkslategrey' : 'slategrey')))

  // Two radiator arrays, one each side of the cluster, on short legs
  const radLeft  = translate([-SCALE * 24, 0, 0], radiatorPanel(SCALE * 10, SCALE * 34))
  const radRight = translate([ SCALE * 24, 0, 0], radiatorPanel(SCALE * 10, SCALE * 34))

  // Solar array mast behind the cluster, dish in front, both on the ground
  const solar = translate([0, -SCALE * 34, 0], solarArray())
  const dish  = translate([0,  SCALE * 34, 0], commsDish())

  return union(ground(), ...vaults, radLeft, radRight, solar, dish)
}

module.exports = { main }
