// The Print button shows on solid modes and not on cut-open ones; the StlViewer
// has a download link to its own file.
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('@docusaurus/BrowserOnly', () => ({ default: ({ children }) => children() }));
vi.mock('@docusaurus/useBaseUrl', () => ({ useBaseUrlUtils: () => ({ withBaseUrl: (p) => `/moon${p}` }) }));
vi.mock('three', () => {
  class Thing { constructor() { this.position = { set() {} }; } add() {} setAttribute() {} }
  return {
    Scene: Thing, Color: Thing, BufferGeometry: Thing, BufferAttribute: Thing, Points: Thing, PointsMaterial: Thing,
    PerspectiveCamera: Thing,
    WebGLRenderer: class { constructor() { throw new Error('no WebGL'); } },
  };
});
vi.mock('three/examples/jsm/controls/OrbitControls.js', () => ({ OrbitControls: class {} }));
vi.mock('three/examples/jsm/loaders/STLLoader.js', () => ({ STLLoader: class { load() {} } }));
vi.mock('@jscad/modeling', () => ({ default: { booleans: {} } }));

import JscadViewer from '../index';
import StlViewer from '../../StlViewer';

beforeEach(() => {
  globalThis.fetch = vi.fn(() => Promise.resolve({ ok: true, text: () => Promise.resolve('') }));
});

const mode = (m, extra = {}) => [{ label: m, params: { mode: m }, imaginePrompt: 'x', ...extra }];

describe('Print button', () => {
  it('shows on an exterior mode, with the scale choice, and waits for the model to compile', () => {
    render(<JscadViewer sourceUrl="/models/starhome.jscad.js" modes={mode('exterior')} />);
    const print = screen.getByRole('button', { name: 'Print' });
    expect(print.disabled).toBe(true);
    const scale = screen.getByLabelText('Print scale');
    expect([...scale.options].map((o) => o.textContent)).toEqual(['1:50', '1:100', '1:200']);
    expect(scale.value).toBe('100');
  });

  it.each(['interior', 'cutaway', 'section'])('is absent on a %s mode', (m) => {
    render(<JscadViewer sourceUrl="/models/starhome.jscad.js" modes={mode(m)} />);
    expect(screen.queryByRole('button', { name: 'Print' })).toBeNull();
  });

  it('is absent on a mode marked printable:false', () => {
    render(<JscadViewer sourceUrl="/models/starhome.jscad.js" modes={mode('exterior', { printable: false })} />);
    expect(screen.queryByRole('button', { name: 'Print' })).toBeNull();
  });
});

describe('StlViewer print link', () => {
  it('downloads the viewer file as it is', () => {
    render(<StlViewer url="/models/starnose-surface.stl" />);
    const link = screen.getByRole('link', { name: 'Print' });
    expect(link.getAttribute('href')).toBe('/models/starnose-surface.stl');
    expect(link.getAttribute('download')).toBe('starnose-surface.stl');
  });
});
