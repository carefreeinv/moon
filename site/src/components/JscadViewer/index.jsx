import React, { useEffect, useRef, useState, useCallback } from 'react';
import BrowserOnly from '@docusaurus/BrowserOnly';
import styles from './styles.module.css';

// ---------------------------------------------------------------------------
// Inner viewer — only rendered in the browser
// ---------------------------------------------------------------------------
function JscadViewerInner({ modes = [], source: initialSource, sourceUrl, height = 520 }) {
  const mountRef       = useRef(null);   // container div for Three.js canvas
  const threeRef       = useRef(null);   // { scene, camera, renderer, controls, group, THREE }
  const jscadRef       = useRef(null);   // loaded @jscad/modeling module
  const sourceRef      = useRef(initialSource || '');
  const lastModelTab   = useRef(0);

  const [source,        setSource]        = useState(initialSource || '');
  const [activeTab,     setActiveTab]     = useState(-1); // -1 = "model, no mode selected"; ≥0 = tab index
  const [compileError,  setCompileError]  = useState(null);
  const [compileStatus, setCompileStatus] = useState('idle'); // 'idle'|'compiling'|'ok'|'error'

  // Source tab is shown when activeTab equals the sentinel value modes.length.
  // Initialising to -1 means the model view is always the initial state, even
  // when modes = [].
  const isSourceTab = activeTab === modes.length;

  // Keep sourceRef in sync with edits
  useEffect(() => { sourceRef.current = source; }, [source]);

  // ── Compile & render ─────────────────────────────────────────────────────
  const compileAndRender = useCallback((params) => {
    const three = threeRef.current;
    const jscad  = jscadRef.current;
    if (!three || !jscad || !sourceRef.current) return;

    setCompileStatus('compiling');
    try {
      // Provide a fake CommonJS require that serves the loaded module
      const fakeRequire = (name) => {
        if (name === '@jscad/modeling') return jscad;
        throw new Error(`Unknown module: ${name}`);
      };
      const fakeModule = { exports: {} };
      // eslint-disable-next-line no-new-func
      new Function('require', 'module', 'exports', sourceRef.current)(
        fakeRequire, fakeModule, fakeModule.exports,
      );

      const { main } = fakeModule.exports;
      if (typeof main !== 'function') throw new Error('No main() function found in source');

      const result = main(params);

      // ── Tessellate and upload to Three.js ─────────────────────────────
      const { group, camera, controls, THREE } = three;

      // Dispose previous geometry
      while (group.children.length > 0) {
        const child = group.children[0];
        child.geometry?.dispose();
        if (Array.isArray(child.material)) child.material.forEach(m => m.dispose());
        else child.material?.dispose();
        group.remove(child);
      }

      const items      = Array.isArray(result) ? result : [result];
      const buckets    = new Map(); // colorKey → { color: [r,g,b]|null, verts: number[] }
      const toPolygons = jscad.geometries?.geom3?.toPolygons;

      for (const geom of items) {
        if (!geom) continue;
        let polys;
        try { polys = toPolygons ? toPolygons(geom) : (geom.polygons ?? []); }
        catch { continue; }

        // JSCAD colorize() stores color on the geometry object, not on individual
        // polygons. Read geom.color first; fall back to poly.color for mixed meshes.
        const geomColor = geom.color; // [r,g,b,a] 0–1 or undefined

        for (const poly of polys) {
          const c   = poly.color ?? geomColor; // [r,g,b,a] or null/undefined
          const key = c
            ? `${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)}`
            : '__default__';
          if (!buckets.has(key)) buckets.set(key, { color: c ? [c[0], c[1], c[2]] : null, verts: [] });
          const { verts } = buckets.get(key);
          const v = poly.vertices;
          // Fan triangulation
          for (let i = 1; i < v.length - 1; i++) {
            verts.push(
              v[0][0], v[0][1], v[0][2],
              v[i][0], v[i][1], v[i][2],
              v[i + 1][0], v[i + 1][1], v[i + 1][2],
            );
          }
        }
      }

      for (const { color, verts } of buckets.values()) {
        if (!verts.length) continue;
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts), 3));
        geo.computeVertexNormals();
        const hexColor = color
          ? ((Math.round(color[0] * 255) << 16) | (Math.round(color[1] * 255) << 8) | Math.round(color[2] * 255))
          : 0xb0b8c8;
        group.add(new THREE.Mesh(geo, new THREE.MeshPhongMaterial({ color: hexColor, shininess: 40 })));
      }

      // Fit camera to assembled model
      const box = new THREE.Box3().setFromObject(group);
      if (!box.isEmpty()) {
        const centre = box.getCenter(new THREE.Vector3());
        const size   = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        group.position.set(-centre.x, -centre.y, -centre.z);
        camera.position.set(maxDim * 0.55, -maxDim * 1.1, maxDim * 0.9);
        camera.lookAt(0, 0, 0);
        controls.update();
      }

      setCompileError(null);
      setCompileStatus('ok');
    } catch (err) {
      setCompileError(err.message);
      setCompileStatus('error');
    }
  }, []); // stable — reads only from refs

  // ── Three.js init, source fetch, and JSCAD load ──────────────────────────
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    let renderer  = null;
    let animId    = null;
    let disposed  = false;
    let cleanupRo = null;

    (async () => {
      // Parallelise: Three.js modules + JSCAD module + optional source fetch
      const [threeModule, { OrbitControls }, jscadRaw, fetchedSource] = await Promise.all([
        import('three'),
        import('three/examples/jsm/controls/OrbitControls.js'),
        import('@jscad/modeling'),
        sourceUrl
          ? fetch(sourceUrl)
              .then(r => r.ok ? r.text() : Promise.reject(new Error(`${r.status} ${r.statusText}`)))
              .catch(err => { console.warn(`JscadViewer: source fetch failed — ${err.message}`); return null; })
          : Promise.resolve(null),
      ]);

      if (disposed) return;

      // Update source state when fetched
      if (fetchedSource !== null) {
        setSource(fetchedSource);
        sourceRef.current = fetchedSource;
      }

      // CJS interop: webpack wraps CJS default under .default
      jscadRef.current = (jscadRaw.default && jscadRaw.default.booleans) ? jscadRaw.default : jscadRaw;

      const THREE = threeModule;
      const w     = el.clientWidth || 800;

      // ── Scene ────────────────────────────────────────────────────────────
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0a0a18);

      // Subtle starfield backdrop
      const starPos = new Float32Array(480 * 3);
      for (let i = 0; i < starPos.length; i++) starPos[i] = (Math.random() - 0.5) * 2e6;
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 600 })));

      // ── Camera & renderer ────────────────────────────────────────────────
      const camera = new THREE.PerspectiveCamera(45, w / height, 1, 2e6);
      camera.position.set(0, -3000, 5000);

      renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(w, height);
      el.appendChild(renderer.domElement);

      // ── Controls ─────────────────────────────────────────────────────────
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping    = true;
      controls.dampingFactor    = 0.08;
      controls.screenSpacePanning = true;

      // ── Lighting ─────────────────────────────────────────────────────────
      scene.add(new THREE.AmbientLight(0xffffff, 0.5));
      const sun = new THREE.DirectionalLight(0xfff4e0, 1.4);
      sun.position.set(8000, 10000, 6000);
      scene.add(sun);
      const fill = new THREE.DirectionalLight(0x7090ff, 0.35);
      fill.position.set(-5000, -3000, 4000);
      scene.add(fill);

      // ── Model group ──────────────────────────────────────────────────────
      const group = new THREE.Group();
      scene.add(group);

      threeRef.current = { scene, camera, renderer, controls, group, THREE };

      // Resize observer
      const ro = new ResizeObserver(() => {
        if (disposed) return;
        const nw = el.clientWidth;
        renderer.setSize(nw, height);
        camera.aspect = nw / height;
        camera.updateProjectionMatrix();
      });
      ro.observe(el);
      cleanupRo = () => ro.disconnect();

      // Render loop
      const animate = () => {
        if (disposed) return;
        animId = requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
      };
      animate();

      // Initial compile — works with any number of modes (including zero)
      if (sourceRef.current) {
        compileAndRender(modes[0]?.params ?? {});
      }
    })();

    return () => {
      disposed = true;
      if (animId != null) cancelAnimationFrame(animId);
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
      }
      cleanupRo?.();
      threeRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [height]); // sourceUrl / modes / compileAndRender are stable references

  // Recompile when the active model tab changes.
  // activeTab === -1 is the initial "no tab selected" sentinel — treat it the
  // same as tab 0 so that the first mode's params are always applied on mount.
  useEffect(() => {
    const effectiveTab = activeTab < 0 ? 0 : activeTab;
    if (effectiveTab < modes.length && jscadRef.current && threeRef.current) {
      compileAndRender(modes[effectiveTab].params);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]); // modes/compileAndRender stable; activeTab is the only reactive dep

  // ── Interaction handlers ─────────────────────────────────────────────────
  const handleTabClick = (idx) => {
    // idx < modes.length → a model tab; use it as the "last model tab" memory
    if (idx < modes.length) lastModelTab.current = idx;
    // Sentinel -1 is only the internal initial value; once a tab is clicked
    // we always store the real index (including modes.length for source tab).
    setActiveTab(idx);
  };

  // Ctrl/Cmd+Enter in source editor: recompile immediately
  const handleSourceKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      const params = modes[lastModelTab.current]?.params ?? modes[0]?.params ?? {};
      compileAndRender(params);
    }
  };

  // Recompile when the source editor loses focus
  const handleSourceBlur = () => {
    const params = modes[lastModelTab.current]?.params ?? modes[0]?.params ?? {};
    compileAndRender(params);
  };

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div className={styles.wrap}>

      {/* ── Tab bar ──────────────────────────────────────────────────────── */}
      <div className={styles.tabBar}>
        {modes.map((m, i) => (
          <button
            key={i}
            className={`${styles.tab} ${(activeTab < 0 ? 0 : activeTab) === i ? styles.tabActive : ''}`}
            onClick={() => handleTabClick(i)}
          >
            {m.label}
          </button>
        ))}
        <button
          className={`${styles.tab} ${styles.tabSource} ${isSourceTab ? styles.tabActive : ''}`}
          onClick={() => handleTabClick(modes.length)}
        >
          {'<source />'}
        </button>

        {/* Status indicator (right-aligned) */}
        <div className={styles.statusArea}>
          {compileStatus === 'compiling' && (
            <span className={styles.statusCompiling}>compiling…</span>
          )}
          {compileStatus === 'error' && (
            <span className={styles.statusError} title={compileError ?? ''}>error</span>
          )}
          {compileStatus === 'ok' && (
            <span className={styles.statusOk}>✓</span>
          )}
        </div>
      </div>

      {/* ── Three.js canvas — always mounted; hidden while source tab is shown */}
      <div
        ref={mountRef}
        className={styles.canvas}
        style={{ height, display: isSourceTab ? 'none' : undefined }}
      />

      {/* ── Source editor ────────────────────────────────────────────────── */}
      {isSourceTab && (
        <div className={styles.sourcePane} style={{ height }}>
          {compileError && (
            <div className={styles.errorBanner}>{compileError}</div>
          )}
          <textarea
            className={styles.sourceEditor}
            value={source}
            onChange={e => setSource(e.target.value)}
            onKeyDown={handleSourceKeyDown}
            onBlur={handleSourceBlur}
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            aria-label="JSCAD model source code"
          />
          <div className={styles.sourceHint}>
            Ctrl/Cmd+Enter to recompile &nbsp;·&nbsp; auto-updates on focus leave &nbsp;·&nbsp; switch to a model tab to preview
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Public export — BrowserOnly wrapper keeps Three.js / JSCAD off the SSR path
// ---------------------------------------------------------------------------
export default function JscadViewer(props) {
  return (
    <BrowserOnly
      fallback={
        <div
          style={{
            height: props.height ?? 520,
            background: '#0a0a18',
            borderRadius: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#444',
            margin: '1.5rem 0',
            fontSize: '0.85rem',
          }}
        >
          Loading 3D viewer…
        </div>
      }
    >
      {() => <JscadViewerInner {...props} />}
    </BrowserOnly>
  );
}
