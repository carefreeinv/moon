/**
 * Starvault — Commercial lunar data center campus (Phase 3)
 * OpenJSCAD V2 model, 1:100 scale
 *
 * Campus layout (mode: campus):
 *   Three 9 m vault cylinders in a row, each capped with a regolith berm
 *   Two large flat radiator panel arrays extending to each side (silver)
 *   Solar array: vertical mast + rectangular dark-blue panel
 *   Fixed comms dish: shallow cylinder facing south (Earth direction)
 *
 * Descent (mode: descent):
 *   Single vault cylinder on nose-cone lander — identical to other module stubs
 *
 * Modes: campus · descent
 */

const jscad = require('@jscad/modeling')
const { union }                               = jscad.booleans
const { cylinder, cuboid }                    = jscad.primitives
const { translate, rotateX }                  = jscad.transforms
const { colorize, colorNameToRgb }            = jscad.colors

const SCALE        = 100
const VAULT_R      = 4.5 * SCALE   // 9 m diameter vault
const VAULT_H      = 14.0 * SCALE
const BERM_R       = 5.5 * SCALE   // regolith cap slightly wider
const BERM_H       = 2.0 * SCALE
const SPACING      = 14 * SCALE    // centre-to-centre vault spacing

// ── individual vault cylinder ────────────────────────────────────────────────
function vault (color) {
  return colorize(colorNameToRgb(color),
    cylinder({ radius: VAULT_R, height: VAULT_H, segments: 48 })
  )
}

// ── regolith shielding berm (flattened disc on top of vault) ─────────────────
function berm () {
  return colorize(colorNameToRgb('tan'),
    translate([0, 0, (VAULT_H + BERM_H) / 2],
      cylinder({ radius: BERM_R, height: BERM_H, segments: 48 })
    )
  )
}

// ── radiator panel — large flat silver rectangle ─────────────────────────────
function radiatorPanel (width, depth) {
  return colorize(colorNameToRgb('silver'),
    cuboid({ size: [width, depth, SCALE * 0.25] })
  )
}

// ── solar array: mast + panel ────────────────────────────────────────────────
function solarArray () {
  const mast = colorize(colorNameToRgb('dimgrey'),
    cylinder({ radius: SCALE * 0.25, height: SCALE * 9, segments: 8 })
  )
  const panel = colorize(colorNameToRgb('midnightblue'),
    translate([0, 0, SCALE * 4.5],
      cuboid({ size: [SCALE * 12, SCALE * 4, SCALE * 0.25] })
    )
  )
  return union(mast, panel)
}

// ── comms dish: shallow flat disc tilted toward Earth (S horizon) ────────────
function commsDish () {
  const dish = colorize(colorNameToRgb('lightgrey'),
    cylinder({ radius: SCALE * 3, height: SCALE * 0.5, segments: 32 })
  )
  const arm = colorize(colorNameToRgb('dimgrey'),
    translate([0, 0, -SCALE * 3],
      cylinder({ radius: SCALE * 0.2, height: SCALE * 5, segments: 8 })
    )
  )
  // tilt 80° — pointing near-horizontal toward southern horizon
  return rotateX(Math.PI * 0.45, union(dish, arm))
}

function main (params) {
  const mode = (params && params.mode) || 'campus'

  // ── descent: single vault on nose-cone ────────────────────────────────────
  if (mode === 'descent') {
    const body = vault('slategrey')
    const nose = colorize(colorNameToRgb('lightgrey'),
      translate([0, 0, (VAULT_H + SCALE * 7) / 2],
        cylinder({ radius: VAULT_R, height: SCALE * 7, segments: 48 })
      )
    )
    return union(body, nose, berm())
  }

  // ── campus: three vaults + radiators + solar + dish ───────────────────────
  const vaultA = translate([-SPACING, 0, 0], union(vault('slategrey'), berm()))
  const vaultB = translate([0,        0, 0], union(vault('slategrey'), berm()))
  const vaultC = translate([ SPACING, 0, 0], union(vault('darkslategrey'), berm()))

  // Two radiator arrays — one on each side of the cluster, raised to vault mid-height
  const radLeft = translate(
    [-SPACING * 2.8, 0, SCALE * 1],
    radiatorPanel(SCALE * 10, SCALE * 34)
  )
  const radRight = translate(
    [ SPACING * 2.8, 0, SCALE * 1],
    radiatorPanel(SCALE * 10, SCALE * 34)
  )

  // Solar array mast behind the cluster
  const solar = translate([0, -SPACING * 2.2, 0], solarArray())

  // Comms dish in front of cluster, aimed south at Earth horizon
  const dish = translate([0, SPACING * 2.5, -VAULT_H * 0.1], commsDish())

  return union(vaultA, vaultB, vaultC, radLeft, radRight, solar, dish)
}

module.exports = { main }
