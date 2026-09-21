/**
 * Starcannon — Lunar electromagnetic mass driver (Phase 3–4)
 * OpenJSCAD V2 model, 1:100 scale
 *
 * This is a surface installation, not a cylinder module.
 * Models the launcher head (business end of the 2 km track):
 *
 *   Mode: exterior — launcher head section
 *     - Short length of guide track (rail pair)
 *     - Coil station brackets at regular intervals
 *     - Capacitor bank building (cuboid) alongside
 *     - Solar array mast + panel behind
 *     - Launch ramp angled upward at exit end
 *
 *   Mode: payload — close-up of an ice block on the sled
 *     - 1 m³ ice block (pale blue)
 *     - Thin aluminium sled underneath
 *     - Radar retroreflector patches on trailing face
 */

const jscad = require('@jscad/modeling')
const { union }                               = jscad.booleans
const { cylinder, cuboid }                    = jscad.primitives
const { translate, rotateX, rotateY }         = jscad.transforms
const { colorize, colorNameToRgb }            = jscad.colors

const SCALE = 100

// ── track rail pair ───────────────────────────────────────────────────────────
// Each rail: thin tall rectangle; two rails separated by block width
function rails (length) {
  const rail = colorize(colorNameToRgb('dimgrey'),
    cuboid({ size: [SCALE * 0.15, length, SCALE * 0.3] })
  )
  return union(
    translate([-SCALE * 0.55, 0, 0], rail),
    translate([ SCALE * 0.55, 0, 0], rail)
  )
}

// ── coil station bracket (one of many along the track) ────────────────────────
function coilStation () {
  const bracket = colorize(colorNameToRgb('steelblue'),
    cuboid({ size: [SCALE * 1.8, SCALE * 0.3, SCALE * 0.6] })
  )
  return bracket
}

// ── capacitor bank building ───────────────────────────────────────────────────
function capacitorBank () {
  return colorize(colorNameToRgb('slategrey'),
    cuboid({ size: [SCALE * 4, SCALE * 8, SCALE * 3] })
  )
}

// ── solar array ───────────────────────────────────────────────────────────────
function solarArray () {
  const mast = colorize(colorNameToRgb('dimgrey'),
    cylinder({ radius: SCALE * 0.2, height: SCALE * 7, segments: 8 })
  )
  const panel = colorize(colorNameToRgb('midnightblue'),
    translate([0, 0, SCALE * 3.5],
      cuboid({ size: [SCALE * 10, SCALE * 4, SCALE * 0.2] })
    )
  )
  return union(mast, panel)
}

// ── angled launch ramp at exit end ────────────────────────────────────────────
function launchRamp () {
  return colorize(colorNameToRgb('grey'),
    rotateX(-Math.PI * 0.08,
      cuboid({ size: [SCALE * 2, SCALE * 6, SCALE * 0.4] })
    )
  )
}

// ── 1 m³ ice block ────────────────────────────────────────────────────────────
function iceBlock () {
  const block = colorize(colorNameToRgb('lightcyan'),
    cuboid({ size: [SCALE * 1, SCALE * 1, SCALE * 1] })
  )
  // Thin aluminium sled below
  const sled = colorize(colorNameToRgb('silver'),
    translate([0, 0, -SCALE * 0.6],
      cuboid({ size: [SCALE * 1.1, SCALE * 1.1, SCALE * 0.15] })
    )
  )
  // Radar retroreflectors (small squares on trailing face)
  const refl = colorize(colorNameToRgb('silver'),
    translate([0, -SCALE * 0.5, 0],
      cuboid({ size: [SCALE * 0.8, SCALE * 0.05, SCALE * 0.8] })
    )
  )
  return union(block, sled, refl)
}

function main (params) {
  const mode = (params && params.mode) || 'exterior'

  if (mode === 'payload') {
    // Close-up: ice block with sled on a short section of track
    const trackLen = SCALE * 5
    return union(
      rails(trackLen),
      iceBlock()
    )
  }

  // exterior: launcher head — short track section, coil stations, cap bank, solar, ramp
  const trackLen = SCALE * 20
  const track = rails(trackLen)

  // Coil stations at intervals along the track
  const coils = [-8, -4, 0, 4, 8].map(offset =>
    translate([0, offset * SCALE, SCALE * 0.4], coilStation())
  )

  // Capacitor bank alongside the track
  const capBank = translate([SCALE * 4.5, 0, SCALE * 1.5], capacitorBank())

  // Solar array behind the cap bank
  const solar = translate([SCALE * 4.5, -SCALE * 8, 0], solarArray())

  // Launch ramp at the forward end
  const ramp = translate([0, SCALE * 12, SCALE * 0.5], launchRamp())

  return union(track, ...coils, capBank, solar, ramp)
}

module.exports = { main }
