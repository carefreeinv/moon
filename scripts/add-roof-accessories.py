#!/usr/bin/env python3
"""
Add rooftop deployable accessories to all 14 JSCAD modules.

After StarNose departs, the protected void releases each module's
specific rooftop equipment. This script adds a `roofAccessories()`
function to each module and appends it to the exteriorParts() return.

All accessories sit at or above Z_CROWN = ADAPTER_H + BODY_HEIGHT + ROOF_H
= 80 + 1800 + 250 = 2130 (roof cone apex), plus crown plate thickness:
Z_CROWN_TOP = 2155 (approximate base for accessories).

Run from repo root:  python3 scripts/add-roof-accessories.py
"""
import pathlib, re, sys

MODELS = pathlib.Path('site/static/models')

# Z_CROWN_TOP in JSCAD units (mm at 1:10 scale):
# ADAPTER_H(80) + BODY_HEIGHT(1800) + ROOF_H(250) + crownPlate(25) = 2155
Z = 2155   # base Z for all accessories in comments

# --------------------------------------------------------------------------
# Per-module roofAccessories() function bodies.
# Each string is inserted verbatim as the body of:
#   function roofAccessories () { <BODY> }
# Keep them compact; use only primitives/transforms already imported
# in each module (cylinder, cuboid, sphere, translate, rotateZ, rotate,
# union — all available in all 14 modules).
# --------------------------------------------------------------------------

# Shared Z anchor constant added to each module header:
ANCHOR_CONST = """
// Z coordinate of the crown plate top (base for rooftop accessories)
// = ADAPTER_H + BODY_HEIGHT + ROOF_H + 0.25*SCALE
const Z_CROWN   = 2155   // ~21.55 m above ground (real)
"""

# ── starbano — sanitation / waste processing ──────────────────────────────
STARBANO_ACC = """
  // Waste-gas vent stack — tall stainless pipe for off-gassing from
  // pyrolysis reactor; biogas (CO2/CH4) fed to fuel cell or vented safely.
  const ventMast = colorize([0.78, 0.80, 0.84, 1.0],
    translate([80, 0, Z_CROWN + 150],
      cylinder({ radius: 8, height: 300, segments: 8, center: [0,0,0] })))
  // Diffuser cap at pipe top — spreads vent plume horizontally
  const ventCap = colorize([0.65, 0.68, 0.72, 1.0],
    translate([80, 0, Z_CROWN + 302],
      cylinder({ radiusBottom: 25, radiusTop: 8, height: 25, segments: 12, center: [0,0,0] })))
  // Thermal radiator panel for waste-heat rejection (process heat from reactor)
  // Thin vertical panel, offset to one side of crown.
  const radPanel = colorize([0.45, 0.50, 0.60, 1.0],
    translate([-60, 0, Z_CROWN + 200],
      cuboid({ size: [8, 180, 400] })))
  return union(ventMast, ventCap, radPanel)
"""

# ── starcafe — food / cafeteria ───────────────────────────────────────────
STARCAFE_ACC = """
  // CO2 atmospheric sensor mast — monitors CO2 levels outside for ISRU
  // feed-forward (also serves as meteorological station).
  const sensorMast = colorize([0.80, 0.82, 0.85, 1.0],
    translate([0, 0, Z_CROWN + 200],
      cylinder({ radius: 6, height: 400, segments: 8, center: [0,0,0] })))
  const sensorHead = colorize([0.30, 0.55, 0.70, 1.0],
    translate([0, 0, Z_CROWN + 402],
      sphere({ radius: 25, segments: 12 })))
  // Cross-arm instrument cluster (anemometer, radiation meter, etc.)
  const armH = colorize([0.72, 0.74, 0.78, 1.0],
    translate([0, 0, Z_CROWN + 380],
      cylinder({ radius: 4, height: 120, segments: 6, center: [0,0,0] })))
  const armV = colorize([0.72, 0.74, 0.78, 1.0],
    rotate([0, Math.PI/2, 0],
      translate([0, 0, Z_CROWN + 380],
        cylinder({ radius: 4, height: 120, segments: 6, center: [0,0,0] }))))
  // Solar thermal collector panel — concentrates sunlight to supplement
  // cooking / food-processing heat load.
  const solarTherm = colorize([0.20, 0.22, 0.28, 1.0],
    translate([-70, 40, Z_CROWN + 180],
      cuboid({ size: [6, 160, 320] })))
  return union(sensorMast, sensorHead, armH, armV, solarTherm)
"""

