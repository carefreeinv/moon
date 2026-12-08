import { useEffect, useRef, useState } from 'react';
import BrowserOnly from '@docusaurus/BrowserOnly';
import Head from '@docusaurus/Head';
import { useBaseUrlUtils } from '@docusaurus/useBaseUrl';
import styles from './game.module.css';

// ---------------------------------------------------------------------------
// Character model — hosted at three.js examples CDN for now.
// TODO: copy Soldier.glb into site/static/models/ and reference '/models/Soldier.glb'
// ---------------------------------------------------------------------------
const CHARACTER_URL = 'https://threejs.org/examples/models/gltf/Soldier.glb';

// ---------------------------------------------------------------------------
// Deployable model library — one entry per STL variant.
// stlUrl must correspond to an output of site/scripts/generate-stl.js.
// scaleFactor + rotationX convert JSCAD's Z-up mm coordinates to Three.js
// Y-up metres: scaleFactor=0.01 (mm→m at 1:10 model scale),
// rotationX=-π/2 (Z-up → Y-up).
// ---------------------------------------------------------------------------
const MODEL_LIBRARY = [
  {
    id:          'startower-deployed',
    name:        'Starboost Tower',
    description: 'Deployed — drill legs anchored in regolith',
    stlUrl:      '/models/tower-moon-deployed.stl',
    thumbnailUrl: '/img/thumbnails/startower.svg',
    scaleFactor: 0.01,
    rotationX:   -Math.PI / 2,
  },
  {
    id:          'startower-stowed',
    name:        'Starboost Tower',
    description: 'Stowed — legs retracted, ready for launch',
    stlUrl:      '/models/tower-moon-stowed.stl',
    thumbnailUrl: '/img/thumbnails/startower.svg',
    scaleFactor: 0.01,
    rotationX:   -Math.PI / 2,
  },
  {
    id:          'startower-boost',
    name:        'Starboost Tower',
    description: 'Launch config — Starship mated below adapter',
    stlUrl:      '/models/tower-starboost.stl',
    thumbnailUrl: '/img/thumbnails/startower.svg',
    scaleFactor: 0.01,
    rotationX:   -Math.PI / 2,
  },
];

// ---------------------------------------------------------------------------
// Starhome automated landing — position & timing constants.
// Shared between the async STL loader (below) and the per-frame tick() state
// machine.  Declared here (module scope) so tick() has zero heap allocation.
// ---------------------------------------------------------------------------
const SH_LAND_X      =  20;           // world X of touchdown (m, slight right of centre)
const SH_LAND_Z      = 100;           // world Z of touchdown (m, directly ahead of spawn)
const SH_SCALE       = 0.01;          // JSCAD 1:10 mm → Three.js metres
const SH_ROT_X       = -Math.PI / 2;  // Z-up (JSCAD) → Y-up (Three.js)
// Height (Three.js m) of the body/nose junction — where the collar sits and
// the nose separates.  = (ADAPTER_H + BODY_HEIGHT) real metres = 0.8 + 20.0
const SH_BODY_TOP    = 20.8;
const SH_START_ALT   = 120;           // m above ground when descent sequence starts
const SH_DESCENT_DUR =  18;           // s — powered descent to touchdown
const SH_SETTLE_DUR  =   1.5;         // s — engines cut, dust settles
const SH_SEP_DUR     =  10;           // s — nose-lander departs and flies away

