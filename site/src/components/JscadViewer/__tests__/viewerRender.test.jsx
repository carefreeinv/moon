// The committed render must show over the viewer on a real page's modes, also
// when the browser cannot create a WebGL context (the retry notice goes on top).
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';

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
vi.mock('@jscad/modeling', () => ({ default: { booleans: {} } }));

import JscadViewer from '../index';

const modes = [
  { label: 'Cutaway', params: { mode: 'cutaway' }, imaginePrompt: 'cutaway of a buried hub' },
  { label: 'Surface', params: { mode: 'surface' }, imaginePrompt: 'surface of a buried hub' },
];

beforeEach(() => {
  globalThis.fetch = vi.fn(() => Promise.resolve({ ok: true, text: () => Promise.resolve('') }));
});

describe('JscadViewer render overlay', () => {
  it('shows the first mode render over the viewer', () => {
    render(<JscadViewer sourceUrl="/models/starburrow.jscad.js" modes={modes} />);
    expect(screen.getByAltText('AI render: Cutaway').getAttribute('src')).toBe('/moon/img/grok-renders/starburrow.jpg');
  });

  it('keeps the render, with the retry notice, when WebGL cannot start', async () => {
    render(<JscadViewer sourceUrl="/models/starburrow.jscad.js" modes={modes} />);
    await waitFor(() => expect(screen.getByText(/3D viewer unavailable/)).toBeTruthy());
    expect(screen.getByAltText('AI render: Cutaway')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy();
  });

  it('opens on the mode that has a render, not on an Interior with none', () => {
    const three = [
      { label: 'Exterior', params: { mode: 'exterior' }, imaginePrompt: 'outside' },
      { label: 'Interior', params: { mode: 'interior' }, imaginePrompt: 'inside' },
    ];
    render(<JscadViewer sourceUrl="/models/starburrow.jscad.js" modes={three} />);
    expect(screen.getByAltText('AI render: Exterior').getAttribute('src')).toBe('/moon/img/grok-renders/starburrow.jpg');
  });
});