# ── starcare — medical / clinic ───────────────────────────────────────────
STARCARE_ACC = """
  // Medical communications dish — high-bandwidth direct link for
  // teleconsultation, real-time vital-signs telemetry, and medevac comms.
  const dishMast = colorize([0.78, 0.80, 0.84, 1.0],
    translate([0, 0, Z_CROWN + 150],
      cylinder({ radius: 10, height: 300, segments: 8, center: [0,0,0] })))
  // Shallow parabolic dish: hull of small sphere (focus point) + wide disc
  const dishFocus = translate([0, 0, Z_CROWN + 310],
    sphere({ radius: 15, segments: 12 }))
  const dishRim   = translate([0, 0, Z_CROWN + 250],
    cylinder({ radius: 80, height: 10, segments: 24, center: [0,0,0] }))
  const dish = colorize([0.85, 0.88, 0.90, 1.0], hull(dishFocus, dishRim))
  // Emergency beacon strobe — high-intensity xenon lamp + omni antenna
  const beaconPole = colorize([0.90, 0.80, 0.20, 1.0],
    translate([90, 0, Z_CROWN + 50],
      cylinder({ radius: 7, height: 100, segments: 8, center: [0,0,0] })))
  const beaconLamp = colorize([1.00, 0.95, 0.50, 1.0],
    translate([90, 0, Z_CROWN + 105],
      sphere({ radius: 18, segments: 12 })))
  return union(dishMast, dish, beaconPole, beaconLamp)
"""

# ── stardata — data center / server farm ──────────────────────────────────
STARDATA_ACC = """
  // High-gain parabolic dish — primary uplink for bulk data transfer
  // (scientific telemetry, video, base-to-Earth backhaul).
  // Largest dish on the base; Stardata is the comms hub.
  const mastMain = colorize([0.72, 0.76, 0.80, 1.0],
    translate([0, 0, Z_CROWN + 200],
      cylinder({ radius: 12, height: 400, segments: 8, center: [0,0,0] })))
  const mainFocus = translate([0, 0, Z_CROWN + 470],
    sphere({ radius: 20, segments: 12 }))
  const mainRim   = translate([0, 0, Z_CROWN + 380],
    cylinder({ radius: 110, height: 12, segments: 32, center: [0,0,0] }))
  const mainDish  = colorize([0.88, 0.90, 0.92, 1.0], hull(mainFocus, mainRim))
  // Server heat-rejection radiator array — four slim panels at 90° intervals
  // (data centers produce the most waste heat of any module on the base).
  const radPanels = [0, 1, 2, 3].map(i => {
    const a = i * Math.PI / 2
    return colorize([0.40, 0.45, 0.55, 1.0],
      rotateZ(a,
        translate([0, -85, Z_CROWN + 250],
          cuboid({ size: [8, 12, 500] }))))
  })
  return union(mastMain, mainDish, ...radPanels)
"""

# ── stargarden — food production / greenhouse ─────────────────────────────
STARGARDEN_ACC = """
  // Full-spectrum solar concentrator — two parabolic mirrors that track the
  // sun and pipe concentrated light via fibre bundle into the grow decks.
  const concMastA = colorize([0.78, 0.82, 0.86, 1.0],
    translate([-60, 0, Z_CROWN + 120],
      cylinder({ radius: 9, height: 240, segments: 8, center: [0,0,0] })))
  const concFocA  = translate([-60, 0, Z_CROWN + 295],
    sphere({ radius: 14, segments: 10 }))
  const concRimA  = translate([-60, 0, Z_CROWN + 240],
    cylinder({ radius: 70, height: 10, segments: 20, center: [0,0,0] }))
  const concA     = colorize([0.90, 0.92, 0.88, 1.0], hull(concFocA, concRimA))

  const concMastB = colorize([0.78, 0.82, 0.86, 1.0],
    translate([ 60, 0, Z_CROWN + 120],
      cylinder({ radius: 9, height: 240, segments: 8, center: [0,0,0] })))
  const concFocB  = translate([ 60, 0, Z_CROWN + 295],
    sphere({ radius: 14, segments: 10 }))
  const concRimB  = translate([ 60, 0, Z_CROWN + 240],
    cylinder({ radius: 70, height: 10, segments: 20, center: [0,0,0] }))
  const concB     = colorize([0.90, 0.92, 0.88, 1.0], hull(concFocB, concRimB))

  // Weather / atmospheric station mast
  const wxMast = colorize([0.80, 0.82, 0.84, 1.0],
    translate([0, 0, Z_CROWN + 180],
      cylinder({ radius: 5, height: 360, segments: 8, center: [0,0,0] })))
  const wxHead = colorize([0.35, 0.60, 0.40, 1.0],
    translate([0, 0, Z_CROWN + 365],
      sphere({ radius: 22, segments: 12 })))
  return union(concMastA, concA, concMastB, concB, wxMast, wxHead)
"""

