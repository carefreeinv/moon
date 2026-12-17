import { useMemo, useState } from 'react';
import { gateAltitudes, velocityProfile, phaseMasses } from './descent';
import {
  Calculator, CalcGrid, CalcPanel, RangeField, KpiGrid, Warnings, GraphPanel, SpecTable, Footnote,
} from '../Calculator';
import { fmt } from '../Calculator/format';
import styles from './styles.module.css';

function toSvgPoints(points, width, height, xPad, yPad) {
  const maxAlt = Math.max(...points.map((p) => p.alt), 1);
  const maxVel = Math.max(...points.map((p) => p.vel), 1);

  return points.map((p) => {
    const x = xPad + (p.alt / maxAlt) * (width - xPad * 2);
    const y = height - yPad - (p.vel / maxVel) * (height - yPad * 2);
    return { ...p, x, y, maxAlt, maxVel };
  });
}

export default function NoseDescentPlanner() {
  const [payloadMassT, setPayloadMassT] = useState(85);
  const [noseDryMassT, setNoseDryMassT] = useState(24);
  const [ispSec, setIspSec] = useState(355);
  const [reservePct, setReservePct] = useState(20);

  const [approachAltitudeKm, setApproachAltitudeKm] = useState(15);
  const [transitionAltitudeKm, setTransitionAltitudeKm] = useState(3);
  const [hoverAltitudeKm, setHoverAltitudeKm] = useState(0.6);
  const [initialVelocity, setInitialVelocity] = useState(1650);

  // Defaults chosen to touch down at about 0.5 m/s with gravity included.
  const [dvRetro, setDvRetro] = useState(1000);
  const [dvFlip, setDvFlip] = useState(125);
  const [dvTerminal, setDvTerminal] = useState(450);
  const [dvLateral, setDvLateral] = useState(95);

  const phaseRows = useMemo(
    () =>
      phaseMasses({
        dryMassKg: (payloadMassT + noseDryMassT) * 1000,
        ispSec,
        reservePct,
        phases: [
          { key: 'retro', label: 'Nose-first retro burn', dv: dvRetro },
          { key: 'flip', label: 'Attitude flip and settle', dv: dvFlip },
          { key: 'terminal', label: 'Base-first terminal braking', dv: dvTerminal },
          { key: 'lateral', label: 'Lateral trim and touchdown', dv: dvLateral },
        ],
      }),
    [payloadMassT, noseDryMassT, dvRetro, dvFlip, dvTerminal, dvLateral, reservePct, ispSec],
  );

  const gates = useMemo(
    () => gateAltitudes({ approachAltitudeKm, transitionAltitudeKm, hoverAltitudeKm }),
    [approachAltitudeKm, transitionAltitudeKm, hoverAltitudeKm],
  );

  const profile = useMemo(
    () => velocityProfile({ gates, initialVelocity, dvRetro, dvFlip, dvTerminal, dvLateral }),
    [gates, initialVelocity, dvRetro, dvFlip, dvTerminal, dvLateral],
  );
  const profilePoints = profile.points;

  const velocitySvg = useMemo(() => toSvgPoints(profilePoints, 760, 300, 58, 36), [profilePoints]);

  const massBars = useMemo(() => {
    const maxBurn = Math.max(...phaseRows.rows.map((r) => r.propBurn), 1);
    return phaseRows.rows.map((r) => ({
      ...r,
      widthPct: (r.propBurn / maxBurn) * 100,
    }));
  }, [phaseRows]);

  return (
    <Calculator
      title="Descent Profile Graphs and Mass Calculator"
      lead="Interactive planning model for heavy detachable nose descent. Tune mission assumptions, then review velocity profile and phase-by-phase propellant usage."
    >
      <CalcGrid>
        <CalcPanel title="Vehicle and propellant assumptions">
          <RangeField label="Payload mass (t)" min={40} max={160} value={payloadMassT} onChange={setPayloadMassT} unit=" t" />
          <RangeField label="Nose dry mass (t)" min={12} max={45} value={noseDryMassT} onChange={setNoseDryMassT} unit=" t" />
          <RangeField label="Engine Isp (s)" min={280} max={390} value={ispSec} onChange={setIspSec} unit=" s" />
          <RangeField label="Reserve margin (%)" min={5} max={40} value={reservePct} onChange={setReservePct} unit="%" />
        </CalcPanel>

        <CalcPanel title="Descent profile assumptions">
          <RangeField label="Release altitude (km)" min={8} max={30} step={0.5} value={approachAltitudeKm} onChange={setApproachAltitudeKm} unit=" km" digits={1} />
          <RangeField
            label="Flip transition altitude (km)"
            min={0.4}
            max={8}
            step={0.1}
            value={transitionAltitudeKm}
            onChange={setTransitionAltitudeKm}
            unit=" km"
            digits={1}
            shown={gates.transition}
            note={gates.adjusted.transition ? 'held below release' : undefined}
          />
          <RangeField
            label="Hover gate altitude (km)"
            min={0.05}
            max={2}
            step={0.05}
            value={hoverAltitudeKm}
            onChange={setHoverAltitudeKm}
            unit=" km"
            digits={2}
            shown={gates.hover}
            note={gates.adjusted.hover ? 'held below flip transition' : undefined}
          />
          <RangeField label="Initial approach velocity (m/s)" min={900} max={2100} step={10} value={initialVelocity} onChange={setInitialVelocity} unit=" m/s" />
        </CalcPanel>

        <CalcPanel title="Delta-v by phase">
          <RangeField label="Nose-first retro (m/s)" min={300} max={1300} step={10} value={dvRetro} onChange={setDvRetro} unit=" m/s" />
          <RangeField label="Flip and settle (m/s)" min={40} max={300} step={5} value={dvFlip} onChange={setDvFlip} unit=" m/s" />
          <RangeField label="Terminal braking (m/s)" min={120} max={700} step={10} value={dvTerminal} onChange={setDvTerminal} unit=" m/s" />
          <RangeField label="Lateral trim (m/s)" min={30} max={220} step={5} value={dvLateral} onChange={setDvLateral} unit=" m/s" />
        </CalcPanel>
      </CalcGrid>

      <KpiGrid
        items={[
          { title: 'Total dry mass', value: `${fmt(phaseRows.dryMassKg / 1000, 2)} t` },
          { title: 'Required wet mass', value: `${fmt(phaseRows.wetMassKg / 1000, 2)} t` },
          { title: 'Required propellant', value: `${fmt(phaseRows.propMassKg / 1000, 2)} t` },
          { title: 'Mass ratio (m0 / mf)', value: fmt(phaseRows.massRatio, 3) },
          { title: 'Total delta-v', value: `${fmt(phaseRows.dvTotal, 0)} m/s` },
          { title: 'Touchdown speed', value: `${fmt(profile.touchdownSpeed, 1)} m/s` },
          { title: 'Gravity loss (min.)', value: `${fmt(profile.gravityLoss, 0)} m/s` },
        ]}
      />

      <Warnings items={profile.warnings} />

      <CalcGrid variant="graphs">
        <GraphPanel title="Velocity profile vs altitude">
          <svg viewBox="0 0 760 300" className={styles.graph} role="img" aria-label="Velocity profile graph">
            <rect x="0" y="0" width="760" height="300" className={styles.graphBg} />
            <line x1="58" y1="264" x2="716" y2="264" className={styles.axis} />
            <line x1="58" y1="36" x2="58" y2="264" className={styles.axis} />
            <polyline
              points={velocitySvg.map((p) => `${p.x},${p.y}`).join(' ')}
              className={styles.pathLine}
            />
            {velocitySvg.map((p) => (
              <g key={p.label}>
                <circle cx={p.x} cy={p.y} r="4.5" className={styles.point} />
                <text x={p.x + 8} y={p.y - 8} className={styles.pointLabel}>{p.label}</text>
              </g>
            ))}
            <text x="350" y="292" className={styles.axisLabel}>Altitude (km)</text>
            <text x="9" y="24" className={styles.axisLabel}>Velocity (m/s)</text>
          </svg>
        </GraphPanel>

        <GraphPanel title="Propellant burn by phase">
          <div className={styles.barList}>
            {massBars.map((row) => (
              <div key={row.key} className={styles.barRow}>
                <div className={styles.barMeta}>
                  <span>{row.label}</span>
                  <span>{fmt(row.propBurn / 1000, 2)} t</span>
                </div>
                <div className={styles.barTrack}>
                  <div className={styles.barFill} style={{ width: `${row.widthPct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </GraphPanel>
      </CalcGrid>

      <SpecTable
        title="Mass timeline by phase"
        columns={[
          { key: 'label', label: 'Phase' },
          { key: 'dv', label: 'Delta-v (m/s)', format: (v) => fmt(v, 1) },
          { key: 'startMass', label: 'Start mass (t)', format: (v) => fmt(v / 1000, 3) },
          { key: 'endMass', label: 'End mass (t)', format: (v) => fmt(v / 1000, 3) },
          { key: 'propBurn', label: 'Propellant (t)', format: (v) => fmt(v / 1000, 3) },
        ]}
        rows={phaseRows.rows}
      />

      <Footnote>
        Model basis: ideal rocket equation with a fixed Isp and vacuum operation. Between gates the
        vehicle gains speed from lunar gravity (1.62 m/s²) over the altitude it loses, and each phase&apos;s
        delta-v is applied at its gate, so gravity loss is a lower bound. Stopping from release needs at
        least {fmt(profile.minimumDv, 0)} m/s. Use this as a planning envelope, then replace with engine
        maps, throttle limits, and guidance margins in detailed mission design.
      </Footnote>
    </Calculator>
  );
}
