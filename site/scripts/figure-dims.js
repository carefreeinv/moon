// Every real length used by the figures, in metres. `model` names the constant
// in static/models that holds the same number (tests keep the two in step);
// entries without it come from the module's page.
'use strict';

const m = (value, model) => ({ value, model });

module.exports = {
  tubeOuterR: m(1.85, ['startube', 'TUBE_OR']),
  tubeWall: m(0.08, ['startube', 'TUBE_WALL']),
  tubeGroundGap: m(0.8),
  linerW: m(2.4, ['startube', 'LIN_W']),
  linerH: m(2.2, ['startube', 'LIN_H']),
  linerT: m(0.04, ['startube', 'LIN_T']),
  bundleR: m(0.09, ['startube', 'BUN_R']),
  footR: m(0.22, ['startube', 'PAD_R']),
  collarLen: m(0.6, ['startube', 'COL_LEN']),
  collarStroke: m(2.5, ['startube', 'COL_EXT']),
  pinCircleR: m(1.93, ['startube', 'PIN_R']),
  pinR: m(0.04, ['startube', 'PIN_DR']),

  moduleR: m(4.5, ['starburrow', 'BODY_R']),
  moduleWall: m(0.15, ['starburrow', 'BODY_W']),

  burrowH: m(18, ['starburrow', 'BODY_H']),
  burrowCollarH: m(1.5, ['starburrow', 'COLLAR_H']),
  burrowCoreR: m(2.0, ['starburrow', 'CENT_R']),
  burrowGallery: m(4.0, ['starburrow', 'GALLERY_H']),
  burrowDockR: m(1.2, ['starburrow', 'DOCK_R']),
  burrowDockL: m(0.8, ['starburrow', 'DOCK_L']),

  gardenJacket: m(0.3),

  doorW: m(5.5, ['stargarage', 'DOOR_W']),
  doorH: m(4.0, ['stargarage', 'DOOR_H']),
  padW: m(1.5, ['stargarage', 'PAD_W']),
  padL: m(2.5, ['stargarage', 'PAD_L']),

  capsuleBaseR: m(1.85, ['starevac', 'CAPS_BASE_R']),
  capsuleTopR: m(0.95, ['starevac', 'CAPS_TOP_R']),
  capsuleH: m(3.2, ['starevac', 'CAPS_H']),
  noseH: m(1.5, ['starevac', 'NOSE_CONE_H']),
  heatShieldH: m(0.25, ['starevac', 'HEAT_SHIELD_H']),
  spmR: m(2.0, ['starevac', 'SPM_R']),
  spmH: m(3.5, ['starevac', 'SPM_H']),
  interH: m(0.5, ['starevac', 'INTER_H']),
  engineR: m(0.35, ['starevac', 'SPM_ENG_R']),
  engineH: m(0.9, ['starevac', 'SPM_ENG_H']),
  panelW: m(0.4, ['starevac', 'SPM_PANEL_W']),
  panelH: m(1.5, ['starevac', 'SPM_PANEL_H']),
  mountBaseR: m(4.5, ['starevac', 'MOUNT_BASE_R']),
  mountBaseH: m(0.8, ['starevac', 'MOUNT_BASE_H']),
  mountH: m(4.0, ['starevac', 'MOUNT_H']),

  quiverL: m(18, ['starquiver', 'BUNDLE_H']),
  quiverBaseH: m(0.8, ['starquiver', 'BASE_Z']),
  quiverFrameR: m(4.25, ['starquiver', 'FRAME_R_OUT']),
  quiverCentreR: m(0.9, ['starquiver', 'R_CTR']),
  quiverMidR: m(0.55, ['starquiver', 'R_MED']),
  quiverMidRing: m(2.0, ['starquiver', 'RING_MED']),
  quiverSmallR: m(0.35, ['starquiver', 'R_SML']),
  quiverSmallRing: m(3.7, ['starquiver', 'RING_SML']),

  apertureD: m(10),
  throatD: m(2),
  bermT: m(2),
  exoApothem: m(5.2),
  exoSpacing: m(10.4),
  ringR: m(20.8),
  homeOuterR: m(4.5),
};