# ── stargym — fitness / exercise ──────────────────────────────────────────
STARGYM_ACC = """
  // Exercise air-exchange vent ducts — the gym produces the highest CO2 and
  // humidity output per square metre of any module; two large intake/exhaust
  // stacks with louvred diffuser caps.
  const ductA = colorize([0.72, 0.74, 0.78, 1.0],
    translate([-70, 0, Z_CROWN + 100],
      cylinder({ radius: 22, height: 200, segments: 10, center: [0,0,0] })))
  const capA  = colorize([0.60, 0.62, 0.68, 1.0],
    translate([-70, 0, Z_CROWN + 205],
      cylinder({ radiusBottom: 30, radiusTop: 22, height: 20, segments: 10, center: [0,0,0] })))
  const ductB = colorize([0.72, 0.74, 0.78, 1.0],
    translate([ 70, 0, Z_CROWN + 100],
      cylinder({ radius: 22, height: 200, segments: 10, center: [0,0,0] })))
  const capB  = colorize([0.60, 0.62, 0.68, 1.0],
    translate([ 70, 0, Z_CROWN + 205],
      cylinder({ radiusBottom: 30, radiusTop: 22, height: 20, segments: 10, center: [0,0,0] })))
  // Seismic monitoring post — the gym's impact floor (for plyometrics etc.)
  // makes it a useful reference for seismic baseline subtraction.
  const seisPost = colorize([0.82, 0.70, 0.30, 1.0],
    translate([0, 0, Z_CROWN + 50],
      cylinder({ radius: 6, height: 100, segments: 8, center: [0,0,0] })))
  const seisHead = colorize([0.75, 0.60, 0.25, 1.0],
    translate([0, 0, Z_CROWN + 106],
      sphere({ radius: 16, segments: 10 })))
  return union(ductA, capA, ductB, capB, seisPost, seisHead)
"""

# ── starhospital — medical centre ─────────────────────────────────────────
STARHOSPITAL_ACC = """
  // Medical relay dish — larger than Starcare's because Starhospital handles
  // real-time surgical teleconsultation and high-resolution imaging transfer.
  const mastH = colorize([0.78, 0.80, 0.85, 1.0],
    translate([0, 0, Z_CROWN + 180],
      cylinder({ radius: 11, height: 360, segments: 8, center: [0,0,0] })))
  const focH  = translate([0, 0, Z_CROWN + 430],
    sphere({ radius: 18, segments: 12 }))
  const rimH  = translate([0, 0, Z_CROWN + 360],
    cylinder({ radius: 95, height: 12, segments: 28, center: [0,0,0] }))
  const dishH = colorize([0.88, 0.90, 0.92, 1.0], hull(focH, rimH))
  // Medevac landing guidance — lidar ranging array + coloured marker lights
  // to guide an automated hopper to a precision landing at the hospital.
  const lidarMast = colorize([0.90, 0.80, 0.20, 1.0],
    translate([85, 0, Z_CROWN + 60],
      cylinder({ radius: 6, height: 120, segments: 8, center: [0,0,0] })))
  const lidarHead = colorize([0.20, 0.70, 0.90, 1.0],
    translate([85, 0, Z_CROWN + 128],
      sphere({ radius: 20, segments: 10 })))
  return union(mastH, dishH, lidarMast, lidarHead)
"""

