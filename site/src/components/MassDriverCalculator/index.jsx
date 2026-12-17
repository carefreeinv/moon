import { useMemo, useState } from 'react';
import { massDriver, ICE_FAILURE_PA, MIN_MARGIN } from './driver';
import {
  Calculator, CalcGrid, CalcPanel, RangeField, KpiGrid, Warnings, Footnote,
} from '../Calculator';
import { fmt } from '../Calculator/format';

export default function MassDriverCalculator() {
  const [exitVelocity, setExitVelocity] = useState(1750);
  const [trackM, setTrackM] = useState(2000);
  const [blockMassT, setBlockMassT] = useState(1);
  const [powerKw, setPowerKw] = useState(500);
  const [efficiencyPct, setEfficiencyPct] = useState(100);
  const [blockHeightM, setBlockHeightM] = useState(1);

  const r = useMemo(
    () => massDriver({ exitVelocity, trackM, blockMassT, powerKw, efficiencyPct, blockHeightM }),
    [exitVelocity, trackM, blockMassT, powerKw, efficiencyPct, blockHeightM],
  );

  return (
    <Calculator
      title="Mass Driver Calculator"
      lead="Change the track and the power supply to see acceleration, shot time, recharge time and how much water Starcannon delivers."
    >
      <CalcGrid>
        <CalcPanel title="Track and block">
          <RangeField label="Exit velocity (m/s)" min={1000} max={2400} step={10} value={exitVelocity} onChange={setExitVelocity} unit=" m/s" />
          <RangeField label="Track length (m)" min={500} max={6000} step={50} value={trackM} onChange={setTrackM} unit=" m" />
          <RangeField label="Block mass (t)" min={0.2} max={5} step={0.1} value={blockMassT} onChange={setBlockMassT} unit=" t" digits={1} />
          <RangeField label="Block height (m)" min={0.3} max={2} step={0.1} value={blockHeightM} onChange={setBlockHeightM} unit=" m" digits={1} />
        </CalcPanel>

        <CalcPanel title="Power supply">
          <RangeField label="Array power (kW)" min={100} max={2000} step={50} value={powerKw} onChange={setPowerKw} unit=" kW" />
          <RangeField label="Conversion efficiency (%)" min={30} max={100} step={1} value={efficiencyPct} onChange={setEfficiencyPct} unit="%" />
        </CalcPanel>
      </CalcGrid>

      <KpiGrid
        items={[
          { title: 'Acceleration', value: `${fmt(r.accel, 0)} m/s² (${fmt(r.accelG, 1)} g)` },
          { title: 'Time on track', value: `${fmt(r.shotSec, 2)} s` },
          { title: 'Energy per shot', value: `${fmt(r.energyJ / 1e9, 2)} GJ` },
          { title: 'Recharge time', value: `${fmt(r.chargeMin, 0)} min` },
          { title: 'Shots per day', value: fmt(r.shotsDay, 0) },
          { title: 'Water per day', value: `${fmt(r.waterDayT, 0)} t` },
          { title: 'Water per year', value: `${Math.round(r.waterYearT).toLocaleString('en-US')} t` },
          { title: 'Block stress', value: `${fmt(r.stressPa / 1e6, 2)} MPa` },
          {
            title: `Margin to ice failure (${fmt(ICE_FAILURE_PA / 1e6, 0)} MPa)`,
            value: `${fmt(r.margin, 0)}x`,
            warn: r.margin < MIN_MARGIN,
          },
        ]}
      />

      <Warnings items={r.warnings} />

      <Footnote>
        Model basis: constant acceleration from rest (a = v²/2L, t = 2L/v), which is an average;
        a real track profile peaks higher. Efficiency defaults to 100% to match the module tables above;
        the page does not state one, so treat lower values as an assumption. Stress is density
        (1,000 kg/m³, the page&apos;s 1 t in 1 m³) × acceleration × block height. Shots per day counts whole
        shots. The page quotes about 76 G peak acceleration as published; this calculator&apos;s own
        average at the same inputs is shown above.
      </Footnote>
    </Calculator>
  );
}
