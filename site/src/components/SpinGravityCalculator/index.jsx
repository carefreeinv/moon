import { useMemo, useState } from 'react';
import { spinModel, G_MOON, G0, MARS_G, COMFORT_RPM } from './spin';
import {
  Calculator, CalcGrid, CalcPanel, RangeField, KpiGrid, Warnings, Footnote,
} from '../Calculator';
import { fmt } from '../Calculator/format';
import styles from './styles.module.css';

const PRESETS = [
  { key: 'starspin', label: 'Starspin', radiusM: 47, rpm: 4 },
  { key: 'starcarousel', label: 'Starcarousel', radiusM: 47, rpm: 4 },
];

const COMFORT_TEXT = {
  below: `below the ${COMFORT_RPM.min}-${COMFORT_RPM.max} RPM rule of thumb`,
  within: `within the ${COMFORT_RPM.min}-${COMFORT_RPM.max} RPM rule of thumb`,
  above: `above the ${COMFORT_RPM.min}-${COMFORT_RPM.max} RPM rule of thumb`,
};

export default function SpinGravityCalculator() {
  const [radiusM, setRadiusM] = useState(47);
  const [rpm, setRpm] = useState(4);
  const [gLocal, setGLocal] = useState(G_MOON);
  const [headSpeed, setHeadSpeed] = useState(1);
  const [heightM, setHeightM] = useState(1.8);

  const m = useMemo(
    () => spinModel({ radiusM, rpm, gLocal, headSpeed, heightM }),
    [radiusM, rpm, gLocal, headSpeed, heightM],
  );

  const applyPreset = (p) => {
    setRadiusM(p.radiusM);
    setRpm(p.rpm);
  };

  const warnings = [];
  if (m.comfort === 'above') {
    warnings.push(`${fmt(rpm, 1)} RPM is above the ${COMFORT_RPM.max} RPM rule of thumb; expect more head-movement discomfort.`);
  }

  return (
    <Calculator
      title="Spin Gravity Calculator"
      lead="Change the arm radius and rotation rate to see the gravity at the floor, the Coriolis effect, the head-to-foot gradient and the RPM needed for a target gravity."
    >
      <div className={styles.presets} role="group" aria-label="Presets">
        {PRESETS.map((p) => (
          <button
            key={p.key}
            type="button"
            className={styles.preset}
            aria-pressed={radiusM === p.radiusM && rpm === p.rpm}
            onClick={() => applyPreset(p)}
          >
            {p.label} ({p.radiusM} m, {p.rpm} RPM)
          </button>
        ))}
      </div>

      <CalcGrid>
        <CalcPanel title="Rotation">
          <RangeField label="Arm radius (m)" min={5} max={150} step={1} value={radiusM} onChange={setRadiusM} unit=" m" />
          <RangeField label="Rotation rate (RPM)" min={0.5} max={8} step={0.1} value={rpm} onChange={setRpm} unit=" RPM" digits={1} />
        </CalcPanel>
        <CalcPanel title="Surroundings and occupant">
          <RangeField label="Local gravity (m/s²)" min={0} max={9.81} step={0.01} value={gLocal} onChange={setGLocal} unit=" m/s²" digits={2} />
          <RangeField label="Head movement speed (m/s)" min={0.1} max={3} step={0.1} value={headSpeed} onChange={setHeadSpeed} unit=" m/s" digits={1} />
          <RangeField label="Body height (m)" min={1.4} max={2.1} step={0.05} value={heightM} onChange={setHeightM} unit=" m" digits={2} />
        </CalcPanel>
      </CalcGrid>

      <KpiGrid
        items={[
          { title: 'Centripetal acceleration', value: `${fmt(m.centripetal, 2)} m/s² (${fmt(m.centripetalG, 2)} g)` },
          { title: 'Resultant gravity', value: `${fmt(m.resultant.total, 2)} m/s² (${fmt(m.resultantG, 2)} g)` },
          { title: 'Tilt from floor normal', value: `${fmt(m.resultant.tiltFromFloorNormalDeg, 1)}°` },
          { title: 'Tilt from vertical', value: `${fmt(m.resultant.tiltFromVerticalDeg, 1)}°` },
          { title: 'Coriolis acceleration', value: `${fmt(m.coriolis, 2)} m/s²` },
          { title: 'Head-to-foot gradient', value: `${fmt(m.gradient.delta, 2)} m/s² (${fmt(m.gradient.percent, 1)}%)` },
          { title: 'RPM for 1 g', value: `${fmt(m.rpmFor1g, 2)} RPM` },
          { title: `RPM for ${MARS_G} g (Mars)`, value: `${fmt(m.rpmForMars, 2)} RPM` },
        ]}
      />

      <Warnings items={warnings} />

      <Footnote>
        Comfort: {fmt(rpm, 1)} RPM is {COMFORT_TEXT[m.comfort]}. That range is a common guideline, not a
        standard, and sources differ. Formulas: the rate in rad/s is RPM × 2π / 60. Centripetal acceleration
        is that rate squared times the radius, pointing along the arm into the floor. Resultant gravity is
        the vector sum of the centripetal acceleration and local gravity, which are at right angles, so it is
        the square root of the sum of their squares, not the plain sum; the tilt from the floor normal is the
        angle whose tangent is local gravity over centripetal acceleration, and a freely hanging gondola
        swings out from vertical by the angle whose tangent is centripetal acceleration over local gravity.
        Coriolis acceleration is twice the rate times the head speed. The head-to-foot gradient is the
        centripetal acceleration at the feet minus that at the head, which is the body height nearer the
        axis, so it is the rate squared times the height. RPM for a target is the rate at which the resultant
        gravity equals the target ({fmt(G0, 2)} m/s² for 1 g), solved for the centripetal part as the square
        root of target squared minus local gravity squared.
      </Footnote>
    </Calculator>
  );
}