# ── starlab — science laboratory ──────────────────────────────────────────
STARLAB_ACC = """
  // Optical telescope — for geological survey mapping, transient event
  // monitoring, and navigation star tracking.  Tube pivots on a single axis.
  const scopeTube = colorize([0.30, 0.32, 0.38, 1.0],
    translate([-40, 0, Z_CROWN + 250],
      cylinder({ radius: 18, height: 400, segments: 14, center: [0,0,0] })))
  const scopeFront = colorize([0.20, 0.22, 0.30, 1.0],
    translate([-40, 0, Z_CROWN + 455],
      cylinder({ radius: 20, height: 20, segments: 14, center: [0,0,0] })))
  const scopeMount = colorize([0.55, 0.58, 0.62, 1.0],
    translate([-40, 0, Z_CROWN + 55],
      cylinder({ radius: 28, height: 40, segments: 12, center: [0,0,0] })))

  // Spectrometer arm — extends radially from crown for unobstructed FOV.
  const specArm = colorize([0.65, 0.68, 0.72, 1.0],
    translate([40, 40, Z_CROWN + 80],
      cylinder({ radius: 10, height: 180, segments: 8, center: [0,0,0] })))
  const specHead = colorize([0.20, 0.40, 0.65, 1.0],
    translate([40, 40, Z_CROWN + 178],
      sphere({ radius: 22, segments: 12 })))

  // Weather / radiation station mast
  const wxMast = colorize([0.78, 0.80, 0.84, 1.0],
    translate([0, -80, Z_CROWN + 160],
      cylinder({ radius: 5, height: 320, segments: 8, center: [0,0,0] })))
  const wxHead = colorize([0.80, 0.35, 0.20, 1.0],
    translate([0, -80, Z_CROWN + 325],
      sphere({ radius: 18, segments: 10 })))
  return union(scopeTube, scopeFront, scopeMount, specArm, specHead, wxMast, wxHead)
"""

# ── staroffice — administration / operations centre ───────────────────────
STAROFFICE_ACC = """
  // Primary relay dish — Staroffice is the communication hub for the base;
  // this dish handles Earth uplink, inter-base relay, and deep-space timing.
  const mastMain = colorize([0.72, 0.76, 0.80, 1.0],
    translate([0, 0, Z_CROWN + 220],
      cylinder({ radius: 13, height: 440, segments: 8, center: [0,0,0] })))
  const mainFoc  = translate([0, 0, Z_CROWN + 510],
    sphere({ radius: 22, segments: 12 }))
  const mainRim  = translate([0, 0, Z_CROWN + 420],
    cylinder({ radius: 100, height: 14, segments: 32, center: [0,0,0] }))
  const mainDish = colorize([0.88, 0.90, 0.93, 1.0], hull(mainFoc, mainRim))

  // Antenna farm — four short whip antennas for VHF/UHF local comms
  const whips = [0, 1, 2, 3].map(i => {
    const a = i * Math.PI / 2
    const wx = 85 * Math.cos(a)
    const wy = 85 * Math.sin(a)
    return colorize([0.78, 0.80, 0.84, 1.0],
      translate([wx, wy, Z_CROWN + 60],
        cylinder({ radius: 3, height: 180, segments: 6, center: [0,0,0] })))
  })
  return union(mastMain, mainDish, ...whips)
"""

# ── starstudio — creative / studio space ──────────────────────────────────
STARSTUDIO_ACC = """
  // Observation crown ring — a low ring of viewports mounted around the
  // exterior of the crown plate, giving the studio unobstructed sky views
  // for artists, photographers, and virtual-reality capture.
  const crownRing = colorize([0.40, 0.44, 0.55, 1.0],
    subtract(
      cylinder({ radius: 130, height: 80, segments: 32, center: [0, 0, Z_CROWN + 40] }),
      cylinder({ radius: 90,  height: 90, segments: 32, center: [0, 0, Z_CROWN + 40] })
    ))
  // Broadcast relay dish — media production needs real-time uplink for
  // live transmissions, VR stream uploads, and Earth-side distribution.
  const castMast = colorize([0.78, 0.80, 0.84, 1.0],
    translate([0, 0, Z_CROWN + 130],
      cylinder({ radius: 9, height: 260, segments: 8, center: [0,0,0] })))
  const castFoc  = translate([0, 0, Z_CROWN + 330],
    sphere({ radius: 16, segments: 10 }))
  const castRim  = translate([0, 0, Z_CROWN + 270],
    cylinder({ radius: 75, height: 10, segments: 24, center: [0,0,0] }))
  const castDish = colorize([0.88, 0.90, 0.92, 1.0], hull(castFoc, castRim))
  return union(crownRing, castMast, castDish)
"""