// ---------------------------------------------------------------------------
// Inner component — browser only, mounts the Three.js scene
// ---------------------------------------------------------------------------
function GameCanvas() {
  // Static asset paths below are site-absolute; prefix them with baseUrl so
  // they resolve when the site is served from a subpath such as /moon/.
  const { withBaseUrl } = useBaseUrlUtils();
  const mountRef = useRef(null);
  const engRef   = useRef({});   // mutable engine state, not React state

  const [phase]   = useState('Phase 1 · Starbase MC');
  const [loading, setLoading] = useState(true);
  const [status,  setStatus]  = useState('Initialising…');
  const [locked,  setLocked]  = useState(false);
  const [pos,     setPos]     = useState({ x: '0.0', z: '0.0' });
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [placingId,   setPlacingId]   = useState(null);

  // -- HUD coord tick (decoupled from render loop) --------------------------
  useEffect(() => {
    const id = setInterval(() => {
      const p = engRef.current.charPos;
      if (p) setPos({ x: p.x.toFixed(1), z: p.z.toFixed(1) });
    }, 120);
    return () => clearInterval(id);
  }, []);

  // -- Three.js scene -------------------------------------------------------
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    let rafId;
    const eng = engRef.current;
    // Bridge React state setters into the Three.js IIFE (setters are stable refs).
    eng.setPlacingId   = setPlacingId;
    eng.setLibraryOpen = setLibraryOpen;

    (async () => {
      // Dynamic imports keep this SSR-safe
      const THREE              = await import('three');
      const { GLTFLoader }     = await import('three/examples/jsm/loaders/GLTFLoader.js');

      // ── Renderer ─────────────────────────────────────────────────────────
      const renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setSize(el.clientWidth, el.clientHeight);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type    = THREE.PCFShadowMap;  // lighter than PCFSoft
      renderer.outputColorSpace   = THREE.SRGBColorSpace;
      el.appendChild(renderer.domElement);
      eng.renderer = renderer;

      // ── Scene ─────────────────────────────────────────────────────────────
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x02020e);
      scene.fog = new THREE.FogExp2(0x02020e, 0.004);      eng.scene = scene;
      // Stars
      const starBuf = new Float32Array(5000 * 3);
      for (let i = 0; i < starBuf.length; i++) starBuf[i] = (Math.random() - 0.5) * 1800;
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(starBuf, 3));
      scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.5 })));

      // Earthshine — soft blue fill
      scene.add(new THREE.AmbientLight(0x1a2b55, 0.7));

      // Sun — harsh, directional
      const sun = new THREE.DirectionalLight(0xfff8e8, 4.5);
      sun.position.set(80, 120, 50);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);    // tight frustum means each texel ~8 mm on ground
      sun.shadow.bias         =  0.0001;      // small positive bias prevents self-shadow acne on regolith
      // Note: shadow.radius only applies to PCFSoftShadowMap — not set here
      // since the renderer uses PCFShadowMap (chosen for performance).
      // Frustum repositioned every frame to follow the character.
      // far must exceed the light-to-ground distance: sqrt(80²+120²+50²) ≈ 153 → use 200.
      Object.assign(sun.shadow.camera, { near: 1, far: 200, left: -8, right: 8, top: 8, bottom: -8 });
      scene.add(sun);
      scene.add(sun.target);  // target MUST be in the scene for repositioning to take effect
      eng.sun = sun;

      // Rim light from opposite side (deep-space reflected glow)
      const rim = new THREE.DirectionalLight(0x223366, 0.5);
      rim.position.set(-60, 30, -80);
      scene.add(rim);

      // ── Ground — terrain constants & height function ──────────────────────
      // NT_STEP is both the near-tile vertex pitch and the noise lattice cell size.
      // Using the same deterministic terrainH() for outer ground AND near tile
      // ensures a seamless look at the tile boundary.
      const NT_STEP  = 0.0625;                         // 6.25 cm vertex pitch
      const NT_SIZE  = 16;                             // near tile square (metres)
      const NT_SEGS  = Math.round(NT_SIZE / NT_STEP);  // 256 segments/side

      // Impact craters: [world_x, world_z, radius_m, bowl_depth_m, rim_height_m]
      const CRATERS = [
        [ 14, -22,  7, 1.0, 0.35], [-35,  28, 12, 1.8, 0.65],
        [ 55,  12,  4, 0.5, 0.18], [-22, -48, 16, 2.2, 0.80],
        [  9,  62,  5, 0.6, 0.22], [ 42, -58,  9, 1.2, 0.45],
        [-75,  38,  3, 0.4, 0.15], [ 88,  82, 18, 2.6, 1.00],
        [-50, -70,  8, 1.1, 0.40], [ 30,  40,  6, 0.8, 0.30],
      ];

      // Deterministic terrain height at any world (wx, wz).
      // Both the outer ground (baked at load) and the near tile (rebuilt on snap/stamp)
      // call this function so there are no height seams between the two meshes.
      const terrainH = (wx, wz) => {
        // Wang hash on the lattice cell → micro-roughness ±3 cm (kept small so boot prints read clearly)
        const gi = Math.round(wx / NT_STEP) | 0;
        const gj = Math.round(wz / NT_STEP) | 0;
        let hv = ((gi * 73856093) ^ (gj * 19349663)) | 0;
        hv = Math.imul(hv ^ (hv >>> 16), 0x45d9f3b) | 0;
        let h = ((hv & 0x7fffffff) / 0x7fffffff - 0.5) * 0.06;

        // Crater bowl + ejecta rim
        for (const [cx, cz, r, depth, rim] of CRATERS) {
          const ddx = wx - cx, ddz = wz - cz;
          const nr  = Math.sqrt(ddx * ddx + ddz * ddz) / r;
          if (nr < 3) {
            h -= depth * Math.exp(-nr * nr * 1.6);
            const dr = nr - 1.15;
            h += rim * Math.exp(-dr * dr * 7);
          }
        }

        // Horizon: terrain rises toward the edges with sinusoidal ridge variation
        const dc = Math.sqrt(wx * wx + wz * wz);
        if (dc > 160) {
          const t = Math.max(0, (dc - 160) / 260);
          const angle = Math.atan2(wz, wx);
          h += t * t * (7 + 4 * Math.sin(angle * 4 + 0.8) + 2.5 * Math.sin(angle * 9 - 0.5));
        }
        return h;
      };
      eng.terrainH = terrainH;

      // ── Outer ground (low-resolution, static) ────────────────────────────
      const groundMat = new THREE.MeshStandardMaterial({ color: 0x7d7060, roughness: 0.97, metalness: 0.0 });
      // Outer ground skips pixels already claimed by the near-tile stencil mask (stencil = 1).
      // stencilWrite:true is what enables GL_STENCIL_TEST in Three.js — without it the
      // stencilFunc/stencilRef are silently ignored and the ground renders everywhere.
      groundMat.stencilWrite = true;
      groundMat.stencilFunc  = THREE.NotEqualStencilFunc;
      groundMat.stencilRef   = 1;
      // Never modify stencil values when the outer ground renders.
      groundMat.stencilFail  = THREE.KeepStencilOp;
      groundMat.stencilZFail = THREE.KeepStencilOp;
      groundMat.stencilZPass = THREE.KeepStencilOp;
      const ground    = new THREE.Mesh(new THREE.PlaneGeometry(600, 600, 120, 120), groundMat);
      ground.renderOrder  = 1;   // after stencil mask (renderOrder -1), before near tile (2)
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      {
        const PA = ground.geometry.attributes.position;
        for (let i = 0; i < PA.count; i++) {
          // PlaneGeometry (unrotated): PA.x = world X, PA.y = world -Z, PA.z = height
          PA.setZ(i, terrainH(PA.getX(i), -PA.getY(i)));
        }
        PA.needsUpdate = true;
        ground.geometry.computeVertexNormals();
      }
      scene.add(ground);
      eng.ground = ground;

      // ── Scatter rocks ─────────────────────────────────────────────────────
      const rockMat = new THREE.MeshStandardMaterial({ color: 0x5e5448, roughness: 0.95, metalness: 0.0 });
      for (let i = 0; i < 80; i++) {
        const rx = (Math.random() - 0.5) * 280;
        const rz = (Math.random() - 0.5) * 280;
        if (Math.sqrt(rx * rx + rz * rz) < 7) { i--; continue; }  // keep clear of spawn
        const geo = new THREE.IcosahedronGeometry(0.15 + Math.random() * 0.85, Math.random() < 0.4 ? 1 : 0);
        const rp  = geo.attributes.position;
        for (let v = 0; v < rp.count; v++) {
          rp.setXYZ(v,
            rp.getX(v) * (0.7 + Math.random() * 0.6),
            rp.getY(v) * (0.4 + Math.random() * 0.8),
            rp.getZ(v) * (0.7 + Math.random() * 0.6),
          );
        }
        rp.needsUpdate = true;
        geo.computeVertexNormals();
        const rock = new THREE.Mesh(geo, rockMat);
        rock.position.set(rx, -0.1 + Math.random() * 0.2, rz);
        rock.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
        rock.castShadow = true;
        rock.receiveShadow = true;
        scene.add(rock);
      }

      // ── Near tile — high-resolution panel that follows the character ───────
      // 16 m × 16 m at 256 segments/side → 6.25 cm vertex pitch.
      // Footprint depressions are stamped directly into this geometry.
      // A stencil-mask quad (renderOrder -1) writes stencil=1 over the tile footprint
      // so the outer low-res ground (stencilFunc NotEqual) is suppressed there — the
      // near tile *replaces* rather than overlays the outer ground.
      const ntMat = groundMat.clone();
      // Near tile renders purely by depth — stencil test disabled so it is never suppressed.
      ntMat.stencilWrite = false;

      const ntGeo  = new THREE.PlaneGeometry(NT_SIZE, NT_SIZE, NT_SEGS, NT_SEGS);
      ntGeo.attributes.position.usage = THREE.DynamicDrawUsage;
      const ntMesh = new THREE.Mesh(ntGeo, ntMat);
      ntMesh.rotation.x    = -Math.PI / 2;
      ntMesh.receiveShadow = true;
      ntMesh.castShadow    = false;
      ntMesh.renderOrder   = 2;  // after outer ground (1)
      scene.add(ntMesh);
      eng.ntMesh = ntMesh;

      // Placement raycaster — used in tick() to snap ghost models to terrain.
      const placementRay    = new THREE.Raycaster();
      eng.mouseNDC          = { x: 0, y: 0 };
      eng.ghostGroup        = null;
      eng.placedGroups      = [];

      // Stencil-mask quad: cheap, invisible — writes stencil=1 over the near-tile
      // footprint each frame so the outer ground knows to skip those pixels.
      const ntMaskMat  = new THREE.MeshBasicMaterial({
        colorWrite:   false,
        depthWrite:   false,
        depthTest:    false,
        stencilWrite: true,
        stencilFunc:  THREE.AlwaysStencilFunc,
        stencilZPass: THREE.ReplaceOp,
        stencilRef:   1,
      });
      const ntMaskMesh = new THREE.Mesh(new THREE.PlaneGeometry(NT_SIZE, NT_SIZE), ntMaskMat);
      ntMaskMesh.rotation.x  = -Math.PI / 2;
      ntMaskMesh.renderOrder = -1;  // render before everything else
      scene.add(ntMaskMesh);

      // Footprint map: numeric key → depression depth (m, negative).
      // Key = (gi + 32768) * 65536 + (gj + 32768): collision-free for ±2 km play area.
      const fpMap   = new Map();
      let ntSnapX   = 0, ntSnapZ = 0;   // current tile centre (world XZ)
      let ntDirty   = false;            // true if fpMap changed since last rebuild

      // Full rebuild of near-tile vertex heights from terrainH() + fpMap.
      // No artificial lift — tile sits flush with outer ground; polygonOffset handles z-fighting.
      const rebuildNearTile = () => {
        const PA  = ntGeo.attributes.position;
        const NV  = NT_SEGS + 1;
        for (let rr = 0; rr <= NT_SEGS; rr++) {
          for (let cc = 0; cc <= NT_SEGS; cc++) {
            const idx = rr * NV + cc;
            const lx  = PA.getX(idx);
            const ly  = PA.getY(idx);
            const wx  = ntSnapX + lx;
            const wz  = ntSnapZ - ly;
            const gi  = Math.round(wx / NT_STEP);
            const gj  = Math.round(wz / NT_STEP);
            const dep = fpMap.get((gi + 32768) * 65536 + (gj + 32768)) ?? 0;
            PA.setZ(idx, terrainH(wx, wz) + dep);
          }
        }
        PA.needsUpdate = true;
        ntGeo.computeVertexNormals();
      };
      rebuildNearTile();  // initial build centred at origin

      // Apollo EVA boot sole dimensions (per NASA drawings)
      const BOOT_HALF_LEN = 0.22;  // 44 cm long EVA boot
      const BOOT_HALF_WID = 0.09;  // 18 cm wide EVA boot
      const BOOT_DEPTH    = 0.20;  // 20 cm deep ≈ 8 in — very visible in low-angle sunlight

      // Write a single boot impression into fpMap, then flag tile dirty.
      // (fcx, fcz) = boot-centre in world XZ.  carRot = character.rotation.y.
      const stampBoot = (fcx, fcz, carRot) => {
        // Character forward in XZ: (−sin θ, −cos θ)
        const fwdX = -Math.sin(carRot);
        const fwdZ = -Math.cos(carRot);
        const R    = BOOT_HALF_LEN + NT_STEP * 4;  // bounding search radius
        const gi0  = Math.round((fcx - R) / NT_STEP);
        const gi1  = Math.round((fcx + R) / NT_STEP);
        const gj0  = Math.round((fcz - R) / NT_STEP);
        const gj1  = Math.round((fcz + R) / NT_STEP);
        for (let gi = gi0; gi <= gi1; gi++) {
          for (let gj = gj0; gj <= gj1; gj++) {
            const dx = gi * NT_STEP - fcx;
            const dz = gj * NT_STEP - fcz;
            // Rotate into boot frame: bx = along length, bz = across width
            const bx = dx * fwdX + dz * fwdZ;
            const bz = dx * fwdZ - dz * fwdX;
            const e  = (bx / BOOT_HALF_LEN) * (bx / BOOT_HALF_LEN)
                     + (bz / BOOT_HALF_WID) * (bz / BOOT_HALF_WID);
            if (e < 1.5) {
              const dep = -BOOT_DEPTH * Math.max(0, 1 - e / 1.2);
              const key = (gi + 32768) * 65536 + (gj + 32768);
              const cur = fpMap.get(key) ?? 0;
              if (dep < cur) fpMap.set(key, dep);
            }
          }
        }
        ntDirty = true;
      };

      eng.stepDist  = 0;   // metres walked since last foot-stamp
      eng.stepCount = 0;   // incremented each stamp; odd = right foot, even = left

      // ── Camera ────────────────────────────────────────────────────────────
      const camera = new THREE.PerspectiveCamera(70, el.clientWidth / el.clientHeight, 0.1, 800);
      camera.position.set(0, 3, 5);
      eng.camera = camera;

      // ── Input state ───────────────────────────────────────────────────────
      const keys = {};                            // KeyW / KeyA / KeyS / KeyD / ArrowUp…
      const look = { yaw: Math.PI, pitch: -0.18 }; // radians; yaw π = facing +Z initially

      const charPos = new THREE.Vector3(0, 0, 0);
      eng.charPos = charPos;

      // ── Pointer lock ──────────────────────────────────────────────────────
      const onKeyDown = (e) => {
        keys[e.code] = true;
        if (e.code === 'Escape' && eng.ghostGroup) eng.setPlacingId?.(null);
      };
      const onKeyUp   = (e) => { keys[e.code] = false; };

      const onMouseMove = (e) => {
        if (document.pointerLockElement === renderer.domElement) {
          look.yaw   -= e.movementX * 0.0022;
          look.pitch -= e.movementY * 0.0022;
          look.pitch  = Math.max(-0.55, Math.min(0.72, look.pitch));
        } else {
          eng.mouseNDC.x =  (e.clientX / window.innerWidth)  * 2 - 1;
          eng.mouseNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
        }
      };

      const onClick = () => {
        if (eng.ghostGroup) {
          // Confirm placement — swap translucent ghost material for solid.
          eng.ghostGroup.traverse((o) => {
            if (o.isMesh && o.userData.solidMat) {
              o.material      = o.userData.solidMat;
              o.castShadow    = true;
              o.receiveShadow = true;
            }
          });
          eng.placedGroups.push(eng.ghostGroup);
          eng.ghostGroup = null;
          eng.setPlacingId?.(null);
        } else if (engRef.current.loaded) {
          renderer.domElement.requestPointerLock();
        }
      };

      const onLockChange = () => {
        setLocked(document.pointerLockElement === renderer.domElement);
      };

      const onResize = () => {
        camera.aspect = el.clientWidth / el.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(el.clientWidth, el.clientHeight);
      };

      document.addEventListener('keydown', onKeyDown);
      document.addEventListener('keyup', onKeyUp);
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('pointerlockchange', onLockChange);
      renderer.domElement.addEventListener('click', onClick);
      window.addEventListener('resize', onResize);

      eng.cleanup = () => {
        document.removeEventListener('keydown', onKeyDown);
        document.removeEventListener('keyup', onKeyUp);
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('pointerlockchange', onLockChange);
        renderer.domElement.removeEventListener('click', onClick);
        window.removeEventListener('resize', onResize);
        cancelAnimationFrame(rafId);
        scene.traverse((obj) => {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach(m => { m.map?.dispose(); m.dispose(); });
          else if (obj.material) { obj.material.map?.dispose(); obj.material.dispose(); }
        });
        renderer.dispose();
        // dispose() alone does not release the WebGL context — without
        // forceContextLoss() the browser's live-context cap (~16) is
        // exhausted after repeated SPA navigations to/from this page.
        renderer.forceContextLoss();
        if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement);
      };

      // ── Load character ────────────────────────────────────────────────────
      setStatus('Loading crew member…');
      const loader = new GLTFLoader();

      loader.load(
        CHARACTER_URL,
        (gltf) => {
          const model = gltf.scene;
          model.traverse((o) => {
            if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }
          });
          // Face away from camera (+Z is model's back toward camera at -Z)
          model.rotation.y = Math.PI;
          scene.add(model);
          eng.character = model;

          const mixer = new THREE.AnimationMixer(model);
          eng.mixer   = mixer;

          // ── Strip bone tracks BEFORE clipAction ───────────────────────────
          // clipAction() builds interpolants from the track array at call time,
          // so tracks must be removed from the clip object BEFORE calling it.
          //
          // ARM_STRIP_RE — removed from BOTH clips so the bone override has
          // exclusive control and no animation source causes jitter.
          // Includes Shoulder because its track drives the parent joint of Arm,
          // making the overridden child bones visually oscillate even when Arm
          // tracks are absent.
          //
          // BODY_STRIP_RE — removed only from the Walk clip. The Idle clip's
          // spine/neck/head tracks keep the character's resting pose correct.
          // Removing them from Idle causes bones to drift (head through torso).
          const ARM_STRIP_RE  = /mixamorig(Left|Right)(Shoulder|Arm|ForeArm|Hand)/i;
          const BODY_STRIP_RE = /mixamorig(Spine|Neck|Head)/i;
          const clips    = gltf.animations;
          const rawIdleClip = THREE.AnimationClip.findByName(clips, 'Idle');
          rawIdleClip.tracks = rawIdleClip.tracks.filter(t => !ARM_STRIP_RE.test(t.name));
          const rawWalkClip = THREE.AnimationClip.findByName(clips, 'Run');
          rawWalkClip.tracks = rawWalkClip.tracks.filter(
            t => !ARM_STRIP_RE.test(t.name) && !BODY_STRIP_RE.test(t.name)
          );

          eng.idleClip   = mixer.clipAction(rawIdleClip);
          // Use Run clip — natural knee-lift/bounding motion matches lunar loping.
          eng.walkClip   = mixer.clipAction(rawWalkClip);
          // timeScale 0.40 → lunar loping cadence; lower than Walk's 0.50 because
          // Run clip plays faster by default (shorter duration)
          eng.walkClip.timeScale = 0.40;
          eng.walkClipDuration   = eng.walkClip.getClip().duration;

          eng.idleClip.play();
          eng.activeClip = 'idle';
          eng.leanAngle  = 0;   // smoothly lerped forward lean

          // Store bone refs for post-animation adjustments
          model.traverse((o) => {
            if (!o.isBone) return;
            const n = o.name;
            if (n === 'mixamorigLeftArm')      eng.boneLeftArm      = o;
            if (n === 'mixamorigRightArm')     eng.boneRightArm     = o;
            if (n === 'mixamorigLeftForeArm')  eng.boneLeftForeArm  = o;
            if (n === 'mixamorigRightForeArm') eng.boneRightForeArm = o;
            if (n === 'mixamorigLeftHand')     eng.boneLeftHand     = o;
            if (n === 'mixamorigRightHand')    eng.boneRightHand    = o;
            if (n === 'mixamorigSpine')        eng.boneSpine0       = o;
            if (n === 'mixamorigSpine1')       eng.boneSpine        = o;
            if (n === 'mixamorigSpine2')       eng.boneSpine2       = o;
            if (n === 'mixamorigNeck')         eng.boneNeck         = o;
            if (n === 'mixamorigHead')         eng.boneHead         = o;
          });

          // Arm pose angles derived from GLB rest-pose analysis:
          // In LeftArm local space (LeftShoulder rest = 180° 0° 90°):
          //   rotation.x  negative = arm swings FORWARD, positive = backward
          //   rotation.z  negative = arm raises UP,      positive = arm lowers/adducts down
          // RightArm local space (RightShoulder rest = 0° 0° 90°, no 180° flip):
          //   rotation.x  positive = arm swings FORWARD (mirrored sign from left)
          //   rotation.z  positive = arm raises UP,      negative = lowers/adducts down
          // Forearm: rotation.y controls elbow bend (yaw of forearm relative to upper arm)
          //   LeftForeArm  rotation.y negative = elbow bends inward (anatomically correct)
          //   RightForeArm rotation.y positive = elbow bends inward (mirrored)
          //
          // Spacesuit neutral: arms low-and-forward, elbows slightly bent,
          // clear of torso at all times.
          //   Forward swing:  ~25°  (0.44 rad)
          //   Adduction down: ~35°  (0.61 rad) — keeps arms outside torso
          //   Elbow bend:     ~20°  (0.35 rad)
          // Neutral spacesuit stance: arms hang slightly forward due to suit pressure.
          eng.armIdleTarget = {
            Lx: -0.10, Lz:  0.75,  // left upper arm:  near vertical, slight forward
            Rx:  0.10, Rz:  0.75,  // right upper arm: same sign as left — both arms down
            LFy: -0.15,            // left forearm slight passive bend
            RFy:  0.15,            // right forearm (mirrored)
          };

          eng.armTarget = {
            Lx: -0.44, Lz:  0.61,  // left upper arm:  forward + lowered outward
            Rx:  0.44, Rz:  0.61,  // right upper arm: same sign as left — both arms down
            LFy: -0.35,            // left forearm elbow bend
            RFy:  0.35,            // right forearm (mirrored)
          };

          eng.walkBlend = 0;   // 0 = idle arm pose, 1 = suited walk arm pose

          setLoading(false);
          eng.loaded = true;
        },
        (xhr) => {
          if (xhr.total) setStatus(`Loading… ${Math.round((xhr.loaded / xhr.total) * 100)}%`);
        },
        (err) => {
          console.error('[Game] GLTF load error:', err);
          setStatus('Load failed — see console');
        },
      );

      // ── Starhome automated landing sequence ────────────────────────────────
      // Two pre-baked binary STL files are loaded once in parallel with the
      // character glTF — one fetch each, no runtime geometry compilation.
      // The transient nose-lander uses Three.js primitives (no extra asset).
      // One PointLight drives the engine glow; no particle system required.
      {
        const sh   = {};
        eng.sh     = sh;
        sh.phase   = 'loading';
        sh.t       = 0;
        sh.groundY = terrainH(SH_LAND_X, SH_LAND_Z);

        // Engine glow — PointLight, starts invisible, driven by tick()
        const shGlow = new THREE.PointLight(0xff8020, 0, 200);
        shGlow.position.set(SH_LAND_X, sh.groundY + SH_START_ALT, SH_LAND_Z);
        scene.add(shGlow);
        sh.glowLight = shGlow;

        (async () => {
          const { STLLoader } = await import('three/examples/jsm/loaders/STLLoader.js');
          const stlLoader     = new STLLoader();
          const loadStl = (url) => new Promise((res, rej) => stlLoader.load(url, res, undefined, rej));

          // Load both variants in parallel — binary STL, smallest possible wire size
          const [descentGeo, surfaceGeo] = await Promise.all([
            loadStl(withBaseUrl('/models/starhome-descent.stl')),
            loadStl(withBaseUrl('/models/starhome-surface.stl')),
          ]);
          descentGeo.computeVertexNormals();
          surfaceGeo.computeVertexNormals();

          const shMat = new THREE.MeshStandardMaterial({ color: 0xdde4ec, roughness: 0.6, metalness: 0.25 });

          // Descent group — full vehicle (nose attached); hidden until countdown fires
          const descentGroup = new THREE.Group();
          const descentMesh  = new THREE.Mesh(descentGeo, shMat);
          descentMesh.castShadow = descentMesh.receiveShadow = true;
          descentGroup.scale.setScalar(SH_SCALE);
          descentGroup.rotation.x = SH_ROT_X;
          descentGroup.add(descentMesh);
          descentGroup.visible = false;
          scene.add(descentGroup);
          sh.descentGroup = descentGroup;

          // Surface group — habitat body with sloped roof, hidden until touchdown
          const surfaceGroup = new THREE.Group();
          const surfaceMesh  = new THREE.Mesh(surfaceGeo, shMat);
          surfaceMesh.castShadow = surfaceMesh.receiveShadow = true;
          surfaceGroup.scale.setScalar(SH_SCALE);
          surfaceGroup.rotation.x = SH_ROT_X;
          surfaceGroup.position.set(SH_LAND_X, sh.groundY, SH_LAND_Z);
          surfaceGroup.visible = false;
          scene.add(surfaceGroup);
          sh.surfaceGroup = surfaceGroup;

          // Nose-lander procedural group — Three.js primitives, no asset needed.
          // CylinderGeometry body + hemisphere dome + 3 engine bells.
          const noseMat = new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: 0.6, metalness: 0.2 });
          const bellMat = new THREE.MeshStandardMaterial({ color: 0x3a7899, roughness: 0.4, metalness: 0.5 });
          const noseGroup = new THREE.Group();
          const NOSE_H = 12, NOSE_R = 4.5;  // real metres
          const noseBody = new THREE.Mesh(new THREE.CylinderGeometry(NOSE_R, NOSE_R, NOSE_H, 24), noseMat);
          noseBody.position.y = NOSE_H / 2;
          noseGroup.add(noseBody);
          const noseDome = new THREE.Mesh(
            new THREE.SphereGeometry(NOSE_R, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
            noseMat,
          );
          noseDome.position.y = NOSE_H;
          noseGroup.add(noseDome);
          for (let i = 0; i < 3; i++) {
            const a = (i / 3) * Math.PI * 2;
            const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.55, 0.9, 10), bellMat);
            bell.position.set(NOSE_R * 0.55 * Math.cos(a), -0.45, NOSE_R * 0.55 * Math.sin(a));
            noseGroup.add(bell);
          }
          noseGroup.visible = false;
          scene.add(noseGroup);
          sh.noseGroup = noseGroup;

          // Second PointLight that travels with the departing nose
          const noseGlow = new THREE.PointLight(0xff9030, 0, 80);
          scene.add(noseGlow);
          sh.noseGlowLight = noseGlow;

          // Short pause lets the player orient before the descent begins
          setTimeout(() => {
            sh.descentGroup.position.set(SH_LAND_X, sh.groundY + SH_START_ALT, SH_LAND_Z);
            sh.descentGroup.visible = true;
            sh.phase = 'descending';
            sh.t     = 0;
          }, 2500);

        })().catch((e) => console.warn('[Starhome] landing load failed:', e));
      }

      // ── Render loop ───────────────────────────────────────────────────────
      const SPEED      = 2.4;   // m/s — suited EVA walk, matches Apollo footage (~1.5–2.5 m/s)
      const CAM_DIST   = 4.5;   // metres behind character
      const CAM_HEIGHT = 1.6;   // character head height (look-at point)
      let   last       = performance.now();

      // Pre-allocated scratch objects — reused every frame to avoid per-frame GC pressure.
      const _euler   = new THREE.Euler(0, 0, 0, 'YXZ');
      const _fwd     = new THREE.Vector3();
      const _rgt     = new THREE.Vector3();
      const _move    = new THREE.Vector3();
      const _headPos = new THREE.Vector3();

      const tick = () => {
        rafId = requestAnimationFrame(tick);

        const now = performance.now();
        const dt  = Math.min((now - last) / 1000, 0.05);
        last = now;

        eng.mixer?.update(dt);

        if (eng.character) {
          // Reuse pre-allocated vectors — no heap alloc per frame.
          _euler.set(0, look.yaw, 0);
          _fwd.set(0, 0, -1).applyEuler(_euler);
          _rgt.set(1, 0, 0).applyEuler(_euler);
          _move.set(0, 0, 0);

          if (keys['KeyW'] || keys['ArrowUp'])    _move.addScaledVector(_fwd,  1);
          if (keys['KeyS'] || keys['ArrowDown'])  _move.addScaledVector(_fwd, -1);
          if (keys['KeyA'] || keys['ArrowLeft'])  _move.addScaledVector(_rgt, -1);
          if (keys['KeyD'] || keys['ArrowRight']) _move.addScaledVector(_rgt,  1);

          const isMoving = _move.lengthSq() > 0;

          // Lunar vertical bob synced to walk animation clock.
          // Shape: pow(abs(sin(...)), 0.35) — "fattens" the sine peak so the character
          // spends more time near the top of each step (floating phase) and briefly
          // dips at foot-strike. This matches the spring-mass "loping" gait seen in
          // Apollo footage vs the inverted-pendulum of normal Earth walking.
          // Sample terrain height under the character to place feet on the ground.
          const surfaceH = terrainH(charPos.x, charPos.z);

          let groundOffset = surfaceH - 0.05;
          if (isMoving && eng.walkClipDuration) {
            const phase = (eng.walkClip.time % eng.walkClipDuration) / eng.walkClipDuration;
            // sin² shape: smooth everywhere (no cusps at zero-crossings), two peaks
            // per stride matching left and right foot push-off phases.
            const bob   = Math.pow(Math.sin(phase * Math.PI * 2), 2);
            groundOffset = surfaceH - 0.05 + bob * 0.16;  // 16 cm peak float in 1/6 g

            // Foot-strike: distance-based timing, phase-based foot selection.
            // The clip phase tells us which foot is down — left ≈ phase 0–0.5,
            // right ≈ 0.5–1.0 — so prints always match the visible animation.
            const timeScale  = eng.walkClip.timeScale || 0.40;
            const stepStride = Math.max(0.8, (SPEED * eng.walkClipDuration) / (timeScale * 2));
            eng.stepDist = (eng.stepDist ?? 0) + SPEED * dt;
            if (eng.stepDist >= stepStride) {
              eng.stepDist -= stepStride;
              const side   = phase < 0.5 ? -1 : 1;  // -1 = left, +1 = right
              const carRot = eng.character.rotation.y;
              const crx  =  Math.cos(carRot);
              const crz  = -Math.sin(carRot);
              const fwdX = -Math.sin(carRot);
              const fwdZ = -Math.cos(carRot);
              stampBoot(
                charPos.x + crx * side * 0.07 + fwdX * 0.22,
                charPos.z + crz * side * 0.07 + fwdZ * 0.22,
                carRot,
              );
            }
          } else {
            eng.stepDist = 0;  // reset so first step after pause is immediate

            // On the first frame after stopping, stamp both feet at rest stance.
            if (eng.wasMoving) {
              const carRot = eng.character.rotation.y;
              const crx  =  Math.cos(carRot);
              const crz  = -Math.sin(carRot);
              const fwdX = -Math.sin(carRot);
              const fwdZ = -Math.cos(carRot);
              stampBoot(charPos.x - crx * 0.07 - fwdX * 0.10, charPos.z - crz * 0.07 - fwdZ * 0.10, carRot);  // left foot
              stampBoot(charPos.x + crx * 0.07 - fwdX * 0.10, charPos.z + crz * 0.07 - fwdZ * 0.10, carRot);  // right foot
            }
          }
          eng.wasMoving = isMoving;

          if (isMoving) {
            _move.normalize().multiplyScalar(SPEED * dt);
            charPos.add(_move);
            // Character model faces -Z by default; add π so it faces the direction of travel
            eng.character.rotation.y = Math.atan2(_move.x, _move.z) + Math.PI;
          }

          // Snap near tile to character every 4 m; rebuild if a footstep dirtied it.
          {
            const nsx = Math.round(charPos.x / 4) * 4;
            const nsz = Math.round(charPos.z / 4) * 4;
            if (nsx !== ntSnapX || nsz !== ntSnapZ) {
              ntSnapX = nsx;  ntSnapZ = nsz;
              ntMesh.position.set(ntSnapX, 0, ntSnapZ);
              ntMaskMesh.position.set(ntSnapX, 0, ntSnapZ);
              rebuildNearTile();
              ntDirty = false;
            } else if (ntDirty) {
              rebuildNearTile();
              ntDirty = false;
            }
          }

          eng.character.position.set(charPos.x, charPos.y + groundOffset, charPos.z);

          // Animation blend
          if (isMoving && eng.activeClip !== 'walk') {
            eng.idleClip.fadeOut(0.2);
            eng.walkClip.reset().fadeIn(0.2).play();
            eng.activeClip = 'walk';
          } else if (!isMoving && eng.activeClip !== 'idle') {
            eng.walkClip.fadeOut(0.2);
            eng.idleClip.reset().fadeIn(0.2).play();
            eng.activeClip = 'idle';
          }

          // ── Post-animation bone overrides (applied after mixer.update) ────

          // Fade arm-lock blend in when walking, out when idle
          const blendTarget = isMoving ? 1 : 0;
          eng.walkBlend = eng.walkBlend + (blendTarget - eng.walkBlend) * Math.min(dt * 5, 1);

          // Direct local-Euler arm pose — always applied since idle clip arm tracks
          // are stripped.  Interpolates between idle stance and walk stance using
          // walkBlend so there is never a competing animation source.
          if (eng.armTarget && eng.armIdleTarget) {
            const b   = Math.min(dt * 5, 1);
            const wb  = eng.walkBlend;
            const at  = eng.armTarget;
            const ai  = eng.armIdleTarget;
            const lerp = (cur, tgt) => cur + (tgt - cur) * b;
            const tLx  = ai.Lx  + (at.Lx  - ai.Lx)  * wb;
            const tLz  = ai.Lz  + (at.Lz  - ai.Lz)  * wb;
            const tRx  = ai.Rx  + (at.Rx  - ai.Rx)  * wb;
            const tRz  = ai.Rz  + (at.Rz  - ai.Rz)  * wb;
            const tLFy = ai.LFy + (at.LFy - ai.LFy) * wb;
            const tRFy = ai.RFy + (at.RFy - ai.RFy) * wb;
            if (eng.boneLeftArm) {
              eng.boneLeftArm.rotation.x = lerp(eng.boneLeftArm.rotation.x, tLx);
              eng.boneLeftArm.rotation.z = lerp(eng.boneLeftArm.rotation.z, tLz);
            }
            if (eng.boneRightArm) {
              eng.boneRightArm.rotation.x = lerp(eng.boneRightArm.rotation.x, tRx);
              eng.boneRightArm.rotation.z = lerp(eng.boneRightArm.rotation.z, tRz);
            }
            if (eng.boneLeftForeArm) {
              eng.boneLeftForeArm.rotation.y = lerp(eng.boneLeftForeArm.rotation.y, tLFy);
            }
            if (eng.boneRightForeArm) {
              eng.boneRightForeArm.rotation.y = lerp(eng.boneRightForeArm.rotation.y, tRFy);
            }
          }

          // Spine: forward lean only — kill animation-driven Y/Z twist on every spine bone.
          // Belt-and-suspenders alongside STRIP_RE: if any spine track survives the
          // filter, this zeroing prevents it from showing as torso counter-rotation.
          const targetLean = isMoving ? 0.26 : 0;
          eng.leanAngle    = eng.leanAngle + (targetLean - eng.leanAngle) * Math.min(dt * 6, 1);
          for (const s of [eng.boneSpine0, eng.boneSpine, eng.boneSpine2]) {
            if (s) { s.rotation.y = 0; s.rotation.z = 0; }
          }
          if (eng.boneSpine) {
            if (eng.activeClip === 'walk') {
              // Walk clip has no spine tracks (stripped by BODY_STRIP_RE), so the
              // mixer NEVER writes spine.rotation.x during movement.  We must SET
              // it directly each frame; any += would accumulate unboundedly and spin
              // the spine — and everything above it — forward in an endless loop.
              // leanAngle itself lerps smoothly to its target, so the transition is smooth.
              eng.boneSpine.rotation.x = eng.leanAngle;
            } else {
              // Idle: mixer writes the idle animation's rest-pose spine.x each frame,
              // then we add leanAngle (= 0 at rest) as an offset. No accumulation.
              eng.boneSpine.rotation.x += eng.leanAngle;
            }
          }
          // Keep helmet facing forward — zero all yaw on neck and head.
          // Also zero x/z: in walk mode the mixer stops writing these too, and
          // any frozen offset from the idle clip would distort the helmet pose.
          if (eng.boneNeck) {
            if (eng.activeClip === 'walk') { eng.boneNeck.rotation.x = 0; eng.boneNeck.rotation.z = 0; }
            eng.boneNeck.rotation.y = 0;
          }
          if (eng.boneHead) {
            if (eng.activeClip === 'walk') { eng.boneHead.rotation.x = 0; eng.boneHead.rotation.z = 0; }
            eng.boneHead.rotation.y = 0;
          }
        }

        // Third-person camera orbits around character head
        _headPos.set(charPos.x, charPos.y + CAM_HEIGHT, charPos.z);
        const camX = charPos.x + CAM_DIST * Math.sin(look.yaw)   * Math.cos(look.pitch);
        const camY = charPos.y + CAM_HEIGHT + CAM_DIST * Math.sin(-look.pitch) + 0.4;
        const camZ = charPos.z + CAM_DIST * Math.cos(look.yaw)   * Math.cos(look.pitch);
        camera.position.set(camX, Math.max(camY, charPos.y + 0.3), camZ);
        camera.lookAt(_headPos);

        // Keep shadow frustum glued to the character so all 2048 texels cover
        // only the ~16 m² around the soldier rather than the whole 600 m ground.
        if (eng.sun) {
          eng.sun.position.set(charPos.x + 80, charPos.y + 120, charPos.z + 50);
          eng.sun.target.position.set(charPos.x, charPos.y, charPos.z);
          eng.sun.target.updateMatrixWorld();
          eng.sun.shadow.camera.updateProjectionMatrix();
        }

        // Ghost placement tracking — snap to terrain under the cursor.
        if (eng.ghostGroup) {
          placementRay.setFromCamera(eng.mouseNDC, camera);
          const phits = placementRay.intersectObjects([ground, ntMesh]);
          if (phits.length > 0) {
            const pt = phits[0].point;
            eng.ghostGroup.position.set(pt.x, terrainH(pt.x, pt.z), pt.z);
          }
        }

        // ── Starhome landing state machine ──────────────────────────────────
        // All SH_* constants are module-level; no allocations per frame.
        const sh = eng.sh;
        if (sh && sh.phase !== 'loading' && sh.phase !== 'done') {
          sh.t += dt;

          if (sh.phase === 'descending' && sh.descentGroup) {
            // First 85 % of SH_DESCENT_DUR: steady linear descent (far, dark sky).
            // Last 15 %: quartic deceleration — terminal braking, glow peaks.
            const raw = Math.min(sh.t / SH_DESCENT_DUR, 1);
            let frac;
            if (raw < 0.85) {
              frac = raw / 0.85;
            } else {
              const tail = (raw - 0.85) / 0.15;
              frac = 1 - Math.pow(1 - tail, 4);
            }
            const alt = sh.groundY + SH_START_ALT * (1 - frac);
            sh.descentGroup.position.y = alt;

            // Glow visible even from high altitude; brightens sharply on final approach
            sh.glowLight.intensity = 1.5 + raw * raw * 5.5;
            sh.glowLight.position.set(SH_LAND_X, alt + SH_BODY_TOP * 0.5, SH_LAND_Z);

            if (raw >= 1) {
              sh.descentGroup.position.y = sh.groundY;
              sh.glowLight.intensity     = 0;
              sh.phase = 'settling';
              sh.t     = 0;
            }

          } else if (sh.phase === 'settling' && sh.t >= SH_SETTLE_DUR) {
            if (sh.surfaceGroup && sh.noseGroup) {
              sh.descentGroup.visible = false;
              sh.surfaceGroup.visible = true;
              sh.noseGroup.position.set(SH_LAND_X, sh.groundY + SH_BODY_TOP, SH_LAND_Z);
              sh.noseGroup.visible        = true;
              sh.noseGlowLight.intensity  = 4;
              sh.phase = 'separating';
              sh.t     = 0;
            }

          } else if (sh.phase === 'separating' && sh.noseGroup) {
            const rawSep = Math.min(sh.t / SH_SEP_DUR, 1);
            // Quadratic rise + linear lateral drift: suggests a self-guided exit burn
            const rise  = rawSep * rawSep * 100;  // up to 100 m altitude gain
            const drift = rawSep * 50;             // 50 m drift in +X direction
            sh.noseGroup.position.set(SH_LAND_X + drift, sh.groundY + SH_BODY_TOP + rise, SH_LAND_Z);
            sh.noseGroup.rotation.z = -rawSep * 0.2;   // slight rightward tilt matching drift

            const dim = 1 - rawSep;
            sh.noseGlowLight.intensity = dim * dim * 5;
            sh.noseGlowLight.position.set(
              SH_LAND_X + drift,
              sh.groundY + SH_BODY_TOP + rise - 2,
              SH_LAND_Z,
            );

            if (rawSep >= 1) {
              scene.remove(sh.noseGroup);
              scene.remove(sh.noseGlowLight);
              sh.glowLight.intensity = 0;
              sh.phase = 'done';
            }
          }
        }

        renderer.render(scene, camera);
      };

      tick();
    })().catch(console.error);

    return () => {
      cancelAnimationFrame(rafId);
      engRef.current.cleanup?.();
    };
  }, []);

  // -- Placement mode: load ghost mesh when placingId is set ---------------
  useEffect(() => {
    const eng = engRef.current;

    // Remove any existing ghost first (covers: cancel, swap, confirm via ESC).
    if (eng.ghostGroup) {
      eng.scene?.remove(eng.ghostGroup);
      eng.ghostGroup = null;
    }

    if (!placingId || !eng.scene) return;

    const entry = MODEL_LIBRARY.find((m) => m.id === placingId);
    if (!entry) return;

    let cancelled = false;

    (async () => {
      const THREE         = await import('three');
      const { STLLoader } = await import('three/examples/jsm/loaders/STLLoader.js');

      const loader = new STLLoader();
      loader.load(
        withBaseUrl(entry.stlUrl),
        (geometry) => {
          if (cancelled || !eng.scene) return;
          geometry.computeVertexNormals();

          const solidMat = new THREE.MeshStandardMaterial({
            color: 0x8899cc, roughness: 0.55, metalness: 0.35,
          });
          const ghostMat = new THREE.MeshStandardMaterial({
            color: 0x88aaff, transparent: true, opacity: 0.42, depthWrite: false,
          });

          const mesh = new THREE.Mesh(geometry, ghostMat);
          mesh.userData.solidMat = solidMat;

          const group = new THREE.Group();
          group.add(mesh);
          group.scale.setScalar(entry.scaleFactor);
          group.rotation.x = entry.rotationX;

          eng.ghostGroup = group;
          eng.scene.add(group);
        },
        undefined,
        (err) => console.error('[Game] STL load error:', err),
      );
    })().catch(console.error);

    return () => {
      cancelled = true;
      if (eng.ghostGroup) {
        eng.scene?.remove(eng.ghostGroup);
        eng.ghostGroup = null;
      }
    };
  }, [placingId]);

  return (
    <div className={styles.root}>
      {/* Three.js renders into this div */}
      <div ref={mountRef} className={styles.canvas} />

      {/* HUD layer */}
      <div className={styles.hud}>

        {/* Top bar */}
        <div className={styles.hudTop}>
          <span className={styles.baseName}>LUNA BASE ALPHA</span>
          <span className={styles.phase}>{phase}</span>
          <a href="/docs/intro" className={styles.docsLink}>← Docs</a>
        </div>

        {/* Centre overlay: loading or click-to-play */}
        {(loading || !locked) && (
          <div className={styles.overlay}>
            <div className={styles.panel}>
              <div className={styles.panelTitle}>
                {loading ? 'LUNA BASE ALPHA' : 'LUNA BASE ALPHA'}
              </div>
              <div className={styles.panelSub}>
                {loading ? status : 'Click to begin'}
              </div>
              {!loading && (
                <div className={styles.controls}>
                  <span>WASD</span><span>Move</span>
                  <span>Mouse</span><span>Look</span>
                  <span>ESC</span><span>Release cursor</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Modules library panel */}
        {libraryOpen && (
          <div className={styles.libraryPanel}>
            <div className={styles.libraryHeader}>
              MODULES
              <button className={styles.libraryClose} onClick={() => setLibraryOpen(false)}>✕</button>
            </div>
            {MODEL_LIBRARY.map((m) => (
              <div key={m.id} className={styles.moduleCard}>
                {m.thumbnailUrl && (
                  <img src={withBaseUrl(m.thumbnailUrl)} alt={m.name} className={styles.moduleThumbnail} />
                )}
                <div className={styles.moduleName}>{m.name}</div>
                <div className={styles.moduleDesc}>{m.description}</div>
                <button
                  className={styles.deployBtn}
                  onClick={() => {
                    document.exitPointerLock();
                    setPlacingId(m.id);
                    setLibraryOpen(false);
                  }}
                >Deploy</button>
              </div>
            ))}
          </div>
        )}

        {/* Bottom bar */}
        <div className={styles.hudBottom}>
          <button className={styles.modulesToggle} onClick={() => setLibraryOpen((o) => !o)}>
            ▸ Modules
          </button>
          {placingId
            ? <span className={styles.placeHint}>Click to place · ESC to cancel</span>
            : <span className={styles.coords}>{pos.x} E &nbsp;·&nbsp; {pos.z} N &nbsp;·&nbsp; Shackleton Rim</span>
          }
          <span className={styles.compass}>
            {locked ? '● TRACKING' : '○ PAUSED'}
          </span>
        </div>

      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page export — BrowserOnly wrapper keeps SSR safe
// ---------------------------------------------------------------------------
export default function GamePage() {
  return (
    <>
      <Head>
        <title>Luna Base Alpha · The Game</title>
        <meta name="description" content="Luna Base Alpha in-browser 3D mission game." />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        {/* Prevent Docusaurus injecting a scroll body */}
        <style>{'html,body{overflow:hidden;height:100%;}'}</style>
      </Head>
      <BrowserOnly fallback={<div style={{ color: '#fff', padding: 40 }}>Loading…</div>}>
        {() => <GameCanvas />}
      </BrowserOnly>
    </>
  );
}
