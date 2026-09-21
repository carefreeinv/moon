import { useEffect, useRef, useState, useCallback } from 'react';
import BrowserOnly from '@docusaurus/BrowserOnly';
import styles from './styles.module.css';
import {
  MU,
  BODY_RADIUS,
  orbitalPeriod,
  circularVelocity,
  orbitStateAtM,
  buildScenario,
} from './mechanics';

// ---------------------------------------------------------------------------
// Canvas drawing
// ---------------------------------------------------------------------------

const PALETTE = {
  bg:         '#0d1117',
  grid:       '#1c2128',
  body:       '#8b949e',
  bodySurf:   '#6e7681',
  spacecraft: '#ffffff',
  burn:       '#f78166',
  tick:       '#484f58',
  label:      '#8b949e',
};

/**
 * Convert km from orbit focus → canvas pixel.
 * scale: px/km, cx/cy: canvas centre (focus position)
 */
function km2px(x, y, scale, cx, cy) {
  return [cx + x * scale, cy - y * scale];
}

/** Draw a Keplerian ellipse (or its half) centred on the left focus. */
function drawEllipse(ctx, a, e, scale, cx, cy, color, dashed, halfOnly, opacity = 1) {
  const b = a * Math.sqrt(1 - e * e);          // semi-minor axis
  const c = a * e;                              // focus offset (km)
  // Ellipse centre is at (c, 0) from focus in perifocal frame
  const [ecx, ecy] = km2px(c, 0, scale, cx, cy);
  const bPx = b * scale;
  const aPx = a * scale;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.strokeStyle = color;
  ctx.lineWidth   = dashed ? 1.5 : 2;
  if (dashed) ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.ellipse(ecx, ecy, aPx, bPx, 0, halfOnly ? 0 : 0, halfOnly ? Math.PI : 2 * Math.PI);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

/** Draw apoapsis/periapsis tick marks along x-axis. */
function drawApsideTicks(ctx, rp, ra, scale, cx, cy, color) {
  const tickLen = 6;
  for (const [r, lbl] of [[rp, 'Pe'], [ra, 'Ap']]) {
    // periapsis is at –r from focus (left), apoapsis at +r (for ra)
    const sign = (lbl === 'Pe') ? -1 : 1;
    const [px, py] = km2px(sign * r, 0, scale, cx, cy);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.moveTo(px, py - tickLen);
    ctx.lineTo(px, py + tickLen);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.font = '10px monospace';
    ctx.globalAlpha = 0.7;
    ctx.fillText(lbl, px + 4, py - tickLen - 2);
    ctx.restore();
  }
}

/** Draw spacecraft as a small triangle pointing in velocity direction. */
function drawSpacecraft(ctx, x, y, velAngle, scale, cx, cy) {
  const [px, py] = km2px(x, y, scale, cx, cy);
  const size = 7;
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(-velAngle); // canvas y is flipped
  ctx.fillStyle = PALETTE.spacecraft;
  ctx.shadowColor = '#58a6ff';
  ctx.shadowBlur  = 8;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.55, size * 0.7);
  ctx.lineTo(-size * 0.55, size * 0.7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Draw burn marker at true anomaly nu on orbit (a, e). */
function drawBurnMarker(ctx, nu, a, e, scale, cx, cy, label) {
  const E  = 2 * Math.atan2(Math.sqrt(1 - e) * Math.sin(nu / 2), Math.sqrt(1 + e) * Math.cos(nu / 2));
  const r  = a * (1 - e * Math.cos(E));
  const bx = r * Math.cos(nu);
  const by = r * Math.sin(nu);
  const [px, py] = km2px(bx, by, scale, cx, cy);

  ctx.save();
  ctx.fillStyle    = PALETTE.burn;
  ctx.shadowColor  = PALETTE.burn;
  ctx.shadowBlur   = 12;
  ctx.beginPath();
  ctx.arc(px, py, 4, 0, 2 * Math.PI);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle  = PALETTE.burn;
  ctx.font       = 'bold 11px monospace';
  ctx.fillText(label, px + 7, py - 4);
  ctx.restore();
}

/** Draw central body (moon/planet). */
function drawBody(ctx, bodyRadius, scale, cx, cy) {
  const r = Math.max(bodyRadius * scale, 8);
  const [bx, by] = km2px(0, 0, scale, cx, cy);

  // Radial gradient for shading
  const grad = ctx.createRadialGradient(bx - r * 0.3, by - r * 0.3, r * 0.05, bx, by, r);
  grad.addColorStop(0, '#c9d1d9');
  grad.addColorStop(0.6, PALETTE.body);
  grad.addColorStop(1, '#161b22');

  ctx.save();
  ctx.beginPath();
  ctx.arc(bx, by, r, 0, 2 * Math.PI);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = '#30363d';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

/** Draw altitude scale bar in lower-left corner. */
function drawScaleBar(ctx, scale, w, h, unit = 'km') {
  // Target a round number that's roughly 20% of canvas width
  const targetKm = (w * 0.20) / scale;
  const mag = Math.pow(10, Math.floor(Math.log10(targetKm)));
  const roundKm = Math.round(targetKm / mag) * mag;
  const barPx = roundKm * scale;

  const x = 20, y = h - 24;
  ctx.save();
  ctx.strokeStyle = PALETTE.tick;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + barPx, y);
  ctx.moveTo(x, y - 5);
  ctx.lineTo(x, y + 5);
  ctx.moveTo(x + barPx, y - 5);
  ctx.lineTo(x + barPx, y + 5);
  ctx.stroke();
  ctx.fillStyle = PALETTE.label;
  ctx.font = '10px monospace';
  ctx.fillText(`${roundKm} ${unit}`, x + barPx / 2 - 15, y - 8);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Katex math rendering helper
// ---------------------------------------------------------------------------

let katexLib = null;

async function getKatex() {
  if (!katexLib) {
    katexLib = (await import('katex')).default;
  }
  return katexLib;
}

function MathLine({ tex, label }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    getKatex().then((katex) => {
      if (!ref.current) return;
      try {
        ref.current.innerHTML = katex.renderToString(tex, {
          throwOnError: false,
          displayMode: false,
        });
      } catch {
        if (ref.current) ref.current.textContent = tex;
      }
    });
  }, [tex]);

  return (
    <div className={styles.mathRow}>
      <span className={styles.mathLabel}>{label}</span>
      <span className={styles.mathTex} ref={ref} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component (inner — always runs in browser)
// ---------------------------------------------------------------------------

function OrbitalGraphInner({
  scenario  = 'hohmann',
  params    = {},
  height    = 480,
  autoPlay  = true,
  showMath  = true,
  speed     = 1.0,
}) {
  const canvasRef  = useRef(null);
  const animRef    = useRef(null);
  const MRef       = useRef(0);              // current mean anomaly [0, 2π]
  const playingRef = useRef(autoPlay);

  const [playing,  setPlaying]  = useState(autoPlay);
  const [scrubVal, setScrubVal] = useState(0);       // 0–360
  const [mathEqs,  setMathEqs]  = useState([]);

  // Build scenario once (params stringify guards against re-build on every render)
  const scenarioRef = useRef(null);
  const scenarioKey = scenario + JSON.stringify(params);
  if (!scenarioRef.current || scenarioRef.current.key !== scenarioKey) {
    scenarioRef.current = { key: scenarioKey, data: buildScenario(scenario, params) };
  }
  const sc = scenarioRef.current.data;

  // ── Determine canvas scale ────────────────────────────────────────────────
  function computeScale(canvasW, canvasH, sc) {
    // Find bounding box of all orbits
    let maxR = 0;
    for (const orb of sc.orbits) {
      const ra = orb.a * (1 + orb.e);
      maxR = Math.max(maxR, ra);
    }
    // Leave 12% margin all around
    const margin = 0.12;
    return (Math.min(canvasW, canvasH) * (1 - 2 * margin)) / (2 * maxR);
  }

  // ── Draw frame ────────────────────────────────────────────────────────────
  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx   = canvas.getContext('2d');
    const W     = canvas.width;
    const H     = canvas.height;
    const scale = computeScale(W, H, sc);

    // Focus (central body) at canvas centre
    const cx = W / 2;
    const cy = H / 2;

    // Clear
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle grid lines
    ctx.save();
    ctx.strokeStyle = PALETTE.grid;
    ctx.lineWidth = 0.5;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(cx, 0); ctx.lineTo(cx, H);
    ctx.moveTo(0, cy); ctx.lineTo(W, cy);
    ctx.stroke();
    ctx.restore();

    // Central body
    drawBody(ctx, sc.bodyRadius, scale, cx, cy);

    // Orbits
    for (const orb of sc.orbits) {
      const rp = orb.a * (1 - orb.e);
      const ra = orb.a * (1 + orb.e);
      drawEllipse(ctx, orb.a, orb.e, scale, cx, cy, orb.color, orb.dash, orb.half ?? false);
      if (orb.e > 0.001) {
        drawApsideTicks(ctx, rp, ra, scale, cx, cy, orb.color);
      }
    }

    // Burn markers
    for (const burn of sc.burns ?? []) {
      const orb = sc.orbits[burn.orbitIndex];
      drawBurnMarker(ctx, burn.nu, orb.a, orb.e, scale, cx, cy, burn.label);
    }

    // Spacecraft state
    const M  = MRef.current;
    const st = sc.getState(M);
    drawSpacecraft(ctx, st.x, st.y, st.velAngle, scale, cx, cy);

    // Scale bar
    drawScaleBar(ctx, scale, W, H);

    // Update math equations
    setMathEqs(sc.equations(st));
  }, [sc]);

  // ── Animation loop ────────────────────────────────────────────────────────
  useEffect(() => {
    const SPEED_BASE = 0.0045;  // mean anomaly rad/frame at speed=1

    function tick() {
      if (playingRef.current) {
        MRef.current = (MRef.current + SPEED_BASE * speed) % (2 * Math.PI);
        setScrubVal(Math.round((MRef.current / (2 * Math.PI)) * 360));
      }
      drawFrame();
      animRef.current = requestAnimationFrame(tick);
    }

    animRef.current = requestAnimationFrame(tick);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [drawFrame, speed]);

  // ── Canvas resize ─────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;

    const ro = new ResizeObserver(() => {
      const w = parent.clientWidth || 600;
      canvas.width  = w;
      canvas.height = height;
      drawFrame();
    });
    ro.observe(parent);

    // Initial size
    canvas.width  = parent.clientWidth || 600;
    canvas.height = height;
    drawFrame();

    return () => ro.disconnect();
  }, [height, drawFrame]);

  // ── Scrubber interaction ──────────────────────────────────────────────────
  const onScrub = useCallback((e) => {
    const deg = Number(e.target.value);
    MRef.current = (deg / 360) * 2 * Math.PI;
    setScrubVal(deg);
    drawFrame();
  }, [drawFrame]);

  const togglePlay = useCallback(() => {
    playingRef.current = !playingRef.current;
    setPlaying(playingRef.current);
  }, []);

  // ── Scenario label for display ────────────────────────────────────────────
  const scenarioLabel = {
    circular:         'Circular Orbit',
    elliptical:       'Elliptical Orbit',
    hohmann:          'Hohmann Transfer',
    'lunar-insertion':'Lunar Orbital Insertion',
  }[scenario] ?? scenario;

  const tFraction = (scrubVal / 360).toFixed(3);

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <span className={styles.scenarioLabel}>{scenarioLabel}</span>
      </div>

      <div className={styles.mainRow}>
        {/* Canvas */}
        <div className={styles.canvasWrap} style={{ height }}>
          <canvas ref={canvasRef} className={styles.canvas} />
        </div>

        {/* Math panel */}
        {showMath && (
          <div className={styles.mathPanel}>
            <div className={styles.mathTitle}>Orbital Parameters</div>
            {mathEqs.map((eq) => (
              <MathLine key={eq.label} tex={eq.tex} label={eq.label} />
            ))}
          </div>
        )}
      </div>

      {/* Scrubber controls */}
      <div className={styles.controls}>
        <button
          className={styles.playBtn}
          onClick={togglePlay}
          aria-label={playing ? 'Pause' : 'Play'}
        >
          {playing ? '⏸' : '▶'}
        </button>
        <input
          type="range"
          className={styles.scrubber}
          min={0}
          max={360}
          step={1}
          value={scrubVal}
          onChange={onScrub}
          aria-label="Orbital time scrubber"
        />
        <span className={styles.timeLabel}>t = {tFraction} T</span>
      </div>

      {/* Orbit legend */}
      <div className={styles.legend}>
        {sc.orbits.map((orb) => (
          <span key={orb.label} className={styles.legendItem}>
            <span className={styles.legendSwatch} style={{ background: orb.color, opacity: orb.dash ? 0.6 : 1 }} />
            {orb.label}
          </span>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Exported component — BrowserOnly wrapper for SSR safety
// ---------------------------------------------------------------------------

export default function OrbitalGraph(props) {
  return (
    <BrowserOnly fallback={<div style={{ height: props.height ?? 480, background: '#0d1117', borderRadius: 8 }} />}>
      {() => <OrbitalGraphInner {...props} />}
    </BrowserOnly>
  );
}