# ── startheater — entertainment ───────────────────────────────────────────
STARTHEATER_ACC = """
  // External lighting mast — theatrical exterior lighting and projection
  // marker for outdoor screenings / events in suits on the regolith apron.
  const lightMast = colorize([0.80, 0.82, 0.86, 1.0],
    translate([0, 0, Z_CROWN + 160],
      cylinder({ radius: 8, height: 320, segments: 8, center: [0,0,0] })))
  // Three light fixtures on cross-arm at top
  const armH = colorize([0.72, 0.74, 0.78, 1.0],
    translate([0, 0, Z_CROWN + 322],
      cuboid({ size: [160, 10, 10] })))
  const lampA = colorize([1.00, 0.90, 0.60, 1.0],
    translate([-70, 0, Z_CROWN + 330],
      sphere({ radius: 14, segments: 10 })))
  const lampB = colorize([1.00, 0.90, 0.60, 1.0],
    translate([  0, 0, Z_CROWN + 335],
      sphere({ radius: 14, segments: 10 })))
  const lampC = colorize([1.00, 0.90, 0.60, 1.0],
    translate([ 70, 0, Z_CROWN + 330],
      sphere({ radius: 14, segments: 10 })))
  // Small comms stub for streaming the show feed off-base
  const stub = colorize([0.78, 0.80, 0.84, 1.0],
    translate([85, 0, Z_CROWN + 50],
      cylinder({ radius: 4, height: 100, segments: 6, center: [0,0,0] })))
  return union(lightMast, armH, lampA, lampB, lampC, stub)
"""

# ── starwash — laundry / water processing ─────────────────────────────────
STARWASH_ACC = """
  // Heat exchanger fin array — laundry produces substantial waste heat from
  // hot water, dryers, and water recovery distillation; the largest thermal
  // radiator assembly on a domestic module.
  const fins = [0, 1, 2, 3].map(i => {
    const a = i * Math.PI / 2
    return colorize([0.45, 0.50, 0.60, 1.0],
      rotateZ(a,
        translate([0, -80, Z_CROWN + 250],
          cuboid({ size: [8, 12, 500] }))))
  })
  // Water-vapour recovery vent — laundry exhaust stream processed for
  // water reclaim; residual vapour exits through a condenser stack.
  const vaporVent = colorize([0.80, 0.84, 0.88, 1.0],
    translate([0, 0, Z_CROWN + 90],
      cylinder({ radius: 20, height: 180, segments: 10, center: [0,0,0] })))
  const vaporCap  = colorize([0.65, 0.70, 0.76, 1.0],
    translate([0, 0, Z_CROWN + 185],
      cylinder({ radiusBottom: 30, radiusTop: 18, height: 25, segments: 12, center: [0,0,0] })))
  return union(...fins, vaporVent, vaporCap)
"""

# ── starworkshop — workshop / fabrication ─────────────────────────────────
STARWORKSHOP_ACC = """
  // Crane/hoist mast — extends above the crown so the workshop can lift
  // heavy components onto the roof for external assembly, inspection, or
  // staging before transport.  Folding jib arm shown in upright position.
  const craneMast = colorize([0.55, 0.58, 0.62, 1.0],
    translate([-50, 0, Z_CROWN + 200],
      cylinder({ radius: 15, height: 400, segments: 8, center: [0,0,0] })))
  const jibArm = colorize([0.60, 0.63, 0.67, 1.0],
    translate([-50, 0, Z_CROWN + 402],
      rotate([0, Math.PI/4, 0],
        cylinder({ radius: 8, height: 250, segments: 8, center: [0,0,0] }))))
  const hookBlock = colorize([0.40, 0.42, 0.48, 1.0],
    translate([50, 0, Z_CROWN + 430],
      sphere({ radius: 18, segments: 10 })))

  // Work-light mast — floods the immediate roof area for night-shift
  // external maintenance operations.
  const lightMast = colorize([0.80, 0.82, 0.86, 1.0],
    translate([60, 0, Z_CROWN + 120],
      cylinder({ radius: 6, height: 240, segments: 8, center: [0,0,0] })))
  const lightHead = colorize([1.00, 0.92, 0.70, 1.0],
    translate([60, 0, Z_CROWN + 248],
      sphere({ radius: 20, segments: 10 })))
  return union(craneMast, jibArm, hookBlock, lightMast, lightHead)
"""

