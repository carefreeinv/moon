import { useEffect, useRef, useState, useCallback } from 'react';
import BrowserOnly from '@docusaurus/BrowserOnly';
import { useBaseUrlUtils } from '@docusaurus/useBaseUrl';
import styles from './styles.module.css';
import { isModelSourcePath, resizeToContainer, applyPanelInset, disposeViewer } from './lifecycle';
import cameraViews from './cameraViews';
import RenderOverlay, { renderPath } from './RenderOverlay';
import { findHull } from './findHull';
import { polygonsBox, frameBox } from './frameBox';
import { idlePlan, ORBIT_TURN_S, FADE_MS } from './idle';
import { PRINT_SCALES, DEFAULT_PRINT_SCALE, isPrintable, stlBytes, stlFileName } from './exportStl';

// ---------------------------------------------------------------------------
// Predefined camera views — pos/tgt arrays are multiplied by maxDim at runtime
// so they stay model-relative regardless of scale. Override per mode via
// mode.views = [{ label, pos, tgt }, …]
const { getViewsForMode } = cameraViews;

// ---------------------------------------------------------------------------
// Inner viewer — only rendered in the browser
// ---------------------------------------------------------------------------
function JscadViewerInner({ modes = [], source: initialSource, sourceUrl, height = 520 }) {
  // Site-absolute asset paths (`/models/…`) must be prefixed with baseUrl so
  // they resolve when the site is served from a subpath such as /moon/.
  const { withBaseUrl } = useBaseUrlUtils();
  const mountRef  = useRef(null);  // container div for Three.js canvas
  const threeRef  = useRef(null);  // { scene, camera, renderer, controls, group, THREE }
  const jscadRef  = useRef(null);  // loaded @jscad/modeling module
  const solidsRef = useRef([]);    // the solids on screen, for Print
  const sourceRef = useRef(initialSource || '');
  const panelRef   = useRef(null);  // floating source editor, while open
  const editorRef  = useRef(null);
  const editBtnRef = useRef(null);
  const starlibSrcRef = useRef(null);  // fetched starlib source (shared parts library)
  const starlibModRef = useRef(null);  // memoized evaluated starlib exports

  const [source,        setSource]        = useState(initialSource || '');
  // Default to the first mode whose params.mode is 'interior'; fall back to index 0.
  const [modeIdx,       setModeIdx]       = useState(() => {
    const i = modes.findIndex(m => m.params?.mode === 'interior');
    return i >= 0 ? i : 0;
  });                                                          // current gallery index
  const [viewIdx,       setViewIdx]       = useState(0);       // current camera view index
  const [uiMode,        setUiMode]        = useState('view');  // 'view' | 'edit'
  // The render covers the model until the reader first touches the viewer, and
  // fades back over it after a long quiet spell.
  const [renderPhase, setRenderPhase] = useState('opaque');  // 'opaque' | 'fading' | 'hidden'
  const [compileError,  setCompileError]  = useState(null);
  const [compileStatus, setCompileStatus] = useState('idle');  // 'idle'|'compiling'|'ok'|'error'
  const [printScale,   setPrintScale]     = useState(DEFAULT_PRINT_SCALE);
  const [printError,   setPrintError]     = useState(null);
  const [panMode,      setPanMode]        = useState(true);    // true = left-drag pans (default); false = orbits
  const [showHelp,     setShowHelp]       = useState(() => {
    try { return !localStorage.getItem('jscad-help-dismissed'); } catch { return true; }
  });
  const [glError,      setGlError]        = useState(null);  // WebGL context creation failure
  const [glRetry,      setGlRetry]        = useState(0);     // bump to re-run the init effect

  // Refs for use inside stable callbacks (avoids re-creating event listeners)
  const uiModeRef       = useRef('view');
  const panModeRef      = useRef(true);   // mirrors panMode; readable inside async Three.js init
  const floorDiscRef    = useRef(null);   // Three.js Mesh — blue floor indicator disc
  const modeIdxRef      = useRef(modeIdx);
  const viewIdxRef      = useRef(0);
  const maxDimRef       = useRef(1);
  const camAnimRef      = useRef(null);
  const modesRef        = useRef(modes);
  const needsRenderRef  = useRef(true);   // demand rendering — only draw when scene changed
  const lastActiveRef   = useRef(performance.now());  // last pointer, key or wheel event on the viewer
  const orbitRef        = useRef(false);  // the camera is orbiting by itself
  const phaseRef        = useRef('opaque');
  const idleInputRef    = useRef({ hasRender: false, canOrbit: false });

  // Keep sourceRef in sync with edits
  useEffect(() => { sourceRef.current = source; }, [source]);

  // Any input on the viewer stops the orbit and restarts the quiet timer.
  const markActive = useCallback(() => {
    lastActiveRef.current = performance.now();
    orbitRef.current = false;
  }, []);
  // Input that also uncovers the model.
  const dismissRender = useCallback(() => {
    markActive();
    phaseRef.current = 'hidden';
    setRenderPhase('hidden');
  }, [markActive]);

  // ── Compile & render ─────────────────────────────────────────────────────
  // keepCamera holds the reader's angle and zoom, for recompiles of edited source.
  const compileAndRender = useCallback((params, { keepCamera = false } = {}) => {
    const three = threeRef.current;
    const jscad  = jscadRef.current;
    if (!three || !jscad || !sourceRef.current) return;

    setCompileStatus('compiling');
    try {
      // Provide a fake CommonJS require that serves the loaded module
      const fakeRequire = (name) => {
        if (name === '@jscad/modeling') return jscad;
        // Shared parts library — fetched at init, evaluated once on demand
        if (name === 'starlib' || name === './starlib.jscad.js') {
          if (starlibModRef.current) return starlibModRef.current;
          if (!starlibSrcRef.current) throw new Error('starlib not loaded (fetch failed?)');
          const libModule = { exports: {} };
          // eslint-disable-next-line no-new-func
          new Function('require', 'module', 'exports', starlibSrcRef.current)(
            fakeRequire, libModule, libModule.exports,
          );
          starlibModRef.current = libModule.exports;
          return starlibModRef.current;
        }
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
      const { scene, group, camera, controls, THREE } = three;

      // Tessellate first: a result that cannot be drawn must leave the old model up.
      const items      = [result].flat(Infinity);
      const buckets    = new Map(); // colorKey → { color: [r,g,b]|null, verts: number[] }
      const toPolygons = jscad.geometries?.geom3?.toPolygons;
      const modelPolys = []; // for placing the name label on the hull
      const geomBoxes  = []; // per-solid boxes, for framing the camera

      for (const geom of items) {
        if (!geom) continue;
        let polys;
        try { polys = toPolygons ? toPolygons(geom) : (geom.polygons ?? []); }
        catch { continue; }
        if (!Array.isArray(polys)) throw new Error('main() returned a 2D shape or path; the viewer draws 3D solids only');

        // JSCAD colorize() stores color on the geometry object, not on individual
        // polygons. Read geom.color first; fall back to poly.color for mixed meshes.
        const geomColor = geom.color; // [r,g,b,a] 0–1 or undefined
        for (const poly of polys) modelPolys.push(poly);
        if (polys.length) geomBoxes.push(polygonsBox(polys));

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

      if (!modelPolys.length) throw new Error('main() returned no 3D geometry');

      // Remove previous module label sprite
      if (three.labelSprite) {
        three.labelSprite.geometry.dispose();
        three.labelSprite.material.map?.dispose();
        three.labelSprite.material.dispose();
        scene.remove(three.labelSprite);
        three.labelSprite = null;
      }

      // Dispose previous geometry
      while (group.children.length > 0) {
        const child = group.children[0];
        child.geometry?.dispose();
        if (Array.isArray(child.material)) child.material.forEach(m => m.dispose());
        else child.material?.dispose();
        group.remove(child);
      }

      for (const { color, verts } of buckets.values()) {
        if (!verts.length) continue;
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts), 3));
        geo.computeVertexNormals();
        const hexColor = color
          ? ((Math.round(color[0] * 255) << 16) | (Math.round(color[1] * 255) << 8) | Math.round(color[2] * 255))
          : 0xb0b8c8;
        // Low-saturation grays → brushed stainless steel; chromatics → painted/anodized
        let metalness = 0.80, roughness = 0.18; // default: brushed stainless
        if (color) {
          const mx = Math.max(...color), mn = Math.min(...color);
          const sat = mx > 0 ? (mx - mn) / mx : 0;
          if (sat > 0.18) { metalness = 0.04; roughness = 0.52; } // painted or anodized
        }
        group.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: hexColor, metalness, roughness })));
      }

      // Fit camera to assembled model. Clear the previous render's centring
      // offset first, or it is measured as part of this model.
      group.position.set(0, 0, 0);
      // Frame on the craft itself, not on ground plates (see frameBox.js).
      const frame = frameBox(geomBoxes);
      const box = new THREE.Box3().setFromObject(group);
      if (!box.isEmpty()) {
        const size   = box.getSize(new THREE.Vector3());
        // Model (Z-up) to three: [x, z, -y].
        const centre = new THREE.Vector3(frame.centre[0], frame.centre[2], -frame.centre[1]);
        const maxDim = frame.maxDim;
        group.position.set(-centre.x, -centre.y, -centre.z);
        maxDimRef.current = maxDim;
        if (!keepCamera) {
          // A preset animation still running belongs to the previous mode.
          camAnimRef.current = null;
          // Apply the current camera view; view 0 = overview (matches default fit).
          const modeViews = getViewsForMode(modesRef.current[modeIdxRef.current]);
          const view      = modeViews[viewIdxRef.current] ?? modeViews[0];
          if (view) {
            camera.position.set(view.pos[0] * maxDim, view.pos[1] * maxDim, view.pos[2] * maxDim);
            controls.target.set(view.tgt[0] * maxDim, view.tgt[1] * maxDim, view.tgt[2] * maxDim);
            camera.lookAt(controls.target);
          } else {
            // Safe fallback: slight offset right, slightly above centre, well in front
            camera.position.set(maxDim * 0.20, maxDim * 0.15, maxDim * 1.80);
            camera.lookAt(0, 0, 0);
          }
        }
        controls.update();

        // Resize and reposition the floor disc to hug the model base.
        // The disc sits at the minimum Z (bottom) of the bounding box, AFTER
        // the group has been repositioned to centre the model at origin.
        // group.position offsets centre, so disc sits at -size.z/2 in local Z.
        const disc = floorDiscRef.current;
        if (disc) {
          const radius = Math.max(size.x, size.y) * 0.52;
          disc.scale.set(radius, radius, radius);
          disc.position.set(0, 0, -size.z / 2);
          disc.visible = true;
        }

        // ── Module identification — UV-mapped cylinder decal texture ─────────
        // A transparent CylinderGeometry is added to world space (not the group)
        // with a canvas texture wrapping the module name around the body surface.
        // This lets the stainless-steel geometry show through everywhere except
        // where the text and accent stripes are painted onto the canvas.
        // `noLabel` is for modes where the name cannot be drawn whole.
        if (!params?.noGround && !modesRef.current[modeIdxRef.current]?.noLabel) {
          const slug = (sourceUrl?.match(/\/([\w]+)\.jscad\.js$/) ?? [])[1];
          // A model can place its own label (or return null for none) when the
          // largest hull in the scene isn't the craft the page is about.
          const own = fakeModule.exports.labelHull?.(params);
          let hull = own === undefined ? findHull(modelPolys) : own;
          // In descent the nose sits on top: keep the label on the module itself.
          const baseMode = modesRef.current[0]?.params;
          if (own === undefined && hull && params?.mode === 'descent' && baseMode?.mode !== 'descent') {
            const base = findHull([main(baseMode)].flat().filter(Boolean).flatMap((g) => toPolygons(g)));
            if (base && base.z1 > hull.z0 && base.z0 < hull.z1) {
              hull = { ...hull, z0: Math.max(hull.z0, base.z0), z1: Math.min(hull.z1, base.z1) };
            }
          }
          if (slug && hull) {
            const radius = hull.radius * 1.005; // just proud of the skin
            const height = (hull.z1 - hull.z0) * 0.9;
            const ACCENT = {
              starhome: '#c03010', starcafe:     '#1a8832',
              stargarden: '#1a8832', starbano:   '#1a8832', stargym:      '#0abab0',
              starcare: '#0a50cc',  starhospital: '#0a50cc', starlab:     '#7a18cc',
              stardata: '#0a68ee',  staroffice:   '#cc8800', starworkshop: '#cc8800',
              startheater: '#9900cc', starstudio: '#9900cc', starlox:     '#50aacc',
              starquiver: '#ddaa00', startower:   '#cc8800', startube:    '#ddaa00',
              starwash: '#00aaaa',
            };
            const acc = ACCENT[slug] ?? '#607090';

            // The canvas has the shape of the surface it wraps, so letters keep
            // their proportions on short or part-round hulls.
            // U = circumference (left→right); V = height (top→bottom on canvas = top→bottom on cylinder).
            const CW = 2048;
            const CH = Math.round(Math.min(1024, Math.max(128, (CW * height) / (radius * hull.thetaLength))));
            const cvs = document.createElement('canvas');
            cvs.width = CW; cvs.height = CH;
            const ctx = cvs.getContext('2d');
            ctx.clearRect(0, 0, CW, CH); // fully transparent background

            // ── Accent stripe (top) ────────────────────────────────────────
            const STRIPE_H = Math.round(CH * 0.08); // 8% of canvas height
            const grad = ctx.createLinearGradient(0, 0, 0, STRIPE_H);
            grad.addColorStop(0, acc + 'ff');
            grad.addColorStop(1, acc + '44');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, CW, STRIPE_H);

            // ── Accent stripe (bottom) ─────────────────────────────────────
            const grad2 = ctx.createLinearGradient(0, CH - STRIPE_H, 0, CH);
            grad2.addColorStop(0, acc + '44');
            grad2.addColorStop(1, acc + 'ff');
            ctx.fillStyle = grad2;
            ctx.fillRect(0, CH - STRIPE_H, CW, STRIPE_H);

            // ── Module name — scale to fill width ─────────────────────────
            const label = slug.toUpperCase();
            // Start at a generous size and measure; scale down to fit with 6% margins.
            const MAX_FONT = Math.min(260, Math.round(CH * 0.5));
            ctx.font = `bold ${MAX_FONT}px "Courier New", Courier, monospace`;
            const textW  = ctx.measureText(label).width;
            const maxW   = CW * 0.88;
            const xScale = Math.min(1, maxW / textW);

            // Thin dark shadow for legibility on steel body
            ctx.save();
            ctx.translate(CW / 2, CH / 2);
            ctx.scale(xScale, 1);
            ctx.textAlign    = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = 'rgba(0,0,0,0.55)';
            ctx.fillText(label, 4 / xScale, 6);       // offset shadow
            ctx.fillStyle = 'rgba(245, 250, 255, 0.97)';
            ctx.fillText(label, 0, 0);
            ctx.restore();

            const tex = new THREE.CanvasTexture(cvs);

            // The group is rotated -90° about X, so model Z is three.js Y and a
            // model-XY angle φ is CylinderGeometry theta φ + 90°. A full wrap is
            // started at the back so the name (middle of the canvas) faces the
            // default camera.
            const full = hull.thetaLength > Math.PI * 1.99;
            const thetaStart = full ? -Math.PI : hull.thetaStart + Math.PI / 2;
            const geo = new THREE.CylinderGeometry(
              radius, radius, height, 72, 1, true, thetaStart, hull.thetaLength,
            );
            const mat = new THREE.MeshBasicMaterial({
              map:           tex,
              transparent:   true,
              side:          THREE.FrontSide, // the far side would read mirrored
              depthWrite:    false,
              alphaTest:     0.02,
              clippingPlanes: [],  // never clip the label wrap
            });
            const decal = new THREE.Mesh(geo, mat);
            // The model's own Z axis, wherever re-centring moved the group.
            decal.position.set(
              group.position.x,
              group.position.y + (hull.z0 + hull.z1) / 2,
              group.position.z,
            );
            scene.add(decal);
            three.labelSprite = decal; // reuse existing cleanup path
          }
        }
      }

      solidsRef.current = items;
      needsRenderRef.current = true;
      setCompileError(null);
      setCompileStatus('ok');
    } catch (err) {
      setCompileError(err.message);
      setCompileStatus('error');
    }
  }, []); // stable — reads only from refs

  // Smooth animated camera transition to a view spec
  const applyView = useCallback((viewSpec) => {
    const three = threeRef.current;
    if (!three || !viewSpec) return;
    const { camera, controls, THREE } = three;
    const md = maxDimRef.current;
    camAnimRef.current = {
      fromPos:  camera.position.clone(),
      fromTgt:  controls.target.clone(),
      toPos:    new THREE.Vector3(viewSpec.pos[0] * md, viewSpec.pos[1] * md, viewSpec.pos[2] * md),
      toTgt:    new THREE.Vector3(viewSpec.tgt[0] * md, viewSpec.tgt[1] * md, viewSpec.tgt[2] * md),
      start:    performance.now(),
      duration: 550,
    };
  }, []); // stable — reads only from refs

  // ── Three.js init, source fetch, and JSCAD load ──────────────────────────
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    let renderer         = null;
    let controls         = null;
    let animId           = null;
    let disposed         = false;
    let cleanupRo        = null;
    let cleanupListeners = null;

    (async () => {
      // Parallelise: Three.js modules + JSCAD module + optional source fetch
      const [threeModule, { OrbitControls }, jscadRaw, fetchedSource, starlibSource] = await Promise.all([
        import('three'),
        import('three/examples/jsm/controls/OrbitControls.js'),
        import('@jscad/modeling'),
        sourceUrl && isModelSourcePath(sourceUrl)
          ? fetch(withBaseUrl(sourceUrl))
              .then(r => r.ok ? r.text() : Promise.reject(new Error(`${r.status} ${r.statusText}`)))
              .catch(err => { console.warn(`JscadViewer: source fetch failed — ${err.message}`); return null; })
          : Promise.resolve(null),
        fetch(withBaseUrl('/models/starlib.jscad.js'))
          .then(r => r.ok ? r.text() : Promise.reject(new Error(`${r.status} ${r.statusText}`)))
          .catch(err => { console.warn(`JscadViewer: starlib fetch failed — ${err.message}`); return null; }),
      ]);

      if (disposed) return;

      if (sourceUrl && !isModelSourcePath(sourceUrl)) {
        console.warn(`JscadViewer: sourceUrl must be a /models/*.jscad.js path, got "${sourceUrl}"`);
      }
      if (starlibSource !== null) starlibSrcRef.current = starlibSource;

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

      // Context creation fails when the browser's live-context cap is hit
      // (other tabs holding contexts) or WebGL is disabled/blocklisted —
      // fail soft with a retry instead of crashing the page.
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true });
      } catch (err) {
        console.warn(`JscadViewer: WebGL context creation failed — ${err.message}`);
        setGlError(err.message || 'WebGL context could not be created');
        return;
      }
      setGlError(null);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(w, height);
      renderer.localClippingEnabled = true;  // enables per-material clippingPlanes
      el.appendChild(renderer.domElement);

      // ── Controls ─────────────────────────────────────────────────────────
      controls = new OrbitControls(camera, renderer.domElement);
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
      // JSCAD is Z-up; Three.js is Y-up. Rotate -90° around X to remap axes:
      // JSCAD X→Three X, JSCAD Y→Three -Z, JSCAD Z→Three +Y.
      const group = new THREE.Group();
      group.rotation.x = -Math.PI / 2;
      scene.add(group);
      // Blue translucent disc at the module base — gives Grok (and users) a
      // clear visual cue for which direction is 'floor/down'.
      const discGeo  = new THREE.CircleGeometry(1, 64);
      const discMat  = new THREE.MeshBasicMaterial({
        color: 0x2244cc, transparent: true, opacity: 0.35,
        side: THREE.DoubleSide, depthWrite: false,
      });
      const disc     = new THREE.Mesh(discGeo, discMat);
      disc.rotation.x = -Math.PI / 2;  // lie flat (XY plane → XZ-facing)
      disc.visible    = false;          // shown once geometry is compiled
      group.add(disc);
      floorDiscRef.current = disc;
      threeRef.current = { scene, camera, renderer, controls, group, THREE, labelSprite: null };

      // Apply initial pan/orbit bindings (default: pan)
      {
        const pm = panModeRef.current;
        controls.mouseButtons = pm
          ? { LEFT: THREE.MOUSE.PAN,    MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE }
          : { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
        controls.touches      = pm
          ? { ONE:  THREE.TOUCH.PAN,    TWO:   THREE.TOUCH.DOLLY_ROTATE }
          : { ONE:  THREE.TOUCH.ROTATE, TWO:   THREE.TOUCH.DOLLY_PAN };
      }

      // Alt+drag overrides to orbit while in pan mode (and vice-versa)
      const onPointerDownAlt = (e) => {
        if (!e.altKey) return;
        e.preventDefault();
        const pm = panModeRef.current;
        // Temporarily flip bindings while Alt is held
        controls.mouseButtons = pm
          ? { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN }
          : { LEFT: THREE.MOUSE.PAN,    MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
      };
      const onPointerUpAlt = () => {
        // Restore normal bindings
        const pm = panModeRef.current;
        controls.mouseButtons = pm
          ? { LEFT: THREE.MOUSE.PAN,    MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE }
          : { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
      };
      renderer.domElement.addEventListener('pointerdown', onPointerDownAlt);
      window.addEventListener('pointerup', onPointerUpAlt);
      const cleanupAlt = () => {
        renderer.domElement.removeEventListener('pointerdown', onPointerDownAlt);
        window.removeEventListener('pointerup', onPointerUpAlt);
      };

      // Resize observer
      const ro = new ResizeObserver(() => {
        if (disposed) return;
        if (resizeToContainer({ el, renderer, camera, height, panel: panelRef.current })) needsRenderRef.current = true;
      });
      ro.observe(el);
      cleanupRo = () => ro.disconnect();

      // Render loop — demand rendering: only draw when needsRenderRef is true
      let lastFrame = performance.now();
      const animate = () => {
        if (disposed) return;
        animId = requestAnimationFrame(animate);
        // Smooth camera transition between views
        const anim = camAnimRef.current;
        if (anim) {
          const t    = Math.min((performance.now() - anim.start) / anim.duration, 1);
          const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t; // ease in-out quad
          camera.position.lerpVectors(anim.fromPos, anim.toPos, ease);
          controls.target.lerpVectors(anim.fromTgt, anim.toTgt, ease);
          camera.lookAt(controls.target);
          if (t >= 1) camAnimRef.current = null;
          needsRenderRef.current = true;
        }
        const needsRender = needsRenderRef.current;
        // Orbit from wherever the camera is, but not while a view change is moving it.
        // Turned by elapsed time, so it stops at once and runs at the same speed on any screen.
        const now = performance.now();
        if (orbitRef.current && !camAnimRef.current) {
          const angle = (2 * Math.PI * Math.min(now - lastFrame, 100)) / (ORBIT_TURN_S * 1000);
          camera.position.sub(controls.target).applyAxisAngle(camera.up, angle).add(controls.target);
          camera.lookAt(controls.target);
          needsRenderRef.current = true;
        }
        lastFrame = now;
        // OrbitControls.update() returns true when it moved the camera (damping still settling)
        const controlsActive = controls.update();
        if (controlsActive) needsRenderRef.current = true;
        if (needsRender || needsRenderRef.current) {
          renderer.render(scene, camera);
          needsRenderRef.current = false;
        }
      };
      animate();

      // Initial compile — use the initially-selected mode's params so the
      // rendered geometry matches the selected tab (modeIdx may be non-zero).
      if (sourceRef.current) {
        compileAndRender(modes[modeIdxRef.current]?.params ?? {});
      }

      // Mark scene dirty on every controls change so demand rendering fires.
      const onControlsChange = () => { needsRenderRef.current = true; };
      controls.addEventListener('change', onControlsChange);
      cleanupListeners = () => {
        controls.removeEventListener('change', onControlsChange);
        cleanupAlt();
      };
    })();

    return () => {
      disposed = true;
      if (animId != null) cancelAnimationFrame(animId);
      cleanupRo?.();
      cleanupListeners?.();
      disposeViewer({ controls, scene: threeRef.current?.scene, renderer, container: el });
      threeRef.current = null;
    };
  }, [height, glRetry]); // glRetry re-runs init after a WebGL context failure

  // Recompile when the gallery index changes
  useEffect(() => {
    // The render below picks its camera from this ref, so set it first.
    modeIdxRef.current = modeIdx;
    if (modes.length > 0 && jscadRef.current && threeRef.current) {
      setViewIdx(0);
      viewIdxRef.current = 0;
      compileAndRender(modes[modeIdx]?.params ?? {});
    }
  }, [modeIdx]); // modes / compileAndRender are stable

  // Animate camera to selected view when viewIdx changes
  useEffect(() => {
    if (!threeRef.current) return;
    const views = getViewsForMode(modes[modeIdx]);
    if (views.length > 0) applyView(views[viewIdx]);
  }, [viewIdx]); // modeIdx / modes / applyView are stable

  // Recompile when the editor closes (picks up edits), keeping the camera
  useEffect(() => {
    if (uiMode !== 'view') return;
    if (jscadRef.current && threeRef.current) {
      compileAndRender(modes[modeIdx]?.params ?? {}, { keepCamera: true });
    }
  }, [uiMode]); // modeIdx / modes / compileAndRender are stable

  // Centre the model in the part of the canvas the editor leaves uncovered.
  useEffect(() => {
    const three = threeRef.current;
    const el = mountRef.current;
    if (uiMode === 'edit') editorRef.current?.focus({ preventScroll: true });
    if (!three || !el) return;
    applyPanelInset({ camera: three.camera, width: el.clientWidth, height, panel: panelRef.current });
    needsRenderRef.current = true;
  }, [uiMode, height]);

  // ── Keep stable-callback refs in sync ────────────────────────────────────
  useEffect(() => { modesRef.current   = modes;   }, [modes]);
  useEffect(() => { viewIdxRef.current = viewIdx; }, [viewIdx]);
  useEffect(() => { uiModeRef.current  = uiMode;  }, [uiMode]);

  useEffect(() => { panModeRef.current = panMode; }, [panMode]);

  // A press or wheel on the canvas uncovers the model. The listener is on the
  // canvas mount, so the help modal beside it does not count.
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return undefined;
    const dismiss = dismissRender;
    const options = { capture: true, passive: true };
    el.addEventListener('pointerdown', dismiss, options);
    el.addEventListener('wheel', dismiss, options);
    return () => {
      el.removeEventListener('pointerdown', dismiss, options);
      el.removeEventListener('wheel', dismiss, options);
    };
  }, []);

  // ── Idle: orbit by itself, and bring the render back after a long quiet spell
  useEffect(() => { phaseRef.current = renderPhase; }, [renderPhase]);
  useEffect(() => {
    const el = mountRef.current;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let inView = true;
    const observer = typeof IntersectionObserver === 'undefined' || !el ? null
      : new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; });
    observer?.observe(el);
    let fadeTimer;
    const tick = setInterval(() => {
      const { hasRender, canOrbit } = idleInputRef.current;
      const plan = idlePlan({
        idleMs: performance.now() - lastActiveRef.current,
        phase: phaseRef.current,
        hasRender,
        canOrbit: canOrbit && inView && !document.hidden && !reduceMotion?.matches,
      });
      orbitRef.current = plan.orbit;
      if (!plan.fade) return;
      phaseRef.current = 'fading';
      setRenderPhase('fading');
      fadeTimer = setTimeout(() => setRenderPhase((p) => (p === 'fading' ? 'opaque' : p)), FADE_MS);
    }, 250);
    return () => {
      clearInterval(tick);
      clearTimeout(fadeTimer);
      observer?.disconnect();
    };
  }, []);

  // ── Pan/Orbit mode: update OrbitControls mouse/touch bindings ──────────────
  useEffect(() => {
    const three = threeRef.current;
    if (!three) return;
    const { THREE, controls } = three;
    if (panMode) {
      controls.mouseButtons = { LEFT: THREE.MOUSE.PAN,    MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
      controls.touches      = { ONE:  THREE.TOUCH.PAN,    TWO:   THREE.TOUCH.DOLLY_ROTATE };
    } else {
      controls.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
      controls.touches      = { ONE:  THREE.TOUCH.ROTATE, TWO:   THREE.TOUCH.DOLLY_PAN };
    }
  }, [panMode]);

  // ── Gallery navigation ────────────────────────────────────────────────────
  const total          = modes.length;
  const prevMode       = () => { setModeIdx(i => (i - 1 + total) % total); };
  const nextMode       = () => { setModeIdx(i => (i + 1) % total); };
  const currentViews   = getViewsForMode(modes[modeIdx]);
  const viewTotal      = currentViews.length;
  const renderFile     = renderPath(sourceUrl, modes[modeIdx], modeIdx);
  const prevView       = () => { dismissRender(); setViewIdx(i => (i - 1 + viewTotal) % viewTotal); };
  const nextView       = () => { dismissRender(); setViewIdx(i => (i + 1) % viewTotal); };
  const currentViewLabel = currentViews[viewIdx]?.label ?? '';

  // ── Print: download the STL of the solids on screen ───────────────────────
  const canPrint = isPrintable(modes[modeIdx]);
  const printStl = async () => {
    setPrintError(null);
    try {
      const serializer = await import('@jscad/stl-serializer');
      const bytes = stlBytes(jscadRef.current, serializer.default ?? serializer, solidsRef.current, printScale);
      const url = URL.createObjectURL(new Blob([bytes], { type: 'model/stl' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = stlFileName(sourceUrl, modes[modeIdx], printScale);
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setPrintError(err.message);
    }
  };

  // ── Edit mode handlers ────────────────────────────────────────────────────
  const runSource = () => compileAndRender(modes[modeIdx]?.params ?? {}, { keepCamera: true });
  const openEditor = () => { dismissRender(); setUiMode('edit'); };
  const closeEditor = () => {
    setUiMode('view');
    editBtnRef.current?.focus({ preventScroll: true });
  };
  const handleSourceKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      runSource();
    }
  };
  // Esc closes the editor wherever focus is: dragging the model or using the
  // toolbar takes it out of the panel.
  useEffect(() => {
    if (uiMode !== 'edit') return undefined;
    const onKeyDown = (e) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      e.preventDefault();
      closeEditor();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [uiMode]);
  const sourceName = sourceUrl?.split('/').pop() ?? 'source';

  // ── Derived display values ────────────────────────────────────────────────
  const currentLabel = modes[modeIdx]?.label ?? '';
  idleInputRef.current = { hasRender: Boolean(renderFile) && !glError, canOrbit: uiMode === 'view' && !glError };

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div
      className={styles.wrap}
      onPointerDownCapture={markActive}
      onPointerMoveCapture={markActive}
      onWheelCapture={markActive}
      onKeyDownCapture={markActive}
    >

      {/* ── Toolbar ──────────────────────────────────────────────────────── */}
      <div className={styles.toolbar}>

        {/* Gallery navigation — left side */}
        <div className={styles.galleryNav}>
          {total > 1 && (
            <button className={styles.navBtn} onClick={prevMode} aria-label="Previous mode">‹</button>
          )}
          {total > 0 && (
            <span className={styles.modeLabel} title={currentLabel}>{currentLabel}</span>
          )}
          {total > 1 && (
            <>
              <span className={styles.pager}>{modeIdx + 1}&thinsp;/&thinsp;{total}</span>
              <button className={styles.navBtn} onClick={nextMode} aria-label="Next mode">›</button>
            </>
          )}
        </div>

        {/* View / Edit toggle + compile status — right side */}
        <div className={styles.toolbarRight}>
          {compileStatus !== 'idle' && (
            <span
              className={
                compileStatus === 'ok'    ? styles.statusOk        :
                compileStatus === 'error' ? styles.statusError     :
                /* compiling */             styles.statusCompiling
              }
              title={compileStatus === 'error' ? (compileError ?? '') : undefined}
            >
              {compileStatus === 'ok' ? '●' : compileStatus === 'error' ? '●' : '○'}
            </span>
          )}
          {canPrint && (
            <span className={styles.printGroup}>
              <select
                className={styles.printScale}
                value={printScale}
                onChange={(e) => setPrintScale(Number(e.target.value))}
                aria-label="Print scale"
                title="Print scale: at 1:100 one metre prints as 10 mm"
              >
                {PRINT_SCALES.map((n) => <option key={n} value={n}>1:{n}</option>)}
              </select>
              <button
                className={styles.panBtn}
                onClick={printStl}
                disabled={compileStatus !== 'ok'}
                title={printError ?? 'Download an STL of this view for 3D printing, as drawn (no colour; thin walls may need repair or a larger scale)'}
              >Print</button>
            </span>
          )}
          <button
            className={`${styles.panBtn} ${panMode ? styles.panBtnActive : ''}`}
            onClick={() => { dismissRender(); setPanMode(m => !m); }}
            title={panMode ? 'Pan mode active — click for orbit' : 'Orbit mode — click to enable pan'}
          >{panMode ? 'Pan' : 'Orbit'}</button>
          <button
            className={styles.helpBtn}
            onClick={() => setShowHelp(true)}
            aria-label="Controls help"
          >?</button>
          <div className={styles.viewToggle} role="group" aria-label="Display mode">
            <button
              className={`${styles.toggleBtn} ${uiMode === 'view' ? styles.toggleBtnActive : ''}`}
              onClick={() => setUiMode('view')}
            >View</button>
            <button
              className={`${styles.toggleBtn} ${uiMode === 'edit' ? styles.toggleBtnActive : ''}`}
              ref={editBtnRef}
              onClick={openEditor}
            >Edit</button>
          </div>
        </div>
      </div>

      {/* ── Camera view navigation ───────────────────────────────────────── */}
      {viewTotal > 1 && (
        <div className={styles.viewBar}>
          <button className={styles.navBtn} onClick={prevView} aria-label="Previous view">‹</button>
          <span className={styles.modeLabel} title={currentViewLabel}>{currentViewLabel}</span>
          <span className={styles.pager}>{viewIdx + 1}&thinsp;/&thinsp;{viewTotal}</span>
          <button className={styles.navBtn} onClick={nextView} aria-label="Next view">›</button>
          <div className={styles.viewDots}>
            {currentViews.map((v, i) => (
              <button
                key={i}
                className={`${styles.viewDot} ${i === viewIdx ? styles.viewDotActive : ''}`}
                onClick={() => setViewIdx(i)}
                aria-label={v.label}
                title={v.label}
              />
            ))}
          </div>
        </div>
      )}

      {/* ── Three.js canvas ─────────────────────────────────────────────── */}
      <div className={styles.canvasWrap}>
        <div ref={mountRef} className={styles.canvas} style={{ height }} />

        {renderFile && (
          <RenderOverlay
            src={withBaseUrl(renderFile)}
            alt={`AI render: ${currentLabel}`}
            height={height}
            phase={glError ? 'opaque' : renderPhase}
          />
        )}

        {/* WebGL context failure — soft fallback with retry */}
        {glError && (
          <div style={{
            position: 'absolute', inset: 0, zIndex: 6, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: '0.75rem',
            background: renderFile ? 'rgba(10, 10, 24, 0.82)' : '#0a0a18',
            color: '#c8d0e0', textAlign: 'center', padding: '1rem',
          }}>
            <strong>3D viewer unavailable — couldn’t create a WebGL context</strong>
            <span style={{ fontSize: '0.85rem', maxWidth: '36rem' }}>
              This usually means other open tabs are holding too many WebGL contexts,
              or the browser has temporarily disabled WebGL. Close or reload other tabs
              of this site (including the game page), then retry. If it persists,
              restart the browser.
            </span>
            <button
              onClick={() => setGlRetry(n => n + 1)}
              style={{ padding: '0.4rem 1.2rem', cursor: 'pointer' }}
            >Retry</button>
          </div>
        )}

        {/* Help modal — overlays only the canvas area */}
        {showHelp && (
          <div className={styles.helpBackdrop} onClick={() => {
            setShowHelp(false);
            try { localStorage.setItem('jscad-help-dismissed', '1'); } catch {}
          }}>
            <div className={styles.helpModal} onClick={e => e.stopPropagation()}>
              <button
                className={styles.helpModalClose}
                onClick={() => {
                  setShowHelp(false);
                  try { localStorage.setItem('jscad-help-dismissed', '1'); } catch {}
                }}
                aria-label="Close help"
              >✕</button>
              <h3 className={styles.helpTitle}>3D Viewer Controls</h3>
              <table className={styles.helpTable}>
                <tbody>
                  <tr><td>Drag</td><td>Pan (move side-to-side)</td></tr>
                  <tr><td>Alt + drag</td><td>Orbit (rotate around model)</td></tr>
                  <tr><td>Right-drag</td><td>Orbit</td></tr>
                  <tr><td>Scroll / pinch</td><td>Zoom in/out</td></tr>
                  <tr><td>Two-finger drag</td><td>Pan (touch)</td></tr>
                  <tr><td>Two-finger pinch</td><td>Zoom + orbit (touch)</td></tr>
                </tbody>
              </table>
              <p className={styles.helpNote}>
                The <strong>Pan/Orbit</strong> button swaps left-drag behaviour.<br/>
                The blue disc marks the module floor.
              </p>
              <button
                className={styles.helpDismiss}
                onClick={() => {
                  setShowHelp(false);
                  try { localStorage.setItem('jscad-help-dismissed', '1'); } catch {}
                }}
              >Got it</button>
            </div>
          </div>
        )}

        {/* Joystick hint — bottom-left of canvas */}
        {compileStatus === 'ok' && (
          <div className={styles.joystick} title="Drag to pan · Alt+drag to orbit · scroll to zoom">
            <svg viewBox="0 0 44 44" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              {/* outer ring */}
              <circle cx="22" cy="22" r="20" fill="none" stroke="#3355aa" strokeWidth="1.5" opacity="0.7"/>
              {/* arrows */}
              <polygon points="22,4 19,10 25,10" fill="#4466cc" opacity="0.85"/>
              <polygon points="22,40 19,34 25,34" fill="#4466cc" opacity="0.85"/>
              <polygon points="4,22 10,19 10,25" fill="#4466cc" opacity="0.85"/>
              <polygon points="40,22 34,19 34,25" fill="#4466cc" opacity="0.85"/>
              {/* center dot */}
              <circle cx="22" cy="22" r="4" fill="#5577dd" opacity="0.9"/>
            </svg>
          </div>
        )}


        {/* ── Source editor — floats over the right (bottom on narrow screens) */}
        {uiMode === 'edit' && (
          <div ref={panelRef} className={styles.sourcePane}>
            <div className={styles.sourceHeader}>
              <span className={styles.sourceName} title={sourceName}>{sourceName}</span>
              <button type="button" className={styles.runBtn} onClick={runSource}>Run</button>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={closeEditor}
                aria-label="Close editor"
              >×</button>
            </div>
            {compileError && (
              <div className={styles.errorBanner} role="alert">{compileError}</div>
            )}
            <textarea
              ref={editorRef}
              className={styles.sourceEditor}
              value={source}
              onChange={e => setSource(e.target.value)}
              onKeyDown={handleSourceKeyDown}
              wrap="off"
              spellCheck={false}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              aria-label="JSCAD model source code"
            />
            <div className={styles.sourceHint}>
              Ctrl/Cmd+Enter to run &nbsp;·&nbsp; Esc to close
            </div>
          </div>
        )}

      </div>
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
