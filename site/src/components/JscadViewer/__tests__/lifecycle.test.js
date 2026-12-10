import { describe, it, expect, vi } from 'vitest';
import { isModelSourcePath, resizeToContainer, applyPanelInset, disposeViewer } from '../lifecycle';

describe('isModelSourcePath', () => {
  it('accepts site-relative model sources', () => {
    expect(isModelSourcePath('/models/starbano.jscad.js')).toBe(true);
    expect(isModelSourcePath('/models/star-lib_2.jscad.js')).toBe(true);
  });

  it.each([
    'https://example.com/models/x.jscad.js',
    '//example.com/models/x.jscad.js',
    '/models/../secret.jscad.js',
    '/models/sub/x.jscad.js',
    'models/x.jscad.js',
    '/models/x.js',
    'javascript:alert(1)',
    '',
    undefined,
  ])('rejects %s', (url) => {
    expect(isModelSourcePath(url)).toBe(false);
  });
});

describe('resizeToContainer', () => {
  const setup = (width) => {
    const renderer = { setSize: vi.fn() };
    const camera = { aspect: 2, updateProjectionMatrix: vi.fn(), setViewOffset: vi.fn(), clearViewOffset: vi.fn() };
    return { el: { clientWidth: width }, renderer, camera, height: 400 };
  };

  it('resizes renderer and camera to the container width', () => {
    const a = setup(800);
    expect(resizeToContainer(a)).toBe(true);
    expect(a.renderer.setSize).toHaveBeenCalledWith(800, 400);
    expect(a.camera.aspect).toBe(2);
    expect(a.camera.updateProjectionMatrix).toHaveBeenCalled();
  });

  it('leaves the camera alone while the container is hidden (width 0)', () => {
    const a = setup(0);
    a.camera.aspect = 1.5;
    expect(resizeToContainer(a)).toBe(false);
    expect(a.renderer.setSize).not.toHaveBeenCalled();
    expect(a.camera.aspect).toBe(1.5);
  });
});

describe('applyPanelInset', () => {
  const camera = () => ({ updateProjectionMatrix: vi.fn(), setViewOffset: vi.fn(), clearViewOffset: vi.fn() });
  const apply = (panel) => {
    const c = camera();
    applyPanelInset({ camera: c, width: 800, height: 500, panel });
    return c;
  };

  it('moves the model left of a side panel', () => {
    expect(apply({ offsetWidth: 400, offsetHeight: 500 }).setViewOffset).toHaveBeenCalledWith(800, 500, 200, 0, 800, 500);
  });

  it('moves the model above a bottom panel and zooms out', () => {
    const c = apply({ offsetWidth: 800, offsetHeight: 300 });
    expect(c.setViewOffset).toHaveBeenCalledWith(800, 500, 0, 150, 800, 500);
    expect(c.zoom).toBeCloseTo(0.55);
  });

  it('restores the centred view when the editor is closed', () => {
    const c = apply(null);
    expect(c.clearViewOffset).toHaveBeenCalled();
    expect(c.zoom).toBe(1);
    expect(c.setViewOffset).not.toHaveBeenCalled();
  });
});

describe('disposeViewer', () => {
  function fakes() {
    const canvas = { parentNode: null };
    const container = { removeChild: vi.fn() };
    canvas.parentNode = container;
    const map = { dispose: vi.fn() };
    const objs = [
      { geometry: { dispose: vi.fn() }, material: { map, dispose: vi.fn() } },
      { geometry: { dispose: vi.fn() }, material: [{ dispose: vi.fn() }, { dispose: vi.fn() }] },
      {},
    ];
    return {
      controls: { dispose: vi.fn() },
      scene: { traverse: (fn) => objs.forEach(fn) },
      renderer: { dispose: vi.fn(), forceContextLoss: vi.fn(), domElement: canvas },
      container,
      objs,
      map,
    };
  }

  it('disposes the controls, so OrbitControls removes its document listener', () => {
    const f = fakes();
    disposeViewer(f);
    expect(f.controls.dispose).toHaveBeenCalledTimes(1);
  });

  it('frees geometry, materials and textures, then the WebGL context and canvas', () => {
    const f = fakes();
    disposeViewer(f);
    expect(f.objs[0].geometry.dispose).toHaveBeenCalled();
    expect(f.objs[0].material.dispose).toHaveBeenCalled();
    expect(f.map.dispose).toHaveBeenCalled();
    f.objs[1].material.forEach((m) => expect(m.dispose).toHaveBeenCalled());
    expect(f.renderer.dispose).toHaveBeenCalled();
    expect(f.renderer.forceContextLoss).toHaveBeenCalled();
    expect(f.container.removeChild).toHaveBeenCalledWith(f.renderer.domElement);
  });

  it('copes with initialisation that stopped early', () => {
    expect(() => disposeViewer({ controls: null, scene: undefined, renderer: null, container: {} })).not.toThrow();
  });
});

describe('real OrbitControls', () => {
  it('dispose() removes the keydown listener it adds to the document', async () => {
    const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js');
    const { PerspectiveCamera } = await import('three');
    const canvas = document.createElement('canvas');
    document.body.appendChild(canvas);
    const add = vi.spyOn(document, 'addEventListener');
    const remove = vi.spyOn(document, 'removeEventListener');
    const controls = new OrbitControls(new PerspectiveCamera(), canvas);
    const added = add.mock.calls.filter(([t]) => t === 'keydown').length;
    disposeViewer({ controls, scene: null, renderer: null, container: null });
    const removed = remove.mock.calls.filter(([t]) => t === 'keydown').length;
    expect(added).toBeGreaterThan(0);
    expect(removed).toBe(added);
    add.mockRestore();
    remove.mockRestore();
    canvas.remove();
  });
});