# ── starlox — LOX storage ─────────────────────────────────────────────────
STARLOX_ACC = """
  // Pressure-relief manifold — cryogenic storage tanks must vent boil-off
  // safely; four pipes cluster around the crown with upward-facing diffusers.
  const reliefPipes = [0, 1, 2, 3].map(i => {
    const a = i * Math.PI / 2
    const px = 70 * Math.cos(a)
    const py = 70 * Math.sin(a)
    const pipe = colorize([0.72, 0.76, 0.82, 1.0],
      translate([px, py, Z_CROWN + 100],
        cylinder({ radius: 10, height: 200, segments: 8, center: [0,0,0] })))
    const cap  = colorize([0.55, 0.60, 0.68, 1.0],
      translate([px, py, Z_CROWN + 206],
        cylinder({ radiusBottom: 18, radiusTop: 8, height: 20, segments: 8, center: [0,0,0] })))
    return union(pipe, cap)
  })
  // Cryo boil-off vent stack — main central vent for larger pressure events
  const mainVent = colorize([0.78, 0.82, 0.88, 1.0],
    translate([0, 0, Z_CROWN + 150],
      cylinder({ radius: 18, height: 300, segments: 10, center: [0,0,0] })))
  const mainCap  = colorize([0.60, 0.65, 0.72, 1.0],
    translate([0, 0, Z_CROWN + 308],
      cylinder({ radiusBottom: 32, radiusTop: 14, height: 30, segments: 12, center: [0,0,0] })))
  return union(...reliefPipes, mainVent, mainCap)
"""

# ── starhome — habitat module ─────────────────────────────────────────────
# starhome uses habitatParts() not exteriorParts(); we patch that separately.
STARHOME_ACC = """
  // General habitat comms mast — crew personal communications,
  // base-internal announcements, and residential Wi-Fi relay node.
  const commsMast = colorize([0.80, 0.82, 0.86, 1.0],
    translate([0, 0, Z_CROWN + 120],
      cylinder({ radius: 7, height: 240, segments: 8, center: [0,0,0] })))
  const commsHead = colorize([0.30, 0.50, 0.80, 1.0],
    translate([0, 0, Z_CROWN + 248],
      sphere({ radius: 20, segments: 12 })))
  // Cross-dipole VHF antenna for EVA suit comms (short-range)
  const dipoleH = colorize([0.75, 0.78, 0.82, 1.0],
    translate([0, 0, Z_CROWN + 230],
      cuboid({ size: [120, 6, 6] })))
  const dipoleV = colorize([0.75, 0.78, 0.82, 1.0],
    translate([0, 0, Z_CROWN + 230],
      cuboid({ size: [6, 120, 6] })))
  // Meteorite impact sensor disc — thin ring around crown to detect micro-impacts
  const impactRing = colorize([0.35, 0.38, 0.45, 1.0],
    subtract(
      cylinder({ radius: 140, height: 15, segments: 32, center: [0, 0, Z_CROWN + 10] }),
      cylinder({ radius: 100, height: 20, segments: 32, center: [0, 0, Z_CROWN + 10] })
    ))
  return union(commsMast, commsHead, dipoleH, dipoleV, impactRing)
"""

