import { useMemo, useState } from 'react';
import styles from './styles.module.css';

const G0 = 9.80665;

function fmt(value, digits = 2) {
  return Number(value).toFixed(digits);
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function buildVelocityProfile({
  approachAltitudeKm,
  transitionAltitudeKm,
  hoverAltitudeKm,
  initialVelocity,
  dvRetro,
  dvFlip,
  dvTerminal,
  dvLateral,
}) {
  const v1 = clamp(initialVelocity - dvRetro, 40, initialVelocity);
  const v2 = clamp(v1 - dvFlip, 25, v1);
  const v3 = clamp(v2 - dvTerminal, 8, v2);
  const v4 = clamp(v3 - dvLateral, 1, v3);

  return [
    { label: 'Release', alt: approachAltitudeKm, vel: initialVelocity },
    { label: 'Retro complete', alt: transitionAltitudeKm, vel: v1 },
    { label: 'Flip complete', alt: hoverAltitudeKm, vel: v2 },
    { label: 'Terminal brake', alt: 0.08, vel: v3 },
    { label: 'Touchdown', alt: 0.0, vel: v4 },
  ];
}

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

  const [dvRetro, setDvRetro] = useState(950);
  const [dvFlip, setDvFlip] = useState(120);
  const [dvTerminal, setDvTerminal] = useState(420);
  const [dvLateral, setDvLateral] = useState(110);

  const phaseRows = useMemo(() => {
    const dryMassKg = (payloadMassT + noseDryMassT) * 1000;
    const basePhases = [
      { key: 'retro', label: 'Nose-first retro burn', dv: dvRetro },
      { key: 'flip', label: 'Attitude flip and settle', dv: dvFlip },
      { key: 'terminal', label: 'Base-first terminal braking', dv: dvTerminal },
      { key: 'lateral', label: 'Lateral trim and touchdown', dv: dvLateral },
    ];
    const dvNominal = basePhases.reduce((sum, p) => sum + p.dv, 0);
    const dvReserve = dvNominal * (reservePct / 100);
    const phases = [...basePhases, { key: 'reserve', label: 'Operational reserve', dv: dvReserve }];

    let startMass = dryMassKg * Math.exp((dvNominal + dvReserve) / (ispSec * G0));

    const rows = phases.map((phase) => {
      const endMass = startMass / Math.exp(phase.dv / (ispSec * G0));
      const propBurn = startMass - endMass;
      const row = {
        ...phase,
        startMass,
        endMass,
        propBurn,
      };
      startMass = endMass;
      return row;
    });

    const wetMassKg = rows[0]?.startMass ?? dryMassKg;
    const propMassKg = wetMassKg - dryMassKg;
    const massRatio = wetMassKg / dryMassKg;

    return {
      rows,
      dryMassKg,
      wetMassKg,
      propMassKg,
      massRatio,
      dvNominal,
      dvReserve,
      dvTotal: dvNominal + dvReserve,
    };
  }, [payloadMassT, noseDryMassT, dvRetro, dvFlip, dvTerminal, dvLateral, reservePct, ispSec]);

  const profilePoints = useMemo(() => {
    const safeTransition = clamp(transitionAltitudeKm, 0.2, approachAltitudeKm - 0.2);
    const safeHover = clamp(hoverAltitudeKm, 0.05, safeTransition - 0.05);

    return buildVelocityProfile({
      approachAltitudeKm,
      transitionAltitudeKm: safeTransition,
      hoverAltitudeKm: safeHover,
      initialVelocity,
      dvRetro,
      dvFlip,
      dvTerminal,
      dvLateral,
    });
  }, [approachAltitudeKm, transitionAltitudeKm, hoverAltitudeKm, initialVelocity, dvRetro, dvFlip, dvTerminal, dvLateral]);

  const velocitySvg = useMemo(() => toSvgPoints(profilePoints, 760, 300, 58, 36), [profilePoints]);

  const massBars = useMemo(() => {
    const maxBurn = Math.max(...phaseRows.rows.map((r) => r.propBurn), 1);
    return phaseRows.rows.map((r) => ({
      ...r,
      widthPct: (r.propBurn / maxBurn) * 100,
    }));
  }, [phaseRows]);

  return (
    <section className={styles.wrapper}>
      <h2>Descent Profile Graphs and Mass Calculator</h2>
      <p className={styles.lead}>
        Interactive planning model for heavy detachable nose descent. Tune mission assumptions, then review
        velocity profile and phase-by-phase propellant usage.
      </p>

      <div className={styles.grid}>
        <div className={styles.panel}>
          <h3>Vehicle and propellant assumptions</h3>

          <label>
            Payload mass (t)
            <input type="range" min="40" max="160" step="1" value={payloadMassT} onChange={(e) => setPayloadMassT(Number(e.target.value))} />
            <span>{fmt(payloadMassT, 0)} t</span>
          </label>

          <label>
            Nose dry mass (t)
            <input type="range" min="12" max="45" step="1" value={noseDryMassT} onChange={(e) => setNoseDryMassT(Number(e.target.value))} />
            <span>{fmt(noseDryMassT, 0)} t</span>
          </label>

          <label>
            Engine Isp (s)
            <input type="range" min="280" max="390" step="1" value={ispSec} onChange={(e) => setIspSec(Number(e.target.value))} />
            <span>{fmt(ispSec, 0)} s</span>
          </label>

          <label>
            Reserve margin (%)
            <input type="range" min="5" max="40" step="1" value={reservePct} onChange={(e) => setReservePct(Number(e.target.value))} />
            <span>{fmt(reservePct, 0)}%</span>
          </label>
        </div>

        <div className={styles.panel}>
          <h3>Descent profile assumptions</h3>

          <label>
            Release altitude (km)
            <input type="range" min="8" max="30" step="0.5" value={approachAltitudeKm} onChange={(e) => setApproachAltitudeKm(Number(e.target.value))} />
            <span>{fmt(approachAltitudeKm, 1)} km</span>
          </label>

          <label>
            Flip transition altitude (km)
            <input type="range" min="0.4" max="8" step="0.1" value={transitionAltitudeKm} onChange={(e) => setTransitionAltitudeKm(Number(e.target.value))} />
            <span>{fmt(transitionAltitudeKm, 1)} km</span>
          </label>

          <label>
            Hover gate altitude (km)
            <input type="range" min="0.05" max="2" step="0.05" value={hoverAltitudeKm} onChange={(e) => setHoverAltitudeKm(Number(e.target.value))} />
            <span>{fmt(hoverAltitudeKm, 2)} km</span>
          </label>

          <label>
            Initial approach velocity (m/s)
            <input type="range" min="900" max="2100" step="10" value={initialVelocity} onChange={(e) => setInitialVelocity(Number(e.target.value))} />
            <span>{fmt(initialVelocity, 0)} m/s</span>
          </label>
        </div>

        <div className={styles.panel}>
          <h3>Delta-v by phase</h3>

          <label>
            Nose-first retro (m/s)
            <input type="range" min="300" max="1300" step="10" value={dvRetro} onChange={(e) => setDvRetro(Number(e.target.value))} />
            <span>{fmt(dvRetro, 0)} m/s</span>
          </label>

          <label>
            Flip and settle (m/s)
            <input type="range" min="40" max="300" step="5" value={dvFlip} onChange={(e) => setDvFlip(Number(e.target.value))} />
            <span>{fmt(dvFlip, 0)} m/s</span>
          </label>

          <label>
            Terminal braking (m/s)
            <input type="range" min="120" max="700" step="10" value={dvTerminal} onChange={(e) => setDvTerminal(Number(e.target.value))} />
            <span>{fmt(dvTerminal, 0)} m/s</span>
          </label>

          <label>
            Lateral trim (m/s)
            <input type="range" min="30" max="220" step="5" value={dvLateral} onChange={(e) => setDvLateral(Number(e.target.value))} />
            <span>{fmt(dvLateral, 0)} m/s</span>
          </label>
        </div>
      </div>

      <div className={styles.kpis}>
        <article>
          <h4>Total dry mass</h4>
          <p>{fmt(phaseRows.dryMassKg / 1000, 2)} t</p>
        </article>
        <article>
          <h4>Required wet mass</h4>
          <p>{fmt(phaseRows.wetMassKg / 1000, 2)} t</p>
        </article>
        <article>
          <h4>Required propellant</h4>
          <p>{fmt(phaseRows.propMassKg / 1000, 2)} t</p>
        </article>
        <article>
          <h4>Mass ratio (m0 / mf)</h4>
          <p>{fmt(phaseRows.massRatio, 3)}</p>
        </article>
        <article>
          <h4>Total delta-v</h4>
          <p>{fmt(phaseRows.dvTotal, 0)} m/s</p>
        </article>
      </div>

      <div className={styles.graphs}>
        <section className={styles.graphPanel}>
          <h3>Velocity profile vs altitude</h3>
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
        </section>

        <section className={styles.graphPanel}>
          <h3>Propellant burn by phase</h3>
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
        </section>
      </div>

      <div className={styles.tableWrap}>
        <h3>Mass timeline by phase</h3>
        <table>
          <thead>
            <tr>
              <th>Phase</th>
              <th>Delta-v (m/s)</th>
              <th>Start mass (t)</th>
              <th>End mass (t)</th>
              <th>Propellant (t)</th>
            </tr>
          </thead>
          <tbody>
            {phaseRows.rows.map((row) => (
              <tr key={row.key}>
                <td>{row.label}</td>
                <td>{fmt(row.dv, 1)}</td>
                <td>{fmt(row.startMass / 1000, 3)}</td>
                <td>{fmt(row.endMass / 1000, 3)}</td>
                <td>{fmt(row.propBurn / 1000, 3)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className={styles.footnote}>
        Model basis: ideal rocket equation with a fixed Isp and vacuum operation.
        Use this as a planning envelope, then replace with engine maps, throttle limits, and guidance margins in detailed mission design.
      </p>
    </section>
  );
}
