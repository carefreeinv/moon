import { useEffect, useRef, useState } from 'react';
import styles from './styles.module.css';

/**
 * StlViewer — renders an STL file using Three.js, loaded dynamically
 * so the component is fully SSR-safe (no top-level three imports).
 *
 * Props:
 *   url      — path to the STL file (relative to Docusaurus static root)
 *   height   — canvas height in px (default 460)
 *   label    — optional filename label shown in toolbar
 */
export default function StlViewer({ url, height = 460, label }) {
  const mountRef = useRef(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let renderer = null;
    let animId   = null;
    let disposed = false;

    async function init() {
      try {
        const THREE               = await import('three');
        const { STLLoader }       = await import('three/examples/jsm/loaders/STLLoader.js');
        const { OrbitControls }   = await import('three/examples/jsm/controls/OrbitControls.js');

        const el = mountRef.current;
        if (!el || disposed) return;

        const w = el.clientWidth || 800;
        const h = height;

        // ── Scene ──────────────────────────────────────────────────────────
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x0a0a18);

        // Very subtle star-field
        const starGeo = new THREE.BufferGeometry();
        const starCount = 480;
        const starPos = new Float32Array(starCount * 3);
        for (let i = 0; i < starCount * 3; i++) {
          starPos[i] = (Math.random() - 0.5) * 2e6;
        }
        starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
        scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 600 })));

        // ── Camera ─────────────────────────────────────────────────────────
        const camera = new THREE.PerspectiveCamera(45, w / h, 1, 2e6);

        // ── Renderer ───────────────────────────────────────────────────────
        renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(w, h);
        el.appendChild(renderer.domElement);

        // ── Controls ───────────────────────────────────────────────────────
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping   = true;
        controls.dampingFactor   = 0.08;
        controls.screenSpacePanning = true;

        // ── Lighting ───────────────────────────────────────────────────────
        scene.add(new THREE.AmbientLight(0xffffff, 0.5));

        const sun = new THREE.DirectionalLight(0xfff4e0, 1.4);
        sun.position.set(8000, 10000, 6000);
        scene.add(sun);

        const fill = new THREE.DirectionalLight(0x7090ff, 0.35);
        fill.position.set(-5000, -3000, 4000);
        scene.add(fill);

        // ── Load STL ───────────────────────────────────────────────────────
        const loader = new STLLoader();
        loader.load(
          url,
          (geometry) => {
            if (disposed) return;
            geometry.computeVertexNormals();

            const material = new THREE.MeshPhongMaterial({
              color:     0xb0b8c8,
              specular:  0x222233,
              shininess: 55,
            });
            const mesh = new THREE.Mesh(geometry, material);
            scene.add(mesh);

            // Centre and frame the model
            const box    = new THREE.Box3().setFromObject(mesh);
            const centre = box.getCenter(new THREE.Vector3());
            mesh.position.sub(centre);

            const size   = box.getSize(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z);
            camera.position.set(maxDim * 0.55, -maxDim * 1.1, maxDim * 0.9);
            camera.lookAt(0, 0, 0);
            controls.update();

            setStatus('ready');
          },
          undefined,
          (err) => {
            setStatus('error');
            setErrorMsg(String(err?.message || err));
          }
        );

        // ── Resize observer ────────────────────────────────────────────────
        const ro = new ResizeObserver(() => {
          if (!el || disposed) return;
          const nw = el.clientWidth;
          renderer.setSize(nw, h);
          camera.aspect = nw / h;
          camera.updateProjectionMatrix();
        });
        ro.observe(el);

        // ── Render loop ────────────────────────────────────────────────────
        const animate = () => {
          if (disposed) return;
          animId = requestAnimationFrame(animate);
          controls.update();
          renderer.render(scene, camera);
        };
        animate();

        return () => ro.disconnect();
      } catch (err) {
        setStatus('error');
        setErrorMsg(err.message);
      }
    }

    const cleanupRo = init();

    return () => {
      disposed = true;
      if (animId !== null) cancelAnimationFrame(animId);
      if (renderer) {
        renderer.dispose();
        const canvas = renderer.domElement;
        if (canvas.parentNode === mountRef.current) {
          mountRef.current.removeChild(canvas);
        }
      }
      cleanupRo?.then?.(fn => fn?.());
    };
  }, [url, height]);

  return (
    <div className={styles.wrap}>
      <div className={styles.toolbar}>
        <span className={styles.dot} style={{ background: '#ff5f57' }} />
        <span className={styles.dot} style={{ background: '#febc2e' }} />
        <span className={styles.dot} style={{ background: '#28c840' }} />
        <span className={styles.filename}>{label || url.split('/').pop()}</span>
        {status === 'loading' && <span className={styles.hint}>loading…</span>}
        {status === 'ready'   && <span className={styles.hint}>drag to orbit · scroll to zoom · right-drag to pan</span>}
        <a
          className={styles.print}
          href={url}
          download={url.split('/').pop()}
          title="Download this STL for 3D printing, as drawn"
        >Print</a>
      </div>

      {status === 'error' ? (
        <div className={styles.error}>
          <strong>Could not load model</strong>
          <code>{errorMsg}</code>
        </div>
      ) : (
        <div
          ref={mountRef}
          className={styles.canvas}
          style={{ height: `${height}px` }}
        />
      )}
    </div>
  );
}