# --------------------------------------------------------------------------
# Module configs
# --------------------------------------------------------------------------
MODULES = {
    # single-line exteriorParts: return [habitatShell(), baseAdapter(), windows()]
    'starbano':    { 'acc': STARBANO_ACC,    'ext_pattern': 'single' },
    'starcare':    { 'acc': STARCARE_ACC,    'ext_pattern': 'single' },
    'stardata':    { 'acc': STARDATA_ACC,    'ext_pattern': 'single' },
    'stargym':     { 'acc': STARGYM_ACC,     'ext_pattern': 'single' },
    'starhospital':{ 'acc': STARHOSPITAL_ACC,'ext_pattern': 'single' },
    'starlab':     { 'acc': STARLAB_ACC,     'ext_pattern': 'single' },
    'startheater': { 'acc': STARTHEATER_ACC, 'ext_pattern': 'single' },
    'starwash':    { 'acc': STARWASH_ACC,    'ext_pattern': 'single' },
    'starworkshop':{ 'acc': STARWORKSHOP_ACC,'ext_pattern': 'single' },
    # multi-line exteriorParts / habitatParts: windows(), is last item before ]
    'starcafe':    { 'acc': STARCAFE_ACC,    'ext_pattern': 'multi' },
    'starhome':    { 'acc': STARHOME_ACC,    'ext_pattern': 'multi' },
    'staroffice':  { 'acc': STAROFFICE_ACC,  'ext_pattern': 'multi' },
    'starstudio':  { 'acc': STARSTUDIO_ACC,  'ext_pattern': 'multi' },
    # stargarden: sharedNonHullParts → return [baseAdapter(), windows()]
    'stargarden':  { 'acc': STARGARDEN_ACC,  'ext_pattern': 'garden' },
    # starlox: return [habitatShell(), baseAdapter(), mliBands()]
    'starlox':     { 'acc': STARLOX_ACC,     'ext_pattern': 'lox' },
}

# --------------------------------------------------------------------------
# Patterns that identify where exteriorParts() ends in each module type
# --------------------------------------------------------------------------

def patch_module(module, cfg):
    fpath = MODELS / f'{module}.jscad.js'
    if not fpath.exists():
        print(f'  SKIP (not found): {module}')
        return

    src = fpath.read_text()
    original = src

    # 1. Insert Z_CROWN constant after the last 'const …= …* SCALE' line
    #    in the top-level constants block.  We look for the last occurrence
    #    of a line matching "const <CAPS_WORD> = … * SCALE" then insert after.
    #    This is robust across all 16 module layouts.
    if 'const Z_CROWN' not in src:
        # Find the last constant of the form `const SOMETHING = n * SCALE`
        matches = list(re.finditer(r'(const [A-Z_]+ \s*= [\d.]+\s*\*\s*SCALE[^\n]*)\n', src))
        if matches:
            last = matches[-1]
            insert_pos = last.end()
            src = src[:insert_pos] + ANCHOR_CONST + src[insert_pos:]

    # 2. Insert roofAccessories() function before the module's main() function
    func_body = f"\nfunction roofAccessories () {{{cfg['acc']}}}\n"
    if 'function roofAccessories' not in src:
        main_match = re.search(r'\nfunction main\s*\(', src)
        if main_match:
            src = src[:main_match.start()] + func_body + src[main_match.start():]

    # 3. Add roofAccessories() to the appropriate assembly return statement
    pat = cfg['ext_pattern']

    if pat == 'single':
        old = 'return [habitatShell(), baseAdapter(), windows()]'
        new = 'return [habitatShell(), baseAdapter(), windows(), roofAccessories()]'
        if old in src:
            src = src.replace(old, new, 1)

    elif pat == 'multi':
        # Multi-line return — windows() is the last item before the closing bracket.
        # Covers starcafe, staroffice, starstudio, and starhome (habitatParts).
        old = '    windows(),\n  ]'
        new = '    windows(),\n    roofAccessories(),\n  ]'
        if old in src:
            src = src.replace(old, new, 1)

    elif pat == 'garden':
        # stargarden uses sharedNonHullParts → return [baseAdapter(), windows()]
        old = 'return [baseAdapter(), windows()]'
        new = 'return [baseAdapter(), windows(), roofAccessories()]'
        if old in src:
            src = src.replace(old, new, 1)

    elif pat == 'lox':
        # starlox: return [habitatShell(), baseAdapter(), mliBands()]
        old = 'return [habitatShell(), baseAdapter(), mliBands()]'
        new = 'return [habitatShell(), baseAdapter(), mliBands(), roofAccessories()]'
        if old in src:
            src = src.replace(old, new, 1)

    if src == original:
        print(f'  unchanged: {module} (check manually)')
    else:
        fpath.write_text(src)
        print(f'  patched:   {module}')


def main():
    import os
    os.chdir(pathlib.Path(__file__).parent.parent)
    print('Adding rooftop accessories to JSCAD modules…')
    for mod, cfg in MODULES.items():
        patch_module(mod, cfg)
    print('Done.')


if __name__ == '__main__':
    main()
